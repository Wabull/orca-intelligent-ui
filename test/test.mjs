import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'

const demo = JSON.parse(readFileSync('demo.json','utf8'))
const scratch = mkdtempSync(join(tmpdir(),'orca-ui-test-'))
function run(spec, dir = scratch, args = []) {
  return spawnSync(process.execPath,['intelligent-ui/scripts/render.mjs',...args],{
    input:JSON.stringify(spec),encoding:'utf8',env:{...process.env,ORCA_CHAT_SCRATCH_DIR:dir}
  })
}
test.after(()=>rmSync(scratch,{recursive:true}))
test('chat emits unique directives, isolates text and accepts the entire demo',()=>{
  const text = '</p><script>alert("injected")</script>@@body@@'
  const names = new Set()
  for (const title of [demo.title,text]) {
    const result = run({...demo,title})
    assert.equal(result.status,0,result.stderr)
    const file = result.stdout.trim().match(/^::orca-visual\{file="([a-z0-9-]+\.html)" title="[^"\\\r\n]{1,120}"\}$/)[1]
    names.add(file)
    const html = readFileSync(join(scratch,file),'utf8')
    assert.equal(html.match(/<script>/g).length,1)
    assert(!html.includes(text))
    assert(html.includes('150 元'))
  }
  assert.equal(names.size,2)
})
test('Orca titles occupy one safe attribute and truncate at character boundaries',()=>{
  const title='标题 "A"\\B\n'+ 'x'.repeat(110)+'😀'.repeat(10)
  const result=run({...demo,title})
  assert.equal(result.status,0,result.stderr)
  const label=result.stdout.trim().match(/ title="([^"]+)"\}$/)[1]
  assert.match(label,/^标题 ＂A＂＼B x+…$/)
  assert.ok(label.length<=120)
  assert.equal(run({...demo,title:'\x7f'}).stdout.trim().endsWith('title="Intelligent UI"}'),true)
})
test('reject invalid data and oversized output without writing',()=>{
  const before = readdirSync(scratch)
  for (const block of [
    {plot:'x',x:['a','b'],series:{y:[1]}},
    {bars:{value:-1}}, {tabs:{a:['a'],b:['b']},at:2},
    {quiz:'?',options:['x','y'],answer:-1,why:'x'},
    {html:'bad'}, '&'.repeat(110000)
  ]) assert.notEqual(run({title:'t',body:[block]}).status,0)
  assert.deepEqual(readdirSync(scratch),before)
})
test('no scratch means text fallback unless a separate page is requested',()=>{
  assert.notEqual(run(demo,'').status,0)
  const result = run(demo,'',['--standalone'])
  assert.equal(result.status,0,result.stderr)
  const file = result.stdout.trim()
  assert.equal(dirname(dirname(file)),tmpdir())
  assert.match(file,/intelligent-ui-[\w-]+[\\/]ui-[\w-]+\.html$/)
  try { assert(readFileSync(file,'utf8').includes(demo.title)) }
  finally { rmSync(file); rmSync(dirname(file),{recursive:true}) }
})

