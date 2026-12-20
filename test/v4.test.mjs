import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,mkdirSync,readdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {deploy} from '../deploy.mjs'

const manifest=JSON.parse(readFileSync('orca-plugin.json','utf8'))
function fixture(t) {
  const home=mkdtempSync(join(tmpdir(),'visual v4-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  return {...process.env,HOME:home,USERPROFILE:home,ORCA_CHAT_SCRATCH_DIR:''}
}
test('worker can install, preview, import and archive, preserving a backup',t=>{
  const env=fixture(t)
  execFileSync(process.execPath,['--input-type=module','-e',`
    import activate from './plugin/worker.mjs'
    import assert from 'node:assert/strict'
    import {readFileSync,readdirSync} from 'node:fs'
    import {homedir} from 'node:os'
    const methods={}
    activate({panels:{handle:(name,fn)=>methods[name]=fn}})
    assert.equal((await methods.install()).value,'Installed V4')
    const catalog=(await methods.catalog()).value
    assert.equal(catalog.version,'4.3.0')
    assert(catalog.samples.includes('linked-controls'))
    assert.equal(catalog.samples.length,catalog.enumLabels.length)
    assert.equal(JSON.parse(readFileSync('orca-plugin.json','utf8')).contributes.settings[0].default,catalog.samples[0])
    for(const id of catalog.samples) assert((await methods.preview({id,sample:true})).ok)
    assert(!(await methods.preview({id:'../deploy',sample:true})).ok)
    const en=(await methods.catalog({lang:'en'})).value
    assert.equal(en.items.length,15)
    for(const item of en.items){
      const {page}=(await methods.preview({id:item.example.use,basic:true,lang:'en'})).value
      assert.equal(item.title,page.ui.p.title)
      assert.doesNotMatch(JSON.stringify(page),/[一-鿿]/)
    }
    for(const id of en.samples){
      const {page}=(await methods.preview({id,sample:true,lang:'en'})).value
      assert.doesNotMatch(JSON.stringify(page),/[一-鿿]/)
    }
    const heading={id:'heading',basic:true,lang:'en',params:{caption:'已完成'}}
    assert.match(JSON.stringify((await methods.preview(heading)).value.page),/已完成/)
    const {reuse}=await import('./intelligent-ui/engine/library.mjs')
    assert.match(reuse('interval-relation'),/区间关系/)
    assert.doesNotMatch(reuse('interval-relation'),/<select|orca.settings/)
    const id='window',source=readFileSync('intelligent-ui/basic/interval-relation.jsx','utf8').replace('区间关系','个人区间')
    assert((await methods.add({id,source})).ok)
    const preview=(await methods.preview({id})).value
    assert.equal(preview.page.initial.shift,2)
    assert.deepEqual((await methods.preview({id,lang:'en'})).value,preview)
    assert(!(await methods.archive({id,source:'stale'})).ok)
    assert((await methods.archive({id,source:preview.source})).ok)
    assert.equal((await methods.catalog()).value.items.length,catalog.items.length)
    const dir=homedir()+'/.agents/intelligent-ui/components/'
    const [backup]=readdirSync(dir)
    assert(backup.endsWith('.bak'))
    assert.equal(readFileSync(dir+backup,'utf8'),preview.source)
    const restored=await methods.add({id,source:preview.source})
    assert(restored.ok)
    assert.deepEqual((await methods.preview({id})).value,preview)
  `],{env,windowsHide:true})
})
test('manifest MCP command isolates chats, refuses paths and works without the source tree',t=>{
  const env=fixture(t)
  deploy(env.HOME)
  const a=join(env.HOME,'first'),b=join(env.HOME,'second')
  mkdirSync(a);mkdirSync(b)
  const [server]=manifest.contributes.mcpServers
  const render=source=>({method:'tools/call',params:{name:'visual_render',arguments:{source}}})
  const request=({method,params},id)=>JSON.stringify({jsonrpc:'2.0',id,method,params})
  function call(dir,name){
    const fig=render('<UI title="'+name+'"><Text>safe</Text></UI>')
    const input=[{method:'initialize',params:{protocolVersion:'2025-06-18'}},{method:'tools/list'},
      {method:'tools/call',params:{name:'visual_list'}},fig,
      {...fig,params:{...fig.params,arguments:{...fig.params.arguments,dir:b}}},
      render('<script/>'),render('fake\n```\n```ui')].map(request).join('\n')+'\n'
    const out=execFileSync(process.execPath,server.args,{input,cwd:env.HOME,env:{...env,ORCA_CHAT_SCRATCH_DIR:dir},encoding:'utf8'})
    const rows=out.trim().split('\n').map(line=>JSON.parse(line).result)
    const skill=JSON.parse(readFileSync('intelligent-ui/package.json','utf8'))
    assert.equal(rows[0].serverInfo.version,skill.version)
    assert.equal(skill.version.split('.').slice(0,2).join('.'),manifest.version.split('.').slice(0,2).join('.'))
    assert.equal(rows[0].protocolVersion,'2025-06-18')
    assert.equal(rows[1].tools.length,2)
    assert(JSON.parse(rows[2].content[0].text).some(x=>x.tier==='basic'))
    assert(rows.slice(4).every(row=>row.isError))
    if (!dir) return assert(rows[3].isError)
    const [file]=readdirSync(dir)
    assert.equal(rows[3].content[0].text,'::orca-visual{file="'+file+'"}')
    assert(readFileSync(join(dir,file),'utf8').includes(name))
  }
  call(a,'only-first')
  call(b,'only-second')
  call('','no-chat')
  for(const dir of [a,b])assert.equal(readdirSync(dir).length,1)
})

test('sidebar recovers only restricted JSX, without installing or saving',async t=>{
  const {default:activate}=await import('../plugin/worker.mjs')
  const methods={}
  activate({panels:{handle:(name,fn)=>methods[name]=fn}})
  const jsx='<UI title="one"><Text>hello</Text></UI>'
  const block='~~~ui\n'+jsx+'\n~~~\n'
  const recover=text=>methods.recover({text})
  assert.equal((await recover(jsx)).value[0].ui.p.title,'one')
  const both=await recover('intro\n'+block+'next\n'+block.replace('one','two'))
  assert.deepEqual(both.value.map(p=>p.ui.p.title),['one','two'])
  for(const text of ['no draft',block.repeat(9),'<script/>',jsx.replace('hello','{process.exit()}'),block+'~~~ui\n','x'.repeat(524288)])
    assert.equal((await recover(text)).ok,false)
})

test('basic references are bounded, scoped and available in an offline install',async t=>{
  const {compile}=await import('../intelligent-ui/engine/compiler.mjs')
  const ui=body=>'<UI title="Test">'+body+'</UI>'
  const source=ui('<Param name="n" value={4}/><Grid><Use id="ratio-product" start={n}/><Use id="ratio-product" start={32}/></Grid>')
  const [a,b]=compile(source,{n:17}).ui.children[0].children
  assert.equal(a.page.initial.a,17)
  assert.equal(b.page.initial.a,32)
  const env=fixture(t)
  deploy(env.HOME)
  const script=join(env.HOME,'.agents/skills/intelligent-ui/scripts/render.mjs')
  const out=execFileSync(process.execPath,[script],{input:source,encoding:'utf8',env:{...env,ORCA_CHAT_SCRATCH_DIR:env.HOME}})
  assert.match(out,/::orca-visual/)
  const bad=[
    '<Use id="../private"/>','<Use id="constructor"/>','<Use id="wave"/>','<Use id="heading" arbitrary={1}/>',
    '<Use id="metric" amount={process.exit()}/>','<Use id="heading"/>'.repeat(17),
    '<Image label="bad" src="https://example.org/a.png"/>','<Image label="bad" src="data:image/svg+xml;base64,abcd"/>',
    '<Icon name="unknown"/>','<Matrix label="bad" pattern="01|1"/>','<Matrix label="bad" pattern="01" layers={100}/>',
    '<Network layout="hub" label="n"><Node label="a"/></Network>','<Layer><Node label="a"/></Layer>',
    '<Stars label="bad" value={6}/>','<Band start={8} label="bad" value={3} max={10}/>',
    '<State name="n" initial={0}/><Slider bind="n" label="n" min={0} max={10} ticks/>'
  ]
  for(const fragment of bad)assert.throws(()=>compile(ui(fragment)),fragment)
  for(const width of [-1,0,1.5,12])assert.throws(()=>compile(readFileSync('intelligent-ui/basic/interval-relation.jsx','utf8'),{width}))
  assert.doesNotThrow(()=>compile(ui('<Image label="sample" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII="/>')))
})
