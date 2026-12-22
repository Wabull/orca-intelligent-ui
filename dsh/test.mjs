import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync,mkdirSync,writeFileSync,cpSync,unlinkSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath,pathToFileURL} from 'node:url'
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

function registerHost(host) {
  let prompt,provider
  host.apply({systemPrompt:{section:s=>prompt=s,getSectionOrder:()=>9900},
    inject:(services,fn)=>{
      assert.deepEqual(services,['skills'])
      fn({skills:{registerProvider:create=>provider=create()}})
    }})
  return {prompt,provider}
}

test('host registers DSH-specific guidance and a loadable skill',async()=>{
  const host=await import(new URL('host.mjs',dist))
  const {prompt,provider}=registerHost(host)
  assert.match(prompt.text,/```intelligent-ui/)
  const [skill]=await provider.list()
  assert.equal(skill.name,'dsh-intelligent-ui')
  const {content}=await provider.get(skill.locator)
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
function registerClient(bundle) {
  let entry,shown
  const root={replaceChildren(...nodes){shown=nodes.at(-1)}}
  const fences=new Map()
  const element=()=>({children:[],querySelectorAll(){return []},
    querySelector(selector){return this.children.find(el=>'.'+el.className===selector)},setAttribute(){},style:{},append(child){this.children.push(child)},addEventListener(){}})
  const react={useRef:()=>({current:{shadowRoot:root}}),useLayoutEffect:fn=>fn(),createElement:t=>t}
  const window={__ModuleLoader__:{load:e=>entry=e},addEventListener(){}}
  const document={createElement:element,createElementNS:(_,tag)=>element(tag),addEventListener(){},title:'DSH'}
  runInNewContext(readFileSync(bundle,'utf8'),{window,document,TextEncoder})
  assert.equal(entry.id,'dsh-intelligent-ui')
  const plugin=entry.factory(name=>{assert.equal(name,'react');return react})
  plugin.apply({slots:{inject:(name,fn)=>fn(),register:({name,key},f)=>{
    assert.equal(name,'conversation.chat.markdown.fence')
    assert.equal(key,'intelligent-ui')
    fences.set(key,f)
  }}})
  return {fences,document,shown:()=>shown}
}

test('registered DSH fence renders with no Node globals',()=>{
  const {fences,document,shown}=registerClient(new URL('client.js',dist))
  const Figure=fences.get('intelligent-ui')
  assert.equal(Figure({streaming:true,code:'<UI'}),'span')
  Figure({code:'<UI title="T"><Text>ok</Text></UI>'})
  assert.equal(shown().textContent,undefined)
  assert.equal(shown().querySelector('.iui-export').hidden,false)
  assert.equal(document.title,'DSH')
  Figure({code:'<UI title="Linked"><State name="n" initial={1}/><Toggle bind="n" label="Show"/><Use id="metric" amount={n*2}/></UI>'})
  assert.equal(shown().textContent,undefined)
  Figure({code:JSON.stringify({jsx:'<UI title="Snapshot"><Param name="n" value={2}/><Text>{n}</Text></UI>',params:{n:4}})})
  assert.equal(shown().textContent,undefined)
  Figure({code:'<UI title="T"><Row><Use id="heading" caption="Demo"/><Use id="metric" amount={3}/></Row></UI>'})
  assert.equal(shown().textContent,undefined)
  for(const use of ['checklist','tabs','comparison','task-tracker','team-tracker']){
    Figure({code:JSON.stringify({use})})
    assert.equal(shown().textContent,undefined)
  }
  for(const code of ['<UI title="T"><Use id="../files"/></UI>','{"jsx":"<script/>"}','<UI title="T"><Text>{process.exit()}</Text></UI>','{"use":"../secret"}','{"use":"constructor"}','x'.repeat(131073)]){
    Figure({code})
    assert.match(shown().textContent,/图解未能显示/)
  }
})

test('DSH supports optional guidance and direct rendering without guide files',async()=>{
  const temp=mkdtempSync(join(tmpdir(),'iui-dsh-discovery-'))
  const bundle=join(temp,'bundle')
  const workspace=join(temp,'workspace')
  const previousCwd=process.cwd()
  try {
    cpSync(dist,bundle,{recursive:true})
    mkdirSync(workspace)
    process.chdir(workspace)
    const host=await import(pathToFileURL(join(bundle,'host.mjs')))
    const {prompt,provider}=registerHost(host)
    const english=prompt.text.match(/^Draw directly.*?call `skill\((\{[^}]+\})\)`/m)
    const chinese=prompt.text.match(/^画法明确.*?可调用 `skill\((\{[^}]+\})\)`/m)
    assert(english&&chinese,'The injected instructions must name the skill loader in both languages')
    const {name}=JSON.parse(english[1])
    assert.deepEqual(JSON.parse(chinese[1]),{name})
    assert.doesNotMatch(prompt.text,/references\/use-cases|Orca chat scratch|::orca-visual/)
    assert.match(prompt.text,/If the skill or guide is unavailable, keep using the registered fence/)
    assert.match(prompt.text,/技能或指南不可用时，仍可按已知语法使用已注册的图解代码块/)

    const candidate=(await provider.list()).find(skill=>skill.name===name&&skill.invocation.modelInvocable)
    assert(candidate,'The injected prompt must select a registered model-invocable skill')
    const skill=await provider.get(candidate.locator)
    assert.equal(skill.name,'dsh-intelligent-ui')
    assert.equal(skill.resourceBase.kind,'directory')
    const guideLink=skill.content.match(/\]\((references\/use-cases\/README\.md)\)/)?.[1]
    assert(guideLink,'The loaded skill must link to the use-case index')
    const guidePath=resolve(skill.resourceBase.path,guideLink)
    assert.throws(()=>readFileSync(resolve(workspace,guideLink),'utf8'),{code:'ENOENT'})

    // The fixture follows the loaded guide for this ordinary quote question without a model.
    const question='Which quote is cheaper for 10 delivered units? A costs 120 USD and takes 2 days. B costs 115 USD and takes 5 days.'
    const text='B costs 5 USD less. A arrives three days earlier.'
    const {fences,shown}=registerClient(join(bundle,'client.js'))
    const fence=prompt.text.match(/^```([a-z-]+)$/m)?.[1]
    const handler=fences.get(fence)
    assert.equal(typeof handler,'function')
    let examplePath
    function reply() {
      try {
        const guide=readFileSync(guidePath,'utf8')
        assert.match(guide,/In DeepSeek Harness, use the registered `intelligent-ui` fence/)
        const compare=guide.split('\n').find(line=>line.includes('[Compare quotes]')&&/which quote/i.test(question))
        assert(compare,'The index must match the ordinary quote question')
        examplePath=resolve(dirname(guidePath),compare.match(/\[Compare quotes\]\(([^)]+)\)/)[1])
        const example=readFileSync(examplePath,'utf8')
        const jsx=example.match(/^```jsx\r?\n([\s\S]*?)^```/m)?.[1]
        assert(jsx,'The selected entry must supply a synthetic JSX example')
        return text+'\n\n```'+fence+'\n'+jsx+'```'
      } catch(error) {
        if(error.code!=='ENOENT') throw error
        return text+'\n\n```'+fence+'\n<UI title="Delivered"><Metric label="Savings" value={5} unit=" USD"/></UI>\n```'
      }
    }
    const answer=reply()
    const block=answer.match(/^```([a-z-]+)\r?\n([\s\S]*?)^```$/m)
    assert(block,'The guide-backed reply must include a visual fence')
    assert.equal(block[1],fence)
    handler({code:block[2]})
    const figureText=node=>[node.textContent??'',...node.children.map(figureText)].filter(Boolean).join(' ')
    assert.match(figureText(shown()),/Delivered cost for 10 units.*A, delivered \(USD\) 120.*B, delivered \(USD\) 115/)
    assert.doesNotMatch(figureText(shown()),/<UI|图解未能显示/)
    for(const missing of [examplePath,guidePath]) {
      unlinkSync(missing)
      const fallback=reply().match(/^```intelligent-ui\n([\s\S]+)^```$/m)
      assert(fallback)
      handler({code:fallback[1]})
      assert.match(figureText(shown()),/Savings 5 USD/)
    }
  } finally {
    process.chdir(previousCwd)
    rmSync(temp,{recursive:true,force:true})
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
  assert.equal(basic.length,34)
  for(const id of ['checklist','tabs','comparison','task-tracker','team-tracker'])assert(basic.some(item=>item.example.use===id))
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
