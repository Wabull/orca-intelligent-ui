import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {runInNewContext} from 'node:vm'
import {compile,render} from '../intelligent-ui/engine/compiler.mjs'
import {list,load,reuse} from '../intelligent-ui/engine/library.mjs'

function makeDom(lang='') {
  class Node {
    constructor(tag){
      this.tag=tag; this.localName=tag; this.tagName=tag.toUpperCase(); this.className=''; this.children=[]
      this.attrs={}; this.dataset={}; this.style={setProperty(k,v){this[k]=v}}; this.listeners={}
      this.hidden=false; this.disabled=false; this.open=false; this.value=''
      this.parent=null
    }
    get parentElement(){return this.parent}
    get options(){return this.children.filter(c=>c.tag==='option')}
    get classList(){
      const self=this
      const parts=()=>self.className.split(/\s+/).filter(Boolean)
      return {
        add(c){const s=new Set(parts());s.add(c);self.className=[...s].join(' ')},
        contains(c){return parts().includes(c)},
        [Symbol.iterator](){return parts()[Symbol.iterator]()}
      }
    }
    append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
    prepend(...nodes){for(const n of nodes.reverse()){n.parent=this;this.children.unshift(n)}}
    replaceWith(node){
      if(!this.parent)return
      const i=this.parent.children.indexOf(this)
      if(i>=0){node.parent=this.parent;this.parent.children.splice(i,1,node);this.parent=null}
    }
    replaceChildren(...nodes){this.children=[];this.append(...nodes)}
    setAttribute(k,v){this.attrs[k]=String(v)}
    getAttribute(k){return this.attrs[k]}
    addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)}
    click(){this.dispatch('click')}
    dispatchEvent(e){this.dispatch(e.type,e)}
    dispatch(type,event={}){
      const e={type,preventDefault(){},target:this,...event}
      if(type==='click' && this.onclick)this.onclick(e)
      if(type==='input' && this.oninput)this.oninput(e)
      if(type==='change' && this.onchange)this.onchange(e)
      if(type==='keydown' && this.onkeydown)this.onkeydown(e)
      for(const fn of this.listeners[type]??[])fn(e)
      if(this.parent && ['keydown','pointerdown','focusin','click'].includes(type))this.parent.dispatch(type,e)
    }
    closest(sel){
      let cur=this
      while(cur){if(cur.matches(sel))return cur;cur=cur.parent}
      return null
    }
    _matchSimple(part){
      const attrMatches=[...part.matchAll(/\[([^\]=]+)(?:=([^\]]+))?\]/g)]
      const base=part.replace(/\[[^\]]+\]/g,'')
      const classes=[...base.matchAll(/\.([A-Za-z0-9_-]+)/g)].map(m=>m[1])
      const tag=base.replace(/\.[A-Za-z0-9_-]+/g,'')
      if(tag && this.tag!==tag)return false
      const cls=this.className.split(/\s+/).filter(Boolean)
      for(const c of classes)if(!cls.includes(c))return false
      for(const [,k,v] of attrMatches){
        const raw=k==='open'?(this.open?'':undefined):this.attrs[k]
        if(raw===undefined)return false
        if(v!==undefined && raw!==v.replace(/^["']|["']$/g,''))return false
      }
      return true
    }
    matches(sel){
      return sel.split(',').some(chain=>{
        const tokens=chain.trim().split(/\s+/).filter(Boolean)
        if(!tokens.length || !this._matchSimple(tokens[tokens.length-1]))return false
        let cur=this.parent
        for(let i=tokens.length-2;i>=0;i--){
          while(cur && !cur._matchSimple(tokens[i]))cur=cur.parent
          if(!cur)return false
          cur=cur.parent
        }
        return true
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
  const body=new Node('body')
  const main=new Node('main')
  body.append(main)
  const doc={
    title:'',body,documentElement:{lang},
    querySelector:sel=>sel==='main'?main:body.querySelector(sel),
    querySelectorAll:sel=>body.querySelectorAll(sel),
    createElement:tag=>new Node(tag),
    createElementNS:(_,tag)=>new Node(tag),
    addEventListener(){},removeEventListener(){}
  }
  return {main,doc,body}
}

function mountHtml(html){
  const lang=html.match(/<html lang="([^"]+)"/)?.[1]??''
  const {main,doc,body}=makeDom(lang)
  const script=html.match(/<script\b[^>]*>([\s\S]+)<\/script>/)?.[1]
  assert(script)
  const selfWin={addEventListener(){},removeEventListener(){},innerWidth:800}
  selfWin.self=selfWin; selfWin.top=selfWin
  runInNewContext(script,{
    document:doc,
    window:selfWin,
    Event:class Event{constructor(type){this.type=type}},
    ResizeObserver:class{observe(){} disconnect(){}},
  },{timeout:1500})
  return {main,doc,body}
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
  assert.equal(singleNode.p.tasks.length,4)
  const singleCounts=Object.create(null)
  for(const t of singleNode.p.tasks) singleCounts[t.s]=(singleCounts[t.s]??0)+1
  assert.deepEqual({...singleCounts},{needs_you:1,in_progress:1,waiting:1,done:1})
  assert.equal(Object.values(singleCounts).reduce((a,b)=>a+b,0),4)
  assert.equal(singleNode.p.tasks.reduce((sum,t)=>sum+t.w,0),2)

  const team=compile(load('team-tracker'))
  const teamNode=team.ui.children[0]
  assert.equal(teamNode.tag,'TaskTracker')
  assert.equal(teamNode.p.mode,'team')
  assert.equal(teamNode.p.tasks.length,5)
  assert.equal(teamNode.p.pageSize,4)
  assert.equal(teamNode.p.roster.length,4)
  const paused=teamNode.p.roster.filter(b=>b.paused)
  assert.equal(paused.length,1)
  assert.equal(teamNode.p.tasks.filter(t=>t.b===paused[0].name).length,0)
  assert(teamNode.p.roster.some(b=>!b.paused&&!teamNode.p.tasks.some(t=>t.b===b.name)))
  const perBot=teamNode.p.roster.reduce((sum,b)=>sum+teamNode.p.tasks.filter(t=>t.b===b.name).length,0)
  assert.equal(perBot+1,teamNode.p.tasks.length)
  assert.equal(teamNode.p.tasks.reduce((sum,t)=>sum+t.w,0),3)
})

test('team-wide unassigned summaries use listed rows and survive filtering',()=>{
  const {main}=mountHtml(render(`<UI title="Ownership"><TaskTracker scope="Team" updated="Now" total={20}
    bots="Alpha;Archive|paused" items="1|done|One||alpha;2|waiting|Two||   ;3|done|Three||Unknown"/></UI>`))
  const count=()=>main.text.match(/1 unassigned team-wide/g)?.length??0
  assert.equal(count(),1)
  const search=main.querySelector('.t-search')
  search.value='nothing'
  search.dispatch('input')
  assert.equal(count(),1)
  const select=main.querySelector('.t-select')
  select.value='0'
  select.dispatch('change')
  assert.equal(count(),0)
  main.querySelector('.t-roster-btn').dispatch('click')
  assert.equal(count(),1)
  const empty=mountHtml(render('<UI title="No roster"><TaskTracker scope="Team" updated="Now" bots="none" items="1|done|One;2|done|Two"/></UI>')).main
  assert.match(empty.text,/2 tasks · 2 unassigned team-wide/)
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
  assert.doesNotMatch(html,/<meta name="color-scheme"/)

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
  assert.match(zm.text,/3 项未完成 · 2 个活跃进程/)
  assert.match(zm.text,/4 项任务/)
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
  // Switch ZH -> EN keeping the paused member selected.
  zhDom.main.querySelector('.t-select').value='3'
  zhDom.main.querySelector('.t-select').dispatch('change')
  assert.match(zhDom.main.text,/归档 已暂停/)
  const backEnDom=makeDom()
  globalThis.document=backEnDom.doc
  mount(enPage,evaluate,drawPlot,drawRelation,backEnDom.main,false,zhMount,true)
  assert.equal(backEnDom.main.querySelector('.t-select').value,'3')
  assert.match(backEnDom.main.text,/Archive is paused/)
  assert.doesNotMatch(backEnDom.main.text,/undefined/)
  // Stale invalid selection resets safely to All bots (-1)
  const staleDom=makeDom()
  globalThis.document=staleDom.doc
  const bk=enPage.ui.children[0].p.key+'b'
  mount(enPage,evaluate,drawPlot,drawRelation,staleDom.main,false,{state:{[bk]:'MissingBot'},nested:[]},true)
  assert.equal(staleDom.main.querySelector('.t-select').value,'-1')
  assert.equal(staleDom.main.querySelectorAll('details').length,4)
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

test('TaskTracker preserves literal backslashes, Windows paths, UNC paths, trailing slashes and adjacent escapes',()=>{
  const enc=s=>s.replaceAll('\\','\\\\').replaceAll('|','\\|').replaceAll(';','\\;')
  // 1. Direct Windows paths and owners with backslashes work without double-escaping
  const direct=compile(`<UI title="Backslash paths">
    <TaskTracker scope="Ops" updated="09:00"
      bots="ACME\\Studio;ACME\\\\|paused;Archive|paused"
      items="101|needs_you|Review A\\|\\|B|Check C\\;\\;D|ACME\\Studio|Ref E\\|\\;F|Open G\\;\\|H|C:\\Plans\\Proof.pdf|1;102|in_progress|Trailing slash before pipe|Folder C:\\Plans\\\\|ACME\\\\|PR #4|Check \\\\\\\\server\\\\share\\\\brief.pdf|C:\\Plans\\\\|2;103|done|Adjacent escapes|Literal I\\\\\\|J and K\\\\\\;L|acme\\studio|||C:\\End\\"
    />
  </UI>`)
  const tracker=direct.ui.children[0].p
  assert.deepEqual(tracker.roster,[
    {name:'ACME\\Studio',paused:false},
    {name:'ACME\\',paused:true},
    {name:'Archive',paused:true}
  ])
  assert.equal(tracker.tasks.length,3)
  assert.equal(tracker.tasks[0].t,'Review A||B')
  assert.equal(tracker.tasks[0].o,'Check C;;D')
  assert.equal(tracker.tasks[0].b,'ACME\\Studio')
  assert.equal(tracker.tasks[0].r,'Ref E|;F')
  assert.equal(tracker.tasks[0].n,'Open G;|H')
  assert.equal(tracker.tasks[0].e,'C:\\Plans\\Proof.pdf')
  assert.equal(tracker.tasks[0].w,1)
  assert.equal(tracker.tasks[1].o,'Folder C:\\Plans\\')
  assert.equal(tracker.tasks[1].b,'ACME\\')
  assert.equal(tracker.tasks[1].n,'Check \\\\server\\share\\brief.pdf')
  assert.equal(tracker.tasks[1].e,'C:\\Plans\\')
  assert.equal(tracker.tasks[1].w,2)
  assert.equal(tracker.tasks[2].o,'Literal I\\|J and K\\;L')
  assert.equal(tracker.tasks[2].b,'ACME\\Studio')
  assert.equal(tracker.tasks[2].e,'C:\\End\\')

  // 2. Trailing backslash before row separator ; splits rows cleanly
  const rowEdge=compile(`<UI title="Row edge">
    <TaskTracker scope="Ops" updated="09:00"
      items="1|done|First|C:\\Dir\\\\;2|waiting|Second|C:\\Next\\"/>
  </UI>`)
  assert.equal(rowEdge.ui.children[0].p.tasks.length,2)
  assert.equal(rowEdge.ui.children[0].p.tasks[0].o,'C:\\Dir\\')
  assert.equal(rowEdge.ui.children[0].p.tasks[1].o,'C:\\Next\\')

  // 3. Lossless round-trip across both templates (task-tracker and team-tracker) and labels
  const trickyOwner='Org\\Desk|1;2\\'
  const trickyEv='\\\\fileserver\\share\\a|b;c\\final\\'
  const teamHtml=reuse('team-tracker',{
    title:'Path roundtrip',
    scope:'Scope',
    updated:'09:00',
    bots:enc(trickyOwner)+'|active;Archive|paused',
    items:['101','in_progress',enc('Check | ; \\'),enc('C:\\Plans\\Proof.pdf'),enc(trickyOwner),enc('Ref\\1'),enc('Next\\'),enc(trickyEv),'1'].join('|'),
    pageSize:7
  })
  const {main:tm}=mountHtml(teamHtml)
  const row=tm.querySelector('details.t-row')
  row.open=true
  assert.equal(row.querySelector('.t-title').textContent,'Check | ; \\')
  assert(row.text.includes('C:\\Plans\\Proof.pdf'))
  assert(row.text.includes(trickyOwner))
  assert(row.text.includes(trickyEv))
  tm.querySelector('.t-select').value='0'
  tm.querySelector('.t-select').dispatch('change')
  assert.equal(tm.querySelectorAll('details.t-row').length,1)

  const singleHtml=reuse('task-tracker',{
    title:'单成员路径',
    scope:'范围',
    updated:'09:00',
    items:['201','done',enc('核对 C:\\Plans\\Proof.pdf'),enc('已归档 \\\\srv\\dir\\'),'',enc('PR #8'),enc('保留 \\| 与 \\;'),enc('D:\\Out\\'),'0'].join('|')
  })
  const {main:sm}=mountHtml(singleHtml)
  const sRow=sm.querySelector('details.t-row')
  sRow.open=true
  assert(sRow.text.includes('核对 C:\\Plans\\Proof.pdf'))
  assert(sRow.text.includes('\\\\srv\\dir\\'))
  assert(sRow.text.includes('D:\\Out\\'))

  // 4. Guards remain strict on empty rows/bots
  assert.throws(()=>compile(`<UI title="Bad"><TaskTracker scope="S" updated="09:00" items="1|done|Ok;"/></UI>`),/Empty task row/)
  assert.throws(()=>compile(`<UI title="Bad"><TaskTracker scope="S" updated="09:00" items="1|done|Ok;;2|done|Ok"/></UI>`),/Empty task row/)
  assert.throws(()=>compile(`<UI title="Bad"><TaskTracker scope="S" updated="09:00" bots="A;;B" items="1|done|Ok|O|A"/></UI>`),/Empty bot entry/)
})

test('themed hover and focus rules override light summary fallback inside TaskTracker',()=>{
  const css=readFileSync('intelligent-ui/engine/theme.css','utf8')
  assert(css.includes('.tracker summary.t-sum:hover,.tracker summary.t-sum:focus-visible{background:var(--surface);color:var(--fg)}'))
  assert(css.includes('.tracker .t-roster-btn:hover{background:var(--surface);color:var(--fg)}'))
  assert(css.includes('.tracker button.t-bot:hover,.tracker button.t-bot:focus-visible{background:var(--surface);color:var(--fg)}'))
  assert(css.includes('.tracker .t-foot button:hover:not(:disabled){background:var(--surface);color:var(--fg)}'))
  assert(css.includes('.tracker :focus-visible{outline:2px solid var(--ring,var(--fg));outline-offset:2px}'))
})

test('tracker icons and themes do not depend on a global background',()=>{
  const html=reuse('task-tracker')
  assert.doesNotMatch(html,/<meta name="color-scheme"/)
  assert.match(html,/d:'m7\.8 12 2\.9 3 5\.6-6','stroke-width':2\.2/)
})

test('native Orca chatDownload preserves bot, language, search, status, pagination and expanded rows across dynamic rerenders',async()=>{
  const {withDownloads}=await import('../intelligent-ui/scripts/chat-download.mjs')
  const chat='a'.repeat(32),file='ui-01234567-89ab-4def-89ab-0123456789ab.html',key='k'.repeat(64)

  const runNative=(html,href=null)=>{
    const lang=html.match(/<html lang="([^"]+)"/)?.[1]??''
    const {main,doc,body}=makeDom(lang)
    const script=html.match(/<script\b[^>]*>([\s\S]+)<\/script>/)?.[1]
    assert(script)
    const clicked=[]
    const isTop=Boolean(href)
    const u=isTop?new URL(href):new URL('http://127.0.0.1:41234/embed')
    const win={
      innerWidth:800,
      location:{href:u.href,pathname:u.pathname,hash:u.hash},
      addEventListener(){},removeEventListener(){},
      requestAnimationFrame(cb){cb()}
    }
    win.self=win
    win.top=isTop?win:{}
    runInNewContext(script,{
      document:doc,window:win,location:win.location,innerWidth:800,
      requestAnimationFrame:cb=>cb(),
      Event:class Event{constructor(type){this.type=type}},
      ResizeObserver:class{observe(){} disconnect(){}},
    },{timeout:1500})
    if(isTop){
      for(const b of main.querySelectorAll('.iui-export button')){
        const orig=b.onclick
        b.onclick=()=>{clicked.push(b.textContent); return orig?.()}
      }
    }
    return {main,doc,body,clicked}
  }

  // Case A: EN team-tracker -> select Events + expand #102 (dynamic rerender replaces initial details)
  const enTeam=withDownloads(reuse('team-tracker',{
    title:'All Orca work',
    scope:'All bots · Open + closed today',
    updated:'Example · 9:00 AM',
    bots:'Studio;Events;Operations;Publishing;Support;Archive|paused',
    items:'101|needs_you|Approve event poster|Two drafts ready|Studio||Choose A or B|Drafts uploaded|0;102|in_progress|Book rehearsal room|Venue checking dates|Events|Issue example/events#23|Confirm Friday slot|C:\\Plans\\Venue.pdf|3;103|in_progress|Proofread program|First proof ready|Operations|PR #18|Check pagination|Draft PDF ready|0;104|waiting|Confirm delivery|Waiting for carrier|Publishing||Notify reception|Booking #D4|0;105|waiting|Review stage layout|Crew needs dimensions|Support||Add rig height|Diagram archived|0;106|planned|Prepare outreach|Starts after date locks|Studio||Export list|Template ready|0;107|done|File venue receipt|Receipt filed|Events||No action|Receipt R-204|0;108|done|Publish schedule|Calendar updated|Operations|PR #19|Keep synced|4 slots checked|0;109|canceled|Old seating plan|Superseded by small hall|Publishing||Archived|Note #C2|0',
    pageSize:7
  }),file,{port:41234,key,chat})

  const embA=runNative(enTeam)
  embA.main.querySelector('.t-select').value='1'
  embA.main.querySelector('.t-select').dispatch('change')
  const row102=embA.main.querySelectorAll('details.t-row').find(d=>d.getAttribute('data-id')==='102')
  assert(row102)
  row102.open=true; row102.dispatch('toggle')
  const barA=embA.main.querySelector('.iui-export')
  barA.dispatch('pointerdown')
  const linksA=barA.querySelectorAll('a')
  assert.equal(linksA.length,2)
  const pngHrefA=linksA.find(a=>a.textContent==='PNG').href
  const svgHrefA=linksA.find(a=>a.textContent==='SVG').href
  assert(!pngHrefA.endsWith('#manual'))
  const boundary=runNative(enTeam)
  const boundaryLink=()=>{
    boundary.main.querySelector('.iui-export').dispatch('pointerdown')
    return boundary.main.querySelectorAll('.iui-export a')[0].href
  }
  const trackerQuery=boundary.main.querySelector('.t-search')
  for(const n of [200,201]){
    trackerQuery.value='x'.repeat(n)
    assert.equal(boundaryLink().endsWith('#manual'),n===201)
  }
  const base=pngHrefA.split('#')[0]
  const legacy=base+'#'+encodeURIComponent(JSON.stringify([800,[],[[0,{q:'x'.repeat(201)}]]]))
  assert.match(runNative(enTeam,legacy).body.text,/Adjust the preview/)
  trackerQuery.value=''
  boundary.main.querySelector('.t-select').value=''
  assert.deepEqual(JSON.parse(decodeURIComponent(boundaryLink().split('#')[1])),[800,[]])
  boundary.main.querySelector('.t-select').value='0'
  assert.equal(JSON.parse(decodeURIComponent(boundaryLink().split('#')[1]))[2][0][1].b,'0')

  const multi=withDownloads(render(`<UI title="Two trackers">
    <TaskTracker scope="One" updated="09:00" items="1|done|First|One"/>
    <TaskTracker scope="Two" updated="09:00" items="2|done|Second|Two"/>
  </UI>`),file,{port:41234,key,chat})
  const multiple=runNative(multi)
  const queries=multiple.main.querySelectorAll('.t-search')
  const chinese='筛'.repeat(95)
  const length=base.length+1+encodeURIComponent(JSON.stringify([800,[],[[0,{q:chinese}],[1,{q:chinese}]]])).length
  queries[0].value=chinese
  queries[1].value=chinese+'x'.repeat(2048-length)
  const multiBar=multiple.main.querySelector('.iui-export')
  const multiLink=multiBar.querySelectorAll('a')[0]
  multiBar.dispatch('pointerdown')
  assert.equal(multiLink.href.length,2048)
  const [url,fragment]=multiLink.href.split('#')
  const payload=JSON.parse(decodeURIComponent(fragment))
  payload[2][1][1].q+='x'
  const oversized=url+'#'+encodeURIComponent(JSON.stringify(payload))
  assert.equal(oversized.length,2049)
  queries[1].value+='x'
  multiBar.dispatch('pointerdown')
  assert(multiLink.href.endsWith('#manual'))
  assert.match(runNative(multi,oversized).body.text,/Adjust the preview/)
  for(const href of [pngHrefA,svgHrefA]){
    const dl=runNative(enTeam,href)
    assert.equal(dl.doc.documentElement.lang,'en')
    assert.equal(dl.main.querySelector('.t-select').value,'1')
    const rows=dl.main.querySelectorAll('details.t-row')
    assert.deepEqual(rows.map(r=>r.getAttribute('data-id')),['102','107'])
    assert.equal(rows[0].open,true)
    assert.equal(rows[1].open,false)
    assert(rows[0].text.includes('C:\\Plans\\Venue.pdf'))
    assert(!dl.main.text.includes('Approve event poster'))
  }

  // Case B: Non-initial page (page 2) + expanded #109
  const embB=runNative(enTeam)
  embB.main.querySelector('.t-next').dispatch('click')
  assert.equal(embB.main.querySelector('.tracker').getAttribute('data-page'),'1')
  const row109=embB.main.querySelectorAll('details.t-row').find(d=>d.getAttribute('data-id')==='109')
  row109.open=true; row109.dispatch('toggle')
  embB.main.querySelector('.iui-export').dispatch('pointerdown')
  const hrefB=embB.main.querySelectorAll('.iui-export a')[0].href
  const dlB=runNative(enTeam,hrefB)
  assert.equal(dlB.main.querySelector('.tracker').getAttribute('data-page'),'1')
  assert.deepEqual(dlB.main.querySelectorAll('details.t-row').map(r=>r.getAttribute('data-id')),['108','109'])
  assert.equal(dlB.main.querySelectorAll('details.t-row')[0].open,false)
  assert.equal(dlB.main.querySelectorAll('details.t-row')[1].open,true)

  // Case C: Search + Status + Bots view (page 2 on 28-bot scale)
  const embC=runNative(enTeam)
  const searchC=embC.main.querySelector('.t-search')
  searchC.value='venue'
  searchC.dispatch('input')
  embC.main.querySelector('.t-chip.s-done').dispatch('click')
  embC.main.querySelector('details.t-row').open=true
  embC.main.querySelector('details.t-row').dispatch('toggle')
  embC.main.querySelector('.iui-export').dispatch('pointerdown')
  const dlC=runNative(enTeam,embC.main.querySelectorAll('.iui-export a')[1].href)
  assert.equal(dlC.main.querySelector('.t-search').value,'venue')
  assert.equal(dlC.main.querySelector('.t-chip.s-done').getAttribute('aria-pressed'),'true')
  assert.deepEqual(dlC.main.querySelectorAll('details.t-row').map(r=>r.getAttribute('data-id')),['107'])
  assert.equal(dlC.main.querySelector('details.t-row').open,true)

  const fx=buildScaleFixture()
  const scaleHtml=withDownloads(reuse('team-tracker',{
    title:'All Orca work · Scale',scope:'Open + closed',updated:'09:00',
    bots:fx.bots,items:fx.items,pageSize:7
  }),file,{port:41234,key,chat})
  const embBots=runNative(scaleHtml)
  embBots.main.querySelector('.t-roster-btn').dispatch('click')
  embBots.main.querySelector('.t-next').dispatch('click')
  assert.equal(embBots.main.querySelector('.tracker').getAttribute('data-page'),'1')
  embBots.main.querySelector('.iui-export').dispatch('pointerdown')
  const dlBots=runNative(scaleHtml,embBots.main.querySelectorAll('.iui-export a')[0].href)
  assert.equal(dlBots.main.querySelector('.t-roster-btn').getAttribute('aria-pressed'),'true')
  assert.equal(dlBots.main.querySelector('.tracker').getAttribute('data-page'),'1')
  assert.match(dlBots.main.text,/11–20 of 28 bots/)

  // Case D: Chinese (zh-CN) team-tracker preserves language, bot selection and expanded row
  const zhTeam=withDownloads(reuse('team-tracker'),file,{port:41234,key,chat})
  const embZh=runNative(zhTeam)
  embZh.main.querySelector('.t-select').value='0'
  embZh.main.querySelector('.t-select').dispatch('change')
  const zhRow=embZh.main.querySelector('details.t-row')
  zhRow.open=true; zhRow.dispatch('toggle')
  embZh.main.querySelector('.iui-export').dispatch('pointerdown')
  const dlZh=runNative(zhTeam,embZh.main.querySelectorAll('.iui-export a')[0].href)
  assert.equal(dlZh.doc.documentElement.lang,'zh-CN')
  assert.equal(dlZh.main.querySelector('.t-select').value,'0')
  assert.equal(dlZh.main.querySelector('details.t-row').open,true)
  assert.match(dlZh.main.text,/工坊/)

  // Case E: Non-tracker Fold control + TaskTracker coexist cleanly in native download replay
  const mixed=withDownloads(render(`<UI title="Mixed controls">
    <Fold label="Notes"><Text>Extra detail</Text></Fold>
    <TaskTracker scope="Team" updated="09:00" bots="Alpha;Beta" items="1|needs_you|First|One|Alpha;2|done|Second|Two|Beta"/>
  </UI>`),file,{port:41234,key,chat})
  const embMix=runNative(mixed)
  const fold=embMix.main.querySelector('details.fold')
  fold.open=true
  embMix.main.querySelector('.t-select').value='1'
  embMix.main.querySelector('.t-select').dispatch('change')
  embMix.main.querySelector('details.t-row').open=true
  embMix.main.querySelector('details.t-row').dispatch('toggle')
  embMix.main.querySelector('.iui-export').dispatch('pointerdown')
  const dlMix=runNative(mixed,embMix.main.querySelectorAll('.iui-export a')[0].href)
  assert.equal(dlMix.main.querySelector('details.fold').open,true)
  assert.equal(dlMix.main.querySelector('.t-select').value,'1')
  assert.deepEqual(dlMix.main.querySelectorAll('details.t-row').map(r=>r.getAttribute('data-id')),['2'])
  assert.equal(dlMix.main.querySelector('details.t-row').open,true)
})
