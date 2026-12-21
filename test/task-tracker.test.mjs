import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {runInNewContext} from 'node:vm'
import {compile,render} from '../intelligent-ui/engine/compiler.mjs'
import {list,load,reuse} from '../intelligent-ui/engine/library.mjs'

function makeDom() {
  class Node {
    constructor(tag){
      this.tag=tag; this.localName=tag; this.className=''; this.children=[]
      this.attrs={}; this.style={setProperty(k,v){this[k]=v}}; this.listeners={}
      this.hidden=false; this.disabled=false; this.open=false; this.value=''
      this.parent=null
    }
    append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
    replaceChildren(...nodes){this.children=[];this.append(...nodes)}
    setAttribute(k,v){this.attrs[k]=String(v)}
    getAttribute(k){return this.attrs[k]}
    addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)}
    dispatch(type,event={}){
      const e={preventDefault(){},target:this,...event}
      if(type==='click' && this.onclick)this.onclick(e)
      if(type==='input' && this.oninput)this.oninput(e)
      if(type==='change' && this.onchange)this.onchange(e)
      if(type==='keydown' && this.onkeydown)this.onkeydown(e)
      for(const fn of this.listeners[type]??[])fn(e)
      if(this.parent && ['keydown'].includes(type))this.parent.dispatch(type,e)
    }
    closest(sel){
      let cur=this
      while(cur){if(cur.matches(sel))return cur;cur=cur.parent}
      return null
    }
    matches(sel){
      return sel.split(',').some(part=>{
        part=part.trim()
        if(part.startsWith('.'))return this.className.split(/\s+/).includes(part.slice(1))
        return this.tag===part
      })
    }
    querySelectorAll(sel){
      const out=[]
      for(const c of this.children){
        if(c.matches(sel))out.push(c)
        out.push(...c.querySelectorAll(sel))
      }
      return out
    }
    querySelector(sel){return this.querySelectorAll(sel)[0]??null}
    focus(){this.focused=true}
    get text(){
      if(this.hidden)return ''
      const kids=this.tag==='details' && !this.open
        ? this.children.filter(c=>c.tag==='summary')
        : this.children
      return [this.textContent??'',...kids.map(c=>c.text)].join(' ').replace(/\s+/g,' ').trim()
    }
  }
  const main=new Node('main')
  const doc={
    title:'',documentElement:{lang:''},
    querySelector:()=>main,
    createElement:tag=>new Node(tag),
    createElementNS:(_,tag)=>new Node(tag),
    addEventListener(){},removeEventListener(){}
  }
  return {main,doc}
}

function mountHtml(html){
  const {main,doc}=makeDom()
  const script=html.match(/<script\b[^>]*>([\s\S]+)<\/script>/)?.[1]
  assert(script)
  runInNewContext(script,{
    document:doc,
    window:{addEventListener(){},removeEventListener(){}},
    ResizeObserver:class{observe(){} disconnect(){}},
  },{timeout:1500})
  return {main,doc}
}

test('task-tracker and team-tracker are discoverable with balanced fictional counts',()=>{
  const taskHits=list('task-tracker','basic'==='basic'?32:32,'basic')
  const teamHits=list('team-tracker',32,'basic')
  assert(taskHits.some(x=>x.example.use==='task-tracker'))
  assert(teamHits.some(x=>x.example.use==='team-tracker'))
  assert(list('团队').some(x=>x.example.use==='team-tracker'))
  assert(list('bot').some(x=>x.example.use==='task-tracker'))

  const single=compile(load('task-tracker'))
  const singleNode=single.ui.children[0]
  assert.equal(singleNode.tag,'TaskTracker')
  assert.equal(singleNode.p.mode,'single')
  assert.equal(singleNode.p.tasks.length,7)
  const singleCounts=Object.create(null)
  for(const t of singleNode.p.tasks) singleCounts[t.s]=(singleCounts[t.s]??0)+1
  assert.deepEqual({...singleCounts},{needs_you:1,in_progress:2,waiting:2,planned:1,done:1})
  assert.equal(Object.values(singleCounts).reduce((a,b)=>a+b,0),7)
  assert.equal(singleNode.p.tasks.reduce((sum,t)=>sum+t.w,0),2)

  const team=compile(load('team-tracker'))
  const teamNode=team.ui.children[0]
  assert.equal(teamNode.tag,'TaskTracker')
  assert.equal(teamNode.p.mode,'team')
  assert.equal(teamNode.p.tasks.length,9)
  assert.equal(teamNode.p.roster.length,6)
  const paused=teamNode.p.roster.filter(b=>b.paused)
  assert.equal(paused.length,1)
  assert.equal(teamNode.p.tasks.filter(t=>t.b===paused[0].name).length,0)
  const perBot=teamNode.p.roster.reduce((sum,b)=>sum+teamNode.p.tasks.filter(t=>t.b===b.name).length,0)
  assert.equal(perBot,teamNode.p.tasks.length)
  assert.equal(teamNode.p.tasks.reduce((sum,t)=>sum+t.w,0),3)
})

