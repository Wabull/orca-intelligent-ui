import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync,spawn,spawnSync} from 'node:child_process'
import {createInterface} from 'node:readline'
import {mkdtempSync,mkdirSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {deploy} from '../deploy.mjs'

const manifest=JSON.parse(readFileSync('orca-plugin.json'))
const [server]=manifest.contributes.mcpServers
const init=name=>['initialize',{clientInfo:{name},capabilities:{}}]
const extension=mimeTypes=>['initialize',{capabilities:{extensions:{'io.modelcontextprotocol/ui':{mimeTypes}}}}]
const render=source=>['tools/call',{name:'visual_render',arguments:{source}}]
const uri='ui://intelligent-ui/orca/figure.html'
const source='<UI title="Trip"><Use id="checklist" items="Ticket|ID"/></UI>'

function fixture(t,native=false){
  const home=mkdtempSync(join(tmpdir(),'iui-app-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const dir=join(home,'chat')
  mkdirSync(dir)
  function run(messages,scratch='',plugin=true){
    const input=messages.map(([method,params],id)=>JSON.stringify({jsonrpc:'2.0',id,method,params})).join('\n')+'\n'
    const env={...process.env,HOME:home,USERPROFILE:home,ORCA_CHAT_SCRATCH_DIR:scratch,
      INTELLIGENT_UI_NATIVE_CARDS:native?'1':'',INTELLIGENT_UI_ORCA:'',...plugin?server.env:{}}
    return execFileSync(process.execPath,server.args,{input,encoding:'utf8',cwd:home,env,windowsHide:true})
      .trim().split('\n').map(line=>JSON.parse(line))
  }
  return {home,dir,run}
}

test('Orca defaults to separate inline figures even for app-capable clients',t=>{
  const {dir,run}=fixture(t)
  for(const hello of [init('codex-mcp-client'),init('claude-code'),init('claude-ai'),extension()]){
    const [start,tools,resources,a,b]=run([hello,['tools/list'],['resources/list'],render(source),render(source.replace('Trip','Return'))],dir)
    assert.deepEqual(start.result.capabilities,{tools:{}})
    assert.equal(tools.result.tools[1]._meta,undefined)
    assert.deepEqual(resources.result.resources,[])
    assert.match(a.result.content[0].text,/^::orca-visual.*title="Trip"/)
    assert.match(b.result.content[0].text,/^::orca-visual.*title="Return"/)
    assert.deepEqual(run([hello,['tools/list']])[1].result.tools,[])
  }
  assert.equal(readdirSync(dir).length,8)
})

test('Orca tracker preferences persist and reach CLI, an active MCP, and sidebar drafts',async t=>{
  const {home,dir,run}=fixture(t,true)
  const env={...process.env,HOME:home,USERPROFILE:home,ORCA_CHAT_SCRATCH_DIR:dir,INTELLIGENT_UI_NATIVE_CARDS:'1'}
  const settings=join(home,'.agents','intelligent-ui')
  mkdirSync(settings,{recursive:true})
  const config=join(settings,'orca-preferences.json')
  const execute=(script,args,input)=>spawnSync(process.execPath,[script,...args],{input,env,encoding:'utf8',windowsHide:true})
  const renderer='intelligent-ui/scripts/render.mjs'
  const child=spawn(process.execPath,server.args,{env,windowsHide:true})
  const responses=createInterface({input:child.stdout})
  t.after(()=>{
    responses.close()
    child.stdin.destroy()
    child.stdout.destroy()
    child.stderr.destroy()
    child.kill()
  })
  const lines=responses[Symbol.asyncIterator]()
  let id=0
  const rpc=async ([method,params])=>{
    child.stdin.write(JSON.stringify({jsonrpc:'2.0',id:++id,method,params})+'\n')
    return JSON.parse((await lines.next()).value).result
  }
  await rpc(extension())
  const catalog=['tools/call',{name:'visual_list',arguments:{}}]
  assert.equal(JSON.parse((await rpc(catalog)).content[0].text).length,34)
  const check=`
    import assert from 'node:assert/strict'
    import {mkdirSync,writeFileSync,readFileSync,readdirSync,rmdirSync} from 'node:fs'
    import {readPreferences as read,writePreferences as write} from './intelligent-ui/scripts/orca-preferences.mjs'
    import activate from './plugin/worker.mjs'
    const handlers={}
    activate({panels:{handle:(name,fn)=>{handlers[name]=fn}}})
    const path=process.env.TEST_PREFERENCES
    assert.deepEqual(read().values,{singleTaskTracker:true,teamTaskTracker:true})
    writeFileSync(path,'{"singleTaskTracker":false}')
    assert.deepEqual(read().values,{singleTaskTracker:false,teamTaskTracker:true})
    write({key:'singleTaskTracker',value:true,revision:read().revision})
    const first=read().revision
    write({key:'singleTaskTracker',value:false,revision:first})
    assert.equal((await handlers.preview({id:'task-tracker',basic:true})).ok,false)
    assert.equal((await handlers.preview({id:'team-tracker',basic:true})).ok,true)
    assert.equal((await handlers.catalog({})).value.items.length,33)
    assert.throws(()=>write({key:'teamTaskTracker',value:false,revision:first}),/changed/)
    const current=read()
    mkdirSync(path+'.lock')
    assert.throws(()=>write({key:'teamTaskTracker',value:false,revision:current.revision}),/being saved/)
    assert.deepEqual(read(),current)
    rmdirSync(path+'.lock')
    write({key:'teamTaskTracker',value:false,revision:current.revision})
    const draft='<UI title="Draft"><Use id="team-tracker"/></UI>'
    assert.match((await handlers.recover({text:draft})).error,/Team task tracker is disabled/)
    assert.match((await handlers.add({id:'draft',source:draft})).error,/Team task tracker is disabled/)
    assert.equal((await handlers.catalog({})).value.items.length,32)
    writeFileSync(path,'{"singleTaskTracker":false,"teamTaskTracker":42}')
    assert.deepEqual(read().values,{singleTaskTracker:false,teamTaskTracker:false})
    writeFileSync(path,'{"teamTaskTracker":42}')
    assert.deepEqual(read().values,{singleTaskTracker:true,teamTaskTracker:false})
    assert.throws(()=>write({key:'teamTaskTracker',value:true,revision:read().revision}),/repair/)
    write({reset:true,revision:read().revision})
    assert(readdirSync(path.replace(/[\\\\/][^\\\\/]+$/,'')).some(n=>n.endsWith('.bak')))
    assert.deepEqual(read().values,{singleTaskTracker:true,teamTaskTracker:true})
    write({key:'teamTaskTracker',value:false,revision:read().revision})
  `
  const checked=spawnSync(process.execPath,['--input-type=module','-'],{input:check,env:{...env,TEST_PREFERENCES:config},encoding:'utf8'})
  assert.equal(checked.status,0,checked.stderr)
  assert.equal(JSON.parse((await rpc(catalog)).content[0].text).length,33)
  const team=JSON.stringify({use:'basic:team-tracker'})
  assert.match((await rpc(render(team))).content[0].text,/Team task tracker is disabled/)
  assert.match(run([init('ordinary'),render(team)],dir,false)[1].result.content[0].text,/Team task tracker is disabled/)
  const history=execute(renderer,[],source)
  assert.equal(history.status,0,history.stderr)
  const previous=readdirSync(dir)
  const fence='\x60\x60\x60'
  const reply=[source,team].map(input=>fence+'ui\n'+input+'\n'+fence).join('\n')
  const batch=execute(renderer,['--reply'],reply)
  assert.equal(batch.status,1)
  assert.match(batch.stderr,/Figure 2: .*Team task tracker is disabled/)
  assert.deepEqual(readdirSync(dir),previous)
  mkdirSync(join(settings,'components'))
  writeFileSync(join(settings,'components','team-tracker.jsx'),'<UI title={title}><Param name="title" value="Personal"/><Text>Local</Text></UI>')
  assert.equal(execute(renderer,[],JSON.stringify({use:'team-tracker'})).status,0)
  writeFileSync(config,'{"singleTaskTracker":false,"teamTaskTracker":false}')
  assert.equal(JSON.parse(execute(renderer,['--list','','basic']).stdout).length,32)
  assert.equal(JSON.parse((await rpc(catalog)).content[0].text).length,33)
  writeFileSync(config,'{')
  const corrupt=execute(renderer,['--list','','basic'])
  assert.match(corrupt.stderr,/need repair/)
  assert.equal(JSON.parse(corrupt.stdout).length,32)
  assert(readFileSync(join(dir,previous[0]),'utf8').includes('"title":"Trip"'))
})

test('Orca negotiates one app per connection without requiring a shared scratch folder',t=>{
  const {home,dir,run}=fixture(t,true)
  assert.equal(manifest.contributes.mcpServers.length,1)
  for(const hello of [init('codex-mcp-client'),init('claude-code'),extension(),extension(['text/html;profile=mcp-app'])]){
    const [start,tools,resources,view,figure,template,invalid,extra,path]=run([hello,['tools/list'],['resources/list'],
      ['resources/read',{uri}],render(source),render('{"use":"checklist","params":{"items":"A|B"}}'),
      render('<script/>'),render('{"use":"checklist","extra":true}'),['resources/read',{uri:'file:///private'}]])
    assert.ok(start.result.capabilities.resources)
    assert.equal(start.result.serverInfo.version,manifest.version)
    assert.deepEqual(tools.result.tools.map(x=>x.name),['visual_list','visual_render'])
    assert.equal(tools.result.tools[1]._meta.ui.resourceUri,uri)
    assert.equal(resources.result.resources[0].uri,uri)
    const [doc]=view.result.contents
    assert.equal(doc.mimeType,'text/html;profile=mcp-app')
    assert.equal(doc._meta.ui.prefersBorder,false)
    assert.match(doc.text,/ui\/download-file/)
    assert.doesNotMatch(doc.text,/127\.0\.0\.1|::orca-visual|<script src=/)
    assert.equal(figure.result.structuredContent.page.ui.children[0].page.ui.children[0].tag,'Checklist')
    assert.equal(template.result.structuredContent.page.ui.children[0].p.items.length,2)
    assert.equal(figure.result.structuredContent.downloads,true)
    assert.doesNotMatch(figure.result.content[0].text,/::orca-visual|\.html|<UI/)
    assert(invalid.result.isError && extra.result.isError)
    assert.equal(path.error.code,-32602)
  }
  const prefs=join(home,'.agents','intelligent-ui')
  mkdirSync(prefs,{recursive:true})
  writeFileSync(join(prefs,'orca-downloads.json'),'{"enabled":false}')
  const [,figure]=run([extension(),render(source)],dir)
  assert.equal(figure.result.structuredContent.downloads,false)
  assert.deepEqual(readdirSync(dir),[])
})

test('native reports keep every section and treat text as literal data',t=>{
  const {run}=fixture(t,true)
  const payload='</Text><script>alert("unsafe")</script>{x}'
  const report=body=>render(JSON.stringify({title:'Brief',source:'Source',body}))
  const [,card,...invalid]=run([extension(),report([{tabs:{
    Local:[payload,{metrics:{Rate:'3.00%'}}],World:[{fold:'Details',body:['Context']}],Other:['Update']
  },at:1}]),report([{tabs:{A:['a'],B:['b']},at:2}]),report([{metrics:{a:1}}]),
    report([{tabs:{A:['a'],B:['b']},slider:'lost'}]),report([{html:payload}])])
  const {ui}=card.result.structuredContent.page
  const [tabs]=ui.children
  assert.equal(ui.p.source,'Source')
  assert.equal(tabs.children.length,3)
  assert.equal(tabs.p.initial,1)
  assert.equal(tabs.children[0].children[0].children[0],payload)
  assert.equal(tabs.children[0].children[1].children[0].p.value,'3.00%')
  assert.equal(tabs.children[1].children[0].tag,'Fold')
  assert(invalid.every(x=>x.result.isError))
})

test('unknown clients fall back locally, never infer chat paths or inherit native capability',t=>{
  const {dir,run}=fixture(t,true)
  for(const hello of [init('other'),extension(['application/json'])]){
    const [,tools,view,fig]=run([hello,['tools/list'],['resources/read',{uri}],render(source)],dir)
    assert.equal(tools.result.tools[1]._meta,undefined)
    assert.equal(view.error.code,-32602)
    assert.match(fig.result.content[0].text,/^::orca-visual/)
  }
  assert.equal(readdirSync(dir).length,2)
  for(const [hello,plugin] of [[init('codex-mcp-client'),false],[extension(),false],[init('other'),true]]){
    const [,tools,fig]=run([hello,['tools/list'],render(source)],'',plugin)
    assert.deepEqual(tools.result.tools,[])
    assert.equal(fig.result.isError,true)
  }
})
