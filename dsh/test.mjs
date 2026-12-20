import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync,mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {deploy,files} from '../deploy.mjs'
import {runInNewContext} from 'node:vm'
import './build.mjs'

const dist=new URL('../dist/dsh-intelligent-ui/',import.meta.url)
test('the first DSH index entry matches the installable bundle',()=>{
  const manifest=JSON.parse(readFileSync(new URL('package.json',dist),'utf8'))
  const index=JSON.parse(readFileSync(new URL('../dsh-index.json',import.meta.url),'utf8'))
  const [latest]=index.plugins.find(p=>p.name===manifest.name).versions
  assert.equal(latest.version,manifest.version)
  assert.deepEqual(latest.engines,manifest.engines)
})

test('host registers DSH-specific guidance and a loadable skill',async()=>{
  const host=await import(new URL('host.mjs',dist))
  let prompt,provider
  host.apply({systemPrompt:{section:s=>prompt=s,getSectionOrder:()=>9900},
    inject:(_,fn)=>fn({skills:{registerProvider:create=>provider=create()}})})
  assert.match(prompt.text,/```intelligent-ui/)
  const [skill]=await provider.list()
  assert.equal(skill.name,'dsh-intelligent-ui')
  const {content}=await provider.get(skill)
  assert.match(content,/图例与标注/)
  assert.match(content,/Restricted JSX quick reference/)
  assert(content.includes(fileURLToPath(new URL('library.mjs',dist))))
  assert.doesNotMatch(content,/::orca-visual|render\.mjs/)
})
test("use-case reference files are bundled with the DSH skill",()=>{
  const guide="references/use-cases/"
  const references=files.filter(file=>file.startsWith(guide))
  assert.equal(references.length,25)
  assert.match(readFileSync(new URL("SKILL.md",dist),"utf8"),/\]\(references\/use-cases\/README\.md\)/)
  for(const file of references) {
    const source=readFileSync(new URL("../intelligent-ui/"+file,import.meta.url),"utf8").replaceAll("\r\n","\n")
    assert.equal(readFileSync(new URL(file,dist),"utf8"),source)
  }
})
test('registered DSH fence renders ordinary guide replies with no Node globals',()=>{
  let entry,Figure,shown
  const root={replaceChildren(...nodes){shown=nodes.at(-1)}}
  const fences=new Map()
  const element=()=>({children:[],setAttribute(){},style:{},append(child){this.children.push(child)},addEventListener(){}})
  const react={useRef:()=>({current:{shadowRoot:root}}),useLayoutEffect:fn=>fn(),createElement:t=>t}
  const window={__ModuleLoader__:{load:e=>entry=e},addEventListener(){}}
  const document={createElement:element,addEventListener(){},title:'DSH'}
  runInNewContext(readFileSync(new URL('client.js',dist),'utf8'),{window,document,TextEncoder})
  assert.equal(entry.id,'dsh-intelligent-ui')
  const plugin=entry.factory(name=>{assert.equal(name,'react');return react})
  plugin.apply({slots:{inject:(name,fn)=>fn(),register:({name,key},f)=>{
    assert.equal(name,'conversation.chat.markdown.fence')
    assert.equal(key,'intelligent-ui')
    fences.set(key,f)
    Figure=f
  }}})
  assert.equal(Figure({streaming:true,code:'<UI'}),'span')
  Figure({code:'<UI title="T"><Text>ok</Text></UI>'})
  assert.equal(shown.textContent,undefined)
  assert.equal(document.title,'DSH')
  Figure({code:'<UI title="Linked"><State name="n" initial={1}/><Toggle bind="n" label="Show"/><Use id="metric" amount={n*2}/></UI>'})
  assert.equal(shown.textContent,undefined)
  const guideDir='references/use-cases/'
  const example=readFileSync(new URL(guideDir+'intents/compare-quotes.md',dist),'utf8')
  const jsx=example.match(/^```jsx\r?\n([\s\S]*?)^```/m)?.[1]
  assert(jsx,'Packaged quote example is missing')
  const reply='B costs 5 USD less. A arrives three days earlier.\n\n```intelligent-ui\n'+jsx+'```'
  const block=reply.match(/^```([a-z-]+)\r?\n([\s\S]*?)^```$/m)
  assert(block,'Reply has no visual fence')
  const handler=fences.get(block[1])
  assert.equal(typeof handler,'function','Reply fence has no registered handler')
  handler({code:block[2]})
  const figureText=node=>[node.textContent??'',...node.children.map(figureText)].filter(Boolean).join(' ')
  assert.match(figureText(shown),/Delivered cost for 10 units.*A, delivered \(USD\) 120.*B, delivered \(USD\) 115/)
  assert.doesNotMatch(figureText(shown),/<UI|图解未能显示/)
  const guide=readFileSync(new URL(guideDir+'README.md',dist),'utf8')
  assert.match(guide,/In DeepSeek Harness, use the registered `intelligent-ui` fence/)
  Figure({code:JSON.stringify({jsx:'<UI title="Snapshot"><Param name="n" value={2}/><Text>{n}</Text></UI>',params:{n:4}})})
  assert.equal(shown.textContent,undefined)
  Figure({code:'<UI title="T"><Row><Use id="heading" caption="Demo"/><Use id="metric" amount={3}/></Row></UI>'})
  assert.equal(shown.textContent,undefined)
  for(const code of ['<UI title="T"><Use id="../files"/></UI>','{"jsx":"<script/>"}','<UI title="T"><Text>{process.exit()}</Text></UI>','{"use":"../secret"}','{"use":"constructor"}','x'.repeat(131073)]){
    Figure({code})
    assert.match(shown.textContent,/图解未能显示/)
  }
})

test('offline basic pack, legacy aliases and shared personal templates stay separate',t=>{
  const home=mkdtempSync(join(tmpdir(),'iui-library-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  const env={...process.env,HOME:home,USERPROFILE:home}
  deploy(home)
  const orca=join(home,'.agents/skills/intelligent-ui/scripts/render.mjs')
  const dsh=fileURLToPath(new URL('library.mjs',dist))
  const run=(script,args,input)=>JSON.parse(execFileSync(process.execPath,[script,...args],{env,input,encoding:'utf8',stdio:'pipe'}))
  const basic=run(orca,['--list'])
  assert.deepEqual(run(dsh,['--list']),basic)
  assert(basic.every(x=>x.tier==='basic'&&Object.keys(x.example.params).length))
  assert(basic.some(x=>x.example.use==='interval-relation'))
  assert(basic.some(x=>x.example.use==='ratio-product'))
  for(const id of ['anchored-arcs','wave','sun-shadow','break-even'])
    assert(!basic.some(x=>x.example.use===id))
  const dir=join(home,'.agents/intelligent-ui/components')
  mkdirSync(dir,{recursive:true})
  const source=run(dsh,['--use','interval-relation']).jsx
  const old=readFileSync('test/fixtures/interval-relation.jsx','utf8')
  writeFileSync(join(dir,'window-overlap.jsx'),old)
  writeFileSync(join(dir,'area-ratio.jsx'),readFileSync('test/fixtures/ratio-product.jsx','utf8'))
  assert.deepEqual(run(orca,['--list']),basic)
  assert.equal(run(dsh,['--use','window-overlap']).jsx,source)
  assert.equal(run(dsh,['--use','area-ratio']).jsx,run(dsh,['--use','ratio-product']).jsx)
  assert.equal(run(dsh,['--save','copy'],source).tier,'basic')
  const personal=source.replace('区间关系','自建')
  assert.throws(()=>run(dsh,['--save','interval-relation'],personal))
  assert.equal(run(dsh,['--save','mine'],personal).tier,'advanced')
  assert.equal(run(orca,['--list','自建'])[0].example.use,'mine')
  assert.equal(run(orca,['--save','more'],source.replace('区间关系','另一个')).tier,'advanced')
  assert.equal(run(dsh,['--use','more']).params.width,4)
  writeFileSync(join(dir,'interval-relation.jsx'),personal)
  writeFileSync(join(dir,'window-overlap.jsx'),personal)
  assert.equal(run(dsh,['--use','window-overlap']).jsx,personal)
  assert.equal(run(dsh,['--use','interval-relation']).jsx,personal)
  assert.equal(run(dsh,['--use','basic:interval-relation']).jsx,source)
  assert.equal(run(orca,['--list','滑窗'])[0].example.use,'basic:interval-relation')
  assert.throws(()=>run(dsh,['--use','basic:../secret']))
  assert.equal(deploy(home),'Kept')
})
