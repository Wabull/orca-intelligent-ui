import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,mkdirSync,readdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {deploy} from './deploy.mjs'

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
    assert.equal(catalog.version,'4.1.0')
    assert.deepEqual(catalog.samples,['sun-shadow','break-even'])
    assert.equal(JSON.parse(readFileSync('orca-plugin.json','utf8')).contributes.settings[0].default,catalog.samples[0])
    for(const id of catalog.samples) assert((await methods.preview({id,sample:true})).ok)
    assert(!(await methods.preview({id:'../deploy',sample:true})).ok)
    const id='window',source=readFileSync('examples/window-overlap.jsx','utf8')
    assert((await methods.add({id,source})).ok)
    const preview=(await methods.preview({id})).value
    assert.equal(preview.page.initial.shift,2)
    assert(!(await methods.archive({id,source:'stale'})).ok)
    assert((await methods.archive({id,source:preview.source})).ok)
    assert.equal((await methods.catalog()).value.items.length,0)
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
    assert.equal(rows[2].content[0].text,'[]')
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
  const {default:activate}=await import('./plugin/worker.mjs')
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
