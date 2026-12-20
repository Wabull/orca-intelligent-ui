import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {runInNewContext} from 'node:vm'
import {deploy,files} from '../deploy.mjs'

const root = 'references/use-cases/'
const guide = 'intelligent-ui/' + root
const read = file => readFileSync(file,'utf8')
const index = read(guide+'README.md')
const intents = [...index.matchAll(/\]\((intents\/[a-z-]+\.md)\)/g)].map(([,path])=>path)
const renderer = 'intelligent-ui/scripts/render.mjs'
const fence = String.fromCharCode(96).repeat(3)
const example = new RegExp('^'+fence+'jsx\\r?\\n([\\s\\S]*?)^'+fence,'m')

test('all documented intents resolve and ship in the Orca skill',t=>{
  assert.equal(intents.length,24)
  assert.equal(new Set(intents).size,intents.length)
  assert.match(read('intelligent-ui/SKILL.md'),/\]\(references\/use-cases\/README\.md\)/)
  assert.match(read('dsh/SKILL.md').split('## ')[0],/\]\(references\/use-cases\/README\.md\)/)
  const paths = ['README.md',...intents]
  assert.deepEqual(files.filter(path=>path.startsWith(root)).sort(),paths.map(path=>root+path).sort())
  const profile = mkdtempSync(join(tmpdir(),'iui-intent-install-'))
  t.after(()=>rmSync(profile,{recursive:true}))
  assert.equal(deploy(profile),'Installed V4')
  const installed = join(profile,'.agents','skills','intelligent-ui',root)
  for(const path of paths) {
    const content = read(guide+path)
    assert.equal(read(join(installed,path)),content)
    if(path==='README.md') continue
    assert.match(content,example)
    for(const [,target] of content.matchAll(/\]\(([a-z-]+\.md)\)/g)) {
      assert(intents.includes('intents/'+target),path+' links to missing '+target)
    }
  }
})

test('all use-case examples compile through the real Orca renderer',t=>{
  const scratch = mkdtempSync(join(tmpdir(),'iui-intent-render-'))
  t.after(()=>rmSync(scratch,{recursive:true}))
  for(let offset=0;offset<intents.length;offset+=8) {
    const batch = intents.slice(offset,offset+8)
    const input = batch.map(path=>{
      const figure = read(guide+path).match(example)?.[1]
      assert(figure,path)
      return path+'\n\n'+fence+'ui\n'+figure+fence+'\n'
    }).join('\n')
    const output = execFileSync(process.execPath,[renderer,'--reply','--compact'],{
      encoding:'utf8',input,env:{...process.env,ORCA_CHAT_SCRATCH_DIR:scratch},
    }).trim().split('\n')
    assert.equal(output.length,batch.length)
    for(const line of output) {
      const file = line.match(/^::orca-visual\{file="(ui-[a-f0-9-]+\.html)"\}$/)?.[1]
      assert(file,line)
      assert.match(read(join(scratch,file)),/^<!doctype html>/)
    }
  }
})

function standalonePage(source,t) {
  const path = execFileSync(process.execPath,[renderer,'--standalone'],{encoding:'utf8',input:source}).trim()
  assert.equal(dirname(dirname(path)),tmpdir())
  t.after(()=>rmSync(dirname(path),{recursive:true}))
  return read(path)
}

function mountFixture(html) {
  const makeElement = tag=>({
    tag,className:'',children:[],style:{setProperty(){}},
    getBoundingClientRect:()=>({width:0}),
    querySelectorAll(selector){return descendants(this).filter(node=>node.matches(selector))},
    append(child){this.children.push(child)},setAttribute(){},
    get lastElementChild(){return this.children.at(-1)},
    matches(selector){return selector.split(',').some(part=>this.className.split(' ').includes(part.slice(1)))},
  })
  const main = makeElement('main')
  const script = html.match(/<script\b[^>]*>([\s\S]+)<\/script>/)?.[1]
  assert(script)
  runInNewContext(script,{
    document:{querySelector:()=>main,createElement:makeElement,createElementNS:(_,tag)=>makeElement(tag),addEventListener(){}},
    ResizeObserver:class {observe(){} disconnect(){}},
    window:{addEventListener(){}},
  },{timeout:1000})
  return main
}

