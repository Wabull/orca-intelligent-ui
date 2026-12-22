import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdirSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {runInNewContext} from 'node:vm'
import {checkOrcaUpdate,latestOrcaRelease,orcaUpdateHandler,autoCheckInterval,autoRetryInterval,cliPath,newer} from '../plugin/updates.mjs'
import activate from '../plugin/worker.mjs'
import {registerUpdates} from '../dsh/updates.mjs'

const url='https://github.com/lyh20073/orca-intelligent-ui'
const release=(version,changes={})=>async()=>({ok:true,json:async()=>({
  tag_name:'v'+version,draft:false,prerelease:false,
  assets:[{name:'Intelligent-UI-'+version+'.zip'}],...changes
})})
const api='https://api.github.com/repos/lyh20073/orca-intelligent-ui/releases/latest'
const web=url+'/releases/latest'
const target=url+'/releases/tag/v4.10.0'
const header=(key,value)=>({get:name=>name===key?value:null})
const redirect=location=>({status:302,headers:header('location',location)})

test('Windows worker selects the bundled CLI instead of launching the desktop executable',()=>{
  const app='D:\\Orca App\\Orca.exe'
  const cli='D:\\Orca App\\resources\\bin\\orca.exe'
  assert.equal(cliPath('win32',app,''),cli)
  assert.equal(cliPath('win32',app,'orca.exe'),cli)
  assert.equal(cliPath('win32',app,'C:\\tools\\orca.exe'),'C:\\tools\\orca.exe')
  assert.equal(cliPath('linux','/opt/Orca/orca',''),'orca')
})

test('Orca uses only the official stable release page on transport failure or rate limiting',async()=>{
  for(const outage of [
    ()=>({ok:true,json:async()=>{throw new DOMException('timeout','TimeoutError')}}),
    ()=>({ok:true,json:async()=>{throw TypeError('terminated')}}),
    ()=>{throw Error('network')},()=>({status:503}),()=>({status:429}),
    ()=>({status:403,headers:header('x-ratelimit-remaining','0')})
  ]){
    const calls=[]
    assert.deepEqual(await latestOrcaRelease(async (href,opts)=>{
      calls.push(href)
      assert.equal(opts.redirect,'manual')
      assert(opts.signal instanceof AbortSignal)
      return href===api?outage():redirect(target)
    }),{latest:'4.10.0',via:'web'})
    assert.deepEqual(calls,[api,web])
  }
  for(const bad of [
    'https://another.example/lyh20073/orca-intelligent-ui/releases/tag/v4.10.0',
    'https://github.com/attacker/orca-intelligent-ui/releases/tag/v4.10.0',
    target+'-rc.1',target+'?untrusted=1',target+'#fragment',url+'/releases/tag/v04.10.0',
    'https://creds@github.com/lyh20073/orca-intelligent-ui/releases/tag/v4.10.0',null
  ]){
    await assert.rejects(latestOrcaRelease(async href=>href===api?{status:503}:redirect(bad)),/release/)
  }
  for(const failure of [
    async()=>({status:403}),async()=>({status:404}),async()=>redirect(target),
    release('4.10.0',{draft:true}),release('4.10.0',{prerelease:true}),
    release('4.10.0-rc.1'),release('4.10.0',{assets:[]}),release('4.10.0',{assets:'foo'}),
    async()=>({ok:true,json:()=>{throw Error('malformed')}})
  ]){
    await assert.rejects(latestOrcaRelease(async href=>{
      assert.equal(href,api)
      return failure()
    }),/release/)
  }
  assert.deepEqual(await latestOrcaRelease(release('4.10.0')),{latest:'4.10.0',via:'api'})
})

test('Orca separates release failures without returning raw errors',async()=>{
  for(const [apiResult,reason] of [[{status:403},'releaseDenied'],[{status:429},'releaseLimit'],[{status:502},'releaseServer'],[{ok:true,json:()=>{throw SyntaxError()}},'releaseInvalid']]){
    await assert.rejects(latestOrcaRelease(async href=>href===api?apiResult:null),{message:reason})
  }
  await assert.rejects(latestOrcaRelease(async()=>{throw new DOMException('timeout','TimeoutError')}),{message:'releaseTimeout'})
  await assert.rejects(latestOrcaRelease(async()=>{throw TypeError('offline')}),{message:'releaseNetwork'})
})

