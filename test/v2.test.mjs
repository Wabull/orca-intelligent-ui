import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync,readFileSync,readdirSync,writeFileSync,rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import { compile,render } from '../intelligent-ui/engine/compiler.mjs'
import { evaluate } from '../intelligent-ui/engine/expressions.mjs'
import { deploy } from '../deploy.mjs'

const read=path=>readFileSync(path,'utf8')
const ui=body=>'<UI title="Test">'+body+'</UI>'
test('examples and documented snippets compile to self-contained pages',()=>{
  const samples=readdirSync('examples').filter(f=>f.endsWith('.jsx')).map(f=>read('examples/'+f))
  const docs=read('intelligent-ui/references/jsx.md')
  for(const match of docs.matchAll(/```jsx\n([\s\S]*?)```/g)) samples.push(match[1])
  for (const file of ['examples/timing.md','intelligent-ui/references/reply.md']) {
    for (const match of read(file).matchAll(/```ui\r?\n([\s\S]*?)```/g)) samples.push(match[1])
  }
  assert(samples.length>=12)
  for(const source of samples) {
    const html=render(source)
    assert(Buffer.byteLength(html)<512000)
    assert.equal(html.match(/<script /g).length,1)
    assert.doesNotMatch(html,/\beval\(|\bFunction\(|\.innerHTML|<script src=|\bfetch\(/)
  }
})
test('diagram choices preserve bounds, connection semantics and numerical accuracy',()=>{
  for (const bad of [
    '<Flow from="a|b" to="c|d|e"/>','<Flow steps="start|"/>','<Flow steps="a|b" via="c"/>',
    '<Flow from="a" to="b|c" active={3}/>','<Band label="a" max={0} value={0}/>',
    '<Band label="a" max={3} value={1} cells={10000}/>','<Band label="a" max={3} value={4}/>'
  ]) assert.throws(()=>compile(ui(bad)))
  const {ui:tree,initial,derived}=compile(read('examples/relations.jsx'))
  for(const [k,v] of derived) initial[k]=evaluate(v,initial)
  assert.deepEqual(tree.children.filter(c=>c.tag==='Band').map(c=>evaluate(c.p.value,initial)),[2.309,1.908,1.626])
})
test('legend keys accept only labeled, bounded samples and percent is a flag',()=>{
  const key='<Key label="A" color={1}/>'
  const band='<Band label="A" value={5} max={44} cells={44} percent/>'
  const page=compile(ui('<Legend>'+key+'<Key label="B" mark="empty"/></Legend>'+band))
  assert.equal(page.ui.children[0].children[0].p.mark,'block')
  assert.equal(page.ui.children[1].p.percent,true)
  for(const invalid of [key,'<Legend/>','<Legend><Text>bad</Text></Legend>',band.replace('percent','percent={1}'),
    ...['','label="x" mark="bad"','label="x" opacity={-1}','label="x" color={6}','label="x" mark="empty" color={1}']
      .map(attrs=>'<Legend><Key '+attrs+'/></Legend>')]) assert.throws(()=>compile(ui(invalid)))
})
test('numeric dependencies, short circuit, rounding, invalid values',()=>{
  const {initial,derived}=compile(read('examples/break-even.jsx'))
  assert.equal(evaluate(derived[0][1],initial),30)
  assert.equal(evaluate(derived[0][1],{...initial,visits:5}),-30)
  const value=src=>evaluate(compile(ui('<Metric label="v" value={'+src+'}/>')).ui.children[0].p.value,initial)
  assert.equal(value('1===1 ? round(sin(pi/2)*5) : 1/0'),5)
  assert.equal(value('max(0,log10(1000))'),3)
  assert(Number.isNaN(value('sqrt(-1)')))
  assert(Number.isNaN(value('1/0')))
  assert(Number.isNaN(value('"a"+"b"')))
})
test('no unsafe JS, untrusted markup, malformed bindings, out-of-domain data or unbounded nesting',()=>{
  const bad=['<script/>','<Text onClick="x">Hi</Text>','<Text>{globalThis}</Text>',
    '<Text>{process.exit(1)}</Text>','<Text>{eval("1")}</Text>','<Text>{({}).constructor}</Text>',
    '<Text>{Math.sin(2)}</Text>','<Text>{a=1}</Text>','<Text>{(()=>1)()}</Text>',
    '<Let name="x" value={0}/>','<State name="constructor" initial={1}/>',
    '<Slider bind="a" label="x" min={0} max={1}/>','<State name="a" initial={0}/><Slider label="x" bind="a" min={0} max={1} step={0}/>',
    '<Plot xMin={0} xMax={5} yMin={1} yMax={10} logY><Series label="a" points={[[1,2],[5,0]]}/></Plot>',
    '<Box>'.repeat(18)+'<Reset/>'+'</Box>'.repeat(18),'<Text>'+('a'.repeat(131072))+'</Text>']
  for(const body of bad) assert.throws(()=>render(ui(body)))
  const html=render(ui('<Text>{"</script><img src=x onerror=alert(1)>"}</Text>'))
  assert(!html.includes('<img'))
  assert.equal(html.match(/<\/script>/g).length,1)
})
test('isolated install runs offline, keeps matching copy and rejects modified files',t=>{
  const home=mkdtempSync(join(tmpdir(),'orca-v2-test-'))
  t.after(()=>rmSync(home,{recursive:true}))
  assert.equal(deploy(home),'Installed V4')
  assert.equal(deploy(home),'Kept')
  const dir=join(home,'.agents','skills','intelligent-ui')
  const directive=execFileSync(process.execPath,[join(dir,'scripts','render.mjs'),'examples/wave.jsx'],{
    encoding:'utf8',env:{...process.env,ORCA_CHAT_SCRATCH_DIR:home}
  })
  assert.match(directive,/^::orca-visual/)
  assert.throws(()=>deploy(home,'--rollback'))
  const file=join(dir,'SKILL.md')
  writeFileSync(file,'local changes')
  assert.throws(()=>deploy(home,'--upgrade'),/Different installed/)
  assert.equal(read(file),'local changes')
})
