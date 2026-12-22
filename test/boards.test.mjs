import {deploy} from '../deploy.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {compile} from '../intelligent-ui/engine/compiler.mjs'
import {task,orcaItem,itemLink,unwrapItemPage,view,aggregate} from '../intelligent-ui/scripts/orca-boards.mjs'

const one=task({id:'a',title:'Verify | \\ ; details',status:'review',ref:'A-1',description:'- [ ] 用户确认',project:'A'})
const sample={name:'one',at:1,rows:[one],failed:[],coverage:[],key:'a'.repeat(64)}
test('scopes merge stable identities and distinguish external review',()=>{
  assert.equal(one.status,'needs_you')
  assert.equal(task({id:'b',title:'External review',status:'review'}).status,'waiting')
  const changed={...one,status:'done'}
  const merged=aggregate([sample,{...sample,at:2,rows:[changed,{...one,id:'b'}]}])
  assert.equal(merged.length,2)
  assert.equal(merged.find(x=>x.id===one.id).status,'done')
  assert.equal(view({...sample,rows:[changed]},{attention:true}).total,0)
  assert.equal(compile(view(sample).source).ui.children[0].p.tasks[0].t,one.title)
})
test('large reports split before tracker limits and retain all rows',()=>{
  const b={...sample,key:'overview',rows:Array.from({length:421},(_,i)=>({...one,id:String(i),owner:'b'+(i%72),evidence:'|'.repeat(95)}))}
  let n=0
  for(let part=0;part<view(b).count;part++){
    const p=compile(view(b,{part}).source).ui.children[0].p
    assert(p.roster.length<=64)
    n+=p.tasks.length
  }
  assert.equal(n,421)
})
test('settings, independent saves, stale writes, preview, archive and tombstones',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-test-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home}
  const script='./intelligent-ui/scripts/orca-boards.mjs'
  execFileSync(process.execPath,['--input-type=module','-e',[
    "import {save,settings,panel,boards} from '"+script+"'",
    "import assert from 'node:assert/strict'",
    'const b='+JSON.stringify(sample),
    "const fresh=settings();assert(fresh.save&&fresh.kanso&&fresh.orca)",
    "settings({key:'save',value:false,rev:fresh.rev});assert.throws(()=>save(b,null))",
    "settings({key:'save',value:true,rev:settings().rev})",
    "save(b,null);save({...b,key:'overview'},null);assert.equal(boards().list.length,2)",
    "const {key,rev}=panel({});assert.throws(()=>save(b,null))",
    "assert.throws(()=>save({...b,failed:['Kanso']},rev))",
    "assert.equal(panel({team:true,cached:true}).total,1)",
    "const change={action:'complete',task:panel({}).checks[1].task,value:true,rev:null}",
    "assert.throws(()=>panel({...change,task:'bogus'}));panel(change)",
    "assert.equal(panel({team:true,attention:true}).total,0);assert.equal(panel({team:true,cached:true}).checks[1].checked,true)",
    "const full=panel({team:true});save({...b,key:'overview',rows:[{...b.rows[0],status:'waiting'}]},full.rev)",
    "assert.equal(panel({team:true}).checks[1].checked,true);assert.equal(panel({}).scopes[0].needs,0)",
    "assert.throws(()=>panel({...change,value:false}));panel({...change,value:false,rev:full.completionRev,team:true})",
    "assert.equal(panel({}).scopes[0].needs,1);assert.equal(panel({team:true}).page.ui.children[0].p.tasks[0].s,'waiting')",
    "panel({action:'archive',key,rev,archived:true});assert(!panel({}).page)",
    "const next=panel({archived:true});assert(next.page)",
    "panel({action:'delete',key,rev:next.rev});assert.throws(()=>save(b,rev))",
    "assert.equal(boards().list.length,1);assert.throws(()=>panel({action:'delete',key:'../x'}))"
  ].join('\n')],{env})
  const configure=(...args)=>execFileSync(process.execPath,[script,'configure',...args],{env,encoding:'utf8',stdio:'pipe'}).trim()
  assert.throws(()=>configure('kanso','yes'))
  assert.throws(()=>configure('other','on'))
  assert.equal(configure('orca','off'),'orca=false')
  assert.equal(configure('kanso','on'),'kanso=true')
  assert.equal(configure('kanso','off'),'kanso=false')
  assert.equal(JSON.parse(readFileSync(join(home,'.agents/intelligent-ui/boards/settings.json'))).save,true)
  assert.equal(configure('all','off'),'all=false')
  const config=()=>JSON.parse(readFileSync(join(home,'.agents/intelligent-ui/boards/settings.json')))
  assert(!config().save&&!config().orca&&!config().kanso)
  deploy(home,'--upgrade')
  assert(config().save&&config().orca&&config().kanso)
  const run=flags=>execFileSync(process.execPath,[script,'scope','--module','demo','--stdin',...flags],
    {env,encoding:'utf8',input:JSON.stringify([one]),stdio:'pipe'})
  assert.match(run(['--no-save']),/^::orca-visual/)
  assert.match(run([]),/^::orca-visual/)
  const check=code=>execFileSync(process.execPath,['--input-type=module','-e',
    "import {panel} from '"+script+"';import assert from 'node:assert/strict';const p=panel({});"+code],{env})
  check("assert.equal(p.topTasks[0],p.checks[1].task);panel({action:'complete',task:p.topTasks[0],value:true,rev:p.completionRev})")
  assert.match(run([]),/^::orca-visual/)
  check("assert(p.checks[1].checked);assert.equal(p.top.length,0);panel({action:'complete',task:p.checks[1].task,value:false,rev:p.completionRev});assert.equal(panel({attention:true}).total,1)")
  assert.match(readFileSync(join(home,'.agents/intelligent-ui/boards/overview.json'),'utf8'),/A-1/)
})

