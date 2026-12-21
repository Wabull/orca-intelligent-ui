import {execFile} from 'node:child_process'
import {win32} from 'node:path'
import {promisify} from 'node:util'

const key='lyh20073.intelligent-ui'
const repo='lyh20073/orca-intelligent-ui'
const execute=promisify(execFile)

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

async function cli(command) {
  const exe=cliPath(process.platform,process.execPath,process.env.ORCA_CLI_COMMAND)
  const args=['plugin',command,...(command==='update'?[key]:[]),'--environment','local','--json']
  const {stdout}=await execute(exe,args,{windowsHide:true,timeout:90000,maxBuffer:4194304}).catch(error=>{
    if(!error.stdout)throw Error('cli')
    return error
  })
  const {ok,result,error}=JSON.parse(stdout)
  if(!ok)throw Error(error?.code??'cli')
  return result
}

export async function updateOrca(current,canInstall,run=cli,get=fetch) {
  const response=await get('https://api.github.com/repos/'+repo+'/releases/latest',
    {signal:AbortSignal.timeout(10000),redirect:'error'})
  if(!response.ok)throw Error('release')
  const release=await response.json()
  const tag=release.tag_name
  if(release.draft || release.prerelease || !/^v(0|[1-9]\d{0,8})(\.(0|[1-9]\d{0,8})){2}$/.test(tag) ||
    !release.assets?.some(a=>a.name==='Intelligent-UI-'+tag.slice(1)+'.zip'))throw Error('release')
  const latest=tag.slice(1)
  if(!newer(latest,current))return {latest,state:'current'}
  const installed=async()=> (await run('list')).plugins.find(p=>p.pluginKey===key)
  let entry
  try{entry=await installed()}
  catch(e){
    if(e.message==='cli')return {latest,state:'cli'}
    throw e
  }
  const source=entry?.source
  const origin=source?.kind==='marketplace'?source.authorRepository:source?.kind==='git'?source.url:null
  if(!entry || entry.isDev || entry.version!==current || !origin ||
    origin.replace(/\.git$/,'')!=='https://github.com/'+repo)return {latest,state:'source'}
  if(entry.needsReconsent)return {latest,state:'approval'}
  if(!await canInstall(latest))return {latest,state:'available'}
  await run('update')
  const version=(await installed())?.version
  return {latest,state:version===latest?'updated':'pending'}
}
