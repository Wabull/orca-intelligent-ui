import { execFileSync,spawn } from 'node:child_process'
import { copyFileSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync } from 'node:fs'
import {once} from 'node:events'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import {appFixture} from './app-browser.mjs'
import {compile,render} from '../intelligent-ui/engine/compiler.mjs'
import {list,load} from '../intelligent-ui/engine/library.mjs'
import {withDownloads} from '../intelligent-ui/scripts/chat-download.mjs'

function orca(...args) {
  const raw=execFileSync(process.env.ORCA_CLI_COMMAND || 'orca',[...args,'--json'],{encoding:'utf8',windowsHide:true,timeout:25000})
  const {ok,result,error}=JSON.parse(raw)
  assert(ok,JSON.stringify(error))
  return result
}
async function runChecks(name) {
  // Let ResizeObserver redraw after the viewport and scrollbar have settled.
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  const all=sel=>document.querySelectorAll(sel==='button'?'button:not(.iui-export button)':sel)
  const main=document.querySelector('main')
  if(name==='sidebar'){
    const check=main.querySelector('.checklist input')
    if(check.offsetWidth!==18 || check.nextElementSibling.getBoundingClientRect().right>check.parentElement.getBoundingClientRect().right)
      throw Error('Sidebar checkbox displaced its label')
    await checkExport(document)
    return 'passed'
  }
  const style=getComputedStyle(main)
  const pads=['Top','Right','Bottom','Left'].map(side=>parseFloat(style['padding'+side]))
  if(Math.min(...pads)<10 || Math.max(...pads)>16 || new Set(pads).size!==1)throw Error('Missing Orca insets')
  for(const plot of all('.canvas,.plot>svg')){
    if(!plot.clientWidth)continue
    // An SVG's clipped curve can extend past its axes. Measure the visible grid.
    const grid=Array.from(plot.querySelectorAll('.guide'),line=>line.getBoundingClientRect())
    const {width,height}=plot.getBoundingClientRect()
    const w=grid.length?grid.at(-1).width:width, h=grid.length?grid[0].height:height
    if(Math.abs(h-Math.max(157,Math.min(300,w/2.4)))>1)
      throw Error(name+' plot at '+innerWidth+': '+w+' x '+h)
  }
  const button=i=>all('button')[i].click()
  const text=snippet=>{ if (!document.body.innerText.includes(snippet)) throw Error('Missing '+snippet) }
  const slider=(i,value)=>{
    const el=all('input')[i]
    el.value=value
    el.dispatchEvent(new Event('input'))
  }
  if(name==='components'){
    const bar=document.querySelector('main>.iui-export')
    if(bar.getBoundingClientRect().top<bar.previousElementSibling.getBoundingClientRect().bottom)
      throw Error('Chat downloads cover figure content')
    const count=()=>text('已完成 2 / 4')
    all('.checklist button')[1].click()
    count()
    all('.checklist input')[3].click()
    text('已完成 3 / 4')
    all('.checklist button')[0].click()
    if(all('.checklist label:not([hidden])').length!==1)throw Error('Pending filter')
    all('.categories button')[2].click()
    text('返程提醒')
    text('Δ -15')
    text('Δ +7')
    all('.pairs button')[0].click()
    if(all('.pair:not([hidden])').length!==3)throw Error('Comparison filter')
    await checkExport(document)
    all('main>button')[0].click()
    count()
    text('请提前核对')
    if(all('.pair[hidden],.checklist label[hidden]').length)throw Error('Reset')
  } else if(name==='interactive'){
    const one=sel=>document.querySelector(sel)
    const wait=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    if(one('[role=switch]').matches('[aria-checked=false]'))button(0)
    await wait()
    const path=one('.plot svg path')
    if(all('.plot svg path').length!==3)throw Error('Missing area fill')
    slider(0,3.9)
    await wait()
    if(one('.plot b').textContent!=='x=4 · 7' || one('strong').textContent!=='7.8' ||
      path!==one('.plot svg path'))throw Error('Nearest sample, dependency cache or controlled input failed')
    button(0)
    await wait()
    if(!all('.plot .legend>span')[1].hidden || all('.plot svg rect').length!==4)throw Error('Toggle or bars')
    const bars=all('.plot svg rect')
    if(Math.abs(bars[2].y.baseVal.value+bars[2].height.baseVal.value-bars[0].y.baseVal.value)>0.01)throw Error('Stack baseline')
    const plot=one('svg.pick')
    const r=plot.getBoundingClientRect()
    plot.setPointerCapture=()=>{}
    plot.dispatchEvent(new PointerEvent('pointerdown',{isPrimary:true,button:0,clientX:r.left+58+(r.width-76)*.72}))
    await wait()
    if(+one('input').value!==9 || one('.plot b').textContent!=='2')throw Error('Drag did not snap')
    const input=one('input[type=search]')
    input.value='pending'
    input.dispatchEvent(new Event('input'))
    if(all('tbody tr:not([hidden])').length!==1 || !one('tbody .selected') || all('figure svg path').length!==14)throw Error('Table or directed edges')
    await checkExport(document)
  } else if(name==='linked-controls'){
    text('2880')
    text('1728')
    button(1)
    slider(0,288)
    text('576 / 6336')
    text('432 / 6336')
    button(4)
    slider(0,576)
  } else if(name==='matrix-sum'){
    if(all('.matrix').length!==3 || all('.matrix i').length!==96)throw Error('Missing matrix')
  } else if(name==='node-map'){
    if(all('.network path[d]').length!==15)throw Error('Missing connector')
    for(const link of all('.network path'))if(link.getAttribute('d').includes('NaN'))throw Error('Broken connector')
  } else if(name==='stage-list'){
    slider(0,3)
    if(all('.done').length!==3)throw Error('Step update failed')
  } else if(name==='scale-comparison'){
    text('4.5 / 5')
    if(all('.band.inline').length!==3)throw Error('Missing inline bars')
  } else if(name==='summary-card'){
    text('94%')
    text('4.5/5')
    if(all('.symbol').length!==2)throw Error('Missing icon')
  } else if(name==='ratio-product'){
    slider(0,50)
    slider(1,80)
    text('40%')
  } else if (name==='wave') {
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
  } else if(name==='anchored-arcs') {
    text('每条弧线表示一次跨窗读取')
    if(all('.keys .line').length!==3) throw Error('Missing source legend')
    const dots=all('svg circle'), paths=all('svg path')
    const edges=[[0,3],[1,4],[2,5],[1,3],[2,4],[2,3]]
    if(paths.length!==6 || dots.length!==6) throw Error('Missing nodes or arcs')
    for(const focus of [0,1,2,3,0]) {
      button(focus)
      text(['6 条边','t+8 读取 t+11','t+9 读取 t+11、t+12','t+10 读取 t+11、t+12、t+13'][focus])
      paths.forEach((path,i)=>{
        const [a,b]=edges[i]
        if((+path.getAttribute('opacity')===1)!==(!focus || focus===a+1)) throw Error('Wrong source')
        for(const [j,d] of [[a,0],[b,path.getTotalLength()]]) {
          const point=path.getPointAtLength(d), dot=dots[j]
          if(Math.hypot(point.x-dot.cx.baseVal.value,point.y-dot.cy.baseVal.value)>0.01) throw Error('Detached arc')
          if(all('svg text')[j].textContent!=='t+'+(8+j)) throw Error('Wrong label')
        }
      })
    }
  } else if(name==='edges') {
    text('5 / 44 列 (11.4%)')
    text('剩余部分')
    if(all('.band b')[1].textContent!=='4 / 44 列') throw Error('Duplicate denominator')
    if(getComputedStyle(all('.keys .line')[0]).backgroundColor!==getComputedStyle(all('line')[0]).stroke)
      throw Error('Legend color differs from line')
    for(const i of [0,1,0]) {
      button(i)
      const box=all('svg')[0].getBoundingClientRect()
      for(const el of all('svg text')) {
        const r=el.getBoundingClientRect()
        if(!r.width || r.left<box.left || r.right>box.right || r.top<box.top || r.bottom>box.bottom)
          throw Error('Clipped label '+el.textContent)
      }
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
  } else if(name==='interval-relation') {
    text('重复覆盖 2块')
    if(all('.track i').length!==24) throw Error('Incorrect number of cells')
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

async function checkExport(root){
  const blobs=[]
  const click=HTMLAnchorElement.prototype.click,create=URL.createObjectURL
  HTMLAnchorElement.prototype.click=()=>{}
  URL.createObjectURL=blob=>{blobs.push(blob);return create(blob)}
  try{
    for(const btn of root.querySelectorAll('.iui-export button')){
      btn.click()
      const limit=performance.now()+4500
      while(btn.disabled && performance.now()<limit)await new Promise(r=>setTimeout(r,20))
      if(btn.disabled || !blobs.length)throw Error('Export failed: '+btn.textContent)
      const blob=blobs.pop()
      if(blob.size<500)throw Error('Empty export')
      if(btn.textContent==='SVG'){
        const xml=await blob.text()
        if(!xml.includes('foreignObject') || xml.includes('iui-export') || xml.includes('<script'))throw Error('Invalid SVG')
        if(root.querySelector('.pair.changed')){
          const svg=new DOMParser().parseFromString(xml,'image/svg+xml')
          const pair=svg.querySelector('.pair.changed')
          const tab=svg.querySelector('.categories button')
          if(pair.style.borderLeft!==getComputedStyle(root.querySelector('.pair.changed')).borderLeft)
            throw Error('Comparison highlight missing from export')
          if(svg.querySelector('.checklist button').style.whiteSpace!=='nowrap')
            throw Error('Short checklist action wrapped during export')
          if(tab.style.whiteSpace!==getComputedStyle(root.querySelector('.categories button')).whiteSpace)
            throw Error('Tab wrapping changed during export')
        }
      }else{
        const bmp=await createImageBitmap(blob)
        if(bmp.width<300 || bmp.height<100)throw Error('Invalid PNG')
        bmp.close()
      }
    }
    if(root.querySelectorAll('.iui-export button').length!==2)throw Error('Missing export actions')
  }finally{HTMLAnchorElement.prototype.click=click;URL.createObjectURL=create}
}
async function checkDsh(){
  const host=document.querySelector('article'), root=host.shadowRoot
  const section=root.querySelector('section')
  for(const width of [1320,800,320,1000]){
    host.style.width=width+'px'
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const bounds=host.getBoundingClientRect()
    for(const el of [section,root.querySelector('.flow'),root.querySelector('.network'),root.querySelector('figure>svg')]){
      const r=el.getBoundingClientRect()
      if(Math.abs(r.left+r.right-bounds.left-bounds.right)>1 || r.width>width || r.width<Math.min(280,width*.8))
        throw Error('Off-center DSH layout at '+width)
    }
    if(section.scrollWidth>section.clientWidth || section.clientWidth>840 || section.clientWidth<Math.min(width*.8,820))
      throw Error('Unexpected DSH width at '+width)
    const flow=root.querySelector('ol')
    if((getComputedStyle(flow).flexDirection==='column')!==(width<520))throw Error('Flow did not reflow')
    const net=root.querySelector('.network')
    const gap=net.getBoundingClientRect().top-flow.getBoundingClientRect().bottom
    if(gap<22 || (width>=800 && (flow.clientHeight<54 || net.clientHeight<170)))
      throw Error('Crowded DSH flow and network at '+width)
    const start=net.querySelector('path').getPointAtLength(0)
    if(Math.abs(start.x-net.clientWidth/2)>1)throw Error('Detached DSH edge')
  }
  root.querySelector('.checklist input').click()
  root.querySelectorAll('.categories button')[1].click()
  root.querySelector('.pairs button').click()
  if(!root.querySelector('.checklist input:checked') || !root.querySelector('.pair[hidden]') ||
     !root.querySelector('.categories button:nth-child(2)[aria-pressed=true]'))throw Error('DSH controls')
  await checkExport(root)
  return 'passed'
}

function selectTracker(doc){
  const select=doc.querySelector('.t-select')
  select.value='1'
  select.dispatchEvent(new Event('change'))
  const row=doc.querySelector('details.t-row')
  row.open=true
  row.dispatchEvent(new Event('toggle'))
}

function captureTrackerExports(){
  window.trackerExports={}
  const create=URL.createObjectURL
  URL.createObjectURL=blob=>{
    if(blob.type.startsWith('image/'))window.trackerExports[blob.type.split(/[;/]/)[1]]=blob
    return create(blob)
  }
  HTMLAnchorElement.prototype.click=function(){}
}

async function checkTrackerSettings(page,dir){
  const fixture=join(dir,'tracker-settings.html')
  const ordinary=compile(load('interval-relation'))
  const items=list('',Infinity,'basic')
  const host=`<script>
    const values={singleTaskTracker:true,teamTaskTracker:true}
    const items=${JSON.stringify(items)}
    const snapshot=()=>({values:{...values},revision:'test',error:null})
    let language='en',theme='auto'
    window.orca={locale:'en',settings:{get:async key=>key==='language'?language:key==='theme'?theme:false,
      set:async(key,value)=>{if(key==='language')language=value;if(key==='theme')theme=value}},plugin:{request:async(name,data)=>{
      let value
      if(name==='catalog')value={node:'v22.0.0',version:'4.9.0-rc.1',samples:[],enumLabels:[],trackerPreferences:snapshot(),
        items:items.filter(item=>item.example.use==='team-tracker'?values.teamTaskTracker:item.example.use==='task-tracker'?values.singleTaskTracker:true)}
      if(name==='boards'&&Object.values(data).includes(undefined))throw Error('input: Invalid input')
      if(name==='boards')value={stamp:'a',scopes:[],errors:0,enabled:true}
      if(name==='preview')value={page:${JSON.stringify(ordinary)},source:''}
      if(name==='trackerPreferences'){values[data.key]=data.value;value=snapshot()}
      return {ok:true,value}
    }}}
    </script>`
  writeFileSync(fixture,readFileSync('plugin/panel.html','utf8').replace('</style>','</style>'+host))
  const evalPage=expression=>orca('eval','--page',page,'--expression',expression).result
  const evalWait=expression=>evalPage(`(async()=>{for(let i=0;i<60;i++){
    if(${expression})return 'passed';await new Promise(r=>setTimeout(r,25))
  }throw Error('Tracker settings did not update')})()`)
  orca('goto','--page',page,'--url',pathToFileURL(fixture).href)
  assert.equal(evalWait("document.querySelector('#basic').textContent.endsWith('34')"),'passed')
  assert.equal(evalWait("document.querySelector('#boardInfo').textContent.includes('No snapshot')"),'passed')
  evalPage("document.getElementById('caption').click()")
  assert.equal(evalWait("Array.from(document.querySelectorAll('#basicPickers select'),p=>p.length-1).join(',')==='18,2,14'"),'passed')
  assert.equal(evalPage("String(document.getElementById('componentQuestion').hidden)"),'true')
  evalPage("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.lastCopy=text}}})")
  const checkPrompts=async()=>{
    const [general,...groups]=document.querySelectorAll('#basicPickers select')
    const pick=async(p,value)=>{
      p.value=value
      p.dispatchEvent(new Event('change'))
      await new Promise(r=>setTimeout(r,0))
      if(document.querySelectorAll('#basicPickers select[data-active]').length!==1||!p.value)throw Error(value)
    }
    for(const p of groups)for(const opt of Array.from(p.options).slice(1)){
      await pick(p,opt.value)
      const text=document.getElementById('componentPrompt').textContent
      if(!text.includes(opt.value)||!document.getElementById('componentQuestion').offsetHeight)throw Error(opt.value)
      document.getElementById('componentCopy').click()
      if(window.lastCopy!==text||document.documentElement.scrollWidth>innerWidth+1)throw Error(text)
    }
    await pick(general,'interval-relation')
    return String(document.getElementById('componentQuestion').hidden)
  }
  orca('viewport','--page',page,'--width','320','--height','850','--scale','1')
  assert.equal(evalPage('('+checkPrompts+')()'),'true')
  evalPage("document.getElementById('tasks').click()")
  orca('click','--page',page,'--selector','#gear')
  assert.equal(evalPage("document.querySelectorAll('#optsave,#optkanso,#optorca').length"),'0')
  for(const mode of ['dark','light']){
    evalPage("document.getElementById('"+mode+"').click()")
    assert.equal(evalWait("document.body.dataset.theme==='"+mode+"'"),'passed')
  }
  for(const [key,count] of [['singleTaskTracker',33],['teamTaskTracker',32],['singleTaskTracker',33],['teamTaskTracker',34]]){
    evalPage(`document.getElementById('${key}').focus()`)
    orca('keypress','--page',page,'--key','Space')
    assert.equal(evalWait(`document.querySelector('#basic').textContent.endsWith('${count}')`),'passed')
  }
  evalPage("const lang=document.getElementById('language');lang.value='zh';lang.dispatchEvent(new Event('change'))")
  assert.equal(evalWait("document.querySelector('#teamTaskTrackerLabel').textContent==='团队任务追踪'"),'passed')
  orca('click','--page',page,'--selector','#back')
  evalPage("const orig=orca.plugin.request;let copiedText='';Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{copiedText=text}}});orca.plugin.request=async(n,d)=>{if(n==='boards')throw Error('input: Invalid input');return orig(n,d)}")
  const workspace='请用 Intelligent UI 更新当前工作区 的任务分项。有哪些任务需要我处理，下一步是什么？'
  const bot='请用 Intelligent UI 更新当前bot 的任务分项。有哪些任务需要我处理，下一步是什么？'
  for(const [tab,word,prefix] of [['scopes',workspace,'board'],['scopes',bot,'bot'],['overview','所有项目','board']]){
    evalPage("document.getElementById('"+tab+"').click()")
    assert.equal(evalWait("document.querySelector('#boardInfo').textContent.includes('Invalid input')"),'passed')
    assert.equal(evalPage("String(document.getElementById('botQuestion').hidden)"),String(tab==='overview'))
    evalPage("document.getElementById('"+prefix+"Copy').click()")
    assert.equal(evalWait("copiedText.includes('"+word+"')&&copiedText===document.getElementById('"+prefix+"Prompt').textContent"),'passed')
  }
  evalPage("navigator.clipboard.writeText=async()=>{throw Error('blocked')};document.execCommand=()=>false;document.getElementById('boardCopy').click()")
  assert.equal(evalWait("getSelection().toString()===document.getElementById('boardPrompt').textContent && document.getElementById('copyResult').textContent.includes('Ctrl+C')"),'passed')
  evalPage("orca.plugin.request=orig")
  for(const tab of ['scopes','overview']){
    orca('click','--page',page,'--selector','#'+tab)
    assert.equal(evalWait("document.querySelector('#boardInfo').textContent.includes('还没有快照')"),'passed')
  }
  const ready={stamp:'ready',key:'work',rev:'rev',scopes:[{key:'work',kind:'workspace',name:'Workspace',needs:1,at:Date.now()}],
    enabled:true,at:Date.now(),projects:['A','B'],meta:'A',top:['Next'],index:0,count:1,page:compile(load('team-tracker'))}
  ready.checks=Object.fromEntries(ready.page.ui.children[0].p.tasks.map(t=>[t.id,{task:t.id,checked:false}]))
  evalPage("const boardMock="+JSON.stringify(ready)+";orca.plugin.request=async(n,d)=>{if(n!=='boards')return orig(n,d);if(d.action==='complete')boardMock.checks[d.task].checked=d.value;return {ok:true,value:d.action==='stamp'?'ready':boardMock}}")
  for(const width of [320,360,480,800]){
    orca('viewport','--page',page,'--width',String(width),'--height','850','--scale','1')
    for(const tab of ['scopes','overview']){
      evalPage("document.getElementById('"+tab+"').click()")
      if(tab==='scopes')assert.equal(evalWait("document.getElementById('boardPrompt').textContent==='"+workspace+"'&&document.getElementById('botPrompt').textContent==='"+bot+"'"),'passed')
      assert.equal(evalWait("document.querySelector('main .tracker') && document.documentElement.scrollWidth<=innerWidth+1"),'passed')
    }
  }
  for(const [tab,checked] of [['scopes',true],['overview',false]]){
    evalPage("document.querySelector('.t-id input').click()")
    assert.equal(evalWait("document.querySelector('.t-id input')?.checked==="+checked),'passed')
    evalPage("document.getElementById('"+tab+"').click()")
    assert.equal(evalWait("document.querySelector('.t-id input')?.checked==="+checked),'passed')
  }
  evalPage("document.getElementById('learn').click()")
  assert.equal(evalWait("document.querySelector('#examples').offsetHeight>0"),'passed')
  console.log('Board panels 320/360/480/800 passed')
  orca('click','--page',page,'--selector','#caption')
  assert.equal(evalWait("document.querySelector('#board').hidden"),'passed')
  assert.equal(evalWait("document.querySelector('#basicPickers select')?.offsetHeight>0"),'passed')
  evalPage("navigator.clipboard.writeText=async text=>{window.lastCopy=text}")
  assert.equal(evalPage('('+checkPrompts+')()'),'true')
  evalPage("const p=document.querySelectorAll('#basicPickers select')[2];p.value='workspace-checkup';p.dispatchEvent(new Event('change'));document.getElementById('reload').click()")
  assert.equal(evalWait("document.querySelector('#componentPrompt').textContent.includes('体检当前工作区') && document.querySelector('#basicPickers select[data-active]').value==='workspace-checkup'"),'passed')
  evalPage("navigator.clipboard.writeText=async()=>{throw Error('blocked')};document.getElementById('componentCopy').click()")
  assert.equal(evalWait("getSelection().toString()===document.getElementById('componentPrompt').textContent && document.getElementById('componentResult').textContent.includes('Ctrl+C')"),'passed')
  console.log('Orca panel fixture tracker settings 34/33/32/33/34 and bilingual labels passed')
}

async function trackerExport(kind,download){
  if(!download)document.querySelector('.iui-export button:nth-child('+(kind==='png'?1:2)+')').click()
  const limit=performance.now()+4500
  while(!window.trackerExports[kind] && performance.now()<limit)await new Promise(r=>setTimeout(r,25))
  const blob=window.trackerExports[kind]
  if(!blob)throw Error('Missing tracker export '+kind)
  const row=document.querySelector('details.t-row')
  const main=document.querySelector('main')
  if(row.dataset.id!=='2'||!row.open||document.querySelector('.t-select').value!=='1'||
     document.querySelectorAll('details.t-row').length!==1)throw Error('Lost selected row or member')
  const mark=row.querySelector('.t-pill svg')
  const path=mark.querySelector('path')
  if(getComputedStyle(path).stroke!==getComputedStyle(mark.querySelector('circle')).stroke||
     getComputedStyle(mark.querySelector('circle')).fill!=='none')throw Error('Completion check needs an outlined circle')
  if(kind==='svg+xml'){
    const svg=new DOMParser().parseFromString(await blob.text(),'image/svg+xml')
    const exported=svg.querySelector('details[data-id="2"][open]')
    if(!exported?.textContent.includes('Receipt verified') || !exported.textContent.includes('Completed') ||
       !exported.querySelector('.t-pill path[d="m7.8 12 2.9 3 5.6-6"]') ||
       svg.querySelector('.t-select option[selected]')?.value!=='1' || svg.querySelector('details[data-id="1"]'))
      throw Error('Tracker SVG lost its selection, details or icon')
    for(const selector of ['.t-meta span:last-child','.t-info b','.t-foot .t-expand>span']){
      if(svg.querySelector(selector)?.style.width!=='auto')throw Error('Tracker export freezes text width: '+selector)
    }
  }else{
    const image=await createImageBitmap(blob)
    const canvas=document.createElement('canvas')
    canvas.width=image.width;canvas.height=image.height
    const ctx=canvas.getContext('2d')
    ctx.drawImage(image,0,0)
    const mr=main.getBoundingClientRect()
    for(const [el,description] of [[row.querySelector('.t-title'),'title'],[mark,'check'],[row.querySelector('.t-ev'),'evidence']]){
      const r=el.getBoundingClientRect()
      const pixels=ctx.getImageData(Math.round(2*(r.x-mr.x+12)),Math.round(2*(r.y-mr.y+12)),
        Math.floor(r.width*2),Math.floor(r.height*2)).data
      const colors=new Set()
      for(let i=0;i<pixels.length;i+=4)colors.add(pixels[i]+','+pixels[i+1]+','+pixels[i+2])
      if(colors.size<3)throw Error('Tracker PNG is missing '+description)
    }
    image.close()
  }
  return new Promise(resolve=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result.split(',')[1])
    reader.readAsDataURL(blob)
  })
}

async function checkTrackers(page,dir){
  const fixture=render(`<UI title="Tracker export">
    <Fold label="Old fold"><Text>Old content</Text></Fold><Use id="checklist"/>
    <TaskTracker scope="Team" updated="Now" bots="Studio;Events" items="1|waiting|Poster||Studio;2|done|Receipt||Events|||Receipt verified"/>
  </UI>`).replace('</style>',`
    html{background:#f5f6f8}body{background:transparent}
    @media(prefers-color-scheme:dark){html{color-scheme:dark}}
    @media(prefers-color-scheme:light){html{color-scheme:light}}
    html[data-host=dark]{background:#18191d;--background:#18191d;--foreground:#f3f5f8;--muted:#303137;--muted-foreground:#c4c9d1;--border:#515762}
    </style>`).replace(/<script nonce="[^"]+">/,tag=>tag+'('+captureTrackerExports+')();')
  const evaluate=expression=>orca('eval','--page',page,'--expression',expression).result
  const width=value=>orca('viewport','--page',page,'--width',String(value),'--height','840','--scale','1')
  const open=url=>orca('goto','--page',page,'--url',url)
  const direct=join(dir,'tracker.html')
  writeFileSync(direct,fixture)
  for(const size of [320,360,800,1320]){
    width(size)
    const darkHost=size===320||size===800
    orca('set','media','--page',page,'--color-scheme',darkHost?'light':'dark')
    open(pathToFileURL(direct).href)
    evaluate(`document.documentElement.dataset.host='${darkHost?'dark':'light'}';(${selectTracker})(document);
      Array.from(document.querySelectorAll('.t-chip:not([hidden])')).at(-1).focus()`)
    orca('keypress','--page',page,'--key','Tab')
    assert.equal(evaluate(`(()=>{const root=document.querySelector('.tracker');const summary=root.querySelector('summary');
      if(root.scrollWidth>root.clientWidth+1)throw Error('Tracker overflow '+root.scrollWidth+'/'+root.clientWidth);
      if(document.activeElement!==summary || (document.hasFocus() && getComputedStyle(summary).outlineStyle!=='solid'))
        throw Error('No visible keyboard focus: '+[document.activeElement===summary,document.hasFocus(),summary.matches(':focus-visible'),
          getComputedStyle(summary).outlineStyle,getComputedStyle(summary).getPropertyValue('--fg')].join('/'));
      if(!root.innerText.includes('Completed'))throw Error('Completion text missing');
      const mark=root.querySelector('.t-pill path'),ctx=document.createElement('canvas').getContext('2d')
      const luminance=color=>{
        ctx.fillStyle=color;ctx.fillRect(0,0,1,1)
        const c=Array.from(ctx.getImageData(0,0,1,1).data).slice(0,3).map(x=>x/255)
          .map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4)
        return c[0]*.2126+c[1]*.7152+c[2]*.0722
      }
      const tones=[luminance(getComputedStyle(mark).stroke),luminance(getComputedStyle(document.documentElement).backgroundColor)];
      if((Math.max(...tones)+.05)/(Math.min(...tones)+.05)<4.5)throw Error('Completion icon lacks contrast')
      return 'passed'})()`),'passed')
    const evidence=process.env.IUI_BROWSER_EVIDENCE
    if(size===800){
      for(const selector of ['.fold summary','.checklist button']){
        orca('hover','--page',page,'--selector',selector)
        assert.equal(evaluate(`(()=>{const s=getComputedStyle(document.querySelector(${JSON.stringify(selector)}));
          return s.color==='rgb(25, 32, 42)'&&s.backgroundColor==='rgb(238, 241, 247)'?'passed':s.color+' '+s.backgroundColor})()`),'passed')
      }
      for(const kind of ['png','svg+xml']){
        const data=evaluate(`(${trackerExport})(${JSON.stringify(kind)},false)`)
        if(evidence)writeFileSync(join(evidence,'tracker-direct.'+kind.split('+')[0]),Buffer.from(data,'base64'))
      }
    }
    console.log('Orca tracker layout',size,'passed')
  }
  const key='k'.repeat(64),chat='a'.repeat(32),file='ui-01234567-89ab-4def-89ab-0123456789ab.html'
  mkdirSync(join(dir,chat))
  const server=spawn(process.execPath,['--input-type=module','-e',`
    import {serve} from './intelligent-ui/scripts/chat-download.mjs'
    const server=serve(process.argv[1],process.argv[2])
    server.on('listening',()=>console.log(server.address().port))
  `,dir,key],{windowsHide:true})
  try{
    const [port]=await once(server.stdout,'data',{signal:AbortSignal.timeout(5000)})
    const signed=withDownloads(fixture,file,{key,chat,port:Number(port)})
    writeFileSync(join(dir,chat,file),signed)
    const embed=join(dir,'embed.html')
    writeFileSync(embed,'<!doctype html><iframe width="800" height="740" srcdoc="'+signed.replaceAll('&','&amp;').replaceAll('"','&quot;')+'"></iframe>')
    width(860)
    open(pathToFileURL(embed).href)
    const links=JSON.parse(evaluate(`(async()=>{const frame=document.querySelector('iframe');for(let n=0;n<100&&!frame.contentDocument?.querySelector('.tracker');n++)await new Promise(r=>setTimeout(r,20));
      const doc=frame.contentDocument;(${selectTracker})(doc);
      doc.querySelector('.iui-export').dispatchEvent(new Event('pointerdown'));
      return JSON.stringify([...doc.querySelectorAll('.iui-export a')].map(a=>a.href))})()`))
    width(800)
    for(const [i,kind] of ['png','svg+xml'].entries()){
      open(links[i])
      const data=evaluate(`(${trackerExport})(${JSON.stringify(kind)},true)`)
      if(process.env.IUI_BROWSER_EVIDENCE)writeFileSync(join(process.env.IUI_BROWSER_EVIDENCE,'tracker-replay.'+kind.split('+')[0]),Buffer.from(data,'base64'))
    }
    console.log('Orca tracker replay PNG and SVG content passed')
  }finally{server.kill()}
}

const dir=mkdtempSync(join(tmpdir(),'intelligent-ui-browser-'))
const renderer=process.argv[2]??'intelligent-ui/scripts/render.mjs'
const page=orca('tab','create','--url','about:blank').browserPageId
assert(page)
try {
  const card=join(dir,'mcp-app.html')
  appFixture(card)
  for(const width of [360,800]){
    orca('viewport','--page',page,'--width',String(width),'--height','840','--scale','1')
    orca('goto','--page',page,'--url',pathToFileURL(card).href+'?width='+width)
    assert.equal(orca('eval','--page',page,'--expression','window.check').result,'passed')
    console.log('Orca MCP app',width,'passed')
  }
  const dsh=join(dir,'dsh.html')
  copyFileSync('packages/dsh-intelligent-ui/client.js',join(dir,'client.js'))
  writeFileSync(dsh,`<!doctype html><meta charset="utf-8"><article></article>
    <script>window.__ModuleLoader__={load:e=>window.entry=e}</script>
    <script src="client.js"></script>
    <script>
    const react={useRef:()=>({current:document.querySelector('article')}),useLayoutEffect:f=>f(),createElement:()=>null}
    entry.factory(()=>react).apply({slots:{inject:(_,f)=>f(),register:(_,Figure)=>Figure({code:
      '<UI title="Layout"><Flow steps="One|Two|Three|Four"/><Network layout="layers" label="Graph"><Layer><Node label="Top"/></Layer><Layer><Node label="A"/><Node label="B"/></Layer></Network><Diagram width={360} height={100} label="Line"><Line x1={10} y1={10} x2={350} y2={90}/></Diagram><Use id="checklist"/><Use id="tabs"/><Use id="comparison"/></UI>'
    })}})
    </script>`)
  orca('goto','--page',page,'--url',pathToFileURL(dsh).href)
  assert.equal(orca('eval','--page',page,'--expression','(()=>{'+checkExport+';return ('+checkDsh+')()})()').result,'passed')
  console.log('DSH responsive layout passed')
  await checkTrackers(page,dir)
  await checkTrackerSettings(page,dir)
  const generate=(...args)=>execFileSync(process.execPath,[renderer,...args],{
    encoding:'utf8',env:{...process.env,ORCA_CHAT_SCRATCH_DIR:dir}
  })
  const pages={}
  const area=readFileSync('intelligent-ui/references/jsx.md','utf8').match(/```jsx\r?\n(<UI title="比例乘积[\s\S]*?<\/UI>)/)[1]
  const edges=`<UI title="图例与边界"><State name="n" initial={0}/>
    <Band label="甲" value={5} max={44} cells={44} unit=" 列" percent/>
    <Band label="乙" value={4} max={44} cells={44} unit=" /44 列"/>
    <Choice bind="n" label="标签" options="短|长"/>
    <Legend><Key mark="line" color={2} label="观察区间"/></Legend>
    <Diagram width={360} height={200} label="检查四边">
      <Line x1={60} y1={100} x2={320} y2={100} color={2}/>
      <Label repeat={8} x={0} y={i*21} size={14} text={n?"测试链 "+(i+1):"链"+(i+1)}/>
      <Label x={360} y={200} size={14} text={n?"右端参考位置 (t≈493)":"结束"}/>
    </Diagram></UI>`
  for(const [name,input] of Object.entries({components:readFileSync('test/fixtures/components.jsx','utf8'),interactive:readFileSync('test/fixtures/interactive.jsx','utf8'),area,edges})) {
    const markup=execFileSync(process.execPath,[renderer],{input,encoding:'utf8',env:{...process.env,ORCA_CHAT_SCRATCH_DIR:dir}})
    pages[name]=markup.match(/file="(ui-[\w-]+\.html)"/)[1]
  }
  const panelStyle=readFileSync('plugin/panel.html','utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  pages.sidebar='sidebar.html'
  writeFileSync(join(dir,pages.sidebar),readFileSync(join(dir,pages.components),'utf8')
    .replace(/<style>[\s\S]*?<\/style>/,()=>panelStyle)
    .replace('乘车","入住','乘车前需要核对的全部信息和换乘时间","入住'))
  for(const [file,names] of [['examples/timing.md',['timing','deadline']],['intelligent-ui/references/reply.md',['reach','branches','compare']]]) {
    const figures=Array.from(generate('--reply',file).matchAll(/file="(ui-[\w-]+\.html)"/g),m=>m[1])
    assert.equal(figures.length,names.length)
    names.forEach((name,i)=>pages[name]=figures[i])
  }
  for(const name of ['summary-card','node-map','stage-list','scale-comparison','matrix-sum','linked-controls','ratio-product','anchored-arcs','sun-shadow','interval-relation','relations','wave','parabola','break-even','series','demo']){
    const file=name==='demo'?'demo.json':['interval-relation','ratio-product'].includes(name)?'intelligent-ui/basic/'+name+'.jsx':'examples/'+name+'.jsx'
    pages[name]=generate(file).match(/file="(ui-[\w-]+\.html)"/)[1]
  }
  for(const [name,html] of Object.entries(pages)){
    const url=pathToFileURL(join(dir,html)).href
    orca('goto','--page',page,'--url',url)
    for(const width of [360,800]) {
      orca('viewport','--page',page,'--width',String(width),'--height','840','--scale','1')
      if(name==='area') orca('click','--page',page,'--selector','svg.pick')
      const check=orca('eval','--page',page,'--expression','(()=>{'+checkExport+';return ('+runChecks+')('+JSON.stringify(name)+')})()')
      assert.equal(check.result,'passed')
      console.log(name,width,check.result)
    }
  }
} finally {
  orca('tab','close','--page',page)
  rmSync(dir,{recursive:true})
}