test('Orca check reports safe, source-specific native paths without any install call',async()=>{
  const version='4.9.0'
  const entry={pluginKey:'lyh20073.intelligent-ui',version,source:{kind:'git',url}}
  let calls=0
  const run=async (...args)=>{
    assert.deepEqual(args,[])
    calls++
    return {plugins:[entry]}
  }
  const check=(number='4.10.0')=>checkOrcaUpdate(version,run,release(number))
  assert.equal((await check('4.8.0')).state,'current')
  assert.equal(calls,0)
  assert.deepEqual(await check(),{latest:'4.10.0',via:'api',state:'git'})
  for(const ref of ['main','f'.repeat(40),'v4.9.0']){
    entry.source.ref=ref
    assert.equal((await check()).state,'git')
  }
  entry.source={kind:'marketplace',authorRepository:url}
  assert.equal((await check()).state,'catalog')
  entry.needsReconsent=true
  assert.equal((await check()).state,'approval')
  entry.needsReconsent=false
  entry.version='4.10.0'
  assert.equal((await check()).state,'reload')
  entry.version=version
  entry.source.authorRepository='https://github.com/not-the-author/orca-intelligent-ui'
  assert.equal((await check()).state,'source')
  entry.source={kind:'local-path'}
  assert.equal((await check()).state,'source')
  const broken=async()=>{throw Error('unexpected internal diagnostic')}
  assert.deepEqual(await checkOrcaUpdate(version,broken,release('4.10.0')),
    {latest:'4.10.0',via:'api',state:'cli'})
})

test('Orca worker manual checks are read-only and independent of auto cooldown',async t=>{
  const methods={},settings={autoUpdate:false,lastAutoSuccess:Date.now()},writes=[]
  t.mock.method(globalThis,'fetch',async href=>{
    assert.equal(href,api)
    return release('4.8.0')()
  })
  activate({panels:{handle:(key,fn)=>methods[key]=fn},settings:{
    get:key=>settings[key],set:(...args)=>writes.push(args)
  }})
  for(const enabled of [false,true]){
    settings.autoUpdate=enabled
    assert.deepEqual(await methods.updates({action:'auto'}),{ok:true,value:null})
  }
  assert.equal(fetch.mock.callCount(),0)
  assert.deepEqual(await methods.updates({action:'check'}),{
    ok:true,value:{latest:'4.8.0',via:'api',state:'current'}
  })
  assert.equal(fetch.mock.callCount(),1)
  for(const action of ['install','other'])assert.deepEqual(await methods.updates({action}),{ok:false,error:'action'})
  assert.deepEqual(writes,[])
})

test('Orca auto check retries a failure after one hour and throttles normal checks for one day',async()=>{
  let now=1000000000,checks=0,mode='throw'
  const values={autoUpdate:true,lastAutoCheck:now-1000}
  const settings={get:key=>values[key],set:(key,value)=>{values[key]=value}}
  const check=async()=>{
    checks++
    if(mode==='throw')throw Error('release')
    return mode==='cli'?{via:'api',state:'cli'}:mode==='web'?{via:'web',state:'current'}:{via:'api',state:'catalog'}
  }
  const activateHandler=()=>orcaUpdateHandler(settings,'4.8.0',check,()=>now)
  let handle=activateHandler()
  const auto=()=>handle({action:'auto'})
  await assert.rejects(auto(),/release/)
  handle=activateHandler() // Persisted backoff survives closing and reopening the worker.
  now+=autoRetryInterval-1
  assert.equal(await auto(),null)
  assert.equal(checks,1)
  await assert.rejects(handle({action:'check'}),/release/)
  now++
  mode='cli'
  assert.equal((await auto()).state,'cli')
  assert.equal(values.lastAutoSuccess,undefined)
  now+=autoRetryInterval
  mode='web'
  assert.equal((await auto()).via,'web')
  assert.equal(values.lastAutoSuccess,undefined)
  now+=autoRetryInterval
  mode='ok'
  assert.equal((await auto()).state,'catalog')
  assert.equal(values.lastAutoSuccess,now)
  now+=autoCheckInterval-1
  assert.equal(await auto(),null)
  now++
  assert.equal((await auto()).state,'catalog')
  assert.equal(checks,6)
})