test('TaskTracker counts each task once even with many workers and enforces validation safeguards',()=>{
  const multi=compile(`<UI title="Multi-worker check">
    <TaskTracker scope="Ops · Snapshot" updated="Example · 10:00" bots="Alpha;Beta|paused"
      items="201|in_progress|Run migration|Three workers active|Alpha|PR #9|Verify checksum|Run log #1|3;202|needs_you|Approve cutover|Ready for sign-off|Alpha||Confirm window|Checklist green|2"/>
  </UI>`)
  const node=multi.ui.children[0]
  assert.equal(node.p.tasks.length,2)
  assert.equal(node.p.tasks.reduce((s,t)=>s+t.w,0),5)

  const {main}=mountHtml(render(`<UI title="Multi-worker check">
    <TaskTracker scope="Ops · Snapshot" updated="Example · 10:00" bots="Alpha;Beta|paused"
      items="201|in_progress|Run migration|Three workers active|Alpha|PR #9|Verify checksum|Run log #1|3;202|needs_you|Approve cutover|Ready for sign-off|Alpha||Confirm window|Checklist green|2"/>
  </UI>`))
  assert.match(main.text,/1 needs you/)
  assert.match(main.text,/2 tasks · 2 open · 5 active workers/)
  assert.match(main.text,/2 tasks/)
  const chips=main.querySelectorAll('.t-chip').filter(c=>!c.hidden)
  assert.equal(chips[0].querySelector('.t-num').textContent,'2')
  assert.equal(chips[1].querySelector('.t-num').textContent,'1')
  assert.equal(chips[2].querySelector('.t-num').textContent,'1')

  const bad=[
    '<TaskTracker scope="S" updated="Now" items="101|in_progress|A;101|done|Duplicate"/>',
    '<TaskTracker scope="S" updated="Now" items="101|blocked|Unknown status"/>',
    '<TaskTracker scope="S" updated="Now" items="101|done|Bad workers||||||-1"/>',
    '<TaskTracker scope="S" updated="Now" items="101|done|Too many workers||||||100"/>',
    '<TaskTracker scope="S" updated="Now" items="101|done|Bad workers||||||two"/>',
    '<TaskTracker scope="S" updated="Now" items="101|done"/>',
    '<TaskTracker scope="S" updated="Now" items="101|done|A|b|c|d|e|f|0|extra"/>',
    '<TaskTracker scope="S" updated="Now" items="none" mode="invalid"/>',
    '<TaskTracker scope="S" updated="Now" items="none" pageSize={0}/>',
    '<TaskTracker scope="S" updated="Now" items="none" pageSize={51}/>',
    '<TaskTracker scope="S" updated="Now" items="none" labels="A|B|C"/>',
    '<TaskTracker scope="S" updated="Now" items="none" bots="A|unknown"/>',
    '<TaskTracker scope="S" updated="Now" items="none" bots="A;A"/>',
    '<TaskTracker scope="S" updated="Now" items="' + Array.from({length:201},(_,i)=>(i+1)+'|planned|Task '+(i+1)).join(';') + '"/>',
    '<TaskTracker scope="S" updated="Now" items="none" bots="' + Array.from({length:65},(_,i)=>'Bot'+(i+1)).join(';') + '"/>',
    '<TaskTracker scope="S" updated="Now" items="1|done|One;2|done|Two" total={1}/>',
  ]
  for(const frag of bad) assert.throws(()=>compile('<UI title="Bad">'+frag+'</UI>'),frag)
  assert.throws(
    ()=>compile('<UI title="Over"><TaskTracker scope="S" updated="Now" items="'+Array.from({length:201},(_,i)=>(i+1)+'|planned|T'+(i+1)).join(';')+'"/></UI>'),
    /Expected up to 200 tasks \(got 201\)/
  )
  assert.throws(
    ()=>compile('<UI title="OverBots"><TaskTracker scope="S" updated="Now" items="none" bots="'+Array.from({length:65},(_,i)=>'Bot'+(i+1)).join(';')+'"/></UI>'),
    /Expected up to 64 bots \(got 65\)/
  )
})

