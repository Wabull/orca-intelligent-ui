import { execFileSync } from 'node:child_process'
import { mkdtempSync,readFileSync,rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

function orca(...args) {
  const raw=execFileSync(process.env.ORCA_CLI_COMMAND || 'orca',[...args,'--json'],{encoding:'utf8',windowsHide:true,timeout:25000})
  const {ok,result,error}=JSON.parse(raw)
  assert(ok,JSON.stringify(error))
  return result
}
function runChecks(name) {
  const all=sel=>document.querySelectorAll(sel)
  const button=i=>all('button')[i].click()
  const text=snippet=>{ if (!document.body.innerText.includes(snippet)) throw Error('Missing '+snippet) }
  const slider=(i,value)=>{
    const el=all('input')[i]
    el.value=value
    el.dispatchEvent(new Event('input'))
  }
  if (name==='wave') {
    slider(0,90)
    text('零线上方')
    button(1)
    text('零点')
    button(3)
    text('下方')
    button(4)
    text('45°')
  } else if (name==='parabola') {
    button(0)
    text('向下')
    slider(1,3)
    text('超出')
    button(1)
    text('向上')
    if(all('strong')[1].textContent!=='6') throw Error('Reset failed')
  } else if (name==='break-even') {
    button(0)
    slider(0,6)
    text('持平')
    slider(1,50)
    text('相差 120 元')
    slider(2,300)
    text('两者持平')
    if(!all('mfrac').length) throw Error('Missing MathML')
  } else if (name==='series') {
    button(0)
    text('线性轴上')
    const dots=all('.show:not([hidden]) circle')
    const x=i=>+dots[i].getAttribute('cx')
    if (dots.length!==8 || Math.abs((x(2)-x(0))/(x(1)-x(0))-4)>1e-5) throw Error('Incorrect series spacing')
    button(1)
    text('对数轴上')
    if(!document.querySelector('details').open) document.querySelector('summary').click()
    text('0.0001')
  } else if(name==='reach' || name==='compare') {
    if(all('.band').length!==(name==='reach'?1:2) || all('.track i').length!==24*all('.band').length)
      throw Error('Incorrect block count')
    text('6 / 24')
    if(name==='compare') text('18 / 24')
  } else if(name==='branches') {
    for (const i of [0,1,2]) {
      button(i)
      const active=Array.from(all('.flow path')).filter(el=>el.style.display!=='none')
      if(active.length!==i+1 || +all('strong')[0].textContent!==6*(i+1) || +all('strong')[1].textContent!==6)
        throw Error('Flow failed to update')
    }
  } else if(name==='sun-shadow') {
    const length=()=>Number(all('svg text')[3].textContent)
    slider(0,20)
    if(length()!==5.49) throw Error('Low sun')
    button(1)
    if(length()!==2) throw Error('Equal length')
    slider(0,75)
    if(length()!==0.54) throw Error('High sun')
    button(2)
    if(length()!==3.46) throw Error('Shadow reset')
  } else if(name==='window-overlap') {
    text('重复覆盖 2块')
    if(all('svg.pick rect').length!==44) throw Error('Incorrect number of cells')
    slider(0,4)
    text('刚好衔接')
    slider(0,7)
    text('漏掉 3块')
    slider(0,0)
    text('重复覆盖 4块')
    slider(0,2)
  } else if(name==='area') {
    text('25%')
    if(all('line').length!==9 || all('input')[0].value!=='50' || all('input')[1].value!=='50')
      throw Error('Pointer did not update both axes')
    slider(0,60)
    text('30%')
    slider(1,40)
    text('24%')
  } else if(name==='relations') {
    slider(0,3)
    text('2.309')
    text('1.626')
    slider(0,6)
    text('5.307')
    if(!document.querySelector('details').open) document.querySelector('summary').click()
    if(all('.flow path').length!==4 || all('ol li').length!==3) throw Error('Missing flow node')
  } else if (name==='timing' || name==='deadline') {
    const svg=all('svg')[0]
    if(document.querySelector('h2').getBoundingClientRect().height>1 || !svg || svg.clientHeight>170)
      throw Error('Inline figure too large')
    if(name==='timing') {
      if(all('circle').length!==8 || all('button').length) throw Error('Expected two static groups of four')
    } else {
      for (const [i,a,b] of [[0,'25','50'],[1,'75','50'],[2,'100','100']]) {
        button(i)
        const labels=all('svg text')
        if(labels[2].textContent!==a || labels[3].textContent!==b) throw Error('Wrong shares')
      }
    }
  } else {
    button(0)
    slider(0,8)
    text('月卡省 60')
    button(2)
    button(5)
    text('答对了')
  }
  if(document.documentElement.scrollWidth>innerWidth) throw Error('Horizontal overflow')
  return 'passed'
}

const dir=mkdtempSync(join(tmpdir(),'intelligent-ui-browser-'))
const renderer=process.argv[2]??'intelligent-ui/scripts/render.mjs'
const page=orca('tab','create','--url','about:blank').browserPageId
assert(page)
try {
  const generate=(...args)=>execFileSync(process.execPath,[renderer,...args],{
    encoding:'utf8',env:{...process.env,ORCA_CHAT_SCRATCH_DIR:dir}
  })
  const pages={}
  const area=readFileSync('intelligent-ui/references/jsx.md','utf8').match(/```jsx\r?\n(<UI title="矩形面积[\s\S]*?<\/UI>)/)[1]
  const markup=execFileSync(process.execPath,[renderer],{input:area,encoding:'utf8',env:{...process.env,ORCA_CHAT_SCRATCH_DIR:dir}})
  pages.area=markup.match(/file="(ui-[\w-]+\.html)"/)[1]
  for(const [file,names] of [['examples/timing.md',['timing','deadline']],['intelligent-ui/references/reply.md',['reach','branches','compare']]]) {
    const figures=Array.from(generate('--reply',file).matchAll(/file="(ui-[\w-]+\.html)"/g),m=>m[1])
    assert.equal(figures.length,names.length)
    names.forEach((name,i)=>pages[name]=figures[i])
  }
  for(const name of ['sun-shadow','window-overlap','relations','wave','parabola','break-even','series','demo']){
    const file=name==='demo'?'demo.json':'examples/'+name+'.jsx'
    pages[name]=generate(file).match(/file="(ui-[\w-]+\.html)"/)[1]
  }
  for(const [name,html] of Object.entries(pages)){
    const url=pathToFileURL(join(dir,html)).href
    orca('goto','--page',page,'--url',url)
    for(const width of [360,800]) {
      orca('viewport','--page',page,'--width',String(width),'--height','840','--scale','1')
      if(name==='area') orca('click','--page',page,'--selector','svg.pick')
      const check=orca('eval','--page',page,'--expression','('+runChecks.toString()+')('+JSON.stringify(name)+')')
      assert.equal(check.result,'passed')
      console.log(name,width,check.result)
    }
  }
} finally {
  orca('tab','close','--page',page)
  rmSync(dir,{recursive:true})
}
