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
  assert.match(read('dsh/SKILL.md'),/\]\(references\/use-cases\/README\.md\)/)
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
      const file = line.match(/^::orca-visual\{file="(ui-[a-f0-9-]+\.html)" title="[^"\\\r\n]{1,120}"\}$/)?.[1]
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
    tag,className:'',children:[],attributes:{},style:{setProperty(){}},
    getBoundingClientRect:()=>({width:0}),
    querySelectorAll(selector){return descendants(this).filter(node=>node.matches(selector))},
    append(child){this.children.push(child)},setAttribute(key,value){this.attributes[key]=String(value)},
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

test('known and unknown costs keep the currency',t=>{
  const costs = visibleText(renderIntent('separate-known-from-unknown',t).main)
  assert.match(costs,/Confirmed Materials cost: 95 USD/)
  assert.match(costs,/Unknown Delivery fee \(USD\) Delivered total cannot yet be computed/)
})

function renderedPrerequisites(main) {
  const svg = descendants(main).find(node=>node.tag==='svg' && node.attributes.role==='img')
  assert(svg,'Missing labeled graph in the rendered figure')
  const nodes = svg.children.filter(node=>node.tag==='text').map(node=>({
    x:Number(node.attributes.x),y:Number(node.attributes.y)-4,label:node.textContent,
  }))
  const distance = (node,x,y)=>Math.hypot(node.x-x,node.y-y)
  const nearest = (x,y)=>nodes.reduce((best,node)=>distance(node,x,y)<distance(best,x,y)?node:best).label
  const paths = svg.children.filter(node=>node.tag==='path' && node.attributes.fill==='none')
  const arrowheads = svg.children.filter(node=>node.tag==='path' && node.attributes.transform)
  assert.equal(arrowheads.length,paths.length)
  const edges = paths.map(path=>{
    const points = path.attributes.d.match(/^M([^ ]+) ([^L]+)L([^ ]+) (.+)$/)
    assert(points,'Missing explicit edge path: '+path.attributes.d)
    const [x,y,u,v] = points.slice(1).map(Number)
    return nearest(x,y)+' → '+nearest(u,v)
  })
  return {edges,listed:descendants(main).filter(node=>node.tag==='li').map(visibleText)}
}

test('explicit dependency graphs preserve every shared and asymmetric edge',t=>{
  const all = '<UI title="Shared prerequisites"><Graph label="Prerequisite edges" nodes="A|B|C|D" edges="1>3:required;1>4:required;2>3:required;2>4:required"/></UI>'
  const full = ['A → C','A → D','B → C','B → D']
  assert.deepEqual(renderedPrerequisites(mountFixture(standalonePage(all,t))),{
    edges:full,listed:full.map(edge=>edge+' · required'),
  })

  const asymmetric = renderIntent('find-dependencies',t).main
  const required = ['Approve content → Print packet','Approve content → Publish PDF','Confirm page count → Print packet']
  assert.deepEqual(renderedPrerequisites(asymmetric),{
    edges:required,listed:required.map(edge=>edge+' · required'),
  })
  assert.match(visibleText(asymmetric),/Check staff and equipment availability/)
})

test('English and Chinese figures use upstream metadata and labels while keeping explicit overrides',t=>{
  const words = [
    ['Seats','en','Booked','Available','Restore baseline',/Color shows the amount.*Reset/],
    ['座位','zh-CN','已预订','可预订','恢复基准',/实色表示本行标出的数量.*重置/],
  ]
  for(const [title,lang,filled,empty,reset,defaults] of words) {
    const bare = '<UI title="'+title+'"><Band label="'+title+'" value={2} max={4} cells={4}/><Reset/></UI>'
    assert.match(renderedText(bare,t),defaults)
    const source = '<UI title="'+title+'"><Legend><Key color={1} label="'+filled+
      '"/><Key mark="empty" label="'+empty+'"/></Legend><Band label="'+title+
      '" value={2} max={4} cells={4}/><Reset label="'+reset+'"/></UI>'
    const html = standalonePage(source,t)
    assert(html.includes('<html lang="'+lang+'">'))
    const text = visibleText(mountFixture(html))
    for(const label of [filled,empty,reset]) assert(text.includes(label),text)
    assert.doesNotMatch(text,/Color shows the amount|实色表示本行标出的数量|重置/)
  }
})
