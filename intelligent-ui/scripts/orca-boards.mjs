import {execFile,execFileSync} from 'node:child_process'
import {parseArgs,promisify} from 'node:util'
import {createHash,randomUUID} from 'node:crypto'
import {existsSync,lstatSync,mkdirSync,readFileSync,readdirSync,renameSync,rmdirSync,unlinkSync,writeFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {compile} from '../engine/compiler.mjs'
import {readPreferences} from './orca-preferences.mjs'

const root=join(homedir(),'.agents','intelligent-ui','boards')
const hash=x=>createHash('sha256').update(x).digest('hex')
const states=['needs_you','in_progress','waiting','planned','done','canceled']
const clean=(x,n=90)=>String(x??'').replace(/[\x00-\x1f\x7f]/g,' ').trim().slice(0,n)
const fullProject=x=>typeof x==='string'?x.replace(/[\x00-\x1f\x7f]/g,' ').trim():''
const displayProject=x=>Array.from(fullProject(x)).slice(0,60).join('')
const uniq=xs=>[...new Set(xs.filter(Boolean))]
const defaults={save:true,kanso:true,orca:true}
function path(key,dir){
  assert(/^(overview|settings|completed|[0-9a-f]{64})$/.test(key),'Invalid board key')
  return join(dir,key+'.json')
}
function read(key,dir=root){
  const file=path(key,dir),info=lstatSync(file,{throwIfNoEntry:false})
  if(!info)return null
  assert(info.isFile()&&info.size<8*1024*1024,'Invalid board file')
  const data=JSON.parse(readFileSync(file,'utf8'))
  assert(data.key===key && data.schema===1 && typeof data.rev==='string','Invalid board revision')
  return data
}
function commit(key,data,rev,dir=root){
  mkdirSync(dir,{recursive:true,mode:0o700})
  assert(lstatSync(dir).isDirectory())
  const file=path(key,dir),tmp=file+'.'+randomUUID(),lock=file+'.lock'
  mkdirSync(lock)
  try{
    assert.equal(read(key,dir)?.rev??null,rev,'Board changed. Reload before saving.')
    const json=JSON.stringify({...data,key,schema:1,rev:randomUUID(),saved:Date.now()})
    assert(Buffer.byteLength(json)<8*1024*1024,'Board too large')
    writeFileSync(tmp,json,{flag:'wx',mode:0o600})
    renameSync(tmp,file)
  }finally{
    if(existsSync(tmp))unlinkSync(tmp)
    rmdirSync(lock)
  }
}
function normalizeSettings(raw){
  if(!raw)return {...defaults,rev:null}
  return {
    save:raw.save===true,
    kanso:raw.kanso===true,
    orca:raw.orca===true,
    rev:raw.rev??null
  }
}
export function enableBoards(home){
  const dir=join(home,'.agents','intelligent-ui','boards')
  const old=read('settings',dir)
  if(!old||Object.keys(defaults).some(k=>old[k]!==true))
    commit('settings',{...defaults},old?.rev??null,dir)
}
export function settings(change){
  const old=normalizeSettings(read('settings'))
  if(!change)return old
  const {key,value,rev}=change
  assert((key==='all'||Object.hasOwn(defaults,key))&&typeof value==='boolean')
  const changeSet=key==='all'?{save:value,kanso:value,orca:value}:{[key]:value}
  commit('settings',{save:old.save,kanso:old.kanso,orca:old.orca,...changeSet},rev)
  return settings()
}
function completion(){
  const data=read('completed')
  return {ids:new Set(data?.ids),rev:data?.rev??null}
}
// Keep the source snapshot intact so undo always reveals the latest scan.
function marked(b,ids){
  if(!ids.size||!b?.rows)return b
  const rows=b.rows.map(r=>ids.has(hash(r.id))&&rank(r)<4?
    {...r,local:true,status:'done',outcome:'本机完成 · Local',next:''}:r)
  return {...b,rows:sort(rows)}
}
export function boards({ids}=completion()){
  const list=[],rawList=[],errors=[]
  if(existsSync(root))for(const name of readdirSync(root)){
    if(!/^(overview|[a-f0-9]{64})\.json$/.test(name))continue
    try{
      const raw=read(name.slice(0,-5))
      if(!raw||raw.deleted)continue
      rawList.push(raw)
      const b=marked(raw,ids)
      list.push({...b,needs:b.rows.filter(r=>r.status==='needs_you').length})
    }catch{errors.push(name)}
  }
  list.sort((a,b)=>b.needs-a.needs||b.saved-a.saved)
  return {list,rawList,errors}
}
export function save(board,rev){
  assert(settings().save,'Saving is disabled')
  const prior=read(board.key)
  if(prior?.at>board.at)throw Error('A newer result exists')
  const priorHasKanso=(prior?.rows??[]).some(r=>r.source==='kanso'||r.id?.startsWith('kanso:'))
  const priorHasOrca=(prior?.rows??[]).some(r=>r.source==='orca'||r.id?.startsWith('orca-item:'))
  const sourceIncomplete=Boolean(board.sources&&(
    ['unavailable','partial','unsupported'].includes(board.sources.kanso)||
    ['unavailable','partial','unsupported'].includes(board.sources.orcaItems)
  ))
  const isBotChatFailure=f=>f==='Bot chats'||f==='Bot chats (limit)'||f==='Bot chats (active only)'||/^Bot chats \(invalid × \d+\)$/.test(f)
  const nativeOnlyActivityGap=board.failed.length>0&&board.failed.every(isBotChatFailure)&&
    board.sources?.kanso==='off'&&board.sources?.orcaItems==='ok'
  const sameOptionalKansoGap=board.failed.length>0&&board.failed.every(f=>f==='Todo Kanso'||isBotChatFailure(f))&&
    board.failed.includes('Todo Kanso')&&
    Array.isArray(prior?.failed)&&prior.failed.includes('Todo Kanso')&&
    !priorHasKanso&&(!board.sources||board.sources.orcaItems==='ok')
  const unsupportedOrcaGap=board.failed.length>0&&board.failed.every(f=>f==='Orca items (unsupported)')&&
    !priorHasOrca&&board.sources?.kanso==='ok'
  if((board.failed.length||sourceIncomplete) && prior?.rows?.length && !nativeOnlyActivityGap && !sameOptionalKansoGap && !unsupportedOrcaGap)throw Error('Partial scan. Previous snapshot retained.')
  commit(board.key,board,rev)
}
const esc=x=>String(x).replace(/[\\|;]/g,'\\$&')
const rank=x=>states.indexOf(x.status)
function sort(rows){
  return rows.sort((a,b)=>rank(a)-rank(b)||b.priority-a.priority||b.at-a.at||a.id.localeCompare(b.id))
}
function duplicateOrcaNumbers(rows){
  const counts=new Map()
  for(const r of rows){
    if(r.source==='orca'&&Number.isSafeInteger(r.itemNumber)&&r.itemNumber>0){
      counts.set(r.itemNumber,(counts.get(r.itemNumber)||0)+1)
    }
  }
  return new Set([...counts.entries()].filter(([,n])=>n>1).map(([num])=>num))
}
function markDuplicateOrcaRefs(rows){
  const dups=duplicateOrcaNumbers(rows)
  if(!dups.size)return {rows,dups}
  return {
    dups,
    rows:rows.map(r=>{
      if(r.source!=='orca'||!dups.has(r.itemNumber))return r
      const copy={...r,ambiguousRef:true}
      delete copy.link
      return copy
    })
  }
}
const boardKansoEligible=b=>{
  if(b.sources&&['partial','unavailable','off'].includes(b.sources.kanso))return false
  if((b.failed??[]).some(f=>/^Input \(conflict|^Todo Kanso/.test(f)))return false
  if(!b.sources&&(b.failed??[]).length)return false
  return true
}
export function aggregate(list){
  const scopes=list.filter(b=>b.key!=='overview'&&!b.archived)
    .sort((a,b)=>a.at-b.at||(a.saved??0)-(b.saved??0)||String(a.key).localeCompare(String(b.key)))
  const byId=new Map()
  const clearedAt=new Map()
  const rowWithdrawnAt=new Map()
  const inputClaims=new Map()
  const bump=(map,id,val)=>{if(Number.isFinite(val))map.set(id,Math.max(map.get(id)??-1,val))}
  const isSourceClosed=r=>!r.local&&(r.status==='done'||r.status==='canceled')
  const projectKind=(r,proj)=>r.projectSource==='input'?'input':r.projectSource==='source'?'source':(proj?(r.annotated?'legacy':'source'):'none')
  for(const board of scopes){
    const eligible=boardKansoEligible(board)
    const boardSaved=Number.isFinite(board.saved)?board.saved:0
    for(const w of board.withdrawnProjects??[]){
      if(w&&typeof w.id==='string'&&Number.isFinite(w.at))bump(clearedAt,w.id,w.at)
    }
    for(const r of board.rows){
      const isKanso=r.source==='kanso'||r.id?.startsWith('kanso:')
      const proj=isKanso?fullProject(r.project):''
      const projSrc=isKanso?projectKind(r,proj):'none'
      const prev=byId.get(r.id)
      const sameStamp=Boolean(prev&&prev.boardAt===board.at&&prev.boardSaved===boardSaved)
      const keepPrevSource=Boolean(sameStamp&&isKanso&&prev.projSrc==='source'&&prev.proj&&(projSrc==='input'||projSrc==='legacy'))
      if(!keepPrevSource)byId.set(r.id,{row:r,boardAt:board.at,boardSaved,eligible,proj,projSrc})
      if(!isKanso)continue
      if(Number.isFinite(r.projectWithdrawnAt)){
        bump(clearedAt,r.id,r.projectWithdrawnAt)
        bump(rowWithdrawnAt,r.id,r.projectWithdrawnAt)
      }
      const projAt=Number.isFinite(r.projectAt)?r.projectAt:board.at
      if((projSrc==='source'||projSrc==='legacy')&&proj){
        bump(clearedAt,r.id,board.at)
      }else if(projSrc==='input'&&proj){
        if(eligible&&!isSourceClosed(r)){
          let arr=inputClaims.get(r.id)
          if(!arr){arr=[];inputClaims.set(r.id,arr)}
          arr.push({project:proj,at:projAt})
        }
      }
    }
  }
  const merged=[]
  for(const [id,{row,boardAt,eligible:rowEligible,proj,projSrc}] of byId){
    if(row.source!=='kanso'&&!row.id?.startsWith('kanso:')){merged.push(row);continue}
    const cAt=clearedAt.get(id)??-1
    const rwAt=rowWithdrawnAt.get(id)??-1
    const projAt=Number.isFinite(row.projectAt)?row.projectAt:boardAt
    const active=(inputClaims.get(id)??[]).filter(c=>c.at>cAt&&boardAt-c.at>=0&&boardAt-c.at<=86400000)
    const distinct=uniq(active.map(c=>c.project))
    if(projSrc==='source'&&proj){
      merged.push(row)
    }else if(projSrc==='legacy'&&proj){
      if(cAt>boardAt||rwAt>=boardAt){
        merged.push({...row,project:''})
      }else{
        merged.push(row)
      }
    }else if(projSrc==='input'&&proj){
      if(!rowEligible||isSourceClosed(row)||cAt>=projAt||boardAt-projAt<0||boardAt-projAt>86400000||distinct.length!==1||distinct[0]!==proj){
        const copy={...row,project:''}
        delete copy.projectSource
        delete copy.projectAt
        merged.push(copy)
      }else{
        merged.push(row)
      }
    }else if(!proj&&!isSourceClosed(row)&&distinct.length===1){
      merged.push({...row,project:distinct[0],projectSource:'input',annotated:true})
    }else{
      merged.push(row)
    }
  }
  return markDuplicateOrcaRefs(sort(merged)).rows
}
function assignDisplayIds(rows){
  const used=new Set(),byRow=new Map(),byId=new Map()
  const claim=(row,candidate)=>{
    used.add(candidate.toLowerCase())
    byRow.set(row,candidate)
    byId.set(candidate,row)
  }
  for(const r of rows){
    const num=Number.isSafeInteger(r.itemNumber)&&r.itemNumber>0?String(r.itemNumber):null
    if(!num)continue
    let id=num
    if(used.has(id.toLowerCase())){
      let n=2
      while(used.has((num+'-'+n).toLowerCase())&&n<1000)n++
      id=(num+'-'+n).slice(0,16)
      while(used.has(id.toLowerCase()))id=(num.slice(0,10)+'-'+n++).slice(0,16)
    }
    claim(r,id)
  }
  let seq=1
  for(const r of rows){
    if(byRow.has(r))continue
    while(used.has(String(seq)))seq++
    claim(r,String(seq++))
  }
  return {byRow,byId}
}
const dict=obj=>Object.assign(Object.create(null),obj)
const orcaLabelsEn=dict({needs_you:'Needs you',in_progress:'In progress',waiting:'Waiting',planned:'Planned',done:'Done',canceled:'Canceled'})
const orcaLabelsZh=dict({needs_you:'需你处理',in_progress:'进行中',waiting:'等待中',planned:'计划中',done:'已完成',canceled:'已取消'})
const kansoLabelsEn=dict({
  '可开始 · Ready':'Ready','未排期 · Backlog':'Backlog','请确认 · Review':'Review (needs confirmation)',
  'Review · 待核实审核对象':'Review (verify target)','进行中 · Doing':'Doing','已完成 · Done':'Done'
})
const kansoLabelsZh=dict({
  '可开始 · Ready':'可开始','未排期 · Backlog':'未排期','请确认 · Review':'请确认',
  'Review · 待核实审核对象':'待核实审核对象','进行中 · Doing':'进行中','已完成 · Done':'已完成'
})
function localizeOutcome(r,en){
  if(r.local)return en?'Completed locally':'本机已完成'
  if(r.source==='orca'){
    const base=(en?orcaLabelsEn:orcaLabelsZh)[r.status]||r.outcome
    const assigned=r.ownerAssigned||/Owner|交由本人/.test(r.outcome||'')
    if(assigned&&r.status!=='done'&&r.status!=='canceled')return base+(en?' · Assigned to owner':' · 交由本人')
    return base
  }
  if(r.source==='kanso'||Object.hasOwn(kansoLabelsEn,r.outcome)){
    const base=(en?kansoLabelsEn:kansoLabelsZh)[r.outcome]||r.outcome
    if(r.inputOutcome)return clean(base+(en?' · Input: ':' · 补充：')+r.inputOutcome,100)
    return base
  }
  return r.outcome
}
function localizeRef(r,en){
  if(r.source==='orca'&&r.itemNumber&&r.ambiguousRef){
    return en?'item:'+r.itemNumber+' (ambiguous)':'item:'+r.itemNumber+' (重复编号)'
  }
  return r.ref
}
function localizeEvidence(r,en){
  if(r.source==='orca'){
    const base=r.itemNumber
      ?(r.ambiguousRef
        ?(en?'Orca item · duplicate #'+r.itemNumber:'Orca 事项 · 重复编号 #'+r.itemNumber)
        :(en?'Orca item #'+r.itemNumber:'Orca 事项 #'+r.itemNumber))
      :(en?'Orca item':'Orca 事项')
    if(r.inputEvidence)return clean(base+(en?' · Input: ':' · 补充：')+r.inputEvidence,100)
    if(r.annotated)return clean(base+(en?' · +Input':' · 含补充'),100)
    return base
  }
  if(r.source==='kanso'){
    if(r.inputEvidence)return clean((r.evidence||'Kanso')+(en?' · Input: ':' · 补充：')+r.inputEvidence,100)
    if(r.annotated)return clean((r.evidence||'Kanso')+(en?' · +Input':' · 含补充'),100)
    return r.evidence
  }
  if(r.source==='input'){
    const ev=r.evidence||''
    if(!ev)return en?'Supplied input':'补充输入'
    if(/^Input(?:\s*·|$)/.test(ev))return en?ev.replace(/^Input/,'Supplied input'):ev.replace(/^Input/,'补充输入')
    return ev
  }
  return r.evidence
}
function localizeMetaEntry(text,en){
  const s=String(text??'')
  let m
  if((m=/^Agent × (\d+) \(运行 (\d+), 等待 (\d+)\)$/.exec(s)))
    return en?`Agents × ${m[1]} (${m[2]} working, ${m[3]} waiting)`:`会话 × ${m[1]}（运行 ${m[2]}，等待 ${m[3]}）`
  if(s==='项目会话关联未核实')return en?'Project session links unverified':s
  if(s==='无关联任务')return en?'No linked tasks':s
  if(s==='Live tasks · 仅历史分项')return en?'Live tasks (saved scopes only)':'实时任务（仅历史分项）'
  if(s==='Saved bot pause state unverified')return en?'Bot pause state unverified':'未核实 Bot 暂停状态'
  if(s==='Partial saved scopes')return en?'Some saved scopes were partial':'部分已存分项覆盖不完整'
  if(s==='Worktrees (unavailable)')return en?'Worktrees (unavailable)':'工作树（不可用）'
  if((m=/^Worktrees × (\d+) \(limit\)$/.exec(s)))return en?s:`工作树 × ${m[1]}（已达上限）`
  if((m=/^Worktrees × (\d+)$/.exec(s)))return en?s:`工作树 × ${m[1]}`
  if((m=/^Orca items × (\d+)$/.exec(s)))return en?s:`Orca 事项 × ${m[1]}`
  if(s==='Orca items')return en?s:'Orca 事项'
  if((m=/^Orca items \((.+) limit\)$/.exec(s)))return en?s:`Orca 事项（${m[1]} 已达上限）`
  if(s==='Orca items (limit)')return en?s:'Orca 事项（已达上限）'
  if((m=/^Orca items \(owner mismatch × (\d+)\)$/.exec(s)))return en?`Orca items (${m[1]} owner mismatch)`:`Orca 事项（${m[1]} 项归属不匹配）`
  if((m=/^Orca items \(skipped (\d+)\)$/.exec(s)))return en?`Orca items (${m[1]} skipped)`:`Orca 事项（跳过 ${m[1]} 项）`
  if((m=/^Orca items \(duplicate #(\d+)\)$/.exec(s)))return en?`Duplicate item #${m[1]}`:`重复事项编号 #${m[1]}`
  if(s==='Orca items (unsupported)')return en?'Orca items (unsupported CLI)':'Orca 事项（当前 CLI 不支持）'
  if((m=/^Orca items \((.+)\)$/.exec(s)))return en?s:`Orca 事项（${m[1]}）`
  if((m=/^Bots × (\d+)$/.exec(s)))return en?s:`Bot × ${m[1]}`
  if(s==='Bots')return en?s:'Bot 列表'
  if((m=/^Bots \(invalid × (\d+)\)$/.exec(s)))return en?`Bots (${m[1]} invalid)`:`Bot 列表（${m[1]} 项无效）`
  if((m=/^Bot chats × (\d+)$/.exec(s)))return en?s:`Bot 会话 × ${m[1]}`
  if(s==='Bot chats')return en?s:'Bot 会话'
  if(s==='Bot chats (limit)')return en?s:'Bot 会话（已达上限）'
  if(s==='Bot chats (active only)')return en?'Bot chats (closed hidden)':'Bot 会话（未含已关闭）'
  if((m=/^Bot chats \(invalid × (\d+)\)$/.exec(s)))return en?`Bot chats (${m[1]} invalid)`:`Bot 会话（${m[1]} 项无效）`
  if((m=/^Snapshots × (\d+)$/.exec(s)))return en?`Saved scopes × ${m[1]}`:`已存分项 × ${m[1]}`
  if(s==='Snapshots')return en?'Saved scopes':'已存分项'
  if((m=/^Input × (\d+)$/.exec(s)))return en?`Supplied × ${m[1]}`:`补充输入 × ${m[1]}`
  if((m=/^Input \(conflict × (\d+)\)$/.exec(s)))return en?`Supplied (${m[1]} conflict)`:`补充输入（${m[1]} 项冲突）`
  if((m=/^Todo Kanso \(skipped (\d+)\)$/.exec(s)))return en?`Todo Kanso (${m[1]} skipped)`:`Todo Kanso（跳过 ${m[1]} 项）`
  if((m=/^Todo Kanso \(invalid links × (\d+)\)$/.exec(s)))return en?`Todo Kanso (${m[1]} invalid links)`:`Todo Kanso（${m[1]} 项无效关联）`
  if(s==='Worktrees')return en?s:'工作树'
  if(s==='Worktrees (limit)')return en?s:'工作树（已达上限）'
  if(s==='Agents')return en?s:'会话列表'
  if(s==='Agents (limit)')return en?s:'会话列表（已达上限）'
  if(s==='Task source')return en?s:'任务来源'
  return s
}
function projectMeta(b,rows,filtered){
  if(!filtered)return {coverage:b.coverage??[],failed:b.failed??[]}
  const kansoCount=rows.filter(r=>r.source==='kanso').length
  const orcaCount=rows.filter(r=>r.source==='orca').length
  const inputCount=rows.filter(r=>r.source==='input'||r.annotated).length
  const visibleOwners=new Set(rows.map(r=>r.owner).filter(Boolean))
  const visibleOwnerKeys=new Set([...visibleOwners].map(o=>o.toLowerCase()))
  const visibleDupNums=new Set(rows.filter(r=>r.source==='orca'&&r.ambiguousRef&&r.itemNumber).map(r=>r.itemNumber))
  const coverage=[]
  for(const entry of b.coverage??[]){
    const s=String(entry??'')
    if(/^Kanso × \d+$/.test(s))coverage.push('Kanso × '+kansoCount)
    else if(/^Orca items × \d+$/.test(s))coverage.push('Orca items × '+orcaCount)
    else if(/^Input × \d+$/.test(s))coverage.push('Input × '+inputCount)
    else if(/^Bots × \d+$/.test(s))coverage.push('Bots × '+visibleOwners.size)
    else if(/^Bot chats × \d+$/.test(s))coverage.push('Bot chats')
    else if(/^Agent × \d+/.test(s))coverage.push('Agents')
    else if(/^Worktrees × \d+ \(limit\)$/.test(s))coverage.push('Worktrees (limit)')
    else if(/^Worktrees × \d+$/.test(s))coverage.push('Worktrees')
    else if(/^Snapshots × \d+$/.test(s))coverage.push('Snapshots')
    else if(s==='Saved bot pause state unverified'){if(visibleOwners.size)coverage.push(s)}
    else coverage.push(s)
  }
  const failed=[]
  const pushFail=x=>{if(!failed.includes(x))failed.push(x)}
  for(const entry of b.failed??[]){
    const s=String(entry??'')
    let m
    if((m=/^Orca items \(duplicate #(\d+)\)$/.exec(s))){
      if(visibleDupNums.has(Number(m[1])))pushFail(s)
      continue
    }
    if((m=/^Orca items \((.+) limit\)$/.exec(s))){
      pushFail(visibleOwnerKeys.has(m[1].toLowerCase())?s:'Orca items (limit)')
      continue
    }
    if((m=/^Orca items \((.+)\)$/.exec(s))){
      if(s==='Orca items (unsupported)'||s==='Orca items (limit)'||
        /^Orca items \((owner mismatch × \d+|skipped \d+)\)$/.test(s)||
        visibleOwnerKeys.has(m[1].toLowerCase())){
        pushFail(s)
      }else{
        pushFail('Orca items')
      }
      continue
    }
    pushFail(s)
  }
  return {coverage:uniq(coverage),failed}
}
export function view(b,{en=false,project='',part=0,attention=false}={}){
  const team=b.key==='overview', t=(e,c)=>en?e:c
  const {rows:normalizedRows}=markDuplicateOrcaRefs(b.rows)
  const {byRow:numbers}=assignDisplayIds(normalizedRows)
  const filterProject=fullProject(project)
  const rows=normalizedRows.filter(r=>(!filterProject||fullProject(r.project)===filterProject)&&(!attention||r.status==='needs_you'))
  const rosterByLower=new Map()
  const rosterList=[]
  for(const entry of b.bots??[]){
    const rawName=clean(entry?.name,26)
    if(!rawName)continue
    let label=rawName
    if(rosterByLower.has(label.toLowerCase())){
      let n=2
      while(rosterByLower.has((rawName.slice(0,Math.max(1,26-String(n).length-3)).trimEnd()+' · '+n).toLowerCase()))n++
      label=rawName.slice(0,Math.max(1,26-String(n).length-3)).trimEnd()+' · '+n
    }
    const lower=label.toLowerCase()
    const item={name:label,paused:entry.paused===true}
    rosterByLower.set(lower,item)
    rosterList.push(item)
  }
  const batches=[]
  let names,nameKeys,lines,bytes
  function start(){names=[];nameKeys=new Set();lines=[];bytes=0;batches.push({names,nameKeys,lines})}
  start()
  for(const r of rows){
    const id=numbers.get(r)
    const outcome=localizeOutcome(r,en)
    const ref=localizeRef(r,en)
    const evidence=localizeEvidence(r,en)
    const rawOwner=r.owner||''
    const ownerEntry=rawOwner&&rosterByLower.get(rawOwner.toLowerCase())
    const owner=ownerEntry?ownerEntry.name:rawOwner
    const ownerKey=owner.toLowerCase()
    const line=[id,r.status,r.title,outcome,owner,[ref,displayProject(r.project)].filter(Boolean).join(' · '),r.next,evidence,r.workers||''].map(esc).join('|')
    if(lines.length>=200||bytes+line.length>35500||(ownerKey&&!nameKeys.has(ownerKey)&&names.length>=64))start()
    lines.push(line);bytes+=line.length+1
    if(ownerKey&&!nameKeys.has(ownerKey)){nameKeys.add(ownerKey);names.push(owner)}
  }
  const index=Math.max(0,Math.min(part,batches.length-1))
  const batch=batches[index]
  if(team&&!project&&!attention)for(const bot of rosterList){
    const lower=bot.name.toLowerCase()
    if(batches.some(g=>g.nameKeys.has(lower)))continue
    if(names.length>=64)start()
    nameKeys.add(lower);names.push(bot.name)
  }
  const bots=batch.names.map(n=>esc(n)+(rosterByLower.get(n.toLowerCase())?.paused?'|paused':'')).join(';')
  const filtered=Boolean(project||attention)
  const projected=projectMeta(b,rows,filtered)
  const incomplete=projected.failed.length>0
  const label=(b.cached?t('Saved only','仅已保存'):team?t('Local overview','本机总览'):b.name)+(attention?t(' · Needs you',' · 需我处理'):'')
  const meta=[...projected.coverage.map(x=>localizeMetaEntry(x,en)),...projected.failed.map(x=>t('Unavailable ','未核实 ')+localizeMetaEntry(x,en))].join(' · ')
  const footnoteNote=filtered
    ?(batches.length>1?t('Read-only · filtered view · counts for this batch','只读快照 · 已筛选 · 统计仅限当前批次'):t('Read-only · filtered view','只读快照 · 已筛选'))
    :t('Read-only · counts for this page group','只读快照 · 统计仅限当前批次')
  const attrs={scope:label,updated:new Date(b.at).toLocaleString(en?'en-US':'zh-CN',{hour12:false}),
    items:batch.lines.join(';')||'none',mode:team?'team':'single',...(team?{bots:bots||'none'}:{}),
    footnote:[meta,footnoteNote].filter(Boolean).join(' · ')}
  const title=label+(incomplete?t(' · Partial',' · 部分覆盖'):'')
  const str=x=>JSON.stringify(x).replaceAll('<','\\u003c')
  const source='<UI title={'+str(title)+'}><TaskTracker '+Object.entries(attrs).map(([k,v])=>k+'={'+str(v)+'}').join(' ')+
    ' total={'+rows.length+'} search/></UI>'
  const priority=rows.filter(x=>rank(x)<4&&(x.status==='needs_you'||x.outcome==='可开始 · Ready'||x.priority===3)).slice(0,3)
  const counts=Object.fromEntries(states.map(s=>[s,rows.filter(r=>r.status===s).length]))
  const first=rows.slice(0,3).map(r=>({
    id:r.id,displayId:numbers.get(r),...(r.source?{source:r.source}:{}),
    ...(r.annotated?{annotated:true}:{}),
    ...(r.ambiguousRef?{ambiguousRef:true}:{}),
    ...(r.itemNumber?{itemNumber:r.itemNumber}:{}),...(!r.ambiguousRef&&r.link?{link:r.link}:{}),
    status:r.status,title:r.title,...(r.owner?{owner:r.owner}:{}),...(r.ref?{ref:localizeRef(r,en)}:{}),
    ...(r.project?{project:r.project}:{}),outcome:localizeOutcome(r,en),
    ...(r.next?{next:r.next}:{}),...(r.evidence?{evidence:localizeEvidence(r,en)}:{}),
    ...(r.workers?{workers:r.workers}:{})
  }))
  return {source,index,count:batches.length,total:rows.length,meta,counts,first,topTasks:priority.map(x=>hash(x.id)),
    top:priority.map(x=>[localizeRef(x,en),x.title,x.next||localizeOutcome(x,en)].filter(Boolean).join(' · ')),
    topLinks:priority.filter(x=>!x.ambiguousRef&&x.link).map(x=>x.link)}
}
export function panel({action,key,rev,archived,...opts}){
  if(action==='settings')return settings(opts.change)
  if(action==='archive'||action==='delete'){
    const old=read(key)
    assert(old&&!old.deleted&&Array.isArray(old.rows))
    commit(key,action==='delete'?{deleted:true}:{...old,archived:!!archived},rev)
  }
  const stamp=existsSync(root)?String(lstatSync(root,{bigint:true}).mtimeNs):'empty'
  if(action==='stamp')return stamp
  const done=completion()
  const {list,rawList,errors}=boards(done)
  const scopes=list.filter(x=>x.key!=='overview'&&!!x.archived===!!archived)
  const config=settings()
  let b=opts.team?list.find(x=>x.key==='overview'):scopes.find(x=>x.key===key)??scopes[0]
  if(opts.cached)b=cached(rawList,config,{ids:done.ids})
  const data={stamp,errors:errors.length,scopes:scopes.map(x=>({key:x.key,name:x.name,kind:x.kind,needs:x.needs,at:x.at})),enabled:config.save}
  if(action==='complete'){
    const {task,value}=opts
    const row=b?.rows.find(r=>hash(r.id)===task)
    assert(row&&typeof value==='boolean'&&(value?rank(row)<4:row.local),'Task changed. Reload the board.')
    if(value)done.ids.add(task)
    else done.ids.delete(task)
    commit('completed',{ids:[...done.ids]},rev)
    return true
  }
  if(!b)return data
  const {source,counts:_,first:__,...details}=view(b,opts)
  const page=compile(source,{},false,undefined,undefined,readPreferences().values)
  const {byId}=assignDisplayIds(b.rows)
  const checks={}
  for(const {id} of page.ui.children[0].p.tasks){
    const row=byId.get(id)
    if(!row)continue
    checks[id]={task:hash(row.id),checked:row.status==='done',disabled:!row.local&&rank(row)>=4}
  }
  const sourceIncomplete=Boolean(b.sources&&(
    ['unavailable','partial','unsupported'].includes(b.sources.kanso)||
    ['unavailable','partial','unsupported'].includes(b.sources.orcaItems)
  ))
  return {...data,...details,checks,completionRev:done.rev,page,key:b.key,rev:b.rev??null,at:b.at,partial:Boolean(b.failed.length||sourceIncomplete),
    newer:opts.team&&!opts.cached&&list.some(x=>x.key!=='overview'&&!x.archived&&x.at>b.at),
    projects:uniq(b.rows.map(x=>fullProject(x.project))),prompt:b.prompt??''}
}
function cached(list,config=settings(),{fallback=false,ids=null}={}){
  const scopes=list.filter(x=>x.key!=='overview'&&!x.archived)
  if(!scopes.length)return
  const allRows=aggregate(scopes)
  const isDisabled=r=>
    (config.orca===false&&(r.source==='orca'||r.id?.startsWith('orca-item:')))||
    (config.kanso===false&&(r.source==='kanso'||r.id?.startsWith('kanso:')))
  const rows=allRows.filter(r=>!isDisabled(r))
  const omittedDisabled=allRows.length-rows.length
  if(fallback&&omittedDisabled>0&&!rows.length)return null
  const dups=duplicateOrcaNumbers(rows)
  const coverage=['Snapshots × '+scopes.length]
  if(rows.some(r=>r.owner))coverage.push('Saved bot pause state unverified')
  if(scopes.some(s=>s.failed?.length))coverage.push('Partial saved scopes')
  const failed=[...[...dups].sort((a,b)=>a-b).map(n=>'Orca items (duplicate #'+n+')')]
  const board={key:'overview',cached:true,at:Math.max(...scopes.map(x=>x.at)),rows,coverage,failed,bots:[]}
  return ids?marked(board,ids):board
}

const MAX_ITEM_PAGES=20
const MAX_BOT_CONCURRENCY=4
const cliTimeout=()=>{
  const raw=Number(process.env.ORCA_CLI_TIMEOUT_MS)
  return Number.isFinite(raw)&&raw>0&&raw<=60000?Math.floor(raw):15000
}
const safeArg=(value,max=128)=>typeof value==='string'&&value.trim().length>0&&value.length<=max&&!/[\x00-\x1f\x7f]/.test(value)
const flagArgs=(flag,value)=>{
  assert(safeArg(value,flag==='cursor'?512:128),'Invalid CLI argument for --'+flag)
  return value.startsWith('-')?['--'+flag+'='+value]:['--'+flag,value]
}
export function unwrapEnvelope(data){
  let cur=data
  assert(cur!==null&&cur!==undefined&&typeof cur==='object','Unexpected Orca CLI response')
  for(let i=0;i<5&&cur&&typeof cur==='object'&&!Array.isArray(cur);i++){
    if('ok' in cur){
      assert(cur.ok===true,clean(cur.error?.message||cur.error?.code||'Orca CLI error',120))
      assert('result' in cur&&cur.result!==null&&cur.result!==undefined,'Unexpected Orca CLI response')
      cur=cur.result
      continue
    }
    break
  }
  assert(cur!==null&&cur!==undefined&&typeof cur==='object','Unexpected Orca CLI response')
  return cur
}
export function unwrapItemPage(raw){
  let cur=unwrapEnvelope(raw)
  for(let i=0;i<4&&cur&&typeof cur==='object'&&!Array.isArray(cur);i++){
    if(Array.isArray(cur.items))break
    if('result' in cur&&cur.result&&typeof cur.result==='object'){cur=cur.result;continue}
    if('data' in cur&&cur.data&&typeof cur.data==='object'){cur=cur.data;continue}
    break
  }
  if(Array.isArray(cur))return {items:cur,nextCursor:null,truncated:false}
  assert(cur&&typeof cur==='object'&&Array.isArray(cur.items),'Unexpected Orca items response')
  const rawCursor=cur.nextCursor??cur.next_cursor??null
  let nextCursor=null,truncated=cur.truncated===true
  if(rawCursor!==null&&rawCursor!==undefined&&rawCursor!==''){
    if(safeArg(rawCursor,512))nextCursor=rawCursor
    else truncated=true
  }
  if(cur.hasMore===true&&!nextCursor)truncated=true
  return {items:cur.items,nextCursor,truncated}
}
function localCliEnv(){
  const env={...process.env,ORCA_ENVIRONMENT:'local'}
  delete env.ORCA_PAIRING_CODE
  return env
}
export const cli=async(...args)=>{
  const {stdout}=await promisify(execFile)(process.env.ORCA_CLI_COMMAND||'orca',[...args,'--environment','local','--json'],
    {windowsHide:true,timeout:cliTimeout(),maxBuffer:16*1024*1024,env:localCliEnv()})
  return unwrapEnvelope(JSON.parse(stdout))
}
const cliErrorText=err=>[err?.message,err?.stderr,err?.stdout].filter(Boolean).join(' ')
const itemsCommandUnsupportedError=err=>{
  if(!err)return false
  return /\bunknown_command\b|unknown command|unknown subcommand/i.test(cliErrorText(err))
}
const cliBinaryMissingError=err=>{
  if(!err)return false
  if(err.code==='ENOENT')return true
  return /is not recognized as an internal or external command/i.test(cliErrorText(err))
}
const cliUnavailableError=err=>itemsCommandUnsupportedError(err)||cliBinaryMissingError(err)
const limitFlagUnsupported=err=>/unknown flag.*--?limit|invalid_argument.*--?limit/i.test(cliErrorText(err))
const allFlagUnsupported=err=>/unknown flag.*--?all|invalid_argument.*--?all/i.test(cliErrorText(err))
const aliases=w=>uniq([w?.id,w?.identity?.key,w?.identity?.key&&'identity:'+w.identity.key])
const local=x=>Boolean(x&&typeof x==='object'&&
  (!x.hostId||x.hostId==='local')&&
  (!x.hostEnvironmentId||x.hostEnvironmentId==='local')&&
  !x.server&&!x.remote&&!x.on&&!x.pairingCode)
const localBot=b=>Boolean(local(b)&&typeof b.id==='string'&&b.id.trim())
const orcaStatusMap=dict({
  needs_you:'needs_you','needs-you':'needs_you',
  in_progress:'in_progress','in-progress':'in_progress',working:'in_progress',
  waiting:'waiting',planned:'planned',done:'done',canceled:'canceled',cancelled:'canceled'
})
const orcaOutcomes=dict({
  needs_you:'需你处理 · Needs you',
  in_progress:'进行中 · In progress',
  waiting:'等待中 · Waiting',
  planned:'计划中 · Planned',
  done:'已完成 · Done',
  canceled:'已取消 · Canceled'
})
const kansoStatusMap=dict({done:'done',doing:'in_progress',ready:'planned',backlog:'planned'})
const kansoOutcomeMap=dict({ready:'可开始 · Ready',backlog:'未排期 · Backlog',review:'请确认 · Review',doing:'进行中 · Doing',done:'已完成 · Done'})
const kansoPriorityMap=dict({high:3,med:2,low:1})
export function itemLink(title,number){
  assert(Number.isSafeInteger(number)&&number>0&&number<=9999999999,'Invalid item number')
  const words=clean(title,90).replace(/[[\]]/g,ch=>ch==='['?'(':')').replace(/\\/g,'\\\\').replace(/\s+/g,' ').trim()
  return '['+(words||'#'+number)+'](item:'+number+')'
}
function botDisplayNames(bots){
  const ordered=[...bots].sort((a,b)=>String(a.id).localeCompare(String(b.id)))
  const baseOf=b=>clean(b.name||b.id,26)
  const counts=new Map()
  for(const b of ordered){
    const key=baseOf(b).toLowerCase()
    counts.set(key,(counts.get(key)||0)+1)
  }
  const map=new Map(),used=new Set()
  const fit=(base,suffix)=>base.slice(0,Math.max(1,26-suffix.length)).trimEnd()+suffix
  for(const b of ordered){
    const base=baseOf(b)
    if((counts.get(base.toLowerCase())||0)===1&&!used.has(base.toLowerCase())){
      map.set(b.id,base)
      used.add(base.toLowerCase())
    }
  }
  for(const b of ordered){
    if(map.has(b.id))continue
    const base=baseOf(b)
    const idClean=clean(b.id,64)
    const digest=hash(String(b.id))
    const candidates=[
      ...(idClean.length<=8?[fit(base,' ('+idClean+')')]:[]),
      fit(base,' ('+digest.slice(0,6)+')'),
      fit(base,' ('+digest.slice(0,8)+')')
    ]
    let chosen=candidates.find(c=>!used.has(c.toLowerCase()))
    let n=2
    while(!chosen){
      const next=fit(base,' ('+digest.slice(0,4)+'-'+n+++')')
      if(!used.has(next.toLowerCase()))chosen=next
    }
    map.set(b.id,chosen)
    used.add(chosen.toLowerCase())
  }
  return map
}
export function orcaItem(item,fallbackBot,botById,displayNames){
  assert(item&&typeof item==='object'&&!Array.isArray(item),'Invalid Orca item')
  const rawStatus=typeof item.status==='string'?item.status.trim().toLowerCase():''
  const status=orcaStatusMap[rawStatus]
  const title=clean(item.title)
  const num=Number.isSafeInteger(item.number)&&item.number>0&&item.number<=9999999999?item.number:null
  const uid=typeof item.uid==='string'&&item.uid.trim()?clean(item.uid,128):
    typeof item.id==='string'&&item.id.trim()?clean(item.id,128):null
  assert(title&&states.includes(status)&&(uid||num),'Invalid Orca item')
  const ownerBotId=typeof item.owner?.botId==='string'?item.owner.botId.trim():''
  const knownBot=ownerBotId&&botById?.get(ownerBotId)
  const ownerName=clean(
    (ownerBotId&&displayNames?.get(ownerBotId))||
    knownBot?.name||
    item.owner?.name||
    (fallbackBot&&(!ownerBotId||ownerBotId===fallbackBot.id)?fallbackBot.name:'')||
    ownerBotId,
    26)
  const id=uid?'orca-item:'+uid:'orca-item:'+clean(ownerBotId||fallbackBot?.id||'local',64)+':'+num
  const ref=num?'item:'+num:''
  const link=num?itemLink(title,num):''
  const ownerAssigned=item.assignee?.kind==='owner'
  const baseOutcome=orcaOutcomes[status]
  const outcome=ownerAssigned&&status!=='done'&&status!=='canceled'?baseOutcome+' · Owner':baseOutcome
  const workers=Array.isArray(item.links)?Math.min(99,item.links.filter(l=>l&&l.kind==='dispatch'&&l.state==='working').length):0
  const at=[item.updatedAt,item.lastActivityAt,item.createdAt].find(n=>typeof n==='number'&&Number.isFinite(n)&&n>=0)??0
  const priority=status==='needs_you'?3:status==='in_progress'?2:status==='waiting'?1:0
  return {
    id,source:'orca',...(num?{itemNumber:num,link}:{}),status,title,ref,project:'',
    outcome,...(ownerAssigned?{ownerAssigned:true}:{}),owner:ownerName,next:'',
    evidence:num?'Orca · item:'+num:'Orca item',at,priority,
    ...(workers?{workers}:{})
  }
}
const sessionIdKeys=['sessionId','orcaSessionId','workspaceId']
function parseTaskSessions(t){
  if(t.sessions===undefined)return {sessions:[],invalid:0}
  if(!Array.isArray(t.sessions))return {sessions:[],invalid:1}
  const valid=[]
  let invalid=0
  for(const s of t.sessions){
    if(!s||typeof s!=='object'||Array.isArray(s)){invalid++;continue}
    let bad=false,hasId=false
    for(const k of sessionIdKeys){
      if(s[k]===undefined||s[k]===null)continue
      if(typeof s[k]!=='string'||!s[k].trim()){bad=true;break}
      hasId=true
    }
    if(bad||!hasId){invalid++;continue}
    valid.push(s)
  }
  return {sessions:valid,invalid}
}
export function task(t){
  assert(t&&typeof t==='object'&&!Array.isArray(t),'Invalid Kanso task')
  const open=Array.from((t.description||'').matchAll(/^\s*-\s*\[ \]\s*(.+)$/gm),m=>m[1])
  const asks=/用户.{0,8}(确认|决定|选择|验收|审批|审核|授权)|本人确认|待你|请你|your (approval|decision)/i
  const next=clean((t.status==='review'&&open.find(x=>asks.test(x)))||open[0],120)
  const review=t.status==='review'
  const reviewNeeded=review&&asks.test(next||t.title)
  const status=review?(reviewNeeded?'needs_you':'waiting'):kansoStatusMap[t.status]
  assert(t.id&&t.title&&states.includes(status),'Invalid Kanso task')
  const project=fullProject(t.project)
  return {id:'kanso:'+t.id,source:'kanso',status,title:clean(t.title),ref:clean(t.ref,32),project,
    ...(project?{projectSource:'source'}:{}),
    outcome:review&&!reviewNeeded?'Review · 待核实审核对象':kansoOutcomeMap[t.status],owner:'',next:t.status==='done'?'':next,
    evidence:'Kanso · '+clean(t.ref,32),at:t.updatedAt,priority:kansoPriorityMap[t.priority]||0}
}
async function fetchBotChats(bot,runCli=cli){
  const selector=safeArg(bot.id,128)?bot.id:safeArg(bot.name,128)?bot.name:null
  if(!selector)return {ok:false,value:null,activeOnly:false}
  try{
    return {ok:true,value:unwrapEnvelope(await runCli('bot','chats',...flagArgs('bot',selector),'--all')),activeOnly:false}
  }catch(err){
    if(allFlagUnsupported(err)){
      try{return {ok:true,value:unwrapEnvelope(await runCli('bot','chats',...flagArgs('bot',selector))),activeOnly:true}}
      catch{return {ok:false,value:null,activeOnly:false}}
    }
    return {ok:false,value:null,activeOnly:false}
  }
}
async function fetchBotItems(bot,runCli=cli){
  const selector=safeArg(bot.id,128)?bot.id:safeArg(bot.name,128)?bot.name:null
  if(!selector)return {ok:false,partial:false,items:[],truncated:false,unavailable:false,unsupported:false}
  const items=[],seenCursors=new Set()
  let cursor=null,truncated=false,pages=0,succeeded=false,useLimit=true
  while(pages<MAX_ITEM_PAGES){
    pages++
    const buildArgs=withLimit=>['bot','item','list',...flagArgs('bot',selector),...(withLimit?['--limit','100']:[]),...(cursor?flagArgs('cursor',cursor):[])]
    let page
    try{page=unwrapItemPage(await runCli(...buildArgs(useLimit)))}
    catch(err){
      if(useLimit&&pages===1&&limitFlagUnsupported(err)){
        useLimit=false
        try{page=unwrapItemPage(await runCli(...buildArgs(false)))}
        catch(retryErr){
          const unsupported=itemsCommandUnsupportedError(retryErr)
          return {ok:false,partial:false,items,truncated,unavailable:unsupported||cliBinaryMissingError(retryErr),unsupported}
        }
      }else{
        const unsupported=!succeeded&&itemsCommandUnsupportedError(err)
        return {ok:false,partial:succeeded,items,truncated,unavailable:!succeeded&&(unsupported||cliBinaryMissingError(err)),unsupported}
      }
    }
    succeeded=true
    items.push(...page.items)
    if(page.truncated)truncated=true
    if(!page.nextCursor)break
    if(seenCursors.has(page.nextCursor)){truncated=true;break}
    seenCursors.add(page.nextCursor)
    cursor=page.nextCursor
    if(pages===MAX_ITEM_PAGES)truncated=true
  }
  return {ok:true,partial:false,items,truncated,unavailable:false,unsupported:false}
}
function authoritativeOwnerMatches(rawItem,expectedBot,botById){
  if(!rawItem||typeof rawItem!=='object'||Array.isArray(rawItem))return {ok:false,reason:'invalid'}
  if(!local(rawItem))return {ok:false,reason:'mismatch'}
  const ownerId=typeof rawItem.owner?.botId==='string'?rawItem.owner.botId.trim():''
  if(!ownerId)return {ok:false,reason:'mismatch'}
  if(!botById.has(ownerId)||ownerId!==expectedBot.id)return {ok:false,reason:'mismatch'}
  return {ok:true}
}
async function collectBotItems(targets,runCli,{rows,botById,displayNames,failed,coverage}){
  let orcaItemsSource=false,orcaItemsUnsupported=false,orcaAnyFailed=false
  const results=new Array(targets.length)
  let cliDown=false,anyOk=false,nextIndex=0
  const worker=async()=>{
    while(true){
      const idx=nextIndex++
      if(idx>=targets.length||cliDown)return
      const res=await fetchBotItems(targets[idx],runCli)
      results[idx]=res
      if(res.ok||res.partial)anyOk=true
      else if(res.unavailable&&!anyOk)cliDown=true
    }
  }
  if(targets.length)await Promise.all(Array.from({length:Math.min(MAX_BOT_CONCURRENCY,targets.length)},worker))
  else orcaItemsSource=true
  let orcaLoaded=0,orcaSkipped=0,orcaMismatched=0,unfetched=0
  for(let i=0;i<targets.length;i++){
    const b=targets[i],res=results[i]
    if(!res){unfetched++;continue}
    if(res.ok||res.partial){
      orcaItemsSource=true
      for(const rawItem of res.items){
        let row
        try{
          const check=authoritativeOwnerMatches(rawItem,b,botById)
          if(!check.ok){
            if(check.reason==='mismatch')orcaMismatched++
            else orcaSkipped++
            continue
          }
          row=orcaItem(rawItem,b,botById,displayNames)
        }catch{orcaSkipped++;continue}
        const prev=rows.get(row.id)
        if(!prev||row.at>=prev.at){
          if(!prev)orcaLoaded++
          rows.set(row.id,row)
        }
      }
    }
  }
  orcaItemsUnsupported=Boolean(targets.length&&!orcaItemsSource&&results.some(r=>r?.unsupported)&&results.every(r=>!r||r.unsupported))
  if(orcaItemsUnsupported){
    failed.push('Orca items (unsupported)')
  }else{
    for(let i=0;i<targets.length;i++){
      const b=targets[i],res=results[i]
      if(!res)continue
      const bName=displayNames.get(b.id)||clean(b.name||b.id,26)
      const label=targets.length===1?'Orca items':'Orca items ('+bName+')'
      if(!res.ok){
        orcaAnyFailed=true
        if(!(cliDown&&!orcaItemsSource))failed.push(label)
      }else if(res.truncated){
        orcaAnyFailed=true
        failed.push(label+' (limit)')
      }
    }
    if((cliDown&&!orcaItemsSource)||unfetched>0){
      orcaAnyFailed=true
      failed.push('Orca items')
    }
  }
  if(orcaItemsSource)coverage.push('Orca items × '+orcaLoaded)
  if(orcaMismatched){orcaAnyFailed=true;failed.push('Orca items (owner mismatch × '+orcaMismatched+')')}
  if(orcaSkipped){orcaAnyFailed=true;failed.push('Orca items (skipped '+orcaSkipped+')')}
  return {orcaItemsSource,orcaItemsUnsupported,orcaAnyFailed}
}
export async function scan(mode,opts,config,{runCli=cli,readStdin=()=>readFileSync(0,'utf8')}={}){
  const at=Date.now(),failed=[],coverage=[]
  const get=async(name,...args)=>{
    try{
      const result=unwrapEnvelope(await runCli(...args))
      if(result?.truncated)failed.push(name+' (limit)')
      return {ok:true,value:result}
    }catch{failed.push(name);return {ok:false,value:null}}
  }
  const getOptionalInventory=async(...args)=>{
    try{return {ok:true,value:unwrapEnvelope(await runCli(...args))}}
    catch{return {ok:false,value:null}}
  }
  const team=mode==='overview'
  const envTarget=process.env.ORCA_ENVIRONMENT?.trim()
  assert(!envTarget || envTarget==='local','Only local boards are supported')
  assert(!process.env.ORCA_PAIRING_CODE?.trim(),'Only local boards are supported')
  const kind=team?'overview':opts.bot?'bot':opts.project?'project':opts.module?'module':'workspace'
  const sid=process.env.ORCA_AGENT_SESSION_ID
  const folder=opts.workspace?.startsWith('folder:')?opts.workspace:null
  const needWorktrees=config.orca&&(team||(kind==='workspace'&&!folder))
  const wantSession=Boolean(config.orca&&kind==='workspace'&&!opts.workspace&&sid)
  const wantBots=Boolean(config.orca&&(team||opts.bot))
  const [treesRes,currentRes,botListRes]=await Promise.all([
    needWorktrees?getOptionalInventory('worktree','list'):null,
    wantSession?get('Session','agent','show','orca_session_id:'+sid):null,
    wantBots?get('Bots','bot','list'):null
  ])
  const trees=treesRes?.ok&&!Array.isArray(treesRes.value)&&Array.isArray(treesRes.value.worktrees)?treesRes.value:null
  let current=null
  if(currentRes?.ok){
    if(!Array.isArray(currentRes.value))current=currentRes.value
    else failed.push('Session')
  }
  let botListValid=false,invalidBots=0
  const bots=[]
  if(botListRes?.ok){
    if(!Array.isArray(botListRes.value)&&Array.isArray(botListRes.value.bots)){
      botListValid=true
      for(const entry of botListRes.value.bots){
        if(!entry||typeof entry!=='object'||Array.isArray(entry)){invalidBots++;continue}
        if(!local(entry))continue
        if(!localBot(entry)){invalidBots++;continue}
        bots.push(entry)
      }
      if(invalidBots)failed.push('Bots (invalid × '+invalidBots+')')
    }else{
      failed.push('Bots')
    }
  }
  const ws=(trees?.worktrees??[]).filter(local)
  const botById=new Map(bots.map(b=>[b.id,b]))
  const displayNames=botDisplayNames(bots)
  const places=uniq(current?.places?.filter(local).map(x=>x.worktreeId)??[])
  assert(places.length<=1,'Ambiguous workspace. Use --workspace')
  const place=current?.places?.find(x=>local(x)&&x.worktreeId)
  const raw=opts.workspace||place?.worktreeId
  const match=ws.filter(w=>aliases(w).includes(raw)||w.displayName===raw||w.path===process.cwd()&&!raw&&!place)
  const w=match.length===1?match[0]:undefined
  const resolvedFolder=raw?.startsWith('folder:')?raw:null
  if(kind==='workspace'&&needWorktrees){
    if(!trees)failed.push('Worktrees')
    else if(trees.truncated&&!w&&!resolvedFolder)failed.push('Worktrees (limit)')
    else if(trees.truncated)coverage.push('Worktrees × '+ws.length+' (limit)')
  }
  let bot
  if(opts.bot&&botListValid){
    const byId=bots.find(x=>x.id===opts.bot)
    if(byId){
      bot=byId
    }else{
      const ciName=bots.filter(x=>x.name?.toLowerCase()===opts.bot.toLowerCase())
      assert(ciName.length<=1,'Ambiguous bot name. Specify the bot ID.')
      bot=ciName[0]
    }
  }
  if(kind==='bot'&&config.orca){
    if(botListValid)assert(bot,'Specify an accessible local bot by name')
    else if(!opts.stdin)throw Error('No task source available. Orca CLI unavailable; enable Orca or supply verified rows via --stdin.')
  }
  const rawBotTarget=kind==='bot'&&!bot&&opts.stdin?clean(opts.bot,128):''
  const scopeProject=fullProject(opts.project)
  const target=team?'overview':scopeProject||opts.module||bot?.id||rawBotTarget||w?.identity?.key||w?.id||resolvedFolder
  if(kind==='bot'&&!config.orca&&!opts.stdin)throw Error('No task source available. Enable Orca for bot queries or supply verified rows via --stdin.')
  assert(target&&target.trim(),'Specify --project, --workspace, --module or --bot. No unique workspace.')
  const botLabel=bot?(displayNames.get(bot.id)||bot.name||bot.id):rawBotTarget
  const name=clean(opts.project||opts.module||botLabel||w?.displayName||place?.workspace||target,72)
  const key=team?'overview':hash(JSON.stringify(['local',kind,target]))
  const priorBoard=(()=>{try{return read(key)}catch{return null}})()
  const rev=opts['no-save']?null:priorBoard?.rev??null
  const ids=uniq([...aliases(w),resolvedFolder])
  const prompt=team?'请重新扫描本机全局任务并更新总览':'请更新任务分项 '+kind+' '+JSON.stringify(bot?.id||target)
  const members=bots.map(b=>({name:displayNames.get(b.id)||clean(b.name||b.id,26),paused:b.paused===true}))
  const [kansoRes,agentsRes]=await Promise.all([
    config.kanso&&kind!=='module'?get('Todo Kanso','plugin','dev','request','0xskars.todo-kanso','todos.list'):null,
    config.orca&&kind!=='module'?get('Agents','agent','list'):null
  ])
  let a=null
  if(agentsRes?.ok){
    if(!Array.isArray(agentsRes.value)&&Array.isArray(agentsRes.value.agents))a=agentsRes.value
    else failed.push('Agents')
  }
  const agents=(a?.agents??[]).filter(local)
  let todos
  if(kansoRes?.ok){
    const candidate=Array.isArray(kansoRes.value)?kansoRes.value:kansoRes.value.result
    if(Array.isArray(candidate))todos=candidate
    else failed.push('Todo Kanso')
  }
  const botSessions=new Set()
  let botChatsIncomplete=false,botChatsActiveOnly=false
  if(bot){
    const chatsRes=await fetchBotChats(bot,runCli)
    if(!chatsRes.ok){
      botChatsIncomplete=true
      failed.push('Bot chats')
    }else if(!Array.isArray(chatsRes.value)&&Array.isArray(chatsRes.value.chats)){
      if(chatsRes.activeOnly)botChatsActiveOnly=true
      if(chatsRes.value.truncated){
        botChatsIncomplete=true
        failed.push('Bot chats (limit)')
      }
      let invalidBotChats=0
      for(const c of chatsRes.value.chats){
        if(!c||typeof c!=='object'||Array.isArray(c)){invalidBotChats++;continue}
        if(!local(c))continue
        const cid=typeof c.id==='string'?c.id.trim():''
        if(!cid){invalidBotChats++;continue}
        botSessions.add(cid)
      }
      coverage.push('Bot chats × '+botSessions.size)
      if(invalidBotChats){
        botChatsIncomplete=true
        failed.push('Bot chats (invalid × '+invalidBotChats+')')
      }
    }else{
      botChatsIncomplete=true
      failed.push('Bot chats')
    }
  }
  const botChatsComplete=!botChatsIncomplete&&!botChatsActiveOnly
  let botChatsActiveOnlyBlocked=false
  const botAgentSessions=new Set(bot?agents.filter(x=>typeof x.workspaceId==='string'&&x.workspaceId.trim()==='bot:'+bot.id&&typeof x.orcaSessionId==='string'&&x.orcaSessionId.trim()).map(x=>x.orcaSessionId.trim()):[])
  const agentBotWsBySession=new Map()
  const agentOtherWsBySession=new Map()
  for(const x of agents){
    const oSid=typeof x.orcaSessionId==='string'?x.orcaSessionId.trim():''
    const wId=typeof x.workspaceId==='string'?x.workspaceId.trim():''
    const wtId=typeof x.worktreeId==='string'?x.worktreeId.trim():''
    if(oSid&&wId.startsWith('bot:'))agentBotWsBySession.set(oSid,wId)
    if(oSid&&(wId||wtId)&&(!bot||wId!=='bot:'+bot.id))agentOtherWsBySession.set(oSid,wId||wtId)
  }
  const sameBotAgent=x=>{
    if(!x)return false
    const wsId=typeof x.workspaceId==='string'?x.workspaceId.trim():''
    if(wsId.startsWith('bot:')&&wsId!=='bot:'+bot?.id)return false
    return botSessions.has(typeof x.sessionId==='string'?x.sessionId.trim():'')||
      botSessions.has(typeof x.orcaSessionId==='string'?x.orcaSessionId.trim():'')||
      wsId==='bot:'+bot?.id
  }
  const evalSessionLink=s=>{
    const sSid=typeof s.sessionId==='string'?s.sessionId.trim():''
    const sOrca=typeof s.orcaSessionId==='string'?s.orcaSessionId.trim():''
    const sWs=typeof s.workspaceId==='string'?s.workspaceId.trim():''
    const chatIds=[sSid,sOrca].filter(Boolean)
    if(bot){
      const wsIsBot=sWs.startsWith('bot:')
      const wsMatches=sWs==='bot:'+bot.id
      const wsOtherBot=wsIsBot&&!wsMatches
      const chatMatchesBot=chatIds.some(id=>botSessions.has(id)||botAgentSessions.has(id))
      const chatOwnedByOtherBot=chatIds.some(id=>agentBotWsBySession.has(id)&&agentBotWsBySession.get(id)!=='bot:'+bot.id)
      if((chatMatchesBot&&wsOtherBot)||(wsMatches&&chatOwnedByOtherBot)||(chatMatchesBot&&chatOwnedByOtherBot)){
        return {match:false,contradictory:true}
      }
      if(wsMatches&&chatIds.length>0&&!chatMatchesBot){
        if(botChatsComplete)return {match:false,contradictory:true}
        if(botChatsActiveOnly)botChatsActiveOnlyBlocked=true
        return {match:false,contradictory:false}
      }
      return {match:chatMatchesBot||wsMatches,contradictory:false}
    }
    if(sWs.startsWith('bot:')&&chatIds.some(id=>agentBotWsBySession.has(id)&&agentBotWsBySession.get(id)!==sWs)){
      return {match:false,contradictory:true}
    }
    return {match:false,contradictory:false}
  }
  const relevant=(t,usableSessions,botMatched)=>team||(opts.project?fullProject(t.project)===scopeProject:bot?botMatched:usableSessions.some(s=>typeof s.workspaceId==='string'&&ids.includes(s.workspaceId.trim())))
  const selected=[]
  const allKansoById=new Map()
  const allKansoByRef=new Map()
  const rows=new Map()
  let kansoSkipped=0,kansoInvalidLinks=0
  for(const t of todos??[]){
    let row
    try{row=task(t)}
    catch{kansoSkipped++;continue}
    const {sessions:validSessions,invalid}=parseTaskSessions(t)
    if(invalid)kansoInvalidLinks+=invalid
    const usableSessions=[]
    let botMatched=false
    for(const s of validSessions){
      const ev=evalSessionLink(s)
      if(ev.contradictory){kansoInvalidLinks++;continue}
      if(ev.match)botMatched=true
      usableSessions.push(s)
    }
    if(bot&&botChatsActiveOnly&&!botMatched){
      for(const s of usableSessions){
        const sSid=typeof s.sessionId==='string'?s.sessionId.trim():''
        const sOrca=typeof s.orcaSessionId==='string'?s.orcaSessionId.trim():''
        const sWs=typeof s.workspaceId==='string'?s.workspaceId.trim():''
        const chatIds=[sSid,sOrca].filter(Boolean)
        if(!sWs&&chatIds.length>0&&!chatIds.some(id=>agentOtherWsBySession.has(id))){
          botChatsActiveOnlyBlocked=true
          break
        }
      }
    }
    const entry={raw:t,row,sessions:usableSessions}
    allKansoById.set(row.id,entry)
    const kRef=clean(t.ref,32)
    if(kRef)allKansoByRef.set(kRef,allKansoByRef.has(kRef)?null:entry)
    if(!relevant(t,usableSessions,botMatched))continue
    selected.push({raw:t,sessions:usableSessions})
    if(bot)row.owner=clean(botLabel,26)
    rows.set(row.id,row)
  }
  if(botChatsActiveOnlyBlocked){
    botChatsIncomplete=true
    failed.push('Bot chats (active only)')
  }
  if(opts.project&&todos&&!selected.length&&!kansoSkipped&&!kansoInvalidLinks&&!opts.stdin&&!(priorBoard&&!priorBoard.deleted))throw Error('No matching Kanso project tasks. Check the exact project name.')
  const kansoCoverageIdx=todos?coverage.length:-1
  if(todos)coverage.push('Kanso × '+rows.size)
  if(kansoSkipped)failed.push('Todo Kanso (skipped '+kansoSkipped+')')
  if(kansoInvalidLinks)failed.push('Todo Kanso (invalid links × '+kansoInvalidLinks+')')
  const targets=config.orca&&bot?[bot]:config.orca&&team&&botListValid?bots:null
  const {orcaItemsSource,orcaItemsUnsupported,orcaAnyFailed}=targets?
    await collectBotItems(targets,runCli,{rows,botById,displayNames,failed,coverage}):{}
  const {rows:checkedOrcaRows,dups:dupOrcaNums}=markDuplicateOrcaRefs([...rows.values()])
  if(dupOrcaNums.size){
    rows.clear()
    for(const r of checkedOrcaRows)rows.set(r.id,r)
    for(const num of [...dupOrcaNums].sort((a,b)=>a-b))failed.push('Orca items (duplicate #'+num+')')
  }
  let stdinSummary=null
  const withdrawnProjects=new Map()
  if(opts.stdin){
    const rawInput=readStdin()
    assert(Buffer.byteLength(rawInput)<512000)
    const input=JSON.parse(rawInput)
    assert(Array.isArray(input)&&input.length<=1000)
    const seen=new Set()
    const orcaByNumber=new Map()
    for(const row of rows.values()){
      if(row.source==='orca'&&row.itemNumber&&!row.ambiguousRef){
        orcaByNumber.set(row.itemNumber,orcaByNumber.has(row.itemNumber)?null:row)
      }
    }
    const sourceProjectByRow=new Map([
      ...[...allKansoById.values()].map(e=>[e.row.id,fullProject(e.row.project)]),
      ...[...rows.values()].map(r=>[r.id,fullProject(r.project)])
    ])
    const optProject=x=>x===undefined||x===null?{ok:true,value:''}:typeof x==='string'?{ok:true,value:fullProject(x)}:{ok:false,value:''}
    const pending=[]
    const kansoProjectClaims=new Map()
    let inputConflicts=0,inputApplied=0
    for(const item of input){
      assert(item&&typeof item==='object'&&typeof item.id==='string'&&item.id.trim()&&item.id.length<=128&&!seen.has(item.id)&&
        states.includes(item.status)&&clean(item.title),'Invalid or duplicate supplied task')
      seen.add(item.id)
      const ref=clean(item.ref,32)
      const projExplicit=item.project!==undefined
      const projField=optProject(item.project)
      const itemSource=typeof item.source==='string'&&item.source.trim()?item.source.trim().toLowerCase():null
      const itemRefMatch=/^item:([1-9]\d{0,9})$/i.exec(ref)
      const itemRefNum=itemRefMatch?Number(itemRefMatch[1]):null
      const idRow=rows.has(item.id)?rows.get(item.id):allKansoById.get(item.id)?.row??null
      const kansoRefAmbiguous=Boolean(ref&&allKansoByRef.has(ref)&&allKansoByRef.get(ref)===null)
      const kansoRefRow=ref&&!kansoRefAmbiguous?allKansoByRef.get(ref)?.row??null:null
      const orcaRefAmbiguous=Boolean(itemRefNum&&(dupOrcaNums.has(itemRefNum)||(orcaByNumber.has(itemRefNum)&&orcaByNumber.get(itemRefNum)===null)))
      const orcaRefRow=itemRefNum&&!orcaRefAmbiguous?orcaByNumber.get(itemRefNum)??null:null
      const explicitNativeId=/^orca-item:/i.test(item.id)
      const explicitKansoId=/^kanso:/i.test(item.id)
      const matched=uniq([idRow,kansoRefRow,orcaRefRow])
      const old=matched.length===1?matched[0]:null
      const oldInScope=Boolean(old&&rows.has(old.id))
      const srcProj=old?sourceProjectByRow.get(old.id)||'':''
      if(old?.source==='kanso'&&!srcProj&&projField.ok&&old.status!=='done'&&old.status!=='canceled'){
        const claimVal=projField.value||(projExplicit?'':scopeProject)
        if(projField.value||projExplicit||scopeProject){
          let set=kansoProjectClaims.get(old.id)
          if(!set){set=new Set();kansoProjectClaims.set(old.id,set)}
          set.add(claimVal)
        }
      }
      const outOfScopeKansoConflict=Boolean(
        old?.source==='kanso'&&!oldInScope&&(
          kind!=='project'||
          (srcProj&&srcProj!==scopeProject)
        )
      )
      const contradiction=
        !projField.ok||
        kansoRefAmbiguous||orcaRefAmbiguous||
        matched.length>1||
        outOfScopeKansoConflict||
        Boolean(explicitNativeId&&!idRow)||
        Boolean(explicitKansoId&&!idRow&&matched.length>0)||
        Boolean(idRow?.source==='orca'&&idRow.ambiguousRef)||
        Boolean(idRow?.source==='orca'&&ref&&ref.toLowerCase()!==(idRow.ref||'').toLowerCase())||
        Boolean(idRow?.source==='kanso'&&ref&&idRow.ref&&idRow.ref!==ref)||
        Boolean(itemSource&&!['orca','kanso','input'].includes(itemSource))||
        Boolean(itemSource&&old&&old.source!==itemSource)||
        Boolean(!matched.length&&itemSource==='orca')||
        Boolean(scopeProject&&projField.value&&projField.value!==scopeProject)||
        Boolean(old?.source==='kanso'&&srcProj&&projField.value&&projField.value!==srcProj)
      if(contradiction){
        inputConflicts++
        continue
      }
      if(old&&(old.status==='done'||old.status==='canceled'))continue
      if(old?.source==='kanso'&&!oldInScope&&kind==='project'&&projExplicit&&!projField.value){
        pending.push({item,old,ref,suppliedProject:'',projExplicit,withdrawOnly:true})
        continue
      }
      pending.push({item,old,ref,suppliedProject:projField.value,projExplicit,withdrawOnly:false})
    }
    const conflictingKansoProjectRows=new Set([...kansoProjectClaims.entries()].filter(([,s])=>s.size>1).map(([id])=>id))
    for(const {item,old,ref,suppliedProject,projExplicit,withdrawOnly} of pending){
      if(old?.source==='kanso'&&conflictingKansoProjectRows.has(old.id)&&(suppliedProject||withdrawOnly||projExplicit||!rows.has(old.id))){
        inputConflicts++
        continue
      }
      if(withdrawOnly){
        if(old&&!sourceProjectByRow.get(old.id))withdrawnProjects.set(old.id,at)
        continue
      }
      if(old?.source==='kanso'&&!rows.has(old.id)){
        const entry=allKansoById.get(old.id)
        if(!entry)continue
        selected.push({raw:entry.raw,sessions:entry.sessions})
        rows.set(old.id,{...entry.row})
      }
      const cur=old?rows.get(old.id):null
      const id=cur?cur.id:'input:'+key+':'+item.id
      const suppliedNext=clean(item.next,120)
      const suppliedEvidence=clean(item.evidence,60)
      const suppliedOutcome=clean(item.outcome,80)
      if(cur?.source==='orca'){
        if(!suppliedNext&&!suppliedEvidence)continue
        inputApplied++
        rows.set(id,{
          ...cur,
          annotated:true,
          next:suppliedNext||cur.next||'',
          ...(suppliedEvidence?{inputEvidence:suppliedEvidence}:{})
        })
      }else if(cur?.source==='kanso'){
        const srcProj=sourceProjectByRow.get(cur.id)||''
        const projectWithdrawn=Boolean(!srcProj&&projExplicit&&!suppliedProject)
        const fallbackProj=srcProj?'':(suppliedProject||(!projExplicit?scopeProject:''))
        const nextProject=projectWithdrawn?'':(srcProj||cur.project||fallbackProj)
        const projectApplied=Boolean(!srcProj&&fallbackProj&&fallbackProj!==cur.project)
        const suppliedOwner=clean(item.owner||botLabel,26)
        const ownerApplied=Boolean(!cur.owner&&suppliedOwner)
        const nextStatus=cur.outcome!=='Review · 待核实审核对象'?cur.status:item.status
        const statusApplied=Boolean(cur.outcome==='Review · 待核实审核对象'&&nextStatus!==cur.status)
        const suppliedWorkers=Number.isInteger(item.workers)&&item.workers>=0&&item.workers<=99?item.workers:0
        const workersApplied=Boolean(!cur.workers&&suppliedWorkers>0)
        if(!projectWithdrawn&&!projectApplied&&!ownerApplied&&!statusApplied&&!suppliedNext&&!suppliedEvidence&&!suppliedOutcome&&!workersApplied)continue
        if(projectWithdrawn)withdrawnProjects.set(id,at)
        else if(projectApplied)withdrawnProjects.delete(id)
        const updatedRow={
          ...cur,
          ...(projectWithdrawn&&!ownerApplied&&!statusApplied&&!suppliedNext&&!suppliedEvidence&&!suppliedOutcome&&!workersApplied?{}:{annotated:true}),
          project:nextProject,
          ...(srcProj?{projectSource:'source'}:projectApplied?{projectSource:'input',projectAt:at}:{}),
          ...(projectWithdrawn?{projectWithdrawnAt:at}:{}),
          owner:cur.owner||suppliedOwner,
          status:nextStatus,
          next:suppliedNext||cur.next||'',
          ...(suppliedEvidence?{inputEvidence:suppliedEvidence}:{}),
          ...(suppliedOutcome?{inputOutcome:suppliedOutcome}:{}),
          workers:cur.workers||suppliedWorkers
        }
        if(projectWithdrawn){delete updatedRow.projectSource;delete updatedRow.projectAt}
        else if(projectApplied)delete updatedRow.projectWithdrawnAt
        if(!projectWithdrawn||ownerApplied||statusApplied||suppliedNext||suppliedEvidence||suppliedOutcome||workersApplied)inputApplied++
        rows.set(id,updatedRow)
      }else{
        inputApplied++
        const baseEv=clean(item.evidence,90)
        rows.set(id,{
          source:'input',
          id,
          title:clean(item.title),
          ref,
          owner:clean(item.owner||botLabel,26),
          project:suppliedProject||(!projExplicit?scopeProject:''),
          status:item.status,
          next:suppliedNext,
          evidence:baseEv?clean('Input · '+baseEv,100):'Input',
          outcome:suppliedOutcome,
          at,
          priority:0,
          workers:Number.isInteger(item.workers)&&item.workers>=0&&item.workers<=99?item.workers:0
        })
      }
    }
    if(kansoCoverageIdx>=0)coverage[kansoCoverageIdx]='Kanso × '+[...rows.values()].filter(r=>r.source==='kanso').length
    stdinSummary={inputApplied,inputConflicts}
  }
  if(a){
    const linked=new Set(selected.flatMap(x=>x.sessions.flatMap(s=>[s.sessionId,s.orcaSessionId])).filter(Boolean))
    const visible=agents.filter(x=>team||(bot?sameBotAgent(x):opts.project?linked.has(x.orcaSessionId):ids.includes(x.worktreeId)))
    const waiting=visible.filter(x=>['waiting','blocked'].includes(x.state)&&x.orcaSessionId!==sid)
    const working=visible.filter(x=>x.state==='working'&&x.orcaSessionId!==sid)
    if(!opts.project)coverage.push('Agent × '+visible.length+' (运行 '+working.length+', 等待 '+waiting.length+')')
    else coverage.push('项目会话关联未核实')
    for(const {raw:t,sessions:validSessions} of selected){
      const owners=uniq(validSessions.map(s=>typeof s.agent==='string'?clean(s.agent,40):''))
      const existing=rows.get('kanso:'+t.id)
      if(owners.length&&existing)existing.evidence+=' · '+owners.join(', ')
    }
    if(!todos&&!orcaItemsSource&&kind==='workspace')failed.push('Task source')
  }
  if(team&&trees)coverage.push('Worktrees × '+ws.length+(trees.truncated?' (limit)':''))
  else if(team&&needWorktrees&&!trees)coverage.push('Worktrees (unavailable)')
  if(team&&botListValid)coverage.push('Bots × '+members.length)
  if(stdinSummary){
    coverage.push('Input × '+stdinSummary.inputApplied)
    if(stdinSummary.inputConflicts)failed.push('Input (conflict × '+stdinSummary.inputConflicts+')')
  }
  const hasLiveSource=Boolean(todos||orcaItemsSource||opts.stdin)
  if(!hasLiveSource){
    if(team){
      const done=completion()
      const prior=cached(boards(done).rawList,config,{fallback:true,ids:done.ids})
      if(prior){
        prior.failed.push('Live tasks · 仅历史分项')
        return {b:prior}
      }
    }
    throw Error('No task source available. Enable Orca/Kanso or supply verified rows via --stdin.')
  }
  if(!team&&!opts.stdin&&!rows.size&&kind==='workspace')coverage.push('无关联任务')
  if(!team&&!opts.stdin&&!rows.size&&kind==='bot'&&!orcaItemsSource)throw Error('No reliable task mapping. Supply verified rows via --stdin.')
  if(opts.module&&!opts.stdin&&!rows.size)throw Error('No reliable task mapping. Supply verified rows via --stdin.')
  const sources={
    kanso:!config.kanso||kind==='module'?'off':todos&&!kansoSkipped&&!kansoInvalidLinks&&!botChatsIncomplete?'ok':todos?'partial':'unavailable',
    orcaItems:!config.orca||!(team||kind==='bot')?'off':
      orcaItemsSource?(orcaAnyFailed?'partial':'ok'):
      orcaItemsUnsupported?'unsupported':'unavailable'
  }
  if(priorBoard&&!priorBoard.deleted){
    const carryWithdrawal=(id,wAt)=>{
      if(typeof id!=='string'||!Number.isFinite(wAt))return
      const inRows=rows.get(id)
      if(inRows){
        const inProj=fullProject(inRows.project)
        const inSrc=inRows.projectSource==='input'?'input':inRows.projectSource==='source'?'source':(inProj?(inRows.annotated?'legacy':'source'):'none')
        if(inSrc==='source'&&inProj&&at>=wAt)return
        if(inSrc==='input'&&inProj&&wAt>=(Number.isFinite(inRows.projectAt)?inRows.projectAt:at))return
      }
      withdrawnProjects.set(id,Math.max(withdrawnProjects.get(id)??-1,wAt))
    }
    for(const w of priorBoard.withdrawnProjects??[])if(w)carryWithdrawal(w.id,w.at)
    for(const pr of priorBoard.rows??[]){
      if(!pr||(pr.source!=='kanso'&&!pr.id?.startsWith('kanso:')))continue
      if(Number.isFinite(pr.projectWithdrawnAt))carryWithdrawal(pr.id,pr.projectWithdrawnAt)
      else if(fullProject(pr.project)&&(pr.projectSource==='source'||!pr.projectSource)){
        carryWithdrawal(pr.id,priorBoard.at)
      }
    }
  }
  const b={at,key,name,kind,prompt,coverage,failed,sources,rows:sort([...rows.values()]),bots:team?members:[],
    ...(withdrawnProjects.size?{withdrawnProjects:[...withdrawnProjects.entries()].map(([id,wAt])=>({id,at:wAt}))}:{})}
  return {b,rev}
}
export async function main(argv=process.argv.slice(2),io={}){
  const flag={type:'boolean'},str={type:'string'}
  const {positionals:[mode,...rest],values:opts}=parseArgs({args:argv,allowPositionals:true,options:{
    project:str,workspace:str,module:str,bot:str,en:flag,attention:flag,stdin:flag,'no-save':flag}})
  const logOut=io.log??(s=>console.log(s))
  const logErr=io.err??(s=>console.error(s))
  const writeOut=io.write??(s=>process.stdout.write(s))
  if(mode==='configure'){
    const [key,value]=rest
    assert(rest.length===2&&!Object.keys(opts).length&&(key==='all'||Object.hasOwn(defaults,key))&&['on','off'].includes(value),
      'Use configure <all|save|kanso|orca> <on|off>')
    const result=settings({key,value:value==='on',rev:settings().rev})
    logOut(key+'='+(key==='all'?result.save:result[key]))
    return result
  }
  assert(['scope','overview','cached'].includes(mode)&&!rest.length,'Use scope | overview | cached')
  assert([opts.project,opts.workspace,opts.module,opts.bot].filter(Boolean).length<=(mode==='scope'?1:0))
  const config=settings()
  const done=completion()
  const {b:raw,rev}=mode==='cached'?{b:cached(boards(done).rawList,config,{ids:done.ids})}:await scan(mode,opts,config,io)
  assert(raw,'No saved scopes')
  const b=raw.cached?raw:marked(raw,done.ids)
  const {source,total,count,meta,top,topLinks,counts,first}=view(b,opts)
  const output=execFileSync(process.execPath,[fileURLToPath(new URL('./render.mjs',import.meta.url)),'--reply','--compact','--lang',opts.en?'en':'zh'],
    {input:'~~~ui\n'+source+'\n~~~',encoding:'utf8',windowsHide:true})
  const summary={scope:b.name,total,batches:count,meta,top,...(topLinks.length?{topLinks}:{}),counts,first}
  logErr(JSON.stringify(summary))
  let saved=false
  if(!b.cached&&mode!=='cached'&&!opts['no-save']&&config.save){
    try{save(raw,rev);saved=true;logErr('Board saved')}
    catch(e){logErr('Not saved: '+e.message)}
  }else logErr('Preview only')
  writeOut(output)
  return {output,summary,saved,board:b}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(e=>{console.error(e.message);process.exitCode=1})
