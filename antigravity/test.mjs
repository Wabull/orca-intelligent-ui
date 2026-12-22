import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {readFileSync} from 'node:fs'
import './build.mjs'

const plugin=new URL('../dist/antigravity-intelligent-ui/',import.meta.url)
const initUI=['initialize',{protocolVersion:'2025-11-25',capabilities:{extensions:{'io.modelcontextprotocol/ui':{}}}}]
function run(requests,markers={}){
  const env={...process.env,ORCA_AGENT_SESSION_ID:'',ORCA_CHAT_SCRATCH_DIR:'',ORCA_STRUCTURED_SESSION:'',...markers}
  const {command,args}=JSON.parse(readFileSync(new URL('mcp_config.json',plugin))).mcpServers.figures
  assert.equal(command,'node')
  const input=requests.map(([method,params],id)=>JSON.stringify({jsonrpc:'2.0',id:method.startsWith('notifications/')?undefined:id,method,params})).join('\n')+'\n'
  const {status,stdout,stderr}=spawnSync(process.execPath,args.map(s=>s.replace('${PLUGIN_ROOT}',fileURLToPath(plugin))),{input,env,encoding:'utf8'})
  assert.equal(status,0,stderr)
  return stdout.trim().split('\n').map(line=>JSON.parse(line))
}
const render=source=>['tools/call',{name:'visual_render',arguments:{source,summary:'Check tickets and ID before leaving.'}}]

test('Antigravity discovers an inline resource with a plain-text fallback',()=>{
  const [init,tools,resource,figure,unknown]=run([
    initUI,
    ['notifications/initialized'],['tools/list'],['resources/read',{uri:'ui://intelligent-ui/figure.html'}],
    render('<UI title="Trip"><Use id="checklist" items="Tickets|ID"/></UI>'),
    ['resources/read',{uri:'file:///private'}]
  ])
  assert.ok(init.result.capabilities.resources)
  const tool=tools.result.tools.find(t=>t.name==='visual_render')
  const view=resource.result.contents[0]
  assert.equal(tool._meta.ui.resourceUri,view.uri)
  assert.equal(view.mimeType,'text/html;profile=mcp-app')
  assert.equal(view._meta.ui.prefersBorder,false)
  assert.match(view.text,/ui\/notifications\/tool-result/)
  assert.doesNotMatch(view.text,/::orca-visual|127\.0\.0\.1|<script src=/)
  assert.equal(figure.result.structuredContent.page.ui.children[0].page.ui.children[0].tag,'Checklist')
  assert.equal(figure.result.content[0].text,'Check tickets and ID before leaving.')
  assert.equal(unknown.error.code,-32602)
})

test('only bundled components and restricted JSX can be rendered',()=>{
  const [list]=run([['tools/call',{name:'visual_list'}]])
  const catalog=JSON.parse(list.result.content[0].text)
  assert.equal(catalog.length,34)
  assert(catalog.every(item=>!item.params))
  const [match]=run([['tools/call',{name:'visual_list',arguments:{query:'checklist'}}]])
  assert.equal(JSON.parse(match.result.content[0].text)[0].params.checked,'none')
  const [none]=run([['tools/call',{name:'visual_list',arguments:{query:'unknown'}}]])
  assert.deepEqual(JSON.parse(none.result.content[0].text),[])
  const bilingual=[
    ['Show me my workspace','workspace-checkup'],
    ['工作区','workspace-checkup'],
    ['overnight','workspace-automation-timeline'],
    ['返工','workspace-work-history'],
    ['context audit','workspace-context-audit'],
    ['权限','workspace-permission-map'],
    ['handoff','workspace-handoff-delays'],
    ['清理','workspace-cleanup'],
    ['last good','workspace-run-diff'],
    ['decision backlog','workspace-decision-backlog'],
    ['task tracker','task-tracker']
  ]
  const responses=run(bilingual.map(([query])=>['tools/call',{name:'visual_list',arguments:{query}}]))
  bilingual.forEach(([query,expected],i)=>{
    const hits=JSON.parse(responses[i].result.content[0].text)
    assert(hits.some(item=>item.id===expected),`Antigravity visual_list("${query}") missing ${expected}`)
  })
  for(const result of run([initUI,...catalog.map(({id})=>render('<UI title="Demo"><Use id="'+id+'"/></UI>'))]).slice(1))
    assert.ok(result.result.structuredContent.page)
  for(const result of run(['<script/>','<Use id="../private"/>','<Use id="personal-only"/>'].map(s=>render('<UI title="Test">'+s+'</UI>'))))
    assert.ok(result.result.isError)
})

test('Orca exposes no Antigravity tool, resource or direct call even to a UI client',()=>{
  for(const env of [{ORCA_CHAT_SCRATCH_DIR:'/chat'},{ORCA_AGENT_SESSION_ID:'abc'},{ORCA_STRUCTURED_SESSION:'1'}]){
    const [init,tools,resources,read,list,figure]=run([initUI,['tools/list'],['resources/list'],
      ['resources/read',{uri:'ui://intelligent-ui/figure.html'}],['tools/call',{name:'visual_list'}],
      render('<UI title="Trip"><Text>Tickets</Text></UI>')],env)
    assert.deepEqual(init.result.capabilities,{})
    assert.deepEqual(tools.result.tools,[])
    assert.deepEqual(resources.result.resources,[])
    for(const denied of [read,list,figure])assert.equal(denied.error.code,-32602)
  }
})

test('CLI receives the summary without sending the compiled tree',()=>{
  const [init,resources,figure]=run([['initialize',{capabilities:{}}],['resources/list'],
    render('<UI title="Trip"><Text>Tickets</Text></UI>')])
  assert.deepEqual(init.result.capabilities,{tools:{}})
  assert.deepEqual(resources.result.resources,[])
  assert.deepEqual(figure.result,{content:[{type:'text',text:'Check tickets and ID before leaving.'}]})
})