function descendants(node) {
  return node.children.flatMap(child=>[child,...descendants(child)])
}

function visibleText(node) {
  if(node.hidden) return ''
  const children = node.tag==='details' && !node.open ? node.children.filter(child=>child.tag==='summary') : node.children
  return [node.textContent??'',...children.map(visibleText)].join(' ').trim().replace(/\s+/g,' ')
}

function renderedText(source,t) {
  return visibleText(mountFixture(standalonePage(source,t)))
}

function renderIntent(id,t) {
  const source = read(guide+'intents/'+id+'.md').match(example)?.[1]
  assert(source,id)
  const html = standalonePage(source,t)
  return {html,main:mountFixture(html)}
}

test('scenario outcomes are all in the initial view with optional assumptions folded',t=>{
  const {main} = renderIntent('try-scenarios',t)
  const text = visibleText(main)
  for(const outcome of ['Consolidated total 48 USD','Baseline total 60 USD','Rush total 90 USD']) {
    assert(text.includes(outcome),text)
  }
  assert.doesNotMatch(text,/24 USD|30 USD|45 USD/)
})

test('process order and the three-node hub reflect the documented relationships',t=>{
  const process = renderIntent('explain-a-process',t)
  const steps = descendants(process.main).filter(node=>node.tag==='li').map(visibleText)
  assert.deepEqual(steps,['Collect readings','Check units','Sum readings','Publish report'])
  assert.doesNotMatch(visibleText(process.main),/left to right/)
  assert.match(process.html,/@container \(max-width:520px\)[\s\S]*?flex-direction:column/)

  const hub = renderIntent('map-relationships',t)
  const network = descendants(hub.main).find(node=>node.className==='network hub')
  assert(network)
  const [links,left,center,right] = network.children
  assert.deepEqual(links.children.map(node=>node.tag),['path','path'])
  assert.deepEqual([left,center,right].map(visibleText),['North sensor','Hub','South sensor'])
})

test('known and unknown costs keep the currency and dependency wording preserves uncertainty',t=>{
  const costs = visibleText(renderIntent('separate-known-from-unknown',t).main)
  assert.match(costs,/Confirmed Materials cost: 95 USD/)
  assert.match(costs,/Unknown Delivery fee \(USD\) Delivered total cannot yet be computed/)
  const dependencies = renderIntent('find-dependencies',t).main
  const flow = descendants(dependencies).find(node=>node.className==='flow')
  assert(flow)
  assert.deepEqual(flow.children.filter(node=>node.className==='nodes').map(visibleText),
    ['Approve content Confirm page count','Start print run'])
  assert.match(visibleText(dependencies),/Neither task depends on the other.*Check staff and equipment availability/)
})

test('explicit figure labels preserve English and Chinese; unlabeled controls keep the existing defaults',t=>{
  const bare = '<Band label="Seats" value={2} max={4} cells={4}/><Reset/>'
  assert.match(renderedText('<UI title="Seats">'+bare+'</UI>',t),/实色表示本行标出的数量.*重置/)
  const words = [
    ['Seats','Booked','Available','Restore baseline'],
    ['座位','已预订','可预订','恢复基准'],
  ]
  for(const [title,filled,empty,reset] of words) {
    const source = '<UI title="'+title+'"><Legend><Key color={1} label="'+filled+
      '"/><Key mark="empty" label="'+empty+'"/></Legend><Band label="'+title+
      '" value={2} max={4} cells={4}/><Reset label="'+reset+'"/></UI>'
    const html = standalonePage(source,t)
    assert.match(html,/<html lang="zh-CN">/)
    const text = visibleText(mountFixture(html))
    for(const label of [filled,empty,reset]) assert(text.includes(label),text)
    assert.doesNotMatch(text,/实色表示本行标出的数量|重置/)
  }
})
