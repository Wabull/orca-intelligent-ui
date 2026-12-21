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
export function enableBoards(home){
  const dir=join(home,'.agents','intelligent-ui','boards')
  const old=read('settings',dir)
  if(!old||Object.keys(defaults).some(k=>old[k]!==true))
    commit('settings',{...old,...defaults},old?.rev??null,dir)
}
export function settings(change){
  const old={...defaults,rev:null,...read('settings')}
  if(!change)return old
  const {key,value,rev}=change
  assert((key==='all'||Object.hasOwn(defaults,key))&&typeof value==='boolean')
  const changeSet=key==='all'?{save:value,kanso:value,orca:value}:{[key]:value}
  commit('settings',{...old,...changeSet},rev)
  return settings()
}
function completion(){
  const data=read('completed')
  return {ids:new Set(data?.ids),rev:data?.rev??null}
}
// Keep the source snapshot intact so undo always reveals the latest scan.
function marked(b,ids){
  if(!ids.size||!b?.rows)return b
  const rows=b.rows.map(r=>ids.has(hash(r.id))?
    {...r,local:true,status:'done',outcome:'本机完成 · Local',next:''}:r)
  return {...b,rows:sort(rows)}
}
export function boards({ids}=completion()){
  const list=[],errors=[]
  if(existsSync(root))for(const name of readdirSync(root)){
    if(!/^(overview|[a-f0-9]{64})\.json$/.test(name))continue
    try{
      const b=marked(read(name.slice(0,-5)),ids)
      if(b&&!b.deleted)list.push({...b,needs:b.rows.filter(r=>r.status==='needs_you').length})
    }catch{errors.push(name)}
  }
  list.sort((a,b)=>b.needs-a.needs||b.saved-a.saved)
  return {list,errors}
}
export function save(board,rev){
  assert(settings().save,'Saving is disabled')
  const prior=read(board.key)
  if(prior?.at>board.at)throw Error('A newer result exists')
  if(board.failed.length && prior?.rows?.length)throw Error('Partial scan. Previous snapshot retained.')
  commit(board.key,board,rev)
}
const esc=x=>String(x).replace(/[\\|;]/g,'\\$&')
const rank=x=>states.indexOf(x.status)
function sort(rows){
  return rows.sort((a,b)=>rank(a)-rank(b)||b.priority-a.priority||b.at-a.at||a.id.localeCompare(b.id))
}
export function aggregate(list){
  const byId=new Map()
  for(const board of list.filter(b=>b.key!=='overview'&&!b.archived).sort((a,b)=>a.at-b.at))
    for(const r of board.rows)byId.set(r.id,r)
  return sort([...byId.values()])
}
export function view(b,{en=false,project='',part=0,attention=false}={}){
  const team=b.key==='overview', t=(e,c)=>en?e:c
  const numbers=new Map(b.rows.map((r,i)=>[r,i+1]))
  const rows=b.rows.filter(r=>(!project||r.project===project)&&(!attention||r.status==='needs_you'))
  const batches=[]
  let names,lines,bytes
  function start(){names=new Set();lines=[];bytes=0;batches.push({names,lines})}
  start()
  for(const r of rows){
    const id=numbers.get(r)
    const line=[id,r.status,r.title,r.outcome,r.owner,[r.ref,r.project].filter(Boolean).join(' · '),r.next,r.evidence,r.workers||''].map(esc).join('|')
    if(lines.length>=200||bytes+line.length>35500||(!names.has(r.owner)&&names.size>=64))start()
    lines.push(line);bytes+=line.length+1
    if(r.owner)names.add(r.owner)
  }
  const index=Math.max(0,Math.min(part,batches.length-1))
  const batch=batches[index]
  const roster=new Map((b.bots??[]).map(x=>[x.name,x.paused]))
  if(team&&!project&&!attention)for(const bot of roster.keys()){
    if(batches.some(g=>g.names.has(bot)))continue
    if(names.size>=64)start()
    names.add(bot)
  }
  const bots=[...batch.names].map(n=>esc(n)+(roster.get(n)?'|paused':'')).join(';')
  const incomplete=b.failed.length>0
  const label=(b.cached?t('Saved only','仅已保存'):team?t('Local overview','本机总览'):b.name)+(attention?t(' · Needs you',' · 需我处理'):'')
  const meta=[...b.coverage,...b.failed.map(x=>t('Unavailable ','未核实 ')+x)].join(' · ')
  const attrs={scope:label,updated:new Date(b.at).toLocaleString(en?'en-US':'zh-CN',{hour12:false}),
    items:batch.lines.join(';')||'none',mode:team?'team':'single',...(team?{bots:bots||'none'}:{}),
    footnote:[meta,t('Read-only · counts for this page group','只读快照 · 统计仅限当前批次')].filter(Boolean).join(' · ')}
  const title=label+(incomplete?t(' · Partial',' · 部分覆盖'):'')
  const str=x=>JSON.stringify(x).replaceAll('<','\\u003c')
  const source='<UI title={'+str(title)+'}><TaskTracker '+Object.entries(attrs).map(([k,v])=>k+'={'+str(v)+'}').join(' ')+
    ' total={'+rows.length+'} search/></UI>'
  const priority=rows.filter(x=>rank(x)<4&&(x.status==='needs_you'||x.outcome==='可开始 · Ready'||x.priority===3)).slice(0,3)
  return {source,index,count:batches.length,total:rows.length,meta,topTasks:priority.map(x=>hash(x.id)),
    top:priority.map(x=>[x.ref,x.title,x.next||x.outcome].filter(Boolean).join(' · '))}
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
  const {list,errors}=boards(done)
  const scopes=list.filter(x=>x.key!=='overview'&&!!x.archived===!!archived)
  let b=opts.team?list.find(x=>x.key==='overview'):scopes.find(x=>x.key===key)??scopes[0]
  if(opts.cached)b=cached(list)
  const data={stamp,errors:errors.length,scopes:scopes.map(x=>({key:x.key,name:x.name,kind:x.kind,needs:x.needs,at:x.at})),enabled:settings().save}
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
  const {source,...details}=view(b,opts)
  const page=compile(source,{},false,undefined,undefined,readPreferences().values)
  const checks={}
  for(const {id} of page.ui.children[0].p.tasks){
    const row=b.rows[id-1]
    checks[id]={task:hash(row.id),checked:row.status==='done',disabled:!row.local&&rank(row)>=4}
  }
  return {...data,...details,checks,completionRev:done.rev,page,key:b.key,rev:b.rev??null,at:b.at,partial:!!b.failed.length,
    newer:opts.team&&!opts.cached&&list.some(x=>x.key!=='overview'&&!x.archived&&x.at>b.at),
    projects:uniq(b.rows.map(x=>x.project)),prompt:b.prompt??''}
}
function cached(list){
  const scopes=list.filter(x=>x.key!=='overview'&&!x.archived)
  if(!scopes.length)return
  return {key:'overview',cached:true,at:Math.max(...scopes.map(x=>x.at)),rows:aggregate(scopes),
    coverage:['Snapshots × '+scopes.length],failed:[],bots:[]}
}

