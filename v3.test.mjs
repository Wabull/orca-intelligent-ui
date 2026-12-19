import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,readdirSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {spawnSync} from 'node:child_process'
import {compile,render} from './intelligent-ui/engine/compiler.mjs'
import {evaluate} from './intelligent-ui/engine/expressions.mjs'
import {deploy} from './deploy.mjs'

const read=path=>readFileSync(path,'utf8')
const example=read('examples/window-overlap.jsx')
test('parameters, repeated geometry and state work together without leaking the index',()=>{
  const {ui,initial}=compile(example,{width:3,step:5,unit:'页'})
  assert.equal(initial.shift,5)
  const rects=ui.children[0].children.filter(item=>item.tag==='Rect')
  assert.equal(rects.length,42)
  assert.deepEqual(rects.slice(27,30).map(item=>evaluate(item.p.x,initial)),[185,210,235])
  assert.equal(ui.children[1].p.unit,'页')
  assert.equal(ui.children[1].p.max,9)
  assert(!('i' in initial))
  for(const params of [{width:-1},{width:0},{width:2.5},{width:12},{step:9},{step:'2'},{unit:{}},{missing:0},null])
    assert.throws(()=>compile(example,params))
  const text='</script><script>alert("untrusted")</script>'
  const html=render(example,{unit:text})
  assert(!html.includes(text))
  assert.equal(html.match(/<script /g).length,1)
})
test('validate indices, controls, template declarations and expanded size',()=>{
  const dot='<Dot x={i} y={0} r={1} repeat={10}/>'
  for (const bad of [
    dot.replace('10','129'),dot.replace('10','0'),dot.repeat(41),dot+'<Label x={i} y={1} text="leak"/>',
    dot.replace('10','process.exit(1)'),dot.replace('10','i'),dot.replace('10','"2"')
  ]) assert.throws(()=>compile('<UI title="T"><Diagram label="D" width={40} height={20}>'+bad+'</Diagram></UI>'))
  for (const bad of [
    example.replace('bindX','bindZ'),example.replace('bindX','bindY="shift" bindX'),
    example.replace('bindX="shift"','bindY="missing"'),example.replace('name="width"','name="constructor"'),
    example.replace('name="step"','name="unit"'),example.replace('value={4}','value={process.exit(0)}')
  ]) assert.throws(()=>compile(bad))
})
test('a second installation can discover and reuse a local template without copying chat inputs',t=>{
  const home=mkdtempSync(join(tmpdir(),'orca-v3-'))
  t.after(()=>rmSync(home,{recursive:true}))
  const env={...process.env,HOME:home,USERPROFILE:home,ORCA_CHAT_SCRATCH_DIR:home}
  const dir=join(home,'.agents','intelligent-ui','components')
  let script='intelligent-ui/scripts/render.mjs'
  const run=(args,input='',ok=true)=>{
    const r=spawnSync(process.execPath,[script,...args],{env,input,encoding:'utf8'})
    assert.equal(r.status===0,ok,r.stderr||r.stdout)
    return r.stdout.trim()
  }
  assert.equal(run(['--list']),'[]')
  for(const id of ['..','nul','../other','bad name','x:stream','com1'])
    run(['--save',id],example,false)
  for(const input of ['<UI title="T"><Text>No params</Text></UI>',example.replace('滑窗','https://example.org/'),
    example.replace('滑窗','a@b'),example.replace('滑窗','C:\\Users\\name'),example+'<script/>'])
    run(['--save','unsafe'],input,false)
  assert.equal(JSON.parse(run(['--save','windows'],example)).status,'saved')
  assert.equal(JSON.parse(run(['--save','alias'],example)).use,'windows')
  run(['--save','windows'],example.replace('滑窗','不同'),false)
  assert.equal(deploy(home),'Installed V4')
  script=join(home,'.agents','skills','intelligent-ui','scripts','render.mjs')
  assert.equal(run(['--list','unknown']),'[]')
  const [{example:spec}]=JSON.parse(run(['--list','重叠']))
  assert.deepEqual(spec,{use:'windows',params:{width:4,step:2,unit:'块'}})
  const draft=params=>'正文\n```ui\n'+JSON.stringify({...spec,params})+'\n```\n结论'
  const msg=run(['--reply'],draft({width:3,unit:'仅本次传入'}))
  const file=msg.match(/^正文\n::orca-visual\{file="([^"]+)"\}\n结论$/)[1]
  assert.match(read(join(home,file)),/仅本次传入/)
  run(['--reply'],draft({unit:'页'})+'\n'+draft({width:23}),false)
  run([],JSON.stringify({use:'../windows'}),false)
  assert.equal(readdirSync(home).filter(f=>f.endsWith('.html')).length,1)
  assert.deepEqual(readdirSync(dir),['windows.jsx'])
  assert.equal(read(join(dir,'windows.jsx')),example.trim().replaceAll('\r\n','\n'))
  assert.equal(deploy(home),'Kept')
})