test('general Param 512-char limit remains enforced for unrelated templates and non-data inputs',()=>{
  const s512='a'.repeat(512), s513='a'.repeat(513)
  assert.doesNotThrow(()=>compile(load('heading'),{caption:s512}))
  assert.throws(()=>compile(load('heading'),{caption:s513}),/Invalid parameter caption/)
  assert.doesNotThrow(()=>compile(load('entry'),{body:s512}))
  assert.throws(()=>compile(load('entry'),{body:s513}),/Invalid parameter body/)
  assert.doesNotThrow(()=>compile(load('checklist'),{caption:s512}))
  assert.throws(()=>compile(load('checklist'),{caption:s513}),/Invalid parameter caption/)
  assert.throws(()=>compile(load('comparison'),{rows:s513}),/Invalid parameter rows/)
  // TaskTracker non-data params (title, scope, updated) still enforce 512 chars
  assert.doesNotThrow(()=>compile(load('task-tracker'),{scope:s512}))
  assert.throws(()=>compile(load('task-tracker'),{scope:s513}),/Invalid parameter scope/)
  assert.throws(()=>compile(load('task-tracker'),{title:s513}),/Invalid parameter title/)
  assert.throws(()=>compile(load('task-tracker'),{updated:s513}),/Invalid parameter updated/)
  // Sharing an items Param with Text must not bypass the 512-char limit
  const shared=`<UI title="Leak"><Param name="items" value="1|done|ok"/><TaskTracker scope="S" updated="Now" items={items}/><Text>{items}</Text></UI>`
  assert.throws(()=>compile(shared,{items:s513}),/Invalid parameter items/)
  // Unused Param named items must not bypass 512 chars
  const unused=`<UI title="Unused"><Param name="items" value="ok"/><Text>hi</Text></UI>`
  assert.throws(()=>compile(unused,{items:s513}),/Invalid parameter items/)
  // Tracker-specific data Param caps are strictly enforced too
  assert.throws(()=>compile(load('team-tracker'),{bots:'b'.repeat(4097)}),/Invalid parameter bots/)
  assert.throws(()=>compile(load('team-tracker'),{items:'x'.repeat(36865)}),/Invalid parameter items/)

  // Optional incomplete-scope total explicitly labels partial snapshots
  const partialHtml=render(`<UI title="Partial"><TaskTracker scope="Ops · Subset" updated="09:00" total={140} items="1|needs_you|First|Need sign-off;2|in_progress|Second|Running"/></UI>`)
  const {main}=mountHtml(partialHtml)
  assert.match(main.text,/Incomplete scope: showing 2 of 140 tasks\./)
})

function buildScaleFixture() {
  const activeBots=[
    'Studio','Events','Operations','Publishing','Support','Billing',
    'Design','Docs','QA','Release','Security','Infra',
    'Analytics','Onboarding','Localization','Partners','Logistics','Venue',
    'Audio','Video','Stage','Catering','Badges','Transport'
  ]
  const emptyActive=['Benchmarks','Sandbox']
  const pausedEmpty=['Archive','LegacyImport']
  const bots=[...activeBots,...emptyActive,...pausedEmpty.map(n=>n+'|paused')].join(';')
  // 24 active bots with tasks summing to 116: 20 bots x 5 = 100, 4 bots x 4 = 16 -> 116 tasks
  const statuses=['needs_you','in_progress','waiting','planned','done','canceled']
  const waitReasons=[
    'Waiting for carrier confirmation','Waiting for venue fire inspection',
    'Waiting for vendor invoice revision','Waiting for press proof sign-off',
    'Waiting for translation review','Waiting for audio license clearance'
  ]
  const rows=[]
  let num=1001, expectedWorkers=0
  const statusTotals={needs_you:0,in_progress:0,waiting:0,planned:0,done:0,canceled:0}
  const perBot=Object.fromEntries([...activeBots,...emptyActive,...pausedEmpty].map(n=>[n,0]))
  for(let b=0;b<activeBots.length;b++){
    const count=b<20?5:4
    const bot=activeBots[b]
    for(let k=0;k<count;k++){
      const idx=rows.length
      const id=String(num++)
      const s=idx===115?'waiting':statuses[(idx*5+b)%statuses.length]
      statusTotals[s]++
      perBot[bot]++
      const workers=(s==='in_progress' && idx%3===0)?((idx%3)+2):((s==='needs_you' && idx%7===0)?2:0)
      expectedWorkers+=workers
      const isFinal=idx===115
      const title=isFinal?'Finalize closing checklist':`${bot} deliverable ${k+1}`
      const outcome=isFinal
        ?'Waiting for final venue handover sign-off'
        :(s==='waiting'?waitReasons[idx%waitReasons.length]:`${bot} update for item ${id}`)
      const ref=idx%2===0?(idx%4===0?`Issue example/ops#${id}`:`PR #${idx+10}`):''
      const next=isFinal?'Collect signed handover sheet from site lead':`Advance ${bot.toLowerCase()} step ${k+1}`
      const evidence=isFinal?'Walkthrough log #W-116 recorded':`Snapshot log #L-${id}`
      rows.push([id,s,title,outcome,bot,ref,next,evidence,workers].join('|'))
    }
  }
  return {bots,items:rows.join(';'),statusTotals,perBot,expectedWorkers,totalTasks:rows.length,totalBots:28}
}

