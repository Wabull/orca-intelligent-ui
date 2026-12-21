import test from 'node:test'
import assert from 'node:assert/strict'
import {updateOrca,cliPath,newer} from '../plugin/updates.mjs'
import activate from '../plugin/worker.mjs'
import {registerUpdates} from '../dsh/updates.mjs'

const url='https://github.com/lyh20073/orca-intelligent-ui'
const release=version=>async()=>({ok:true,json:async()=>({
  tag_name:'v'+version,assets:[{name:'Intelligent-UI-'+version+'.zip'}]
})})

test('Windows worker selects the bundled CLI instead of launching the desktop executable',()=>{
  const app='D:\\Orca App\\Orca.exe'
  const cli='D:\\Orca App\\resources\\bin\\orca.exe'
  assert.equal(cliPath('win32',app,''),cli)
  assert.equal(cliPath('win32',app,'orca.exe'),cli)
  assert.equal(cliPath('win32',app,'C:\\tools\\orca.exe'),'C:\\tools\\orca.exe')
  assert.equal(cliPath('linux','/opt/Orca/orca',''),'orca')
})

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
  const broken=async()=>{throw Error('cli')}
  assert.deepEqual(await updateOrca('4.9.0',()=>assert.fail(),broken,release('4.10.0')),
    {latest:'4.10.0',state:'cli'})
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
