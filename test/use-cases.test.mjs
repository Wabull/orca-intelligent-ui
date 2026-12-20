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
      const file = line.match(/^::orca-visual\{file="(ui-[a-f0-9-]+\.html)"\}$/)?.[1]
      assert(file,line)
      assert.match(read(join(scratch,file)),/^<!doctype html>/)
    }
  }
})

function renderedText(source,t) {
  const path = execFileSync(process.execPath,[renderer,'--standalone'],{encoding:'utf8',input:source}).trim()
  assert.equal(dirname(dirname(path)),tmpdir())
  t.after(()=>rmSync(dirname(path),{recursive:true}))
  const makeElement = ()=>({
    className:'',children:[],style:{setProperty(){}},
    append(child){this.children.push(child)},setAttribute(){},
    get lastElementChild(){return this.children.at(-1)},
    matches(selector){return selector.split(',').some(part=>this.className.split(' ').includes(part.slice(1)))},
  })
  const main = makeElement()
  const script = read(path).match(/<script\b[^>]*>([\s\S]+)<\/script>/)?.[1]
  assert(script)
  runInNewContext(script,{
    document:{querySelector:()=>main,createElement:makeElement,addEventListener(){}},
    window:{addEventListener(){}},
  },{timeout:1000})
  const text = node=>[node.textContent??'',...node.children.map(text)].join(' ')
  return text(main)
}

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
    const text = renderedText(source,t)
    for(const label of [filled,empty,reset]) assert(text.includes(label),text)
    assert.doesNotMatch(text,/实色表示本行标出的数量|重置/)
  }
})
