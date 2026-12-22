import {execFile} from 'node:child_process'
import {win32} from 'node:path'
import {promisify} from 'node:util'

const key='lyh20073.intelligent-ui'
const repo='lyh20073/orca-intelligent-ui'
const repository='https://github.com/'+repo
const releases=repository+'/releases'
const stable=/^v(0|[1-9]\d{0,8})(\.(0|[1-9]\d{0,8})){2}$/
const execute=promisify(execFile)

export const autoCheckInterval=86400000
export const autoRetryInterval=3600000

export function newer(version,current) {
  const parts=v=>{
    const [base,rc]=v.split('-rc.')
    return [...base.split('.').map(Number),rc===undefined?Infinity:Number(rc)]
  }
  const a=parts(version), b=parts(current)
  return (a[0]-b[0] || a[1]-b[1] || a[2]-b[2] || a[3]-b[3])>0
}

export function cliPath(platform,executable,override) {
  if(platform!=='win32')return override||'orca'
  if(override && win32.isAbsolute(override))return override
  // Windows can resolve a bare orca.exe to the desktop worker itself.
  if(win32.basename(executable).toLowerCase()==='orca.exe')
    return win32.join(win32.dirname(executable),'resources','bin','orca.exe')
  return override||'orca.exe'
}

async function listOrca() {
  const exe=cliPath(process.platform,process.execPath,process.env.ORCA_CLI_COMMAND)
  const args=['plugin','list','--environment','local','--json']
  const {stdout}=await execute(exe,args,{windowsHide:true,timeout:10000,maxBuffer:4194304}).catch(error=>{
    if(!error.stdout)throw Error('cli')
    return error
  })
  const {ok,result,error}=JSON.parse(stdout)
  if(!ok)throw Error(error?.code??'cli')
  return result
}

const networkError=e=>['AbortError','TimeoutError'].includes(e?.name)?'releaseTimeout':'releaseNetwork'

async function webRelease(get,reason) {
  try{
    // GitHub documents this redirect as the latest published release. Do not follow it:
    // extract a stable tag only from the exact repository's release permalink.
    const response=await get(releases+'/latest',{redirect:'manual',signal:AbortSignal.timeout(8000)})
    if(![301,302,303,307,308].includes(response.status))throw Error()
    const location=response.headers.get('location')
    if(!location)throw Error()
    const target=new URL(location,releases+'/latest')
    const tag=target.pathname.split('/').at(-1)
    if(!stable.test(tag) || target.href!==releases+'/tag/'+tag)throw Error()
    return {latest:tag.slice(1),via:'web'}
  }catch{
    throw Error(reason)
  }
}

export async function latestOrcaRelease(get=fetch) {
  let response
  try{
    response=await get('https://api.github.com/repos/'+repo+'/releases/latest',
      {signal:AbortSignal.timeout(8000),redirect:'manual'})
  }catch(e){
    return webRelease(get,networkError(e))
  }
  if(!response.ok){
    // A transport outage or explicit rate limit warrants a second public read.
    // Do not bypass an access denial or override a missing/invalid release.
    if(response.status>=500 || response.status===429 ||
      response.status===403 && (response.headers?.get('x-ratelimit-remaining')==='0' ||
        response.headers?.get('retry-after')))return webRelease(get,response.status>=500?'releaseServer':'releaseLimit')
    throw Error(response.status===403?'releaseDenied':'release')
  }
  let release
  try{release=await response.json()}catch(e){
    if(e instanceof TypeError||['AbortError','TimeoutError'].includes(e?.name))return webRelease(get,networkError(e))
    throw Error('releaseInvalid')
  }
  const tag=release?.tag_name
  if(typeof tag!=='string' || !stable.test(tag) || release.draft!==false || release.prerelease!==false ||
    !Array.isArray(release.assets) || !release.assets.some(a=>a?.name==='Intelligent-UI-'+tag.slice(1)+'.zip'))
    throw Error('releaseInvalid')
  return {latest:tag.slice(1),via:'api'}
}

const official=origin=>typeof origin==='string' && origin.replace(/\.git$/,'')===repository

export async function checkOrcaUpdate(current,run=listOrca,get=fetch) {
  const found=await latestOrcaRelease(get)
  const state=state=>({...found,state})
  if(!newer(found.latest,current))return state('current')
  let entry
  try{entry=(await run()).plugins.find(p=>p.pluginKey===key)}
  catch(e){return state(['approval_required','approval_stale'].includes(e?.message)?'approval':'cli')}
  if(!entry || entry.isDev)return state('source')
  if(entry.version!==current)return state('reload')
  if(entry.needsReconsent)return state('approval')
  const source=entry.source
  // Orca's CLI "update" resolves its own candidate, not the GitHub version just shown.
  // The list response doesn't expose a trusted Git ref. Never use "install" to silently
  // migrate a Git pin/branch, and never switch an existing catalog install to Git.
  if(source?.kind==='marketplace' && official(source.authorRepository))return state('catalog')
  if(source?.kind==='git' && official(source.url))return state('git')
  return state('source')
}

const recent=(value,now,interval)=>Number.isFinite(value) && value<=now && now-value<interval

export function orcaUpdateHandler(settings,current,check=checkOrcaUpdate,clock=Date.now) {
  let checking=false
  return async ({action}={})=>{
    if(!['check','auto'].includes(action))throw Error('action')
    if(checking)throw Error('busy')
    checking=true
    try{
      if(action==='check')return await check(current)
      if(await settings.get('autoUpdate')!==true)return null
      const now=clock()
      if(recent(await settings.get('lastAutoSuccess'),now,autoCheckInterval) ||
        recent(await settings.get('lastAutoAttempt'),now,autoRetryInterval))return null
      // Persist the attempt before making requests so repeated panel opens or a
      // worker reload can't hammer GitHub when it is unavailable.
      await settings.set('lastAutoAttempt',now)
      const result=await check(current)
      if(await settings.get('autoUpdate')!==true)return null
      if(result.via==='api' && result.state!=='cli')await settings.set('lastAutoSuccess',clock())
      return result
    }finally{checking=false}
  }
}