test('team-tracker handles synthetic 28-bot, 116-task scale snapshot with rollover, search, filtering and no omissions',()=>{
  const fx=buildScaleFixture()
  assert.equal(fx.totalTasks,116)
  assert.equal(fx.totalBots,28)
  assert(fx.expectedWorkers>0)
  const html=reuse('team-tracker',{
    title:'All Orca work · Scale',
    scope:'Open items + closed today',
    updated:'Example · 9:00 AM',
    bots:fx.bots,
    items:fx.items,
    pageSize:7
  })
  assert(Buffer.byteLength(html)<512000)
  const {main}=mountHtml(html)

  // Verify reconciled totals and separation of task vs worker totals
  assert.match(main.text,new RegExp(`24 of 28 bots with tasks · 2 paused`))
  const expectedOpen=116-fx.statusTotals.done-fx.statusTotals.canceled
  assert.match(main.text,new RegExp(`116 tasks · ${expectedOpen} open · ${fx.expectedWorkers} active workers`))
  assert.match(main.text,/1–7 of 116 tasks/)
  const chips=main.querySelectorAll('.t-chip').filter(c=>!c.hidden)
  assert.equal(chips[0].querySelector('.t-num').textContent,'116')
  const chipSum=chips.slice(1).reduce((s,c)=>s+Number(c.querySelector('.t-num').textContent),0)
  assert.equal(chipSum,116)

  // Rollover to final page (page 17: 113–116 of 116 tasks) via Last button
  const footBtns=main.querySelector('.t-foot').querySelectorAll('button')
  const firstBtn=footBtns.find(b=>b.textContent==='«')
  const nextBtn=footBtns.find(b=>b.textContent==='Next')
  const lastBtn=footBtns.find(b=>b.textContent==='»')
  assert.equal(firstBtn.hidden,false)
  assert.equal(lastBtn.hidden,false)
  assert.equal(firstBtn.disabled,true)
  assert.equal(lastBtn.disabled,false)
  lastBtn.dispatch('click')
  assert.match(main.text,/113–116 of 116 tasks/)
  assert.equal(main.querySelectorAll('details').length,4)
  assert.equal(nextBtn.disabled,true)
  assert.equal(lastBtn.disabled,true)
  assert.match(main.text,/#1116/)
  assert.match(main.text,/Finalize closing checklist/)

  // Search by final item (#1116), expand it, then clear search
  const search=main.querySelector('.t-search')
  search.value='#1116'
  search.dispatch('input')
  assert.equal(main.querySelectorAll('details').length,1)
  assert.match(main.text,/1 task/)
  const finalRow=main.querySelector('details')
  finalRow.open=true
  finalRow.dispatch('toggle')
  assert.match(finalRow.text,/Collect signed handover sheet from site lead/)
  assert.match(finalRow.text,/Walkthrough log #W-116 recorded/)
  search.dispatch('keydown',{key:'Escape'})
  assert.equal(search.value,'')
  assert.match(main.text,/1–7 of 116 tasks/)

  // Filter by Waiting, expand a filtered row, then clear back to All
  const waitingChip=main.querySelectorAll('.t-chip').find(c=>c.className.includes('s-waiting'))
  waitingChip.dispatch('click')
  assert.equal(Number(waitingChip.querySelector('.t-num').textContent),fx.statusTotals.waiting)
  const filteredRow=main.querySelector('details')
  filteredRow.open=true
  filteredRow.dispatch('toggle')
  assert.match(filteredRow.text,/Next step:/)
  main.querySelectorAll('.t-chip')[0].dispatch('click')
  assert.match(main.text,/1–7 of 116 tasks/)

  // Roster paging covers all 28 bots including 2 empty active and 2 paused empty bots
  main.querySelector('.t-roster-btn').dispatch('click')
  assert.match(main.text,/1–10 of 28 bots/)
  const rosterLast=main.querySelector('.t-foot').querySelectorAll('button').find(b=>b.textContent==='»')
  rosterLast.dispatch('click')
  assert.match(main.text,/21–28 of 28 bots/)
  assert.match(main.text,/Archive/)
  assert.match(main.text,/LegacyImport/)
  assert.match(main.text,/Benchmarks/)
  assert.match(main.text,/Sandbox/)
  // Select empty active bot Sandbox
  const sandboxBtn=main.querySelectorAll('.t-bot').find(b=>b.text.includes('Sandbox'))
  sandboxBtn.dispatch('click')
  assert.match(main.text,/Sandbox has no tasks in this scope\./)
})

test('TaskTracker escapes untrusted text, delimiter escapes and handles missing fields and zero states',()=>{
  const xss='</script><script>alert(1)</script><img src=x onerror=alert(2)>'
  const src=`<UI title="Safety check">
    <TaskTracker
      scope="Scope &amp; Check"
      updated="09:00"
      items="301|needs_you|Choose A \\| B\\; final|Check ${xss}|Studio|PR #7|Confirm \\\\ path|Note &lt;ok&gt;|0;302|planned|Minimal row"
    />
  </UI>`
  const html=render(src)
  assert(Buffer.byteLength(html)<512000)
  assert.equal(html.match(/<script /g).length,1)
  assert.equal(html.match(/<\/script>/g).length,1)
  assert(!html.includes('<img src=x'))
  assert.doesNotMatch(html,/\beval\(|\bFunction\(|\.innerHTML|<script src=|\bfetch\(/)
  assert(html.includes('color-scheme'))

  const {main}=mountHtml(html)
  const rows=main.querySelectorAll('details')
  assert.equal(rows.length,2)
  assert.equal(rows[0].querySelector('.t-title').textContent,'Choose A | B; final')
  assert.equal(rows[0].querySelector('.t-hint').textContent,'Check '+xss)
  assert.equal(rows[1].querySelector('.t-title').textContent,'Minimal row')
  assert.equal(rows[1].querySelector('.t-hint').textContent,'Planned')
  rows[1].open=true
  assert.match(rows[1].text,/No next step or evidence recorded/)
  assert.doesNotMatch(rows[1].text,/undefined|null/)

  const zeroHtml=render(`<UI title="Zero state"><TaskTracker scope="Empty · Today" updated="09:00" items="none"/></UI>`)
  const {main:zeroMain}=mountHtml(zeroHtml)
  assert.match(zeroMain.text,/0 need you/)
  assert.match(zeroMain.text,/No tasks in this scope/)
  assert.equal(zeroMain.querySelector('.t-strip').hidden,true)
  assert.equal(zeroMain.querySelector('.t-expand').hidden,true)
})

test('team-tracker supports filtering, bot selection, empty/paused bots, search, paging, expand and reset',()=>{
  const html=reuse('team-tracker',{
    title:'All Orca work',
    scope:'All bots · Open + closed today',
    updated:'Example · 9:00 AM',
    bots:'Studio;Events;Operations;Publishing;Support;Archive|paused',
    items:'101|needs_you|Approve event poster|Two drafts ready|Studio||Choose A or B|Drafts uploaded|0;102|in_progress|Book rehearsal room|Venue checking dates|Events|Issue example/events#23|Confirm Friday slot|Two venues queried|3;103|in_progress|Proofread program|First proof ready|Operations|PR #18|Check pagination|Draft PDF ready|0;104|waiting|Confirm delivery|Waiting for carrier|Publishing||Notify reception|Booking #D4|0;105|waiting|Review stage layout|Crew needs dimensions|Support||Add rig height|Diagram archived|0;106|planned|Prepare outreach|Starts after date locks|Studio||Export list|Template ready|0;107|done|File receipt|Receipt filed|Events||No action|Receipt R-204|0;108|done|Publish schedule|Calendar updated|Operations|PR #19|Keep synced|4 slots checked|0;109|canceled|Old seating plan|Superseded by small hall|Publishing||Archived|Note #C2|0',
    pageSize:7
  })
  const {main}=mountHtml(html)
  assert(html.includes('<html lang="en">'))
  assert.match(main.text,/1 needs you/)
  assert.match(main.text,/5 of 6 bots with tasks · 1 paused/)
  assert.match(main.text,/9 tasks · 6 open · 3 active workers/)
  assert.match(main.text,/1–7 of 9 tasks/)
  assert.equal(main.querySelectorAll('details').length,7)

  // Page 2
  const footBtns=main.querySelector('.t-foot').querySelectorAll('button')
  const nextBtn=footBtns.find(b=>b.textContent==='Next')
  const prevBtn=footBtns.find(b=>b.textContent==='Previous')
  assert.equal(prevBtn.disabled,true)
  assert.equal(nextBtn.disabled,false)
  nextBtn.dispatch('click')
  assert.match(main.text,/8–9 of 9 tasks/)
  assert.equal(main.querySelectorAll('details').length,2)
  assert.equal(nextBtn.disabled,true)
  prevBtn.dispatch('click')
  assert.equal(main.querySelectorAll('details').length,7)

  // Expand all / Collapse all + Escape collapse
  const expandBtn=main.querySelector('.t-expand')
  expandBtn.dispatch('click')
  assert(main.querySelectorAll('details').every(d=>d.open))
  assert.match(expandBtn.text,/Collapse all/)
  const firstRow=main.querySelectorAll('details')[0]
  firstRow.dispatch('keydown',{key:'Escape'})
  assert.equal(firstRow.open,false)
  assert.equal(firstRow.querySelector('summary').focused,true)
  expandBtn.dispatch('click')
  assert(main.querySelectorAll('details').every(d=>d.open))
  expandBtn.dispatch('click')
  assert(main.querySelectorAll('details').every(d=>!d.open))

  // Status filter chip
  const waitingChip=main.querySelectorAll('.t-chip').find(c=>c.className.includes('s-waiting'))
  waitingChip.dispatch('click')
  assert.equal(main.querySelectorAll('details').length,2)
  assert.equal(waitingChip.getAttribute('aria-pressed'),'true')
  const allChip=main.querySelectorAll('.t-chip')[0]
  allChip.dispatch('click')
  assert.equal(main.querySelectorAll('details').length,7)

  // Search with # prefix and no-match zero state + Escape clear
  const search=main.querySelector('.t-search')
  search.value='#102'
  search.dispatch('input')
  assert.equal(main.querySelectorAll('details').length,1)
  assert.match(main.text,/Book rehearsal room/)
  search.value='no-such-task-xyz'
  search.dispatch('input')
  assert.equal(main.querySelectorAll('details').length,0)
  assert.match(main.text,/No matching tasks/)
  search.dispatch('keydown',{key:'Escape'})
  assert.equal(search.value,'')
  assert.equal(main.querySelectorAll('details').length,7)

  // Select paused/empty bot (Archive is index 5)
  const select=main.querySelector('.t-select')
  select.value='5'
  select.dispatch('change')
  assert.equal(main.querySelectorAll('details').length,0)
  assert.match(main.text,/Archive is paused/)
  assert.match(main.text,/0 need you/)

  // Bots roster toggle keeps whole-team totals consistent (not stale Archive filter),
  // and returning to Tasks via Show tasks restores Archive selection
  const rosterBtn=main.querySelector('.t-roster-btn')
  rosterBtn.dispatch('click')
  assert.match(main.text,/1 needs you/)
  assert.match(main.text,/5 of 6 bots with tasks · 1 paused/)
  assert.match(main.text,/9 tasks · 6 open · 3 active workers/)
  assert.doesNotMatch(main.text,/Archive · paused/)
  rosterBtn.dispatch('click')
  assert.equal(select.value,'5')
  assert.match(main.text,/Archive is paused/)
  assert.match(main.text,/0 need you/)

  // Bots roster drill-down moves focus cleanly for both non-empty and empty bots
  rosterBtn.dispatch('click')
  const botRows=main.querySelectorAll('.t-bot')
  assert.equal(botRows.length,6)
  assert.match(botRows[0].text,/Studio/)
  assert(botRows.some(r=>/Archive/.test(r.text) && /Paused/.test(r.text)))
  // Empty/paused bot drill-down focuses the persistent bot <select>
  const archiveRow=botRows.find(r=>/Archive/.test(r.text))
  archiveRow.dispatch('click')
  assert.equal(select.value,'5')
  assert.equal(select.focused,true)
  // Non-empty bot drill-down focuses the first task row <summary>
  rosterBtn.dispatch('click')
  main.querySelectorAll('.t-bot')[0].dispatch('click')
  assert.equal(select.value,'0')
  assert.equal(main.querySelectorAll('details').length,2)
  assert.equal(main.querySelector('summary').focused,true)

  // Reset restores filters, bot selection, search and expanded state
  const resetHtml=render(`<UI title="Reset test">
    <TaskTracker scope="Team" updated="09:00" bots="Alpha;Beta" labels="Action|Doing|Hold|Next|Complete|Dropped"
      items="1|needs_you|First|One|Alpha;2|done|Second|Two|Beta"/>
    <Reset label="Restore"/>
  </UI>`)
  const {main:rm}=mountHtml(resetHtml)
  assert.match(rm.text,/Action 1/)
  rm.querySelector('.t-select').value='1'
  rm.querySelector('.t-select').dispatch('change')
  assert.equal(rm.querySelectorAll('details').length,1)
  const resetBtn=rm.querySelectorAll('button').find(b=>b.textContent==='Restore')
  resetBtn.dispatch('click')
  assert.equal(rm.querySelector('.t-select').value,'-1')
  assert.equal(rm.querySelectorAll('details').length,2)

  // Default Chinese template renders localized Chinese labels
  const zhHtml=reuse('task-tracker')
  assert(zhHtml.includes('<html lang="zh-CN">'))
  const {main:zm}=mountHtml(zhHtml)
  assert.match(zm.text,/需你处理 1/)
  assert.match(zm.text,/6 项未完成 · 2 个活跃进程/)
  assert.match(zm.text,/7 项任务/)
})

test('canonical owner casing, locale switches and 16-char IDs stay consistent',async()=>{
  // 1. Declared roster casing: bots="Studio" + task owned by "studio"
  const declared=compile(`<UI title="Case declared">
    <TaskTracker scope="Ops" updated="09:00" bots="Studio;Archive|paused"
      items="1|needs_you|Poster|Draft ready|studio||Choose|Proof|0;2|done|Receipt|Filed|STUDIO"/>
  </UI>`)
  assert.deepEqual(declared.ui.children[0].p.tasks.map(t=>t.b),['Studio','Studio'])
  assert.deepEqual(declared.ui.children[0].p.roster.map(b=>b.name),['Studio','Archive'])
  const {main:dm}=mountHtml(render(`<UI title="Case declared">
    <TaskTracker scope="Ops" updated="09:00" bots="Studio;Archive|paused"
      items="1|needs_you|Poster|Draft ready|studio||Choose|Proof|0;2|done|Receipt|Filed|STUDIO"/>
  </UI>`))
  const dSel=dm.querySelector('.t-select')
  assert.match(dSel.children[1].textContent,/Studio \(2\)/)
  dSel.value='0'
  dSel.dispatch('change')
  assert.equal(dm.querySelectorAll('details').length,2)
  assert.match(dm.text,/1 needs you/)

  // 2. Inferred roster casing: no bots attribute, tasks use "Events" and "events"
  const inferred=compile(`<UI title="Case inferred">
    <TaskTracker scope="Ops" updated="09:00" mode="team"
      items="1|in_progress|Room|Checking|Events;2|waiting|Audio|Pending|events"/>
  </UI>`)
  assert.deepEqual(inferred.ui.children[0].p.roster.map(b=>b.name),['Events'])
  assert.deepEqual(inferred.ui.children[0].p.tasks.map(t=>t.b),['Events','Events'])

  // 3. Sidebar locale switches (EN -> ZH -> EN) preserve filtered bot without "undefined"
  const {mount}=await import('../intelligent-ui/engine/runtime.mjs')
  const {evaluate}=await import('../intelligent-ui/engine/expressions.mjs')
  const {drawPlot}=await import('../intelligent-ui/engine/plot.mjs')
  const {drawRelation}=await import('../intelligent-ui/engine/relations.mjs')
  const {english}=await import('../plugin/english.mjs')
  const translate=node=>{
    if((node.type==='Literal'||node.type==='JSXText') && typeof node.value==='string' && Object.hasOwn(english,node.value))
      node.value=english[node.value]
    for(const child of Object.values(node))if(child && typeof child==='object')translate(child)
  }
  const teamSrc=load('team-tracker')
  const enPage=compile(teamSrc,{},false,translate)
  const zhPage=compile(teamSrc,{},false)
  const enDom=makeDom()
  globalThis.document=enDom.doc; globalThis.window={addEventListener(){},removeEventListener(){}}
  const enMount=mount(enPage,evaluate,drawPlot,drawRelation,enDom.main,false,undefined,true)
  // Select Studio (index 0) in English
  enDom.main.querySelector('.t-select').value='0'
  enDom.main.querySelector('.t-select').dispatch('change')
  assert.equal(enDom.main.querySelectorAll('details').length,2)
  assert.match(enDom.main.text,/Studio/)
  // Switch EN -> ZH keeping previous state
  const zhDom=makeDom()
  globalThis.document=zhDom.doc
  const zhMount=mount(zhPage,evaluate,drawPlot,drawRelation,zhDom.main,false,enMount,false)
  assert.equal(zhDom.main.querySelector('.t-select').value,'0')
  assert.equal(zhDom.main.querySelectorAll('details').length,2)
  assert.match(zhDom.main.text,/工坊/)
  assert.doesNotMatch(zhDom.main.text,/undefined/)
  // Switch ZH -> EN keeping previous state (select paused 归档 index 5 first)
  zhDom.main.querySelector('.t-select').value='5'
  zhDom.main.querySelector('.t-select').dispatch('change')
  assert.match(zhDom.main.text,/归档 已暂停/)
  const backEnDom=makeDom()
  globalThis.document=backEnDom.doc
  mount(enPage,evaluate,drawPlot,drawRelation,backEnDom.main,false,zhMount,true)
  assert.equal(backEnDom.main.querySelector('.t-select').value,'5')
  assert.match(backEnDom.main.text,/Archive is paused/)
  assert.doesNotMatch(backEnDom.main.text,/undefined/)
  // Stale invalid selection resets safely to All bots (-1)
  const staleDom=makeDom()
  globalThis.document=staleDom.doc
  const bk=enPage.ui.children[0].p.key+'b'
  mount(enPage,evaluate,drawPlot,drawRelation,staleDom.main,false,{state:{[bk]:'MissingBot'},nested:[]},true)
  assert.equal(staleDom.main.querySelector('.t-select').value,'-1')
  assert.equal(staleDom.main.querySelectorAll('details').length,7)
  assert.doesNotMatch(staleDom.main.text,/undefined/)
  delete globalThis.document; delete globalThis.window

  // 4. Max-length 16-char ID compiles and renders full ID
  const longIdHtml=render(`<UI title="Long IDs"><TaskTracker scope="Ops" updated="09:00" items="1234567890123456|needs_you|Long identifier check|Outcome text"/></UI>`)
  const {main:lm}=mountHtml(longIdHtml)
  assert.equal(lm.querySelector('.t-id').textContent,'#1234567890123456')
})

test('both templates render cleanly through render.mjs --reply in an isolated scratch dir',t=>{
  const scratch=mkdtempSync(join(tmpdir(),'iui-tracker-'))
  t.after(()=>rmSync(scratch,{recursive:true,force:true}))
  const draft='Single:\n```ui\n{"use":"task-tracker"}\n```\n\nTeam:\n```ui\n{"use":"team-tracker"}\n```\n'
  const out=execFileSync(process.execPath,['intelligent-ui/scripts/render.mjs','--reply','--compact'],{
    input:draft,encoding:'utf8',env:{...process.env,ORCA_CHAT_SCRATCH_DIR:scratch}
  }).trim().split('\n')
  assert.equal(out.length,2)
  for(const line of out){
    const file=line.match(/^::orca-visual\{file="(ui-[a-f0-9-]+\.html)" title="[^"\\\r\n]{1,120}"\}$/)?.[1]
    assert(file,line)
    const html=readFileSync(join(scratch,file),'utf8')
    assert(html.includes('TaskTracker'))
    assert(Buffer.byteLength(html)<512000)
  }
})