const cli=async(...args)=>{
  const {stdout}=await promisify(execFile)(process.env.ORCA_CLI_COMMAND||'orca',[...args,'--json'],
    {windowsHide:true,timeout:15000,maxBuffer:16*1024*1024})
  const {ok,result}=JSON.parse(stdout)
  assert(ok)
  return result
}
const aliases=w=>uniq([w?.id,w?.identity?.key,w?.identity?.key&&'identity:'+w.identity.key])
const local=x=>!x.hostId||x.hostId==='local'
export function task(t){
  const open=Array.from((t.description||'').matchAll(/^\s*-\s*\[ \]\s*(.+)$/gm),m=>m[1])
  const asks=/用户.{0,8}(确认|决定|选择|验收|审批|审核|授权)|本人确认|待你|请你|your (approval|decision)/i
  const next=clean((t.status==='review'&&open.find(x=>asks.test(x)))||open[0],120)
  const review=t.status==='review'
  const reviewNeeded=review&&asks.test(next||t.title)
  const status=review?(reviewNeeded?'needs_you':'waiting'):({done:'done',doing:'in_progress',ready:'planned',backlog:'planned'})[t.status]
  assert(t.id&&t.title&&states.includes(status),'Invalid Kanso task')
  return {id:'kanso:'+t.id,status,title:clean(t.title),ref:clean(t.ref,32),project:clean(t.project,60),
    outcome:review&&!reviewNeeded?'Review · 待核实审核对象':({ready:'可开始 · Ready',backlog:'未排期 · Backlog',review:'请确认 · Review',doing:'进行中 · Doing',done:'已完成 · Done'})[t.status],owner:'',next:t.status==='done'?'':next,
    evidence:'Kanso · '+clean(t.ref,32),at:t.updatedAt,priority:({high:3,med:2,low:1})[t.priority]||0}
}
async function scan(mode,opts,config){
  const at=Date.now(),failed=[],coverage=[]
  const get=async(name,...args)=>{
    try{
      const result=await cli(...args)
      if(result.truncated)failed.push(name+' (limit)')
      return result
    }catch{failed.push(name);return null}
  }
  const team=mode==='overview'
  assert(!process.env.ORCA_ENVIRONMENT || process.env.ORCA_ENVIRONMENT==='local','Only local boards are supported')
  const kind=team?'overview':opts.bot?'bot':opts.project?'project':opts.module?'module':'workspace'
  const sid=process.env.ORCA_AGENT_SESSION_ID
  const [trees,current,botList]=await Promise.all([
    config.orca&&get('Worktrees','worktree','list'),
    config.orca&&kind==='workspace'&&!opts.workspace&&sid&&get('Session','agent','show','orca_session_id:'+sid),
    config.orca&&(team||opts.bot)&&get('Bots','bot','list')
  ])
  const ws=(trees?.worktrees??[]).filter(local)
  const bots=(botList?.bots??[]).filter(local)
  const places=uniq(current?.places?.filter(local).map(x=>x.worktreeId)??[])
  assert(places.length<=1,'Ambiguous workspace. Use --workspace')
  const place=current?.places?.find(x=>local(x)&&x.worktreeId)
  const raw=opts.workspace||place?.worktreeId
  const match=ws.filter(w=>aliases(w).includes(raw)||w.displayName===raw||w.path===process.cwd()&&!raw&&!place)
  const w=match.length===1?match[0]:undefined
  const folder=raw?.startsWith('folder:')?raw:null
  const bot=opts.bot&&bots.find(x=>x.id===opts.bot||x.name===opts.bot)
  if(kind==='bot')assert(bot,'Specify an accessible local bot by name')
  const target=team?'overview':opts.project||opts.module||bot?.id||w?.identity?.key||w?.id||folder
  assert(target&&target.trim(),'Specify --project, --workspace, --module or --bot. No unique workspace.')
  const name=clean(opts.project||opts.module||bot?.name||w?.displayName||place?.workspace||target,72)
  const key=team?'overview':hash(JSON.stringify(['local',kind,target]))
  const rev=opts['no-save']?null:read(key)?.rev??null
  const ids=uniq([...aliases(w),folder])
  const prompt=team?'请重新扫描本机全局任务并更新总览':'请更新任务分项 '+kind+' '+JSON.stringify(bot?.id||target)
  const members=bots.map(b=>({name:clean(b.name,26),paused:b.paused===true}))
  const [k,a]=await Promise.all([
    config.kanso&&kind!=='module'&&get('Todo Kanso','plugin','dev','request','0xskars.todo-kanso','todos.list'),
    config.orca&&kind!=='module'&&get('Agents','agent','list')
  ])
  const agents=(a?.agents??[]).filter(local)
  let todos=k?.result
  if(k)assert(Array.isArray(todos),'Unexpected Kanso response')
  const sessions=t=>t.sessions??[]
  const botSessions=new Set()
  if(bot){
    const chats=await get('Bot chats','bot','chats','--bot',bot.name)
    for(const c of chats?.chats??[])botSessions.add(c.id)
    if(chats)coverage.push('Bot chats × '+chats.chats.length)
  }
  const sameBot=s=>botSessions.has(s.sessionId)||botSessions.has(s.orcaSessionId)||s.workspaceId==='bot:'+bot?.id
  const relevant=t=>team||(opts.project?t.project===opts.project:bot?sessions(t).some(sameBot):sessions(t).some(s=>ids.includes(s.workspaceId)))
  const selected=(todos??[]).filter(relevant)
  if(opts.project&&todos&&!selected.length&&!opts.stdin)throw Error('No matching Kanso project tasks. Check the exact project name.')
  const rows=new Map(selected.map(t=>{
    const row=task(t)
    if(bot)row.owner=clean(bot.name,26)
    return [t.id,row]
  }))
  if(todos)coverage.push('Kanso × '+rows.size)
  if(a){
    const linked=new Set(selected.flatMap(t=>sessions(t).map(s=>s.sessionId)).filter(Boolean))
    const visible=agents.filter(x=>team||(bot?sameBot(x):opts.project?linked.has(x.orcaSessionId):ids.includes(x.worktreeId)))
    const waiting=visible.filter(x=>['waiting','blocked'].includes(x.state)&&x.orcaSessionId!==sid)
    const working=visible.filter(x=>x.state==='working'&&x.orcaSessionId!==sid)
    if(!opts.project)coverage.push('Agent × '+visible.length+' (运行 '+working.length+', 等待 '+waiting.length+')')
    else coverage.push('项目会话关联未核实')
    for(const t of selected){
      const owners=uniq(sessions(t).map(s=>s.agent))
      if(owners.length)rows.get(t.id).evidence+=' · '+owners.join(', ')
    }
    if(!todos&&kind==='workspace')failed.push('Task source')
  }
  if(team&&trees)coverage.push('Worktrees × '+ws.length)
  if(team&&botList)coverage.push('Bots × '+members.length)
  if(opts.stdin){
    const raw=readFileSync(0,'utf8')
    assert(Buffer.byteLength(raw)<512000)
    const input=JSON.parse(raw)
    assert(Array.isArray(input)&&input.length<=1000)
    const seen=new Set()
    for(const item of input){
      assert(typeof item.id==='string'&&item.id.trim()&&item.id.length<=128&&!seen.has(item.id)&&
        states.includes(item.status)&&clean(item.title),'Invalid or duplicate supplied task')
      seen.add(item.id)
      const ref=clean(item.ref,32)
      const original=ref&&selected.find(t=>t.ref===ref)
      const id=original?.id??'input:'+key+':'+item.id
      const old=rows.get(id)
      if(old&&old.status==='done')continue
      rows.set(id,{id:old?.id??id,title:old?.title||clean(item.title),ref,owner:clean(item.owner||bot?.name,26),
        project:old?.project||clean(item.project||opts.project,60),status:old&&old.outcome!=='Review · 待核实审核对象'?old.status:item.status,
        next:clean(item.next,120)||old?.next||'',evidence:clean(item.evidence,100)||old?.evidence||'',
        outcome:clean(item.outcome,80)||old?.outcome||'',at,priority:old?.priority||0,
        workers:Number.isInteger(item.workers)&&item.workers>=0&&item.workers<=99?item.workers:0})
    }
    coverage.push('Input × '+input.length)
  }
  if(!todos&&!opts.stdin){
    if(team){
      const prior=cached(boards().list)
      if(prior){
        prior.failed.push('Live tasks · 仅历史分项')
        return {b:prior}
      }
    }
    throw Error('No task source available. Enable Kanso or supply verified rows via --stdin.')
  }
  if(!team&&!opts.stdin&&!rows.size&&kind==='workspace')coverage.push('无关联任务')
  if((bot||opts.module)&&!opts.stdin&&!rows.size)throw Error('No reliable task mapping. Supply verified rows via --stdin.')
  const b={at,key,name,kind,prompt,coverage,failed,rows:sort([...rows.values()]),bots:team?members:[]}
  return {b,rev}
}
async function main(){
  const flag={type:'boolean'},str={type:'string'}
  const {positionals:[mode,...rest],values:opts}=parseArgs({allowPositionals:true,options:{
    project:str,workspace:str,module:str,bot:str,en:flag,attention:flag,stdin:flag,'no-save':flag}})
  if(mode==='configure'){
    const [key,value]=rest
    assert(rest.length===2&&!Object.keys(opts).length&&(key==='all'||Object.hasOwn(defaults,key))&&['on','off'].includes(value),
      'Use configure <all|save|kanso|orca> <on|off>')
    const result=settings({key,value:value==='on',rev:settings().rev})
    console.log(key+'='+(key==='all'?result.save:result[key]))
    return
  }
  assert(['scope','overview','cached'].includes(mode)&&!rest.length,'Use scope | overview | cached')
  assert([opts.project,opts.workspace,opts.module,opts.bot].filter(Boolean).length<=(mode==='scope'?1:0))
  const config=settings()
  const {b:raw,rev}=mode==='cached'?{b:cached(boards().list)}:await scan(mode,opts,config)
  assert(raw,'No saved scopes')
  const b=raw.cached?raw:marked(raw,completion().ids)
  const {source,total,count,meta,top}=view(b,opts)
  const output=execFileSync(process.execPath,[fileURLToPath(new URL('./render.mjs',import.meta.url)),'--reply','--compact'],
    {input:'~~~ui\n'+source+'\n~~~',encoding:'utf8',windowsHide:true})
  const counts=Object.fromEntries(states.map(s=>[s,b.rows.filter(r=>r.status===s).length]))
  console.error(JSON.stringify({scope:b.name,total,batches:count,meta,top,counts,first:b.rows.slice(0,3)}))
  if(!b.cached&&mode!=='cached'&&!opts['no-save']&&config.save){
    try{save(raw,rev);console.error('Board saved')}
    catch(e){console.error('Not saved:',e.message)}
  }else console.error('Preview only')
  process.stdout.write(output)
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(e=>{console.error(e.message);process.exitCode=1})