function reply(input,...flags) {
  return spawnSync(process.execPath,['intelligent-ui/scripts/render.mjs','--reply',...flags],{
    input,encoding:'utf8',env:{...process.env,ORCA_CHAT_SCRATCH_DIR:scratch}
  })
}
test('reply keeps native prose, math, other fences and the order of distinct JSX / JSON figures',()=>{
  const prose=['问题 **甲**\r\n\r\n','\r\n\r\n解释 $x$\r\n```js\r\n42\r\n```\r\n\r\n','\r\n\r\n结论']
  const first='```ui\r\n<UI title="甲"><Text>第一幅</Text></UI>\r\n```'
  const second='~~~ui\r\n{"title":"乙","body":["第二幅"]}\r\n~~~'
  const result=reply(prose[0]+first+prose[1]+second+prose[2])
  assert.equal(result.status,0,result.stderr)
  const output=result.stdout.trimEnd()
  const directive=/^::orca-visual\{file="(ui-[a-z0-9-]+\.html)" title="[^"\\\r\n]{1,120}"\}$/gm
  const [one,two]=Array.from(output.matchAll(directive),m=>m[1])
  assert.notEqual(one,two)
  assert.equal(output.replace(directive,'<figure>'),prose.join('<figure>'))
  for(const [file,label] of [[one,'第一幅'],[two,'第二幅']]) {
    const html=readFileSync(join(scratch,file),'utf8')
    assert(html.includes(label))
    assert(!html.includes('解释 $x$'))
  }
})
test('review reminders stay out of the reply and do not block requested diagrams or tables',()=>{
  const block='```ui\n<UI title="图"><Flow steps="甲|乙"/></UI>\n```\n'
  const table='|甲|乙|\n|---|---|\n|1|2|\n\n'
  for (const tail of ['```text\n数据 -> 处理 -> 结果\n```','来源 ───→ 目标',table.repeat(2),table]) {
    const result=reply(block+tail)
    assert.equal(result.status,0,result.stderr)
    assert.equal(result.stderr.includes('Review visual coverage'),tail!==table)
    assert.equal(result.stdout.split('\n').slice(1).join('\n').trim(),tail.trim())
  }
})
test('validate all figures before writing, including the Orca eight-figure limit',()=>{
  const block='```ui\n<UI title="title"><Text>content</Text></UI>\n```\n'
  const before=readdirSync(scratch)
  for(const input of ['no visuals',block+'```ui\n',block+'```ui\n{}\n```',block.repeat(9),block+'::orca-visual{file="old.html"}'])
    assert.notEqual(reply(input).status,0)
  assert.deepEqual(readdirSync(scratch),before)
  assert.equal(reply(block.repeat(8)).status,0)
})

test('compact follow-ups emit fresh directives only and reject leftover UI before writing',()=>{
  const jsx='<UI title="test"><Text>ok</Text></UI>'
  const block='~~~ui\n'+jsx+'\n~~~\n'
  const draft='intro\n'+block+'explanation\n'+block
  const first=reply(draft,'--compact')
  const next=reply(draft,'--compact')
  const files=new Set()
  for(const result of [first,next]){
    assert.equal(result.status,0,result.stderr)
    const lines=result.stdout.trim().split('\n')
    assert.equal(lines.length,2)
    for(const line of lines){
      const file=line.match(/^::orca-visual\{file="(ui-[a-f0-9-]+\.html)" title="[^"\\\r\n]{1,120}"\}$/)?.[1]
      assert(file && readdirSync(scratch).includes(file))
      files.add(file)
    }
  }
  assert.equal(files.size,4)
  const before=readdirSync(scratch)
  for(const tail of [jsx,'  ~~~ui\n'+jsx+'\n  ~~~','~~~ui extra\n'+jsx+'\n~~~',first.stdout]){
    const result=reply(block+tail,'--compact')
    assert.notEqual(result.status,0)
    assert.equal(result.stdout,'')
  }
  assert.deepEqual(readdirSync(scratch),before)
  assert.equal(reply(block+'~~~~md\n'+block+'~~~~').status,0)
})

test('Orca browser downloads serve only this signed, unchanged figure',async t=>{
  const {serve,withDownloads}=await import('../intelligent-ui/scripts/chat-download.mjs')
  const {once}=await import('node:events')
  const chat='a'.repeat(32),dir=join(scratch,chat)
  mkdirSync(dir)
  const key='test-key',server=serve(scratch,key)
  t.after(()=>server.close())
  await once(server,'listening')
  const file='ui-01234567-89ab-4def-89ab-0123456789ab.html'
  const html=withDownloads('<script></script>',file,{key,chat,port:server.address().port})
  const base=html.match(/http:\/\/127\.0\.0\.1:\d+\/[a-f0-9]{32}\/ui-[a-f0-9-]+\.html\/[a-f0-9]{64}\//)[0]
  assert(!html.includes(key))
  writeFileSync(join(dir,file),html)
  for(const format of ['PNG','SVG'])assert.equal(await (await fetch(base+format)).text(),html)
  assert.equal((await fetch(base+'SVG',{method:'POST'})).status,404)
  assert.equal((await fetch(base+'HTML')).status,404)
  assert.equal((await fetch(base.replace(file,'other.html')+'PNG')).status,404)
  assert.equal((await fetch(base.replace(/[a-f0-9]{64}/,'0'.repeat(64))+'PNG')).status,404)
  const other='b'.repeat(32)
  mkdirSync(join(scratch,other))
  writeFileSync(join(scratch,other,file),html)
  assert.equal((await fetch(base.replace(chat,other)+'PNG')).status,404)
  writeFileSync(join(dir,file),html+'changed')
  assert.equal((await fetch(base+'PNG')).status,404)
})
