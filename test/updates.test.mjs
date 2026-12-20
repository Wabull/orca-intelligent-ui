import test from 'node:test'
import assert from 'node:assert/strict'
import {updateOrca} from '../plugin/updates.mjs'
import activate from '../plugin/worker.mjs'
import {registerUpdates} from '../dsh/updates.mjs'

const url='https://github.com/lyh20073/orca-intelligent-ui'
const release=version=>async()=>({ok:true,json:async()=>({
  tag_name:'v'+version,assets:[{name:'Intelligent-UI-'+version+'.zip'}]
})})

test('Orca checks stable versions numerically, respects source and approval, then verifies installation',async()=>{
  const entry={pluginKey:'lyh20073.intelligent-ui',version:'4.9.0',source:{kind:'git',url}}
  const calls=[]
  const run=async command=>{
    calls.push(command)
    if(command==='list')return {plugins:[entry]}
    assert.equal(command,'update')
    entry.version='4.10.0'
  }
  const check=(install,v='4.10.0')=>updateOrca('4.9.0',()=>install,run,release(v))
  await assert.rejects(check(true,'4.10.0-rc.1'),/release/)
  await assert.rejects(updateOrca('4.9.0',()=>true,run,async()=>({ok:false})),/release/)
  assert.equal((await check(true,'4.8.0')).state,'current')
  assert.deepEqual(calls,[])
  assert.equal((await check(false)).state,'available')
  entry.source.kind='local-path'
  assert.equal((await check(true)).state,'source')
  entry.source={kind:'marketplace',authorRepository:url}
  entry.needsReconsent=true
  assert.equal((await check(true)).state,'approval')
  entry.needsReconsent=false
  assert.equal((await check(true)).state,'updated')
  assert.deepEqual(calls,['list','list','list','list','update','list'])
})

test('Orca auto checks stay offline by default and during cooldown',async()=>{
  const methods={},settings={autoUpdate:false,lastAutoCheck:Date.now()}
  activate({panels:{handle:(key,fn)=>methods[key]=fn},settings:{get:key=>settings[key]}})
  for(const enabled of [false,true]){
    settings.autoUpdate=enabled
    assert.deepEqual(await methods.updates({action:'auto'}),{ok:true,value:null})
  }
  assert.equal((await methods.updates({action:'other'})).ok,false)
})

test('DSH uses its own update dialog, filters unsafe targets and runs opt-in updates once daily',async t=>{
  const values=new Map(),cleanup=[],updates=[]
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)}})
  globalThis.document={documentElement:{lang:'en'}}
  t.after(()=>{delete globalThis.localStorage;delete globalThis.document})
  const name='dsh-intelligent-ui',spec='git+'+url+'.git#'+'a'.repeat(40)
  const target={version:'4.3.1',update:true,compatibility:{compatible:true},install:{spec}}
  const entry={name,installation:{installedVersion:'4.3.0'},versions:[
    {...target,version:'5.0.0-rc.1'},{...target,version:'4.5.0',compatibility:{compatible:false}},target]}
  let Tab,state,checks=0,indexes=['https://example.org/existing']
  const ok=value=>({ok:true,value})
  const ctx={
    slots:{inject:(_,f)=>f(),register:({name},f)=>{assert.equal(name,'plugins.tab');Tab=f}},
    effect:f=>cleanup.push(f()),inject:(_,f)=>f(ctx),
    remote:{pluginMarket:{
      listIndexes:async()=>ok(indexes.map(url=>({url}))),setIndexes:async urls=>{indexes=urls;return ok()},
      search:async()=>{checks++;return ok({entries:[entry]})}
    },pluginManager:{updateBundle:async(...args)=>{updates.push(args);return ok({result:{application:'restart-required'}})}}}
  }
  t.after(()=>cleanup.forEach(f=>f()))
  const react={createElement:(tag,props,...children)=>({tag,props,children}),
    useState:f=>[state??f(),s=>state=s],useEffect:f=>{if(!state)cleanup.push(f())}}
  const mount=()=>registerUpdates(ctx,react,'4.3.0')
  mount()
  assert.equal(checks,0)
  const render=()=>Tab({update:data=>updates.push(data)}).children
  const check=()=>render()[3].children[0].props.onClick()
  await check()
  assert.equal(state.state,'index')
  const setIndexes=ctx.remote.pluginMarket.setIndexes
  ctx.remote.pluginMarket.setIndexes=async()=>({ok:false,error:{message:'denied'}})
  await render()[3].children[2].props.onClick()
  assert.equal(state.state,'failed')
  assert.equal(checks,0)
  ctx.remote.pluginMarket.setIndexes=setIndexes
  await check()
  await render()[3].children[2].props.onClick()
  assert.deepEqual(indexes,['https://example.org/existing','https://raw.githubusercontent.com/lyh20073/orca-intelligent-ui/main/dsh-index.json'])
  render()[3].children[1].props.onClick()
  assert.deepEqual(updates.pop(),{packageName:name,version:target.version,spec})
  entry.installation.installedVersion=target.version='4.3.0'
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
  render()[4].children[0].props.onChange({target:{checked:true}})
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(state.state,'restart')
  mount()
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(checks,5)
  assert.deepEqual(updates,[[name,'4.3.1',{spec}]])
})
