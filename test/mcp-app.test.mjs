import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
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