test('Orca serializes concurrent update checks and respects disabling while a check is in flight',async()=>{
  let finish,ready
  const entered=new Promise(resolve=>{ready=resolve})
  const values={autoUpdate:true}
  const handle=orcaUpdateHandler({get:k=>values[k],set:(k,v)=>{values[k]=v}},'4.8.0',
    ()=>new Promise(resolve=>{finish=resolve;ready()}))
  const first=handle({action:'auto'})
  await entered
  await assert.rejects(handle({action:'check'}),/busy/)
  values.autoUpdate=false
  finish({via:'api',state:'catalog'})
  assert.equal(await first,null)
  assert.equal(values.lastAutoSuccess,undefined)
})

test('Opening the catalog leaves older Skill and board settings intact with legacy auto opt-in',t=>{
  const home=mkdtempSync(join(tmpdir(),'intelligent-ui-updates-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  const scratch=join(home,'.agents','intelligent-ui')
  const skill=join(home,'.agents','skills','intelligent-ui')
  mkdirSync(join(scratch,'boards'),{recursive:true})
  mkdirSync(skill,{recursive:true})
  const prefs=join(scratch,'boards','settings.json')
  const local=join(skill,'package.json')
  const boardSettings='{"save":false,"kanso":false,"orca":false}'
  const skillMeta='{"version":"4.6.1"}'
  writeFileSync(prefs,boardSettings)
  writeFileSync(local,skillMeta)
  writeFileSync(join(scratch,'orca-downloads.json'),JSON.stringify({enabled:false,port:0,key:'f'.repeat(64)}))
  const worker=new URL('../plugin/worker.mjs',import.meta.url).href
  execFileSync(process.execPath,['--input-type=module','-e',`
    import assert from 'node:assert/strict'
    import activate from ${JSON.stringify(worker)}
    const methods={}
    activate({panels:{handle:(key,fn)=>methods[key]=fn},settings:{
      get:key=>{assert.equal(key,'autoSkill');return false}
    }})
    const result=await methods.catalog({lang:'en'})
    assert.equal(result.ok,true,result.error)
    assert.equal(result.value.version,'4.6.1')
    assert.equal(typeof methods.install,'function')
  `],{env:{...process.env,HOME:home,USERPROFILE:home},timeout:10000})
  assert.equal(readFileSync(prefs,'utf8'),boardSettings)
  assert.equal(readFileSync(local,'utf8'),skillMeta)
})

test('Orca panel Check opens reviewed paths only after an explicit click',async()=>{
  const html=readFileSync(new URL('../plugin/panel.html',import.meta.url),'utf8')
  const script=html.slice(html.indexOf('const updateMessages='),html.indexOf('async function preview(previous)'))
  assert(script.includes('checkUpdates'))
  const elements=new Map(),opened=[],copied=[],calls=[]
  const $=id=>{
    if(!elements.has(id))elements.set(id,{setAttribute(){},removeAttribute(){}})
    return elements.get(id)
  }
  runInNewContext(script,{$,t:(en)=>en,run:fn=>fn,orca:{shell:{openExternal:async href=>opened.push(href)}},
    navigator:{clipboard:{writeText:async text=>copied.push(text)}},
    request:async (method,data)=>{calls.push(method+':'+data.action);return {state:'git',via:'web',latest:'4.10.0'}}
  })
  await $('checkVersion').onclick()
  assert.deepEqual(calls,['updates:check'])
  assert.deepEqual(opened,[])
  assert.match($('updateResult').textContent,/GitHub 4.10.0/)
  assert.match($('updateChannel').textContent,/not verified/)
  assert.equal($('copyRelease').hidden,false)
  await $('copyRelease').onclick()
  await $('releaseNotes').onclick()
  assert.deepEqual(copied,[target])
  assert.deepEqual(opened,[target])
  assert.equal($('manualZip').hidden,true)
  await $('diagnose').onclick()
  const manifest=JSON.parse(readFileSync(new URL('../orca-plugin.json',import.meta.url),'utf8'))
  assert.equal(copied[1],'Intelligent UI '+manifest.version+' | git | web | 4.10.0')
})

test('DSH shows updates only in bundle details, confirms exact targets and limits automatic updates',async t=>{
  const values=new Map(),cleanup=[],updates=[]
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)}})
  globalThis.document={documentElement:{lang:'en'}}
  t.after(()=>{delete globalThis.localStorage;delete globalThis.document})
  const name='dsh-intelligent-ui',spec='git+'+url+'.git#'+'a'.repeat(40)
  const target={version:'4.3.1',update:true,compatibility:{compatible:true},install:{spec}}
  const entry={name,installation:{installedVersion:'4.3.0'},versions:[
    {...target,version:'5.0.0-rc.1'},{...target,version:'4.5.0',compatibility:{compatible:false}},target]}
  let Section,state,checks=0,indexes=['https://example.org/existing']
  const ok=value=>({ok:true,value})
  const ctx={
    slots:{inject:(_,f)=>f(),register:({name},f)=>{assert.equal(name,'plugins.detail.section');Section=f}},
    effect:f=>cleanup.push(f()),inject:(_,f)=>f(ctx),
    remote:{pluginMarket:{
      listIndexes:async()=>ok(indexes.map(url=>({url}))),setIndexes:async urls=>{indexes=urls;return ok()},
      search:async()=>{checks++;return ok({entries:[entry]})}
    },pluginManager:{updateBundle:async(...args)=>{updates.push(args);return ok({result:{application:'restart-required'}})}}}
  }
  t.after(()=>cleanup.forEach(f=>f()))
  const react={createElement:(tag,props,...children)=>({tag,props,children}),
    useState:f=>[state??f(),s=>state=s],useEffect:f=>{if(!state)cleanup.push(f())}}
  const bar={hidden:false},downloads={visible:true,bars:new Set([bar])}
  const mount=()=>registerUpdates(ctx,react,'4.3.0',downloads)
  mount()
  assert.equal(checks,0)
  const detail=(pkg=name,kind='bundle')=>Section({subject:{kind,pkg:{name:pkg,installed:true}}})
  assert.equal(detail('other'),null)
  assert.equal(detail(name,'row'),null)
  const flatten=node=>node?.tag?[node,...node.children.flatMap(flatten)]:[]
  const controls=()=>flatten(detail().tag())
  const click=label=>controls().find(el=>el.tag==='button' && el.children[0]===label).props.onClick()
  const check=()=>click(state?.state && state.state!=='idle'?'Check again':'Check for updates')
  await check()
  assert.equal(state.state,'index')
  const setIndexes=ctx.remote.pluginMarket.setIndexes
  ctx.remote.pluginMarket.setIndexes=async()=>({ok:false,error:{message:'denied'}})
  await click('Add this index')
  assert.equal(state.state,'failed')
  assert.equal(checks,0)
  ctx.remote.pluginMarket.setIndexes=setIndexes
  await check()
  await click('Add this index')
  assert.deepEqual(indexes,['https://example.org/existing','https://raw.githubusercontent.com/lyh20073/orca-intelligent-ui/main/dsh-index.json'])
  assert.equal(state.versions.length,2)
  click('Update')
  click('Cancel')
  assert.equal(updates.length,0)
  click('Update')
  target.install.spec=spec.replace(/a{40}$/,'b'.repeat(40))
  await click('Confirm update')
  assert.equal(updates.length,0)
  assert.equal(state.state,'available')
  click('Update')
  await click('Confirm update')
  assert.deepEqual(updates.pop(),[name,target.version,{spec:target.install.spec}])
  target.version='4.3.0'
  await check()
  assert.equal(state.state,'current')
  target.version='4.3.1'
  target.install.spec='git+https://example.org/other'
  await check()
  assert.equal(state.state,'failed')
  target.install.spec=spec
  target.update=false
  await check()
  assert.equal(state.state,'source')
  assert(state.migration.includes(spec))
  target.update=true
  const toggle=()=>controls().find(el=>el.props?.role==='switch').props
  assert(toggle().checked)
  for(const checked of [false,true]){
    toggle().onChange({target:{checked}})
    assert.equal(bar.hidden,!checked)
    assert.equal(toggle().checked,checked)
    assert.equal(values.get(name+':downloads'),checked?'on':'off')
  }
  controls().find(el=>el.tag==='input'&&!el.props.role).props.onChange({target:{checked:true}})
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(state.state,'restart')
  mount()
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(checks,7)
  assert.deepEqual(updates,[[name,'4.3.1',{spec}]])
})

test('Orca upgrades local previews in order and recognizes the final stable version',()=>{
  assert(newer('4.5.2-rc.2','4.5.2-rc.1'))
  assert(newer('4.5.2','4.5.2-rc.2'))
  assert(newer('4.5.3','4.5.2-rc.2'))
  assert(!newer('4.5.2-rc.2','4.5.2'))
  assert(!newer('4.5.1','4.5.2-rc.2'))
})