test('unavailable Kanso does not fabricate tasks or replace saved scopes',t=>{
  const home=mkdtempSync(join(tmpdir(),'no-kanso-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,
    ORCA_ENVIRONMENT:'local',ORCA_CLI_COMMAND:join(home,'unavailable-cli')}
  const script=join(home,'.agents/skills/intelligent-ui/scripts/orca-boards.mjs')
  const run=(args,input)=>execFileSync(process.execPath,[script,...args],{env,input,encoding:'utf8',stdio:'pipe'})
  run(['configure','orca','off'])
  const scope=['scope','--workspace','folder:demo']
  assert.throws(()=>run(scope),/No task source available/)
  assert.throws(()=>run(['overview']),/No task source available/)
  assert.match(run([...scope,'--stdin'],JSON.stringify([one])),/^::orca-visual/)
  assert.throws(()=>run(scope),/No task source available/)
  assert.match(run(['overview']),/^::orca-visual/)
  assert.match(run(['cached']),/^::orca-visual/)
  assert.throws(()=>readFileSync(join(home,'.agents/intelligent-ui/boards/overview.json')),{code:'ENOENT'})
})

test('orcaItem maps lifecycle states, native links, owner identity and strips private fields',()=>{
  const bots=new Map([['bot-a',{id:'bot-a',name:'AlphaBot'}]])
  const raw={
    uid:'uid-938',
    number:938,
    title:'Review [release] \\ plan',
    status:'needs-you',
    owner:{botId:'bot-a',name:null},
    assignee:{kind:'owner'},
    description:'SECRET_DESCRIPTION_SHOULD_NOT_APPEAR',
    doneMeans:'SECRET_DONE_MEANS',
    chat:{id:'chat-secret',kind:'home',title:'PRIVATE_CHAT_TITLE'},
    madeBy:{botId:'bot-x',name:'Maker',chatId:'chat-maker'},
    people:[{accountId:'acct-1',name:'PRIVATE_PERSON'}],
    question:{eventId:'e1',text:'PRIVATE_QUESTION_TEXT',images:[{path:'C:/private/secret.png',name:'secret.png',bytes:100}]},
    wait:{text:'PRIVATE_WAIT_NOTE',at:100},
    closeNote:'PRIVATE_CLOSE_NOTE',
    apiKey:'synthetic-test-credential-value',
    links:[
      {kind:'dispatch',ref:'ctx_1',state:'working',title:'PRIVATE_WORKER_TITLE',report:{subject:'PRIVATE_REPORT',body:'PRIVATE_BODY'}},
      {kind:'dispatch',ref:'ctx_2',state:'completed',title:'DONE_WORKER'},
      {kind:'file',ref:'C:/Users/private/secrets.txt'},
      {kind:'url',ref:'https://private.example.invalid/secret'}
    ],
    updatedAt:1700000005000
  }
  const row=orcaItem(raw,{id:'bot-a',name:'AlphaBot'},bots)
  assert.equal(row.id,'orca-item:uid-938')
  assert.equal(row.source,'orca')
  assert.equal(row.itemNumber,938)
  assert.equal(row.status,'needs_you')
  assert.equal(row.owner,'AlphaBot')
  assert.equal(row.ref,'item:938')
  assert.equal(row.link,'[Review (release) \\\\ plan](item:938)')
  assert.equal(row.project,'')
  assert.equal(row.workers,1)
  assert.equal(row.next,'')
  assert.equal(row.evidence,'Orca · item:938')
  assert.match(row.outcome,/Owner/)
  const serialized=JSON.stringify(row)
  for(const forbidden of [
    'SECRET_DESCRIPTION','SECRET_DONE_MEANS','PRIVATE_CHAT_TITLE','PRIVATE_PERSON',
    'PRIVATE_QUESTION_TEXT','secret.png','PRIVATE_WAIT_NOTE','PRIVATE_CLOSE_NOTE',
    'synthetic-test-credential-value','PRIVATE_WORKER_TITLE','PRIVATE_REPORT','PRIVATE_BODY',
    'secrets.txt','private.example.invalid','chat-secret'
  ]) assert(!serialized.includes(forbidden),'Leaked private field: '+forbidden)
  for(const [inputStatus,expected] of [
    ['needs_you','needs_you'],['needs-you','needs_you'],['working','in_progress'],
    ['in_progress','in_progress'],['in-progress','in_progress'],['waiting','waiting'],
    ['planned','planned'],['done','done'],['canceled','canceled'],['cancelled','canceled']
  ]){
    assert.equal(orcaItem({uid:'u-'+inputStatus,number:10,title:'Status check',status:inputStatus}).status,expected)
  }
  assert.equal(itemLink('Alpha [v1] \\ test',42),'[Alpha (v1) \\\\ test](item:42)')
  // Nested CLI envelopes
  assert.deepEqual(unwrapItemPage({ok:true,result:{ok:true,result:{items:[{uid:'a'}],nextCursor:'c2'}}}),{items:[{uid:'a'}],nextCursor:'c2',truncated:false})
  assert.deepEqual(unwrapItemPage({result:{data:{items:[{uid:'b'}],truncated:true}}}),{items:[{uid:'b'}],nextCursor:null,truncated:true})
})

function runIsolated(t,scriptBody){
  const home=mkdtempSync(join(tmpdir(),'boards-native-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const code=`import assert from 'node:assert/strict'\nimport {existsSync,readdirSync,readFileSync} from 'node:fs'\nimport {join} from 'node:path'\nimport {main,panel,boards,settings,save,view,aggregate,orcaItem} from '${mod}'\nconst home=${JSON.stringify(home)}\n${scriptBody}`
  execFileSync(process.execPath,['--input-type=module','-e',code],{env,encoding:'utf8',stdio:'pipe'})
}

test('native Orca bot items work for selected bot and all-bots overview without Kanso, honoring scope honesty and local completion',t=>{
  runIsolated(t,`
    const calls=[]
    const bots=[
      {id:'bot-a',name:'AlphaBot',paused:false},
      {id:'bot-b',name:'BetaBot',paused:true},
      {id:'bot-remote',name:'RemoteBot',server:{name:'srv-1'},paused:false}
    ]
    const itemsByBot={
      AlphaBot:[
        {uid:'u-938',number:938,title:'Ship native Orca items',status:'needs_you',owner:{botId:'bot-a',name:'AlphaBot'},updatedAt:2000,
          description:'PRIVATE_DESC_A',question:{eventId:'q1',text:'PRIVATE_Q_A'},links:[{kind:'dispatch',ref:'ctx_1',state:'working'}]},
        {uid:'u-42',number:42,title:'Verify pagination',status:'working',owner:{botId:'bot-a',name:'AlphaBot'},updatedAt:3000},
        {uid:'u-leak',number:999,title:'Stray other bot item',status:'planned',owner:{botId:'bot-b',name:'BetaBot'},updatedAt:1500}
      ],
      BetaBot:[
        {uid:'u-77',number:77,title:'Wait on upstream CI',status:'waiting',owner:{botId:'bot-b',name:'BetaBot'},updatedAt:2500,wait:{text:'PRIVATE_WAIT_B',at:1}},
        {uid:'u-88',number:88,title:'Plan docs polish',status:'planned',owner:{botId:'bot-b',name:'BetaBot'},updatedAt:1000}
      ]
    }
    const fakeCli=async(...args)=>{
      calls.push(args)
      if(args[0]==='plugin')throw Error('Kanso plugin not installed')
      if(args[0]==='bot'&&args[1]==='list')return {bots}
      if(args[0]==='bot'&&args[1]==='chats')return {chats:[{id:'chat-1'}]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[{orcaSessionId:'s1',state:'working',workspaceId:'bot:bot-a'}]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[{id:'ws-1',displayName:'AlphaBot',path:'/tmp/ws-1'}],truncated:true}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list'){
        assert(!args.includes('--all'),'Must query open items by default without --all')
        const botName=args[args.indexOf('--bot')+1]
        return {items:itemsByBot[botName]??[],nextCursor:null}
      }
      throw Error('Unexpected CLI call: '+args.join(' '))
    }
    const io={runCli:fakeCli,log:()=>{},err:()=>{},write:()=>{}}
    // 1. Selected bot without Kanso (kanso default=true but unavailable)
    const botRes=await main(['scope','--bot','AlphaBot','--en'],io)
    assert.match(botRes.output,/^::orca-visual/)
    assert.equal(botRes.saved,true)
    assert.equal(botRes.board.rows.length,2,'Stray item belonging to BetaBot must not leak into AlphaBot scope')
    assert.deepEqual(botRes.board.rows.map(r=>r.itemNumber),[938,42])
    assert.equal(botRes.summary.topLinks[0],'[Ship native Orca items](item:938)')
    assert(!calls.some(c=>c[0]==='worktree'),'Bot scope must not call unrelated worktree list')
    assert(botRes.summary.meta.includes('Orca items × 2'))
    assert(botRes.summary.meta.includes('Unavailable Todo Kanso'))
    // 2. Refreshing selected bot again without Kanso still saves cleanly
    const botRes2=await main(['scope','--bot','AlphaBot','--en'],io)
    assert.equal(botRes2.saved,true)
    // 3. Overview across all local bots without Kanso, even with truncated worktree inventory
    const ovRes=await main(['overview','--en'],io)
    assert.equal(ovRes.saved,true)
    assert.equal(ovRes.board.rows.length,5,'All 5 unique local bot items collected (remote bot excluded)')
    assert(!calls.some(c=>c.includes('RemoteBot')),'Remote server bot must not be queried')
    assert(ovRes.summary.meta.includes('Worktrees × 1 (limit)'),'Worktree cap acknowledged honestly in coverage')
    assert.deepEqual(ovRes.board.failed,['Todo Kanso'])
    // 4. Local completion follows real item number #938 across Scopes, Overview, Saved only, and rescans
    const scopePanel=panel({en:true})
    assert(scopePanel.checks['938'] && scopePanel.checks['42'],'Actual item numbers are distinct display IDs')
    assert(!scopePanel.checks['1'])
    panel({action:'complete',task:scopePanel.checks['938'].task,value:true,rev:scopePanel.completionRev,key:scopePanel.key})
    const ovPanel=panel({team:true,en:true})
    assert.equal(ovPanel.checks['938'].checked,true)
    assert.equal(panel({team:true,cached:true,en:true}).checks['938'].checked,true)
    const ovRefresh=await main(['overview','--en'],io)
    assert.equal(ovRefresh.saved,true)
    assert.equal(ovRefresh.board.rows.find(r=>r.itemNumber===938).status,'done')
    assert.equal(panel({team:true,en:true}).checks['938'].checked,true)
    // Uncheck restores source status
    panel({action:'complete',task:ovPanel.checks['938'].task,value:false,rev:ovPanel.completionRev,team:true})
    assert.equal(panel({team:true,en:true}).checks['938'].checked,false)
    assert.equal(panel({en:true}).checks['938'].checked,false)
    // 5. Workspace & project scopes stay honest and never leak all-bot items or guess worktree by name
    const beforeCalls=calls.length
    await assert.rejects(()=>main(['scope','--workspace','AlphaBot'],io),/No task source available/)
    await assert.rejects(()=>main(['scope','--project','AlphaBot'],io),/No task source available/)
    assert(!calls.slice(beforeCalls).some(c=>c[0]==='bot'&&c[1]==='item'),'Workspace/project scopes must not query bot items')
    // 6. Verify no private text leaked to any saved board JSON or rendered HTML
    for(const dir of [join(home,'.agents','intelligent-ui','boards'),home]){
      for(const f of readdirSync(dir)){
        if(!f.endsWith('.json')&&!f.endsWith('.html'))continue
        const text=readFileSync(join(dir,f),'utf8')
        for(const secret of ['PRIVATE_DESC_A','PRIVATE_Q_A','PRIVATE_WAIT_B'])assert(!text.includes(secret),'Leaked '+secret+' in '+f)
      }
    }
    // 7. Verify zero write CLI commands were ever issued
    const writeSubcmds=new Set(['add','set','comment','done','cancel','link','reassign'])
    assert(!calls.some(c=>c[0]==='bot'&&c[1]==='item'&&writeSubcmds.has(c[2])))
  `)
})

test('pagination beyond 100, duplicate numbers/identities, mixed Kanso+Orca+stdin and saved-only paths',t=>{
  runIsolated(t,`
    const bots=[{id:'bot-p',name:'PageBot',paused:false}]
    // 125 items across 3 pages (50 + 50 + 25), plus one duplicate uid and one duplicate item number (42)
    const makeItems=(start,count)=>Array.from({length:count},(_,i)=>({
      uid:'uid-'+(start+i),number:start+i,title:'Open item #'+(start+i),
      status:i%4===0?'needs_you':i%4===1?'in_progress':i%4===2?'waiting':'planned',
      owner:{botId:'bot-p',name:'PageBot'},updatedAt:1000+start+i
    }))
    const p1=[...makeItems(1,50)]
    const p2=[...makeItems(51,50),{uid:'uid-42',number:42,title:'Open item #42 fresher',status:'needs_you',owner:{botId:'bot-p',name:'PageBot'},updatedAt:9999}]
    const p3=[...makeItems(101,25),{uid:'uid-42-dup-num',number:42,title:'Distinct uid same number 42',status:'in_progress',owner:{botId:'bot-p',name:'PageBot'},updatedAt:5000}]
    const kansoTodos=[
      {id:'k-1',ref:'K-1',title:'Kanso alpha task',status:'doing',project:'Alpha',updatedAt:4000,sessions:[{workspaceId:'bot:bot-p',agent:'codex'}]},
      {id:'k-2',ref:'K-2',title:'Kanso beta task',status:'ready',project:'Beta',updatedAt:3500,sessions:[]}
    ]
    const seenCursors=[]
    const fakeCli=async(...args)=>{
      if(args[0]==='plugin')return {result:kansoTodos}
      if(args[0]==='bot'&&args[1]==='list')return {bots}
      if(args[0]==='bot'&&args[1]==='chats')return {chats:[]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list'){
        const ci=args.indexOf('--cursor')
        const cur=ci>=0?args[ci+1]:null
        seenCursors.push(cur)
        if(!cur)return {result:{items:p1,nextCursor:'cur-2'}}
        if(cur==='cur-2')return {data:{items:p2,nextCursor:'cur-3'}}
        if(cur==='cur-3')return {items:p3,nextCursor:null}
      }
      throw Error('Unexpected: '+args.join(' '))
    }
    const stdinRows=[
      {id:'enrich-orca',ref:'item:10',title:'Ignored overwrite',status:'in_progress',next:'Verify item 10 next step'},
      {id:'no-collide',ref:'PR-10',title:'Separate PR ref 10',status:'planned'},
      {id:'no-ref',title:'Independent stdin task without Kanso ref',status:'waiting'},
      {id:'enrich-kanso',ref:'K-1',title:'Ignored',status:'in_progress',next:'Kanso follow-up'}
    ]
    const io={runCli:fakeCli,readStdin:()=>JSON.stringify(stdinRows),log:()=>{},err:()=>{},write:()=>{}}
    const res=await main(['overview','--stdin','--en'],io)
    assert.deepEqual(seenCursors,[null,'cur-2','cur-3'])
    // 125 unique uids + 1 distinct uid sharing #42 = 126 Orca items + 2 Kanso + 2 non-merged stdin = 130 total
    assert.equal(res.board.rows.length,130)
    assert.equal(res.board.failed.length,0)
    // Duplicate uid-42 kept fresher version once
    const uid42=res.board.rows.filter(r=>r.id==='orca-item:uid-42')
    assert.equal(uid42.length,1)
    assert.equal(uid42[0].title,'Open item #42 fresher')
    // Duplicate item number 42 both survived and compiled with distinct display IDs (#42 and #42-2)
    const p=panel({team:true,en:true})
    assert(p.checks['42']&&p.checks['42-2'],'Duplicate item numbers get distinct display IDs')
    assert.notEqual(p.checks['42'].task,p.checks['42-2'].task)
    // Mixed Orca item #10 enriched by item:10 without clobbering real owner/source, PR-10 stayed distinct
    const item10=res.board.rows.find(r=>r.id==='orca-item:uid-10')
    assert.equal(item10.owner,'PageBot')
    assert.equal(item10.source,'orca')
    assert.equal(item10.next,'Verify item 10 next step')
    assert(res.board.rows.some(r=>r.ref==='PR-10'&&r.source==='input'))
    assert(res.board.rows.some(r=>r.title==='Independent stdin task without Kanso ref'&&r.source==='input'))
    // Project filter in overview stays honest: filtering to Alpha shows ONLY Kanso Alpha task, zero Orca items
    const alphaView=view(res.board,{project:'Alpha',en:true})
    assert.equal(alphaView.total,1)
    // Saved-only (cached) path aggregates saved bot scope with Kanso and native items without duplicates
    await main(['scope','--bot','PageBot','--en'],{runCli:fakeCli,log:()=>{},err:()=>{},write:()=>{}})
    const cachedRes=await main(['cached','--en'],{log:()=>{},err:()=>{},write:()=>{}})
    assert.equal(cachedRes.board.cached,true)
    assert.equal(cachedRes.board.rows.length,127)
    assert(cachedRes.board.rows.some(r=>r.id==='kanso:k-1'))
    assert(cachedRes.board.rows.some(r=>r.id==='orca-item:uid-125'))
  `)
})

test('omissions, permissions, timeouts, older CLI, opt-out, no-save, empty states and no scan on panel open',t=>{
  runIsolated(t,`
    // 1. Partial failure (permission denied on RestrictedBot, timeout on SlowBot, success on GoodBot)
    const bots=[
      {id:'bot-g',name:'GoodBot',paused:false},
      {id:'bot-r',name:'RestrictedBot',paused:false},
      {id:'bot-s',name:'SlowBot',paused:false}
    ]
    const partialCli=async(...args)=>{
      if(args[0]==='plugin')throw Error('no kanso')
      if(args[0]==='bot'&&args[1]==='list')return {bots}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list'){
        const botName=args[args.indexOf('--bot')+1]
        if(botName==='RestrictedBot')throw Object.assign(Error('permission_denied'),{stderr:'permission_denied'})
        if(botName==='SlowBot')throw Object.assign(Error('timed out'),{killed:true,code:'ETIMEDOUT'})
        return {items:[
          {uid:'u-good',number:5,title:'Good item',status:'in_progress',owner:{botId:'bot-g',name:'GoodBot'},updatedAt:100},
          {uid:'u-bad',number:6,title:'',status:'bogus_state'}
        ],nextCursor:null}
      }
      throw Error('Unexpected: '+args.join(' '))
    }
    const io={runCli:partialCli,log:()=>{},err:()=>{},write:()=>{}}
    const partial=await main(['overview','--no-save','--en'],io)
    assert.equal(partial.saved,false,'--no-save must not write snapshot')
    assert.equal(existsSync(join(home,'.agents','intelligent-ui','boards','overview.json')),false)
    assert.equal(partial.board.rows.length,1)
    assert(partial.board.failed.some(f=>f.includes('RestrictedBot')))
    assert(partial.board.failed.some(f=>f.includes('SlowBot')))
    assert(partial.board.failed.some(f=>f.includes('skipped 1')))

    // 2. Older CLI rejecting --limit retries without --limit; repeated cursor stops with (limit)
    const olderCalls=[]
    const olderCli=async(...args)=>{
      olderCalls.push(args)
      if(args[0]==='plugin')throw Error('no kanso')
      if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'bot-g',name:'GoodBot',paused:false}]}
      if(args[0]==='bot'&&args[1]==='chats')return {chats:[]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list'){
        if(args.includes('--limit'))throw Object.assign(Error('Unknown flag --limit'),{stderr:'invalid_argument: Unknown flag --limit'})
        return {items:[{uid:'u-old',number:12,title:'Older CLI item',status:'planned',owner:{botId:'bot-g',name:'GoodBot'},updatedAt:50}],nextCursor:'loop-cursor'}
      }
      throw Error('Unexpected')
    }
    const olderRes=await main(['scope','--bot','GoodBot','--no-save'],{runCli:olderCli,log:()=>{},err:()=>{},write:()=>{}})
    assert.equal(olderRes.board.rows.length,1)
    assert(olderRes.board.failed.some(f=>f.includes('(limit)')),'Looping cursor must stop safely and mark limit')
    assert(olderCalls.some(c=>c[0]==='bot'&&c[2]==='list'&&!c.includes('--limit')))

    // 3. Empty states for bot and overview with no Kanso succeed cleanly
    await main(['configure','kanso','off'],{log:()=>{}})
    const emptyCli=async(...args)=>{
      if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'bot-q',name:'QuietBot',paused:false},{id:'bot-p',name:'PausedBot',paused:true}]}
      if(args[0]==='bot'&&args[1]==='chats')return {chats:[]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[],nextCursor:null}
      throw Error('Unexpected: '+args.join(' '))
    }
    const emptyBot=await main(['scope','--bot','QuietBot'],{runCli:emptyCli,log:()=>{},err:()=>{},write:()=>{}})
    assert.equal(emptyBot.board.rows.length,0)
    assert.equal(emptyBot.saved,true)
    assert.deepEqual(emptyBot.board.failed,[])
    const emptyOv=await main(['overview','--en'],{runCli:emptyCli,log:()=>{},err:()=>{},write:()=>{}})
    assert.equal(emptyOv.board.rows.length,0)
    assert.equal(emptyOv.saved,true)
    assert.equal(emptyOv.board.bots.length,2)
    assert(emptyOv.summary.meta.includes('Orca items × 0'))

    // 4. Opt-out (configure orca off) makes ZERO Orca CLI calls
    await main(['configure','orca','off'],{log:()=>{}})
    let calledWhenOff=false
    const trapCli=async()=>{calledWhenOff=true;throw Error('Should not be called')}
    await assert.rejects(()=>main(['scope','--bot','QuietBot'],{runCli:trapCli,log:()=>{},err:()=>{},write:()=>{}}),/No task source available/)
    assert.equal(calledWhenOff,false)
    // Overview with orca=off and kanso=off falls back to saved scopes without invoking CLI
    const fallback=await main(['overview'],{runCli:trapCli,log:()=>{},err:()=>{},write:()=>{}})
    assert.equal(calledWhenOff,false)
    assert.equal(fallback.board.cached,true)

    // 5. Panel open NEVER invokes CLI
    process.env.ORCA_CLI_COMMAND=join(home,'nonexistent-orca-cli')
    const p=panel({team:true,en:true})
    assert(p.page,'Panel renders saved snapshot without calling CLI')
  `)
})

test('real subprocess CLI timeout and unavailable command fail cleanly',async t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-subproc-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  const {cli}=await import('../intelligent-ui/scripts/orca-boards.mjs')
  const prevCmd=process.env.ORCA_CLI_COMMAND
  const prevTimeout=process.env.ORCA_CLI_TIMEOUT_MS
  t.after(()=>{
    if(prevCmd===undefined)delete process.env.ORCA_CLI_COMMAND
    else process.env.ORCA_CLI_COMMAND=prevCmd
    if(prevTimeout===undefined)delete process.env.ORCA_CLI_TIMEOUT_MS
    else process.env.ORCA_CLI_TIMEOUT_MS=prevTimeout
  })
  // Unavailable binary
  process.env.ORCA_CLI_COMMAND=join(home,'does-not-exist-orca')
  await assert.rejects(()=>cli('bot','item','list'),err=>err.code==='ENOENT')
  // Real timeout via node -e sleeping longer than ORCA_CLI_TIMEOUT_MS
  process.env.ORCA_CLI_COMMAND=process.execPath
  process.env.ORCA_CLI_TIMEOUT_MS='150'
  await assert.rejects(()=>cli('-e','setTimeout(()=>{},5000)'),err=>Boolean(err.killed||err.signal||err.code))
})
