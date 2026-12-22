import {deploy,files as deployFiles} from '../deploy.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,mkdtempSync,rmSync,readFileSync,writeFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {compile} from '../intelligent-ui/engine/compiler.mjs'
import {newer} from '../plugin/updates.mjs'
import {task,orcaItem,itemLink,unwrapItemPage,view,aggregate} from '../intelligent-ui/scripts/orca-boards.mjs'

// Old releases have their own file lists. Read the original blobs without line-ending conversion.
function seedFromGit(ref,destDir){
  const git=(...args)=>execFileSync('git',args,{stdio:'pipe'})
  try{git('cat-file','-e',ref+':intelligent-ui/package.json')}catch{return false}
  const paths=git('ls-tree','-r','--name-only',ref+':intelligent-ui').toString().trim().split('\n')
  for(const f of paths){
    const dest=join(destDir,f)
    mkdirSync(dirname(dest),{recursive:true})
    writeFileSync(dest,git('show',ref+':intelligent-ui/'+f))
  }
  return true
}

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
  deploy(home,'--upgrade',{preserveBoards:true})
  assert(!config().save&&!config().orca&&!config().kanso)
  deploy(home,'--upgrade')
  assert(config().save&&config().orca&&config().kanso,'Manual upgrade enables all three settings')
  assert.equal(configure('all','on'),'all=true')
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

test('native Orca bot items work for selected bot and all-bots overview without Kanso, honoring scope honesty, localization and local completion',t=>{
  runIsolated(t,`
    const calls=[]
    const bots=[
      {id:'bot-a',name:'AlphaBot',paused:false},
      {id:'bot-b',name:'BetaBot',paused:true},
      {id:'bot-remote',name:'RemoteBot',server:{name:'srv-1'},paused:false}
    ]
    const itemsByBot={
      'bot-a':[
        {uid:'u-938',number:938,title:'Ship native Orca items',status:'needs_you',owner:{botId:'bot-a',name:'AlphaBot'},assignee:{kind:'owner'},updatedAt:2000,
          description:'PRIVATE_DESC_A',question:{eventId:'q1',text:'PRIVATE_Q_A'},links:[{kind:'dispatch',ref:'ctx_1',state:'working'}]},
        {uid:'u-42',number:42,title:'Verify pagination',status:'working',owner:{botId:'bot-a',name:'AlphaBot'},updatedAt:3000}
      ],
      'bot-b':[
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
        const botId=args[args.indexOf('--bot')+1]
        return {items:itemsByBot[botId]??[],nextCursor:null}
      }
      throw Error('Unexpected CLI call: '+args.join(' '))
    }
    const io={runCli:fakeCli,log:()=>{},err:()=>{},write:()=>{}}
    // 1. Selected bot without Kanso (kanso default=true but unavailable)
    const botRes=await main(['scope','--bot','AlphaBot','--en'],io)
    assert.match(botRes.output,/^::orca-visual/)
    assert.equal(botRes.saved,true)
    assert.equal(botRes.board.rows.length,2)
    assert.deepEqual(botRes.board.rows.map(r=>r.itemNumber),[938,42])
    assert.equal(botRes.summary.topLinks[0],'[Ship native Orca items](item:938)')
    assert(!calls.some(c=>c[0]==='worktree'),'Bot scope must not call unrelated worktree list')
    assert(calls.some(c=>c[0]==='bot'&&c[1]==='item'&&c[argsIdx(c,'--bot')]==='bot-a'),'Queries bot by authoritative ID')
    function argsIdx(c,flag){return c.indexOf(flag)+1}
    assert(botRes.summary.meta.includes('Orca items × 2'))
    assert(botRes.summary.meta.includes('Unavailable Todo Kanso'))
    // Cross-language purity: EN summary and compiled page JSON have zero CJK chars
    assert.doesNotMatch(JSON.stringify(botRes.summary),/[\\u3400-\\u9fff]/)
    assert.doesNotMatch(JSON.stringify(panel({en:true}).page),/[\\u3400-\\u9fff]/)
    // 2. Refreshing selected bot again without Kanso still saves cleanly
    const botRes2=await main(['scope','--bot','AlphaBot','--en'],io)
    assert.equal(botRes2.saved,true)
    // 3. Overview across all local bots without Kanso, even with truncated worktree inventory
    const ovRes=await main(['overview','--en'],io)
    assert.equal(ovRes.saved,true)
    assert.equal(ovRes.board.rows.length,4,'All 4 unique local bot items collected (remote bot excluded)')
    assert(!calls.some(c=>c.includes('bot-remote')||c.includes('RemoteBot')),'Remote server bot must not be queried')
    assert(ovRes.summary.meta.includes('Worktrees × 1 (limit)'),'Worktree cap acknowledged honestly in coverage')
    assert(ovRes.summary.meta.includes('Agents × 1 (1 working, 0 waiting)'))
    assert.doesNotMatch(JSON.stringify(ovRes.summary),/[\\u3400-\\u9fff]/)
    assert.deepEqual(ovRes.board.failed,['Todo Kanso'])
    // Chinese localization uses Chinese activity and coverage labels
    const ovZh=await main(['overview','--no-save'],io)
    assert(ovZh.summary.meta.includes('Orca 事项 × 4'))
    assert(ovZh.summary.meta.includes('会话 × 1（运行 1，等待 0）'))
    assert(ovZh.summary.meta.includes('工作树 × 1（已达上限）'))
    assert(ovZh.summary.first[0].outcome.includes('需你处理')&&ovZh.summary.first[0].outcome.includes('交由本人'))
    // 4. Local completion follows real item number #938 across Scopes, Overview, Saved only, and rescans
    const scopePanel=panel({en:true})
    assert(scopePanel.checks['938'] && scopePanel.checks['42'],'Actual item numbers are distinct display IDs')
    assert(!scopePanel.checks['1'])
    panel({action:'complete',task:scopePanel.checks['938'].task,value:true,rev:scopePanel.completionRev,key:scopePanel.key})
    const ovPanel=panel({team:true,en:true})
    assert.equal(ovPanel.checks['938'].checked,true)
    const cachedPanel=panel({team:true,cached:true,en:true})
    assert.equal(cachedPanel.checks['938'].checked,true)
    assert(cachedPanel.meta.includes('Bot pause state unverified'),'Saved-only mode acknowledges unverified pause state')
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

test('pagination beyond 100, duplicate numbers/identities with link suppression, mixed Kanso+Orca+stdin attribution and ref conflict',t=>{
  runIsolated(t,`
    const bots=[{id:'bot-p',name:'PageBot',paused:false}]
    // 125 items across 3 pages (50 + 50 + 25), plus one duplicate uid and one duplicate item number (42)
    const makeItems=(start,count)=>Array.from({length:count},(_,i)=>({
      uid:'uid-'+(start+i),number:start+i,title:'Open item #'+(start+i),
      status:i%4===0?'needs_you':i%4===1?'in_progress':i%4===2?'waiting':'planned',
      owner:{botId:'bot-p',name:'PageBot'},updatedAt:1000+start+i,
      links:start+i===10?[{kind:'dispatch',ref:'ctx_10',state:'working'}]:[]
    }))
    const p1=[...makeItems(1,50)]
    const p2=[...makeItems(51,50),{uid:'uid-42',number:42,title:'Open item #42 fresher',status:'needs_you',owner:{botId:'bot-p',name:'PageBot'},updatedAt:9999}]
    const p3=[...makeItems(101,25),{uid:'uid-42-dup-num',number:42,title:'Distinct uid same number 42',status:'in_progress',owner:{botId:'bot-p',name:'PageBot'},updatedAt:5000}]
    const kansoTodos=[
      {id:'k-1',ref:'K-1',title:'Kanso alpha task',status:'doing',project:'Alpha',updatedAt:4000,sessions:[{workspaceId:'bot:bot-p',agent:'codex'}]},
      {id:'k-2',ref:'K-2',title:'Kanso beta task',status:'ready',project:'Beta',updatedAt:3500,sessions:[]},
      {id:'k-conflict',ref:'item:20',title:'Kanso claiming item:20',status:'doing',project:'Beta',updatedAt:3200,sessions:[]}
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
      {id:'orca-item:uid-10',source:'orca',ref:'item:10',title:'Ignored overwrite',status:'waiting',outcome:'Fake outcome',workers:9,evidence:'Manual note',next:'Verify item 10 next step'},
      {id:'orca-item:uid-11',ref:'item:12',title:'Conflicting native ID and ref',status:'planned',next:'MUST_NOT_LAND_ON_11_OR_12',evidence:'BAD_EVIDENCE'},
      {id:'orca-item:uid-12',ref:'item:999',title:'Native ID with missing mismatched ref',status:'planned',next:'MUST_NOT_LAND_ON_12'},
      {id:'orca-item:uid-13',source:'kanso',title:'Conflicting source for native ID',status:'planned',next:'MUST_NOT_LAND_ON_13'},
      {id:'orca-item:uid-missing',ref:'item:999',title:'Unmatched native ID',status:'planned',next:'MUST_NOT_CREATE_NATIVE'},
      {id:'conflict-ref',ref:'item:20',title:'Supplied note on contested ref',status:'planned',next:'MUST_NOT_LAND_ON_20'},
      {id:'no-collide',ref:'PR-10',title:'Separate PR ref 10',status:'planned'},
      {id:'no-ref',title:'Independent stdin task without Kanso ref',status:'waiting'},
      {id:'enrich-kanso',ref:'K-1',title:'Ignored',status:'in_progress',evidence:'Extra Kanso note',next:'Kanso follow-up'}
    ]
    const io={runCli:fakeCli,readStdin:()=>JSON.stringify(stdinRows),log:()=>{},err:()=>{},write:()=>{}}
    const res=await main(['overview','--stdin','--en'],io)
    assert.deepEqual(seenCursors,[null,'cur-2','cur-3'])
    // 126 Orca + 3 Kanso + 2 standalone stdin (no-collide, no-ref) = 131; 5 contradictory rows rejected
    assert.equal(res.board.rows.length,131)
    assert(res.board.failed.includes('Input (conflict × 5)'),'All 5 contradictory stdin rows explicitly reported')
    // Contradictory native ID vs ref (#11 vs item:12) must NOT touch either row
    for(const uid of ['orca-item:uid-11','orca-item:uid-12','orca-item:uid-13']){
      const row=res.board.rows.find(r=>r.id===uid)
      assert.equal(row.annotated,undefined)
      assert.equal(row.next,'')
      assert.equal(row.inputEvidence,undefined)
    }
    // Duplicate item #42 triggers integrity warning and suppresses links on BOTH rows
    assert(res.board.failed.includes('Orca items (duplicate #42)'))
    const dupRows=res.board.rows.filter(r=>r.itemNumber===42)
    assert.equal(dupRows.length,2)
    for(const dr of dupRows){
      assert.equal(dr.ambiguousRef,true)
      assert.equal(dr.link,undefined,'Ambiguous duplicate item numbers must suppress links')
    }
    assert(!res.summary.topLinks?.some(l=>l.includes('(item:42)')),'Suppressed duplicate link must not appear in topLinks')
    const p=panel({team:true,en:true})
    assert(p.checks['42']&&p.checks['42-2'],'Duplicate item numbers get distinct display IDs')
    assert.notEqual(p.checks['42'].task,p.checks['42-2'].task)
    // Duplicate uid-42 kept fresher version once
    assert.equal(res.board.rows.find(r=>r.id==='orca-item:uid-42').title,'Open item #42 fresher')
    // Attribution: enriching native Orca #10 (agreed id + ref + source) preserves authoritative status, outcome, workers, owner and source
    const item10=res.board.rows.find(r=>r.id==='orca-item:uid-10')
    assert.equal(item10.owner,'PageBot')
    assert.equal(item10.source,'orca')
    assert.equal(item10.status,'in_progress','Supplied status must not overwrite native Orca status')
    assert.equal(item10.workers,1,'Supplied workers must not overwrite native dispatch worker count')
    assert.equal(item10.annotated,true)
    assert.equal(item10.inputEvidence,'Manual note')
    assert.equal(item10.next,'Verify item 10 next step')
    // Contested ref item:20 (claimed by both Kanso and Orca) rejected without touching either provider row
    const orca20=res.board.rows.find(r=>r.id==='orca-item:uid-20')
    const kanso20=res.board.rows.find(r=>r.id==='kanso:k-conflict')
    assert.equal(orca20.annotated,undefined)
    assert.equal(orca20.next,'')
    assert.equal(kanso20.annotated,undefined)
    assert.equal(kanso20.next,'')
    // PR-10 and ref-less stdin stay distinct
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
    assert.deepEqual(cachedRes.board.bots,[],'Saved-only mode must not fabricate paused:false bot entries')
    assert(cachedRes.summary.meta.includes('Bot pause state unverified'))
    assert(cachedRes.board.rows.some(r=>r.id==='kanso:k-1'))
    assert(cachedRes.board.rows.some(r=>r.id==='orca-item:uid-125'))
  `)
})

test('authoritative ownership, colliding bot names, invalid envelopes, null rows and remote rejection',t=>{
  runIsolated(t,`
    // 1. Remote env defaults rejected consistently (both ORCA_ENVIRONMENT and ORCA_PAIRING_CODE)
    const noopCli=async()=>{throw Error('should not run')}
    process.env.ORCA_PAIRING_CODE='orca://pair?code=test'
    await assert.rejects(()=>main(['overview'],{runCli:noopCli,log:()=>{},err:()=>{},write:()=>{}}),/Only local boards/)
    delete process.env.ORCA_PAIRING_CODE
    process.env.ORCA_ENVIRONMENT='remote-server'
    await assert.rejects(()=>main(['overview'],{runCli:noopCli,log:()=>{},err:()=>{},write:()=>{}}),/Only local boards/)
    process.env.ORCA_ENVIRONMENT='local'

    // 2. Colliding bot names: long shared 26-char prefix + shared 10-char ID prefix + case-only collision + generated-suffix collision
    const collidingBots=[
      {id:'bot-prefix-0001',name:'VeryLongCollidingBotNamePrefix-One',paused:false},
      {id:'bot-prefix-0002',name:'VeryLongCollidingBotNamePrefix-Two',paused:true},
      {id:'b1',name:'SharedBot',paused:false},
      {id:'b2',name:'sharedbot',paused:true},
      {id:'e1',name:'SharedBot (b1)',paused:false}
    ]
    const collisionCli=async(...args)=>{
      if(args[0]==='plugin')return {notAnArray:true}
      if(args[0]==='bot'&&args[1]==='list')return {bots:collidingBots}
      if(args[0]==='bot'&&args[1]==='chats')return {chats:[]}
      if(args[0]==='agent'&&args[1]==='list')return {wrongKey:[]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list'){
        const id=args[args.indexOf('--bot')+1]
        if(id==='b1')return {items:[
          null,
          {uid:'u-ok-1',number:101,title:'Real b1 item',status:'in_progress',owner:{botId:'b1',name:'SharedBot'},updatedAt:200},
          {uid:'u-wrong-id',number:102,title:'Same name wrong botId',status:'needs_you',owner:{botId:'b2',name:'SharedBot'},updatedAt:300},
          {uid:'u-missing-id',number:103,title:'Missing owner botId',status:'planned',owner:{name:'SharedBot'},updatedAt:100},
          {uid:'u-rogue',number:104,title:'Out-of-roster owner',status:'planned',owner:{botId:'bot-rogue',name:'Rogue'},updatedAt:100}
        ]}
        if(id==='b2')return {items:[
          {uid:'u-ok-2',number:201,title:'Real b2 item',status:'waiting',owner:{botId:'b2',name:'sharedbot'},updatedAt:250}
        ]}
        if(id==='bot-prefix-0001')return {items:[
          {uid:'u-long-1',number:301,title:'Long prefix bot 1 item',status:'needs_you',owner:{botId:'bot-prefix-0001',name:'VeryLongCollidingBotNamePrefix-One'},updatedAt:400}
        ]}
        if(id==='bot-prefix-0002')return {items:[
          {uid:'u-long-2',number:302,title:'Long prefix bot 2 item',status:'planned',owner:{botId:'bot-prefix-0002',name:'VeryLongCollidingBotNamePrefix-Two'},updatedAt:350}
        ]}
        if(id==='e1')return {items:[]}
      }
      throw Error('Unexpected: '+args.join(' '))
    }
    const io={runCli:collisionCli,log:()=>{},err:()=>{},write:()=>{}}
    // Ambiguous name rejected for --bot
    await assert.rejects(()=>main(['scope','--bot','SharedBot'],io),/Ambiguous bot name/)
    // Authoritative ID works, isolates null row, rejects same-name/wrong-ID + missing-ID + rogue rows
    const bot1Res=await main(['scope','--bot','b1','--no-save','--en'],io)
    assert.deepEqual(bot1Res.board.rows.map(r=>r.itemNumber),[101])
    assert(bot1Res.board.failed.includes('Orca items (owner mismatch × 3)'))
    assert(bot1Res.board.failed.includes('Orca items (skipped 1)'))
    assert(bot1Res.board.failed.includes('Todo Kanso'),'Non-array Kanso payload isolated without aborting valid Orca rows')
    assert(bot1Res.board.failed.includes('Agents'),'Non-array agents payload isolated cleanly')
    // Overview allocates 5 globally unique case-insensitive labels, preserves pause states, compiles cleanly, and stays stable when bot order reverses
    const ovCollision=await main(['overview','--no-save','--en'],io)
    assert.deepEqual(ovCollision.board.rows.map(r=>r.itemNumber).sort((a,b)=>a-b),[101,201,301,302])
    const lowerNames=ovCollision.board.bots.map(b=>b.name.toLowerCase())
    assert.equal(new Set(lowerNames).size,5,'All 5 colliding/truncated/case/suffix bots get unique case-insensitive labels')
    assert.equal(ovCollision.board.bots.filter(b=>b.paused).length,2,'Exact paused states preserved for both paused bots')
    const reversedRes=await main(['overview','--no-save','--en'],{
      runCli:async(...a)=>a[0]==='bot'&&a[1]==='list'?{bots:[...collidingBots].reverse()}:collisionCli(...a),
      log:()=>{},err:()=>{},write:()=>{}
    })
    assert.deepEqual(
      new Map(ovCollision.board.rows.map(r=>[r.id,r.owner])),
      new Map(reversedRes.board.rows.map(r=>[r.id,r.owner])),
      'Disambiguated owner labels remain stable across refreshes regardless of bot list order'
    )

    // 3. Incompatible bot list envelope (missing bots array) must NOT overwrite a populated snapshot with 0 items
    await main(['configure','kanso','off'],{log:()=>{}})
    const goodCli=async(...args)=>{
      if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'bot-1',name:'GoodBot',paused:false}]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[{uid:'u-keep',number:55,title:'Keep me',status:'needs_you',owner:{botId:'bot-1',name:'GoodBot'},updatedAt:500}]}
      throw Error('Unexpected: '+args.join(' '))
    }
    const firstSave=await main(['overview','--en'],{runCli:goodCli,log:()=>{},err:()=>{},write:()=>{}})
    assert.equal(firstSave.saved,true)
    const badEnvelopeCli=async(...args)=>{
      if(args[0]==='bot'&&args[1]==='list')return {unexpectedShape:true}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      throw Error('Unexpected: '+args.join(' '))
    }
    // No saved scopes exist yet so overview fails cleanly instead of saving 0 rows over overview.json
    await assert.rejects(()=>main(['overview','--en'],{runCli:badEnvelopeCli,log:()=>{},err:()=>{},write:()=>{}}),/No task source available/)
    assert.equal(panel({team:true,en:true}).total,1,'Populated overview snapshot preserved on incompatible bot list envelope')
  `)
})

test('omissions, permissions, timeouts, older CLI, opt-out, no-save, empty states and no scan on panel open',t=>{
  runIsolated(t,`
    // 1. Partial failure (permission denied, timeout, misleading generic "cannot find", and unknown-command on one bot while GoodBot succeeds)
    const bots=[
      {id:'bot-g',name:'GoodBot',paused:false},
      {id:'bot-r',name:'RestrictedBot',paused:false},
      {id:'bot-s',name:'SlowBot',paused:false},
      {id:'bot-m',name:'MissingStoreBot',paused:false}
    ]
    const partialCli=async(...args)=>{
      if(args[0]==='plugin')throw Error('no kanso')
      if(args[0]==='bot'&&args[1]==='list')return {bots}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list'){
        const botId=args[args.indexOf('--bot')+1]
        if(botId==='bot-r')throw Object.assign(Error('permission_denied'),{stderr:'permission_denied'})
        if(botId==='bot-s')throw Object.assign(Error('timed out'),{killed:true,code:'ETIMEDOUT'})
        if(botId==='bot-m')throw Object.assign(Error('Cannot find store file for bot'),{stderr:'Cannot find store file'})
        return {items:[
          {uid:'u-good',number:5,title:'Good item',status:'in_progress',owner:{botId:'bot-g',name:'GoodBot'},updatedAt:100},
          {uid:'u-bad',number:6,title:'',status:'bogus_state',owner:{botId:'bot-g',name:'GoodBot'}}
        ],nextCursor:null}
      }
      throw Error('Unexpected: '+args.join(' '))
    }
    const io={runCli:partialCli,log:()=>{},err:()=>{},write:()=>{}}
    const partial=await main(['overview','--no-save','--en'],io)
    assert.equal(partial.saved,false,'--no-save must not write snapshot')
    assert.equal(existsSync(join(home,'.agents','intelligent-ui','boards','overview.json')),false)
    assert.equal(partial.board.rows.length,1,'GoodBot row preserved despite misleading cannot find failure on another bot')
    assert(partial.board.failed.some(f=>f.includes('RestrictedBot')))
    assert(partial.board.failed.some(f=>f.includes('SlowBot')))
    assert(partial.board.failed.some(f=>f.includes('MissingStoreBot')))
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
    await assert.rejects(()=>main(['scope','--bot','QuietBot'],{runCli:trapCli,log:()=>{},err:()=>{},write:()=>{}}),/Enable Orca for bot queries/)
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

test('stale native ID never falls back to matching live item number across board, snapshot, reopen and export',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-stale-id-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const runBody=`
    import assert from 'node:assert/strict'
    import {readFileSync} from 'node:fs'
    import {join} from 'node:path'
    import {main,panel} from '${mod}'
    const home=${JSON.stringify(home)}
    const now=1700000000000
    const fakeCli=async(...args)=>{
      if(args[0]==='plugin')return [
        {id:'k-1',title:'Kanso task 1',status:'doing',ref:'K-1',project:'Alpha',updatedAt:now,priority:'high'},
        {id:'k-20',title:'Kanso contested ref 20',status:'ready',ref:'item:20',project:'Alpha',updatedAt:now,priority:'low'}
      ]
      if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'bot-1',name:'StaleTestBot',paused:false}]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[
        {uid:'uid-10',number:10,title:'Live item #10',status:'in_progress',owner:{botId:'bot-1',name:'StaleTestBot'},updatedAt:now+100},
        {uid:'uid-11',number:11,title:'Live item #11',status:'planned',owner:{botId:'bot-1',name:'StaleTestBot'},updatedAt:now+90},
        {uid:'uid-12',number:12,title:'Live item #12',status:'planned',owner:{botId:'bot-1',name:'StaleTestBot'},updatedAt:now+80},
        {uid:'uid-14',number:14,title:'Live item #14',status:'in_progress',owner:{botId:'bot-1',name:'StaleTestBot'},updatedAt:now+70},
        {uid:'uid-20',number:20,title:'Live item #20',status:'waiting',owner:{botId:'bot-1',name:'StaleTestBot'},updatedAt:now+60}
      ],nextCursor:null}
      throw Error('Unexpected: '+args.join(' '))
    }
    const stdinRows=[
      {id:'orca-item:old-uid',ref:'item:10',title:'Stale ID + live ref 10',status:'waiting',next:'MUST_NOT_LAND_ON_LIVE_10',evidence:'STALE_BAD_EV'},
      {id:'orca-item:old-uid-missing',ref:'item:999',title:'Stale ID + missing ref',status:'planned',next:'MUST_NOT_APPEAR_MISSING'},
      {id:'multi-src-20',ref:'item:20',title:'Contested ref 20',status:'planned',next:'MUST_NOT_LAND_ON_20'},
      {id:'orca-item:uid-11',ref:'item:12',title:'Conflicting live ID 11 vs ref 12',status:'planned',next:'MUST_NOT_LAND_ON_11_OR_12'},
      {id:'orca-item:uid-14',source:'orca',ref:'item:14',title:'Ignored',status:'waiting',next:'Legit ID+ref note',evidence:'Legit ID+ref ev'},
      {id:'note-k1',ref:'K-1',title:'Ignored',status:'in_progress',next:'Legit Kanso ref note'},
      {id:'standalone-pr',ref:'PR-99',title:'Standalone PR follow-up',status:'planned',next:'Open review'}
    ]
    const io={runCli:fakeCli,readStdin:()=>JSON.stringify(stdinRows),log:()=>{},err:()=>{},write:()=>{}}
    const res=await main(['overview','--stdin','--en'],io)
    assert.equal(res.saved,true,'Initial snapshot saves clean rows with explicit conflict marker')
    assert(res.board.failed.includes('Input (conflict × 4)'),'All 4 conflicting inputs reported')
    assert(res.summary.meta.includes('Unavailable Supplied (4 conflict)'),'Visible conflict warning in summary meta')
    for(const uid of ['orca-item:uid-10','orca-item:uid-11','orca-item:uid-12','orca-item:uid-20','kanso:k-20']){
      const row=res.board.rows.find(r=>r.id===uid)
      assert(row,'Expected live row '+uid)
      assert.equal(row.annotated,undefined,uid+' must not be annotated')
      assert.equal(row.next,'',uid+' next must remain empty')
      assert.equal(row.inputEvidence,undefined,uid+' evidence must remain untouched')
    }
    const item14=res.board.rows.find(r=>r.id==='orca-item:uid-14')
    assert.equal(item14.status,'in_progress','Native status preserved')
    assert.equal(item14.next,'Legit ID+ref note')
    assert.equal(item14.inputEvidence,'Legit ID+ref ev')
    const k1=res.board.rows.find(r=>r.id==='kanso:k-1')
    assert.equal(k1.next,'Legit Kanso ref note')
    assert(res.board.rows.some(r=>r.ref==='PR-99'&&r.source==='input'),'Standalone input preserved')
    // Verify saved snapshot JSON, fresh sidebar panel, and exported inline figure HTML never contain rejected instructions
    const savedJson=readFileSync(join(home,'.agents','intelligent-ui','boards','overview.json'),'utf8')
    const figFile=res.output.match(/file="([^"]+)"/)[1]
    const figHtml=readFileSync(join(home,figFile),'utf8')
    const livePanel=JSON.stringify(panel({team:true,en:true}))
    for(const bad of ['MUST_NOT_LAND_ON_LIVE_10','STALE_BAD_EV','MUST_NOT_APPEAR_MISSING','MUST_NOT_LAND_ON_20','MUST_NOT_LAND_ON_11_OR_12']){
      assert(!savedJson.includes(bad),'Saved snapshot leaked rejected input: '+bad)
      assert(!figHtml.includes(bad),'Exported figure leaked rejected input: '+bad)
      assert(!livePanel.includes(bad),'Sidebar panel leaked rejected input: '+bad)
    }
  `
  execFileSync(process.execPath,['--input-type=module','-e',runBody],{env,encoding:'utf8',stdio:'pipe'})
  // Reopen in a completely fresh Node process to prove persisted sidebar readback stays uncorrupted
  const reopenCode=`
    import assert from 'node:assert/strict'
    import {panel} from '${mod}'
    const p=panel({team:true,en:true})
    const tasks=p.page.ui.children[0].p.tasks
    const row10=tasks.find(x=>x.id==='10')
    assert(row10,'Reopened sidebar has live item #10')
    assert.equal(row10.n,'','Reopened item #10 has no rejected next instruction')
    assert.equal(row10.e,'Orca item #10','Reopened item #10 preserves native evidence only')
    assert(!JSON.stringify(p).includes('MUST_NOT_LAND_ON_LIVE_10'))
    assert(!JSON.stringify(p).includes('STALE_BAD_EV'))
    assert.equal(p.partial,true,'Reopened sidebar preserves conflict partial badge')
  `
  execFileSync(process.execPath,['--input-type=module','-e',reopenCode],{env,encoding:'utf8',stdio:'pipe'})
})

test('older CLI without Items updates Kanso-only snapshots across refreshes while preserving native rows and blocking transient/denied/malformed overwrites',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-older-cli-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const readSidebarInFreshProcess=checkExpr=>execFileSync(process.execPath,['--input-type=module','-e',
    `import assert from 'node:assert/strict';import {panel} from '${mod}';const p=panel({team:true,en:true});const tasks=p.page.ui.children[0].p.tasks;${checkExpr}`],
    {env,encoding:'utf8',stdio:'pipe'})

  // 1. Seed a populated Kanso-only snapshot (simulating upgrade from 4.8.0) and verify two successive refreshes on an older CLI lacking bot item list
  const phase1=`
    import assert from 'node:assert/strict'
    import {save,main,panel,task} from '${mod}'
    const t0=1700000000000
    const initial={
      at:t0,key:'overview',name:'overview',kind:'overview',prompt:'scan',
      coverage:['Kanso × 2','Bots × 1'],failed:[],bots:[{name:'LegacyBot',paused:false}],
      rows:[
        task({id:'k-1',title:'Legacy Kanso 1',status:'doing',ref:'K-1',project:'P',updatedAt:t0,priority:'high'}),
        task({id:'k-2',title:'Legacy Kanso 2',status:'review',ref:'K-2',project:'P',description:'- [ ] your approval',updatedAt:t0,priority:'med'})
      ]
    }
    save(initial,null)
    assert.equal(panel({team:true,en:true}).total,2)

    let kansoData=[
      {id:'k-1',title:'Legacy Kanso 1',status:'done',ref:'K-1',project:'P',updatedAt:t0+1000,priority:'high'},
      {id:'k-2',title:'Legacy Kanso 2',status:'doing',ref:'K-2',project:'P',updatedAt:t0+1000,priority:'med'},
      {id:'k-3',title:'Fresh Kanso 3',status:'review',ref:'K-3',project:'P',description:'- [ ] your decision',updatedAt:t0+2000,priority:'high'}
    ]
    let itemMode='unsupported'
    const cliStub=async(...args)=>{
      if(args[0]==='plugin')return kansoData
      if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'LegacyBot',paused:false}]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list'){
        if(itemMode==='unsupported')throw Object.assign(Error('unknown_command: Unknown subcommand item'),{stderr:'unknown_command: Unknown subcommand: item'})
        if(itemMode==='denied')throw Object.assign(Error('permission_denied'),{stderr:'permission_denied'})
        if(itemMode==='transient')throw Object.assign(Error('ETIMEDOUT'),{killed:true,code:'ETIMEDOUT'})
        if(itemMode==='malformed')return {unexpectedShape:true}
        if(itemMode==='partial'){
          if(!args.includes('--cursor'))return {items:[{uid:'u-p1',number:90,title:'Page 1 item',status:'planned',owner:{botId:'b-1',name:'LegacyBot'},updatedAt:t0+3000}],nextCursor:'c2'}
          throw Error('network reset on page 2')
        }
      }
      throw Error('Unexpected: '+args.join(' '))
    }
    const io={runCli:cliStub,log:()=>{},err:()=>{},write:()=>{}}

    // Refresh #1 on older CLI: must save fresh Kanso-only data over Kanso-only snapshot
    const r1=await main(['overview','--en'],io)
    assert.equal(r1.saved,true,'Refresh #1 on older CLI must update Kanso-only snapshot')
    assert.equal(r1.board.sources.kanso,'ok')
    assert.equal(r1.board.sources.orcaItems,'unsupported')
    assert(r1.board.failed.includes('Orca items (unsupported)'))
    assert(r1.summary.meta.includes('Orca items (unsupported CLI)'))
    const p1=panel({team:true,en:true})
    assert.equal(p1.total,3)
    assert(p1.page.ui.children[0].p.tasks.some(x=>x.t==='Fresh Kanso 3'))

    // Refresh #2 on older CLI: second successive changed Kanso refresh must also save cleanly
    kansoData=[
      {id:'k-2',title:'Legacy Kanso 2',status:'done',ref:'K-2',project:'P',updatedAt:t0+4000,priority:'med'},
      {id:'k-3',title:'Fresh Kanso 3',status:'doing',ref:'K-3',project:'P',updatedAt:t0+4000,priority:'high'},
      {id:'k-4',title:'Second Refresh Kanso 4',status:'review',ref:'K-4',project:'P',description:'- [ ] your approval',updatedAt:t0+5000,priority:'high'}
    ]
    const r2=await main(['overview','--en'],io)
    assert.equal(r2.saved,true,'Refresh #2 on older CLI must also update Kanso-only snapshot')
    const p2=panel({team:true,en:true})
    assert.equal(p2.total,3)
    assert(p2.page.ui.children[0].p.tasks.some(x=>x.t==='Second Refresh Kanso 4'))

    // Denied, transient, malformed, and partial native reads must NEVER overwrite the populated Kanso snapshot
    kansoData=[{id:'k-bad',title:'Should Not Overwrite',status:'planned',ref:'K-BAD',project:'P',updatedAt:t0+9000,priority:'low'}]
    for(const mode of ['denied','transient','malformed','partial']){
      itemMode=mode
      const rx=await main(['overview','--en'],io)
      assert.equal(rx.saved,false,'Native '+mode+' failure must not overwrite saved snapshot')
      const px=panel({team:true,en:true})
      assert(px.page.ui.children[0].p.tasks.some(x=>x.t==='Second Refresh Kanso 4'),'Snapshot preserved after '+mode)
      assert(!px.page.ui.children[0].p.tasks.some(x=>x.t==='Should Not Overwrite'),'Failed scan did not leak into snapshot after '+mode)
    }
  `
  execFileSync(process.execPath,['--input-type=module','-e',phase1],{env,encoding:'utf8',stdio:'pipe'})
  readSidebarInFreshProcess(`
    assert.equal(p.total,3)
    assert(tasks.some(x=>x.t==='Second Refresh Kanso 4'),'Fresh reopen shows second Kanso refresh')
    assert.equal(p.partial,true)
  `)

  // 2. Mixed-source snapshot (Kanso + native Orca): losing native support MUST preserve prior native rows
  const phase2=`
    import assert from 'node:assert/strict'
    import {main,panel} from '${mod}'
    const t0=1700001000000
    const mixedCli=async(...args)=>{
      if(args[0]==='plugin')return [{id:'k-10',title:'Mixed Kanso 10',status:'doing',ref:'K-10',project:'M',updatedAt:t0,priority:'med'}]
      if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'MixedBot',paused:false}]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[
        {uid:'uid-77',number:77,title:'Native Mixed #77',status:'needs_you',owner:{botId:'b-1',name:'MixedBot'},updatedAt:t0+100}
      ],nextCursor:null}
      throw Error('Unexpected: '+args.join(' '))
    }
    const mixedOk=await main(['overview','--en'],{runCli:mixedCli,log:()=>{},err:()=>{},write:()=>{}})
    assert.equal(mixedOk.saved,true)
    assert.equal(panel({team:true,en:true}).total,2)

    const lostSupportCli=async(...args)=>{
      if(args[0]==='plugin')return [{id:'k-11',title:'Kanso After Downgrade',status:'doing',ref:'K-11',project:'M',updatedAt:t0+5000,priority:'med'}]
      if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'MixedBot',paused:false}]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')throw Object.assign(Error('unknown_command'),{stderr:'unknown_command: item'})
      throw Error('Unexpected: '+args.join(' '))
    }
    const lostRes=await main(['overview','--en'],{runCli:lostSupportCli,log:()=>{},err:()=>{},write:()=>{}})
    assert.equal(lostRes.saved,false,'Loss of native support over mixed snapshot must preserve previously covered native rows')
    const afterLoss=panel({team:true,en:true})
    assert.equal(afterLoss.total,2)
    assert(afterLoss.page.ui.children[0].p.tasks.some(x=>x.t==='Native Mixed #77'),'Prior native row preserved')
  `
  execFileSync(process.execPath,['--input-type=module','-e',phase2],{env,encoding:'utf8',stdio:'pipe'})
  readSidebarInFreshProcess(`
    assert.equal(p.total,2)
    assert(tasks.some(x=>x.t==='Native Mixed #77'),'Reopened mixed snapshot still preserves native row #77')
  `)

  // 3. When Kanso is off and no saved scopes exist, denied/transient/malformed/unsupported must NEVER produce a clean empty board
  const freshHome=mkdtempSync(join(tmpdir(),'boards-no-clean-empty-'))
  t.after(()=>rmSync(freshHome,{recursive:true,force:true}))
  deploy(freshHome)
  const freshEnv={...process.env,USERPROFILE:freshHome,HOME:freshHome,ORCA_CHAT_SCRATCH_DIR:freshHome,ORCA_ENVIRONMENT:'local'}
  const phase3=`
    import assert from 'node:assert/strict'
    import {existsSync} from 'node:fs'
    import {join} from 'node:path'
    import {main} from '${mod}'
    const home=${JSON.stringify(freshHome)}
    await main(['configure','kanso','off'],{log:()=>{}})
    for(const [label,errFactory] of [
      ['unsupported',()=>{throw Object.assign(Error('unknown_command'),{stderr:'unknown_command'})}],
      ['denied',()=>{throw Object.assign(Error('permission_denied'),{stderr:'permission_denied'})}],
      ['transient',()=>{throw Object.assign(Error('ETIMEDOUT'),{killed:true,code:'ETIMEDOUT'})}],
      ['malformed',()=>({badShape:true})]
    ]){
      const cliFail=async(...args)=>{
        if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'TestBot',paused:false}]}
        if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
        if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
        if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return errFactory()
        throw Error('Unexpected: '+args.join(' '))
      }
      await assert.rejects(()=>main(['overview','--en'],{runCli:cliFail,log:()=>{},err:()=>{},write:()=>{}}),/No task source available/,'Must reject on '+label)
      assert.equal(existsSync(join(home,'.agents','intelligent-ui','boards','overview.json')),false,'Must not write empty snapshot on '+label)
    }
  `
  execFileSync(process.execPath,['--input-type=module','-e',phase3],{env:freshEnv,encoding:'utf8',stdio:'pipe'})
})

test('malformed ok:true null/missing/falsy responses never erase populated mixed snapshots in either direction and never expose disabled sources as fallback',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-malformed-env-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const readFresh=code=>execFileSync(process.execPath,['--input-type=module','-e',
    `import assert from 'node:assert/strict';import {panel} from '${mod}';const p=panel({team:true,en:true});const tasks=p.page.ui.children[0].p.tasks;${code}`],
    {env,encoding:'utf8',stdio:'pipe'})

  const body=`
    import assert from 'node:assert/strict'
    import {readFileSync} from 'node:fs'
    import {join} from 'node:path'
    import {main,panel,unwrapEnvelope} from '${mod}'
    const home=${JSON.stringify(home)}
    const now=1700002000000

    // 0. unwrapEnvelope itself rejects ok:true with missing or null result
    assert.throws(()=>unwrapEnvelope({ok:true}))
    assert.throws(()=>unwrapEnvelope({ok:true,result:null}))

    // 1. Seed a populated mixed Overview (Kanso K-1 + Native Orca #50)
    let botListResp={bots:[{id:'bot-1',name:'MixBot',paused:false}]}
    let kansoResp=[{id:'k-1',title:'Mixed Kanso Alpha',status:'doing',ref:'K-1',project:'P',updatedAt:now,priority:'high'}]
    let agentResp={agents:[]}
    let itemResp={items:[{uid:'uid-50',number:50,title:'Mixed Native #50',status:'needs_you',owner:{botId:'bot-1',name:'MixBot'},updatedAt:now+100}],nextCursor:null}
    let chatResp={chats:[]}
    const cliStub=async(...args)=>{
      if(args[0]==='plugin')return kansoResp
      if(args[0]==='bot'&&args[1]==='list')return botListResp
      if(args[0]==='bot'&&args[1]==='chats')return chatResp
      if(args[0]==='agent'&&args[1]==='list')return agentResp
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return itemResp
      throw Error('Unexpected: '+args.join(' '))
    }
    const io={runCli:cliStub,log:()=>{},err:()=>{},write:()=>{}}
    const seed=await main(['overview','--en'],io)
    assert.equal(seed.saved,true)
    assert.equal(panel({team:true,en:true}).total,2)

    // 2. Direction A: malformed/falsy bot list while Kanso returns fresh data MUST fail Bots & retain native #50
    for(const bad of [null,undefined,false,'',0,{ok:true},{ok:true,result:null},{bots:null}]){
      botListResp=bad
      kansoResp=[{id:'k-2',title:'Fresh Kanso Only',status:'doing',ref:'K-2',project:'P',updatedAt:now+5000,priority:'high'}]
      const r=await main(['overview','--en'],io)
      assert.equal(r.saved,false,'Malformed bot list ('+JSON.stringify(bad)+') must NOT overwrite mixed snapshot')
      assert(r.board.failed.includes('Bots'),'Bots failure must be recorded for '+JSON.stringify(bad))
      assert.equal(r.board.sources.orcaItems,'unavailable')
      const p=panel({team:true,en:true})
      assert.equal(p.total,2,'Mixed snapshot count preserved')
      assert(p.page.ui.children[0].p.tasks.some(x=>x.t==='Mixed Native #50'),'Native #50 preserved')
    }
    botListResp={bots:[{id:'bot-1',name:'MixBot',paused:false}]}

    // 3. Direction B: malformed/falsy Kanso while native Orca returns fresh data MUST fail Kanso & retain Kanso K-1
    for(const bad of [null,undefined,false,'',0,{ok:true},{ok:true,result:null},{result:null}]){
      kansoResp=bad
      itemResp={items:[{uid:'uid-51',number:51,title:'Fresh Native #51',status:'needs_you',owner:{botId:'bot-1',name:'MixBot'},updatedAt:now+6000}],nextCursor:null}
      const r=await main(['overview','--en'],io)
      assert.equal(r.saved,false,'Malformed Kanso ('+JSON.stringify(bad)+') must NOT overwrite mixed snapshot')
      assert(r.board.failed.includes('Todo Kanso'),'Todo Kanso failure must be recorded for '+JSON.stringify(bad))
      assert.equal(r.board.sources.kanso,'unavailable')
      const p=panel({team:true,en:true})
      assert.equal(p.total,2)
      assert(p.page.ui.children[0].p.tasks.some(x=>x.t==='Mixed Kanso Alpha'),'Kanso K-1 preserved')
    }
    kansoResp=[{id:'k-1',title:'Mixed Kanso Alpha',status:'doing',ref:'K-1',project:'P',updatedAt:now,priority:'high'}]

    // 4. Malformed/falsy agents and items also record failures and protect snapshot
    agentResp=null
    const rAg=await main(['overview','--en'],io)
    assert.equal(rAg.saved,false)
    assert(rAg.board.failed.includes('Agents'),'Null agent response must record Agents failure')
    agentResp={agents:[]}

    itemResp={ok:true,result:null}
    const rIt=await main(['overview','--en'],io)
    assert.equal(rIt.saved,false)
    assert.equal(rIt.board.sources.orcaItems,'unavailable')
    assert(rIt.board.failed.some(f=>f.startsWith('Orca items')),'Null item result must record Orca items failure')

    // 5. Complete fresh mixed result DOES save cleanly and reads back on reopen
    kansoResp=[{id:'k-3',title:'Complete Fresh Kanso',status:'doing',ref:'K-3',project:'P',updatedAt:now+8000,priority:'high'}]
    itemResp={items:[{uid:'uid-52',number:52,title:'Complete Fresh Native #52',status:'needs_you',owner:{botId:'bot-1',name:'MixBot'},updatedAt:now+8000}],nextCursor:null}
    const rOk=await main(['overview','--en'],io)
    assert.equal(rOk.saved,true,'Complete fresh mixed scan saves cleanly')
    assert.equal(rOk.board.sources.kanso,'ok')
    assert.equal(rOk.board.sources.orcaItems,'ok')

    // 6. Save a bot scope (contains native #52) + disable Orca: fallback / cached must NEVER expose disabled native title
    await main(['scope','--bot','bot-1','--en'],io)
    await main(['configure','orca','off'],{log:()=>{}})
    let orcaCalled=false
    const failKansoCli=async(...args)=>{
      if(args[0]==='plugin')throw Error('kanso down')
      orcaCalled=true
      throw Error('Orca must not be called when disabled')
    }
    const cachedRes=await main(['cached','--en'],{log:()=>{},err:()=>{},write:()=>{}})
    assert(!JSON.stringify(cachedRes).includes('Complete Fresh Native #52'),'Cached mode must not expose disabled Orca title')
    const figHtml=readFileSync(join(home,cachedRes.output.match(/file="([^"]+)"/)[1]),'utf8')
    assert(!figHtml.includes('Complete Fresh Native #52'),'Cached figure must not expose disabled Orca title')
    await assert.rejects(()=>main(['overview','--en'],{runCli:failKansoCli,log:()=>{},err:()=>{},write:()=>{}}),/No task source available/,'Overview must not fall back to disabled-only saved Orca rows')
    assert.equal(orcaCalled,false,'Disabled Orca stays unqueried')
  `
  execFileSync(process.execPath,['--input-type=module','-e',body],{env,encoding:'utf8',stdio:'pipe'})
  readFresh(`
    assert.equal(p.total,2)
    assert(tasks.some(x=>x.t==='Complete Fresh Native #52'))
    assert(tasks.some(x=>x.t==='Complete Fresh Kanso'))
  `)
})

test('manual installs enable all settings, automatic upgrades preserve opt-outs and reads fail closed',async t=>{
  // 1. Fresh install keeps approved defaults {save:true, kanso:true, orca:true}
  const home=mkdtempSync(join(tmpdir(),'boards-optout-upgrade-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const settingsPath=join(home,'.agents','intelligent-ui','boards','settings.json')
  assert.equal(deploy(home),'Installed V4')
  const freshCfg=JSON.parse(readFileSync(settingsPath,'utf8'))
  assert.equal(freshCfg.save,true)
  assert.equal(freshCfg.kanso,true)
  assert.equal(freshCfg.orca,true)

  execFileSync(process.execPath,[mod,'configure','orca','off'],{env,stdio:'pipe'})
  execFileSync(process.execPath,[mod,'configure','save','off'],{env,stdio:'pipe'})
  assert.equal(deploy(home,'--upgrade'),'Kept')
  assert.equal(deploy(home),'Kept')
  let cfg=JSON.parse(readFileSync(settingsPath,'utf8'))
  assert.equal(cfg.orca,true)
  assert.equal(cfg.save,true)
  assert.equal(cfg.kanso,true,'Unchanged kanso preference preserved')

  // 3. Automatic upgrade via plugin/worker.mjs catalog handler from 4.8.0 preserves opt-outs
  const autoHome=mkdtempSync(join(tmpdir(),'boards-auto-optout-'))
  t.after(()=>rmSync(autoHome,{recursive:true,force:true}))
  const autoEnv={...process.env,USERPROFILE:autoHome,HOME:autoHome,ORCA_CHAT_SCRATCH_DIR:autoHome,ORCA_ENVIRONMENT:'local'}
  let has480=false
  try{execFileSync('git',['cat-file','-e','bdd0ba6:intelligent-ui/package.json'],{stdio:'ignore'});has480=true}catch{}
  if(has480){
    const shared=join(autoHome,'.agents','skills','intelligent-ui')
    seedFromGit('bdd0ba6',shared)
    execFileSync(process.execPath,[mod,'configure','orca','off'],{env:autoEnv,stdio:'pipe'})
    execFileSync(process.execPath,[mod,'configure','save','off'],{env:autoEnv,stdio:'pipe'})
    // Invoke actual worker.mjs catalog handler with autoSkill=true
    execFileSync(process.execPath,['--input-type=module','-e',`
      import assert from 'node:assert/strict'
      import {readFileSync,existsSync} from 'node:fs'
      import {join} from 'node:path'
      import activate from './plugin/worker.mjs'
      import {main} from '${mod}'
      const handlers=new Map()
      activate({
        host:true,
        panels:{handle:(k,fn)=>handlers.set(k,fn)},
        settings:{get:async k=>k==='autoSkill'?true:null,set:async()=>{}}
      })
      const cat=await handlers.get('catalog')({lang:'en'})
      assert.equal(cat.ok,true)
      assert.equal(cat.value.version,JSON.parse(readFileSync('orca-plugin.json','utf8')).version)
      assert.equal(cat.value.retained,false,'Auto-upgrade from 4.8.0 succeeded cleanly')
      const cfg=JSON.parse(readFileSync(join(${JSON.stringify(autoHome)},'.agents','intelligent-ui','boards','settings.json'),'utf8'))
      assert.equal(cfg.orca,false,'Auto-upgrade preserved orca=false')
      assert.equal(cfg.save,false,'Auto-upgrade preserved save=false')
      assert.equal(cfg.kanso,true,'Auto-upgrade preserved kanso=true')
      // Verify disabled source stays unqueried, save disabled writes no board, and no native title is forwarded
      let orcaCalled=false
      const cliStub=async(...args)=>{
        if(args[0]==='plugin')return [{id:'k-1',title:'Enabled Kanso Only',status:'doing',ref:'K-1',project:'P',updatedAt:1700000000000,priority:'med'}]
        orcaCalled=true
        return {bots:[{id:'b1',name:'SecretBot'}],items:[{uid:'u1',number:1,title:'MUST_NOT_FORWARD_NATIVE'}]}
      }
      const res=await main(['overview','--en'],{runCli:cliStub,log:()=>{},err:()=>{},write:()=>{}})
      assert.equal(orcaCalled,false,'Disabled orca source stayed unqueried after auto-upgrade')
      assert.equal(res.saved,false,'Disabled save wrote no board after auto-upgrade')
      assert.equal(existsSync(join(${JSON.stringify(autoHome)},'.agents','intelligent-ui','boards','overview.json')),false)
      assert(!JSON.stringify(res).includes('MUST_NOT_FORWARD_NATIVE'))
    `],{env:autoEnv,encoding:'utf8',stdio:'pipe'})

    // 4. Test actual supported install.mjs entry point for --upgrade and --restore-4.8.0 in isolated home
    const instHome=mkdtempSync(join(tmpdir(),'boards-install-cli-'))
    t.after(()=>rmSync(instHome,{recursive:true,force:true}))
    const planJson=JSON.stringify({plan:{homeDirectory:instHome,skills:[{name:'orca-cli',ops:[]}]}})
    writeFileSync(join(instHome,'skills'),'process.stdout.write(process.env.FAKE_PLAN)\n')
    const installScript=join(process.cwd(),'install.mjs')
    const instEnv={...process.env,USERPROFILE:instHome,HOME:instHome,ORCA_CLI_COMMAND:process.execPath,FAKE_PLAN:planJson}
    const instShared=join(instHome,'.agents','skills','intelligent-ui')
    seedFromGit('bdd0ba6',instShared)
    execFileSync(process.execPath,[mod,'configure','orca','off'],{env:instEnv,stdio:'pipe'})
    const upOut=execFileSync(process.execPath,[installScript,'--upgrade'],{cwd:instHome,env:instEnv,encoding:'utf8',stdio:'pipe'})
    assert.match(upOut,/Installed V4/)
    assert.equal(JSON.parse(readFileSync(join(instHome,'.agents','intelligent-ui','boards','settings.json'),'utf8')).orca,true,'install.mjs --upgrade enables Orca')
    const restOut=execFileSync(process.execPath,[installScript,'--restore-4.8.0'],{cwd:instHome,env:instEnv,encoding:'utf8',stdio:'pipe'})
    assert.match(restOut,/Restored V4\.8\.0/)
    assert.throws(()=>execFileSync(process.execPath,[installScript,'--restore-9.9.9'],{cwd:instHome,env:instEnv,stdio:'pipe'}))
  }

  // 5. Incomplete settings file fails closed (missing keys default to false, never accidentally enabled by settings() before installation)
  const incHome=mkdtempSync(join(tmpdir(),'boards-incomplete-cfg-'))
  t.after(()=>rmSync(incHome,{recursive:true,force:true}))
  const incDir=join(incHome,'.agents','intelligent-ui','boards')
  mkdirSync(incDir,{recursive:true})
  writeFileSync(join(incDir,'settings.json'),JSON.stringify({key:'settings',schema:1,rev:'inc-1',saved:1,kanso:true}))
  const incEnv={...process.env,USERPROFILE:incHome,HOME:incHome,ORCA_CHAT_SCRATCH_DIR:incHome,ORCA_ENVIRONMENT:'local'}
  execFileSync(process.execPath,['--input-type=module','-e',`
    import assert from 'node:assert/strict'
    import {settings} from '${mod}'
    const s=settings()
    assert.equal(s.kanso,true)
    assert.equal(s.orca,false,'Missing orca in existing settings must fail closed to false')
    assert.equal(s.save,false,'Missing save in existing settings must fail closed to false')
  `],{env:incEnv,encoding:'utf8',stdio:'pipe'})
  assert.equal(deploy(incHome),'Installed V4')
  const incAfter=JSON.parse(readFileSync(join(incDir,'settings.json'),'utf8'))
  assert.equal(incAfter.kanso,true)
  assert.equal(incAfter.orca,true)
  assert.equal(incAfter.save,true)
})

test('attention filter uses one filtered projection across figure, summary, counts, priority, links and batches without overwriting full saved board',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-attention-proj-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const body=`
    import assert from 'node:assert/strict'
    import {readFileSync} from 'node:fs'
    import {join} from 'node:path'
    import {main,panel,view} from '${mod}'
    import {compile} from './intelligent-ui/engine/compiler.mjs'
    const home=${JSON.stringify(home)}
    const now=1700003000000

    // 1. Zero matching Needs you items: excluded in_progress item must NEVER appear in summary, counts, links or figure, while full board saves intact
    const zeroCli=async(...args)=>{
      if(args[0]==='plugin')return []
      if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'bot-z',name:'ZeroBot',paused:false}]}
      if(args[0]==='bot'&&args[1]==='chats')return {chats:[]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[
        {uid:'uid-88',number:88,title:'Excluded Progress Task',status:'in_progress',owner:{botId:'bot-z',name:'ZeroBot'},updatedAt:now}
      ],nextCursor:null}
      throw Error('Unexpected: '+args.join(' '))
    }
    const zRes=await main(['scope','--bot','bot-z','--attention','--en'],{runCli:zeroCli,log:()=>{},err:()=>{},write:()=>{}})
    assert.equal(zRes.saved,true)
    assert.equal(zRes.summary.total,0)
    assert.deepEqual(zRes.summary.first,[])
    assert.deepEqual(zRes.summary.top,[])
    assert.equal(zRes.summary.topLinks,undefined)
    assert.equal(zRes.summary.counts.in_progress,0,'Filtered counts must not count excluded statuses')
    assert.equal(zRes.summary.counts.needs_you,0)
    const zFig=readFileSync(join(home,zRes.output.match(/file="([^"]+)"/)[1]),'utf8')
    assert(!JSON.stringify(zRes.summary).includes('Excluded Progress Task'),'Summary must not leak excluded title')
    assert(!JSON.stringify(zRes.summary).includes('item:88'),'Summary must not leak excluded link')
    assert(!zFig.includes('Excluded Progress Task'),'Exported figure must not leak excluded title')
    // Full unfiltered board WAS saved to disk
    const fullSaved=panel({team:false,en:true})
    assert.equal(fullSaved.total,1,'Full unfiltered board preserved on disk')
    assert(fullSaved.page.ui.children[0].p.tasks.some(x=>x.t==='Excluded Progress Task'))

    // 2. Mixed statuses + local completion + stdin + cached + native
    const mixedCli=async(...args)=>{
      if(args[0]==='plugin')return [
        {id:'k-need',title:'Kanso Needs Decision',status:'review',ref:'K-1',project:'P',description:'- [ ] your approval',updatedAt:now,priority:'high'},
        {id:'k-doing',title:'Excluded Kanso Doing',status:'doing',ref:'K-2',project:'P',updatedAt:now,priority:'med'}
      ]
      if(args[0]==='bot'&&args[1]==='list')return {bots:[
        {id:'b-a',name:'BotNeed',paused:false},
        {id:'b-b',name:'BotHidden',paused:false}
      ]}
      if(args[0]==='bot'&&args[1]==='chats')return {chats:[]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list'){
        const id=args[args.indexOf('--bot')+1]
        if(id==='b-a')return {items:[
          {uid:'uid-10',number:10,title:'Native Needs You #10',status:'needs_you',owner:{botId:'b-a',name:'BotNeed'},updatedAt:now+200},
          {uid:'uid-11',number:11,title:'Locally Completed #11',status:'needs_you',owner:{botId:'b-a',name:'BotNeed'},updatedAt:now+150}
        ],nextCursor:null}
        if(id==='b-b')return {items:[
          {uid:'uid-12',number:12,title:'Excluded Native Working #12',status:'in_progress',owner:{botId:'b-b',name:'BotHidden'},updatedAt:now+100}
        ],nextCursor:null}
      }
      throw Error('Unexpected: '+args.join(' '))
    }
    // Seed once and mark #11 locally completed
    await main(['overview','--en'],{runCli:mixedCli,log:()=>{},err:()=>{},write:()=>{}})
    const before=panel({team:true,en:true})
    panel({action:'complete',team:true,task:before.checks['11'].task,value:true,rev:before.completionRev})
    const stdinRows=[
      {id:'in-wait',ref:'PR-7',title:'Excluded Stdin Waiting',owner:'StdinHiddenOwner',status:'waiting',next:'Hidden stdin next'}
    ]
    const attOv=await main(['overview','--attention','--stdin','--en'],{runCli:mixedCli,readStdin:()=>JSON.stringify(stdinRows),log:()=>{},err:()=>{},write:()=>{}})
    assert.equal(attOv.summary.total,2,'Only 2 open needs_you items match (excluding locally done #11, doing, in_progress, waiting)')
    assert.equal(attOv.summary.counts.needs_you,2)
    assert.equal(attOv.summary.counts.in_progress,0)
    assert.equal(attOv.summary.counts.waiting,0)
    assert.equal(attOv.summary.counts.done,0)
    assert.equal(attOv.summary.first.length,2)
    const ovFig=readFileSync(join(home,attOv.output.match(/file="([^"]+)"/)[1]),'utf8')
    const serializedOv=JSON.stringify(attOv.summary)+ovFig
    for(const leak of ['Excluded Kanso Doing','Locally Completed #11','Excluded Native Working #12','BotHidden','item:12','item:11','Excluded Stdin Waiting','StdinHiddenOwner','Hidden stdin next']){
      assert(!serializedOv.includes(leak),'Attention overview leaked excluded content: '+leak)
    }
    // Full saved overview on disk still retains all rows (5 rows: #10, #11, #12, K-1, K-2, PR-7 -> 6 rows)
    assert.equal(panel({team:true,en:true}).total,6,'Full unfiltered overview board preserved on disk')

    // Cached + --attention also excludes non-matching rows
    await main(['scope','--bot','b-a','--en'],{runCli:mixedCli,log:()=>{},err:()=>{},write:()=>{}})
    await main(['scope','--bot','b-b','--en'],{runCli:mixedCli,log:()=>{},err:()=>{},write:()=>{}})
    const attCached=await main(['cached','--attention','--en'],{log:()=>{},err:()=>{},write:()=>{}})
    const cFig=readFileSync(join(home,attCached.output.match(/file="([^"]+)"/)[1]),'utf8')
    const serializedCached=JSON.stringify(attCached.summary)+cFig
    assert(attCached.summary.first.every(r=>r.status==='needs_you'))
    for(const leak of ['Excluded Native Working #12','BotHidden','item:12','Locally Completed #11','item:11']){
      assert(!serializedCached.includes(leak),'Cached --attention leaked excluded content: '+leak)
    }

    // 3. Multi-batch --attention (205 needs_you + 20 excluded in_progress)
    const bigRows=[
      ...Array.from({length:205},(_,i)=>({id:'orca-item:n-'+i,source:'orca',itemNumber:1000+i,status:'needs_you',title:'Need #'+i,owner:'BotA',ref:'item:'+(1000+i),link:'[Need #'+i+'](item:'+(1000+i)+')',outcome:'Needs you',next:'',evidence:'Orca',at:now+i,priority:3})),
      ...Array.from({length:20},(_,i)=>({id:'orca-item:x-'+i,source:'orca',itemNumber:2000+i,status:'in_progress',title:'Excluded Multi #'+i,owner:'HiddenMultiBot',ref:'item:'+(2000+i),link:'[Excluded Multi #'+i+'](item:'+(2000+i)+')',outcome:'In progress',next:'Hidden next',evidence:'Orca',at:now+i,priority:2}))
    ]
    const bigBoard={at:now,key:'overview',name:'overview',kind:'overview',prompt:'scan',coverage:[],failed:[],rows:bigRows,bots:[{name:'BotA',paused:false},{name:'HiddenMultiBot',paused:false}]}
    const firstBatch=view(bigBoard,{attention:true,en:true,part:0})
    assert.equal(firstBatch.total,205)
    assert(firstBatch.count>=2,'Multi-batch split across >=2 batches')
    let renderedCount=0
    for(let part=0;part<firstBatch.count;part++){
      const v=view(bigBoard,{attention:true,en:true,part})
      assert(!v.source.includes('Excluded Multi'),'Batch '+part+' leaked excluded title')
      assert(!v.source.includes('HiddenMultiBot'),'Batch '+part+' leaked excluded owner')
      renderedCount+=compile(v.source).ui.children[0].p.tasks.length
    }
    assert.equal(renderedCount,205,'Every matching needs_you row rendered across batches')
  `
  execFileSync(process.execPath,['--input-type=module','-e',body],{env,encoding:'utf8',stdio:'pipe'})
})

test('malformed Kanso list entries ([null], mixed bad+out-of-scope+valid) are caught before scope filtering and preserve mixed snapshots while valid empty lists succeed',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-kanso-entry-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const readFresh=(opts,code)=>execFileSync(process.execPath,['--input-type=module','-e',
    `import assert from 'node:assert/strict';import {panel} from '${mod}';const p=panel(${JSON.stringify(opts)});const tasks=p.page.ui.children[0].p.tasks;${code}`],
    {env,encoding:'utf8',stdio:'pipe'})

  const body=`
    import assert from 'node:assert/strict'
    import {main,panel} from '${mod}'
    const now=1700004000000
    let kansoResp=[{id:'k-1',title:'Saved Kanso Task',status:'doing',ref:'K-1',project:'Alpha',sessions:[{workspaceId:'ws-1'}],updatedAt:now,priority:'high'}]
    let itemResp={items:[{uid:'uid-50',number:50,title:'Saved Native #50',status:'needs_you',owner:{botId:'b-1',name:'MixBot'},updatedAt:now+100}],nextCursor:null}
    let itemErr=null
    const cliStub=async(...args)=>{
      if(args[0]==='plugin')return kansoResp
      if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'MixBot',paused:false}]}
      if(args[0]==='bot'&&args[1]==='chats')return {chats:[]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[{id:'ws-1',displayName:'ws-1'}]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list'){
        if(itemErr)throw itemErr
        return itemResp
      }
      throw Error('Unexpected: '+args.join(' '))
    }
    const io={runCli:cliStub,log:()=>{},err:()=>{},write:()=>{}}

    // 1. Seed populated mixed Overview (Kanso K-1 + Native #50)
    const seed=await main(['overview','--en'],io)
    assert.equal(seed.saved,true)
    assert.equal(panel({team:true,en:true}).total,2)

    // 2. Kanso returns [null] while native succeeds -> MUST mark partial & retain K-1 + #50
    kansoResp=[null]
    const rNull=await main(['overview','--en'],io)
    assert.equal(rNull.saved,false,'Kanso [null] must NOT overwrite mixed snapshot')
    assert(rNull.board.failed.includes('Todo Kanso (skipped 1)'),'Malformed null entry must be counted before filtering')
    assert.equal(rNull.board.sources.kanso,'partial')
    assert.equal(panel({team:true,en:true}).total,2)
    assert(panel({team:true,en:true}).page.ui.children[0].p.tasks.some(x=>x.t==='Saved Kanso Task'))

    // 3. Mixed bad entry + valid out-of-scope + valid in-scope in narrow workspace scope: bad entry caught before scope filter
    await main(['scope','--workspace','ws-1','--en'],{
      runCli:async(...a)=>a[0]==='plugin'?[{id:'k-1',title:'Saved Kanso Task',status:'doing',ref:'K-1',project:'Alpha',sessions:[{workspaceId:'ws-1'}],updatedAt:now,priority:'high'}]:cliStub(...a),
      log:()=>{},err:()=>{},write:()=>{}
    })
    kansoResp=[
      {id:'bad-entry',title:'',status:'bogus',sessions:[{workspaceId:'ws-other'}]},
      {id:'k-other',title:'Out Of Scope Task',status:'doing',ref:'K-OUT',project:'Beta',sessions:[{workspaceId:'ws-other'}],updatedAt:now+200,priority:'low'},
      {id:'k-in',title:'In Scope Valid Task',status:'doing',ref:'K-IN',project:'Alpha',sessions:[{workspaceId:'ws-1'}],updatedAt:now+200,priority:'med'}
    ]
    const rWs=await main(['scope','--workspace','ws-1','--en'],io)
    assert.equal(rWs.saved,false,'Malformed out-of-scope Kanso entry must prevent replacing saved workspace snapshot')
    assert(rWs.board.failed.includes('Todo Kanso (skipped 1)'))
    assert.equal(rWs.board.sources.kanso,'partial')
    assert(!rWs.board.rows.some(r=>r.title==='Out Of Scope Task'),'Valid out-of-scope Kanso row must not leak into narrow workspace')
    assert(rWs.board.rows.some(r=>r.title==='In Scope Valid Task'),'Valid in-scope Kanso row kept for display')

    // 4. Reverse direction: native permission denial while Kanso succeeds retains native #50
    kansoResp=[{id:'k-2',title:'Fresh Kanso During Denial',status:'doing',ref:'K-2',project:'Alpha',updatedAt:now+300,priority:'high'}]
    itemErr=Object.assign(Error('permission_denied'),{stderr:'permission_denied'})
    const rDen=await main(['overview','--en'],io)
    assert.equal(rDen.saved,false,'Permission denial on native items must preserve prior mixed snapshot')
    assert(panel({team:true,en:true}).page.ui.children[0].p.tasks.some(x=>x.t==='Saved Native #50'))
    itemErr=null

    // 5. Legitimate empty Kanso list [] with healthy native items saves cleanly across repeated refreshes
    kansoResp=[]
    itemResp={items:[{uid:'uid-51',number:51,title:'Fresh Native After Empty Kanso #51',status:'needs_you',owner:{botId:'b-1',name:'MixBot'},updatedAt:now+500}],nextCursor:null}
    const rEmpty=await main(['overview','--en'],io)
    assert.equal(rEmpty.saved,true,'Legitimate empty Kanso [] must save cleanly')
    assert.equal(rEmpty.board.sources.kanso,'ok')
    assert.equal(rEmpty.board.failed.length,0)
  `
  execFileSync(process.execPath,['--input-type=module','-e',body],{env,encoding:'utf8',stdio:'pipe'})
  readFresh({team:true,en:true},`
    assert.equal(p.total,1)
    assert(tasks.some(x=>x.t==='Fresh Native After Empty Kanso #51'))
    assert.equal(p.partial,false)
  `)
})

test('verified outcome supplied via --stdin survives on ordinary Kanso doing task and unresolved review across figure, chat and reopened snapshot',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-kanso-outcome-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const body=`
    import assert from 'node:assert/strict'
    import {readFileSync} from 'node:fs'
    import {join} from 'node:path'
    import {main,panel} from '${mod}'
    const home=${JSON.stringify(home)}
    const now=1700005000000
    const fakeCli=async(...args)=>{
      if(args[0]==='plugin')return [
        {id:'k-do',title:'Deploy API',status:'doing',ref:'K-1',project:'Ops',updatedAt:now+200,priority:'high'},
        {id:'k-rev',title:'Review migration plan',status:'review',ref:'K-2',project:'Ops',updatedAt:now+100,priority:'med'}
      ]
      if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'OpsBot',paused:false}]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[
        {uid:'uid-10',number:10,title:'Native Worker Task',status:'in_progress',owner:{botId:'b-1',name:'OpsBot'},updatedAt:now+50}
      ],nextCursor:null}
      throw Error('Unexpected: '+args.join(' '))
    }
    const stdinRows=[
      {id:'note-k1',ref:'K-1',title:'Ignored',status:'waiting',outcome:'Waiting on staging DB migration',evidence:'Checked deploy logs',next:'Re-run smoke test'},
      {id:'note-k2',ref:'K-2',title:'Ignored',status:'needs_you',outcome:'Owner sign-off needed on schema',next:'Confirm migration'},
      {id:'orca-item:uid-10',source:'orca',ref:'item:10',title:'Ignored',status:'waiting',outcome:'MUST_NOT_OVERWRITE_NATIVE',workers:9,next:'Check worker'},
      {id:'orca-item:stale-uid',ref:'item:10',title:'Stale conflict',status:'waiting',outcome:'MUST_NOT_LAND',next:'STALE_BAD'}
    ]
    const io={runCli:fakeCli,readStdin:()=>JSON.stringify(stdinRows),log:()=>{},err:()=>{},write:()=>{}}

    // English run (saves initial snapshot)
    const resEn=await main(['overview','--stdin','--en'],io)
    assert.equal(resEn.saved,true)
    assert(resEn.board.failed.includes('Input (conflict × 1)'),'Stale ID conflict still rejected')
    const k1Row=resEn.board.rows.find(r=>r.id==='kanso:k-do')
    assert.equal(k1Row.status,'in_progress','Kanso doing lifecycle remains authoritative')
    assert.equal(k1Row.inputOutcome,'Waiting on staging DB migration')
    const k1Summary=resEn.summary.first.find(r=>r.id==='kanso:k-do')
    assert(k1Summary.outcome.includes('Doing')&&k1Summary.outcome.includes('Input: Waiting on staging DB migration'),'Chat summary preserves verified outcome attributed to input: '+k1Summary.outcome)
    const k2Summary=resEn.summary.first.find(r=>r.id==='kanso:k-rev')
    assert.equal(k2Summary.status,'needs_you')
    assert(k2Summary.outcome.includes('Owner sign-off needed on schema'),'Unresolved review preserves verified outcome: '+k2Summary.outcome)
    const n10Summary=resEn.summary.first.find(r=>r.id==='orca-item:uid-10')
    assert.equal(n10Summary.status,'in_progress')
    assert(!n10Summary.outcome.includes('MUST_NOT_OVERWRITE_NATIVE'),'Native outcome remains authoritative')
    const enFig=readFileSync(join(home,resEn.output.match(/file="([^"]+)"/)[1]),'utf8')
    assert(enFig.includes('Waiting on staging DB migration'),'EN figure displays verified Kanso outcome')
    assert(enFig.includes('Owner sign-off needed on schema'),'EN figure displays unresolved review outcome')
    assert(!enFig.includes('MUST_NOT_OVERWRITE_NATIVE')&&!enFig.includes('STALE_BAD'))

    // Chinese run (--no-save preview)
    const resZh=await main(['overview','--stdin','--no-save'],io)
    const k1Zh=resZh.summary.first.find(r=>r.id==='kanso:k-do')
    assert(k1Zh.outcome.includes('进行中')&&k1Zh.outcome.includes('补充：Waiting on staging DB migration'),'ZH chat summary attributes verified outcome: '+k1Zh.outcome)
    const zhFig=readFileSync(join(home,resZh.output.match(/file="([^"]+)"/)[1]),'utf8')
    assert(zhFig.includes('补充：Waiting on staging DB migration'),'ZH figure attributes verified outcome')
  `
  execFileSync(process.execPath,['--input-type=module','-e',body],{env,encoding:'utf8',stdio:'pipe'})
  // Reopen in fresh Node process and verify sidebar readback preserves attributed outcomes in EN and ZH
  execFileSync(process.execPath,['--input-type=module','-e',`
    import assert from 'node:assert/strict'
    import {panel} from '${mod}'
    const pEn=panel({team:true,en:true})
    const k1En=pEn.page.ui.children[0].p.tasks.find(x=>x.t==='Deploy API')
    assert(k1En&&k1En.s==='in_progress'&&k1En.o.includes('Doing')&&k1En.o.includes('Input: Waiting on staging DB migration'),'Reopened EN sidebar preserves attributed outcome: '+k1En?.o)
    const k2En=pEn.page.ui.children[0].p.tasks.find(x=>x.t==='Review migration plan')
    assert(k2En&&k2En.s==='needs_you'&&k2En.o.includes('Owner sign-off needed on schema'))
    const pZh=panel({team:true,en:false})
    const k1Zh=pZh.page.ui.children[0].p.tasks.find(x=>x.t==='Deploy API')
    assert(k1Zh&&k1Zh.o.includes('进行中')&&k1Zh.o.includes('补充：Waiting on staging DB migration'))
  `],{env,encoding:'utf8',stdio:'pipe'})
})

test('attention filter projects metadata, footers and duplicate warnings from the filtered set across empty-with-31-unrelated, mixed, hidden-duplicate, multi-batch and cached views in EN and ZH',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-att-meta-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const body=`
    import assert from 'node:assert/strict'
    import {readFileSync} from 'node:fs'
    import {join} from 'node:path'
    import {main,panel,view} from '${mod}'
    import {compile} from './intelligent-ui/engine/compiler.mjs'
    const home=${JSON.stringify(home)}
    const now=1700006000000

    // 1. Empty attention case with 31 unrelated open Orca records (incl. duplicate #77 in waiting) + 2 unrelated Kanso doing tasks
    const unrelated31=[
      ...Array.from({length:29},(_,i)=>({uid:'u-unrel-'+i,number:101+i,title:'Unrelated Open Task '+i,status:i%2?'in_progress':'waiting',owner:{botId:'b-hid-1',name:'HiddenOwnerA'},updatedAt:now+i})),
      {uid:'u-dup77-a',number:77,title:'Hidden Dup 77 A',status:'waiting',owner:{botId:'b-hid-1',name:'HiddenOwnerA'},updatedAt:now+100},
      {uid:'u-dup77-b',number:77,title:'Hidden Dup 77 B',status:'waiting',owner:{botId:'b-hid-2',name:'HiddenOwnerB'},updatedAt:now+101}
    ]
    const emptyAttCli=async(...args)=>{
      if(args[0]==='plugin')return [
        {id:'k-u1',title:'Unrelated Kanso Doing 1',status:'doing',ref:'K-U1',project:'P',updatedAt:now,priority:'med'},
        {id:'k-u2',title:'Unrelated Kanso Doing 2',status:'doing',ref:'K-U2',project:'P',updatedAt:now,priority:'low'}
      ]
      if(args[0]==='bot'&&args[1]==='list')return {bots:[
        {id:'b-hid-1',name:'HiddenOwnerA',paused:false},
        {id:'b-hid-2',name:'HiddenOwnerB',paused:true}
      ]}
      if(args[0]==='bot'&&args[1]==='chats')return {chats:[{id:'c1'},{id:'c2'}]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[{orcaSessionId:'s1',state:'working'}]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[{id:'w1',displayName:'w1'}]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list'){
        const id=args[args.indexOf('--bot')+1]
        return {items:unrelated31.filter(x=>x.owner.botId===id),nextCursor:null}
      }
      throw Error('Unexpected: '+args.join(' '))
    }
    const io1={runCli:emptyAttCli,log:()=>{},err:()=>{},write:()=>{}}
    const attEmptyEn=await main(['overview','--attention','--en'],io1)
    assert.equal(attEmptyEn.saved,true,'Full scan saves to disk even when --attention renders empty')
    assert.equal(attEmptyEn.summary.total,0)
    assert(attEmptyEn.summary.meta.includes('Orca items × 0'),'Attention meta shows filtered 0 count, not 31: '+attEmptyEn.summary.meta)
    assert(attEmptyEn.summary.meta.includes('Kanso × 0'),'Attention meta shows filtered Kanso 0 count: '+attEmptyEn.summary.meta)
    const figEmptyEn=readFileSync(join(home,attEmptyEn.output.match(/file="([^"]+)"/)[1]),'utf8')
    const figPageEn=JSON.parse(figEmptyEn.slice(figEmptyEn.lastIndexOf('{"ui":'),figEmptyEn.lastIndexOf(',evaluate,')))
    const {updated:_uEn,...figPropsEn}=figPageEn.ui.children[0].p
    const payloadEmptyEn=JSON.stringify(attEmptyEn.summary)+figEmptyEn
    for(const leak of ['Orca items × 31','Kanso × 2','Bots × 2','Duplicate item #77','item:77','#77','HiddenOwnerA','HiddenOwnerB','Unrelated Open Task','Unrelated Kanso Doing']){
      assert(!payloadEmptyEn.includes(leak),'Empty EN attention leaked unrelated detail: '+leak)
    }
    assert(!JSON.stringify(attEmptyEn.summary).includes('31')&&!JSON.stringify(figPropsEn).includes('31'),'Serialized summary and figure props must not contain raw count 31')

    // Chinese empty attention check
    const attEmptyZh=await main(['overview','--attention','--no-save'],io1)
    assert(attEmptyZh.summary.meta.includes('Orca 事项 × 0'),'ZH attention meta shows filtered 0 count: '+attEmptyZh.summary.meta)
    const figEmptyZh=readFileSync(join(home,attEmptyZh.output.match(/file="([^"]+)"/)[1]),'utf8')
    const figPageZh=JSON.parse(figEmptyZh.slice(figEmptyZh.lastIndexOf('{"ui":'),figEmptyZh.lastIndexOf(',evaluate,')))
    const {updated:_uZh,...figPropsZh}=figPageZh.ui.children[0].p
    const payloadEmptyZh=JSON.stringify(attEmptyZh.summary)+figEmptyZh
    for(const leak of ['Orca 事项 × 31','重复事项编号 #77','item:77','#77','HiddenOwnerA','HiddenOwnerB','Unrelated Open Task']){
      assert(!payloadEmptyZh.includes(leak),'Empty ZH attention leaked unrelated detail: '+leak)
    }
    assert(!JSON.stringify(attEmptyZh.summary).includes('31')&&!JSON.stringify(figPropsZh).includes('31'),'Serialized ZH summary and figure props must not contain raw count 31')

    // Full saved overview on disk STILL retains all 33 records AND duplicate #77 warning
    const fullDisk=panel({team:true,en:true})
    assert.equal(fullDisk.total,33,'Full saved board preserves all 33 records')
    assert(fullDisk.meta.includes('Duplicate item #77'),'Full saved board preserves duplicate #77 warning')
    // Sidebar attention view ALSO hides #77 and 31
    const sideAtt=panel({team:true,attention:true,en:true})
    assert.equal(sideAtt.total,0)
    assert(!sideAtt.meta.includes('#77')&&!sideAtt.meta.includes('31'))

    // 2. Mixed attention with hidden duplicate #77 (waiting), visible duplicate #88 (needs_you), and failed excluded bot HiddenBrokenBot
    const mixedMetaCli=async(...args)=>{
      if(args[0]==='plugin')return [
        {id:'k-need',title:'Kanso Need',status:'review',ref:'K-1',project:'P',description:'- [ ] your approval',updatedAt:now,priority:'high'},
        {id:'k-hid',title:'Kanso Hidden',status:'doing',ref:'K-2',project:'P',updatedAt:now,priority:'low'}
      ]
      if(args[0]==='bot'&&args[1]==='list')return {bots:[
        {id:'b-vis',name:'VisibleBot',paused:false},
        {id:'b-hid',name:'HiddenWaitBot',paused:false},
        {id:'b-brk',name:'HiddenBrokenBot',paused:false}
      ]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list'){
        const id=args[args.indexOf('--bot')+1]
        if(id==='b-vis')return {items:[
          {uid:'u-88a',number:88,title:'Visible Dup 88 A',status:'needs_you',owner:{botId:'b-vis',name:'VisibleBot'},updatedAt:now+10},
          {uid:'u-88b',number:88,title:'Visible Dup 88 B',status:'needs_you',owner:{botId:'b-vis',name:'VisibleBot'},updatedAt:now+11}
        ],nextCursor:null}
        if(id==='b-hid')return {items:[
          {uid:'u-77a',number:77,title:'Hidden Dup 77 A',status:'waiting',owner:{botId:'b-hid',name:'HiddenWaitBot'},updatedAt:now+5},
          {uid:'u-77b',number:77,title:'Hidden Dup 77 B',status:'waiting',owner:{botId:'b-hid',name:'HiddenWaitBot'},updatedAt:now+6}
        ],nextCursor:null}
        if(id==='b-brk')throw Object.assign(Error('permission_denied'),{stderr:'permission_denied'})
      }
      throw Error('Unexpected: '+args.join(' '))
    }
    const attMixed=await main(['overview','--attention','--no-save','--en'],{runCli:mixedMetaCli,log:()=>{},err:()=>{},write:()=>{}})
    const figMixed=readFileSync(join(home,attMixed.output.match(/file="([^"]+)"/)[1]),'utf8')
    const payMixed=JSON.stringify(attMixed.summary)+figMixed
    assert(attMixed.summary.meta.includes('Orca items × 2'),'Shows filtered Orca count 2, not 4: '+attMixed.summary.meta)
    assert(attMixed.summary.meta.includes('Kanso × 1'),'Shows filtered Kanso count 1, not 2: '+attMixed.summary.meta)
    assert(attMixed.summary.meta.includes('Duplicate item #88'),'Keeps duplicate warning for visible #88')
    assert(attMixed.summary.meta.includes('Unavailable Orca items'),'Keeps truthful source unavailability')
    for(const leak of ['Duplicate item #77','#77','HiddenWaitBot','HiddenBrokenBot','Kanso Hidden','Orca items × 4','Kanso × 2']){
      assert(!payMixed.includes(leak),'Mixed attention leaked excluded metadata: '+leak)
    }

    // 3. Cached + attention hides excluded #77 warning from saved scopes
    await main(['scope','--bot','b-hid-1','--en'],io1)
    await main(['scope','--bot','b-hid-2','--en'],io1)
    const attCached=await main(['cached','--attention','--en'],{log:()=>{},err:()=>{},write:()=>{}})
    const figCached=readFileSync(join(home,attCached.output.match(/file="([^"]+)"/)[1]),'utf8')
    assert.equal(attCached.summary.total,0)
    assert(!(JSON.stringify(attCached.summary)+figCached).includes('#77'),'Cached attention hides excluded duplicate #77')

    // 4. Multi-batch attention (205 needs_you + 31 unrelated waiting incl. #77): footer/meta reflects 205, not 236, and hides #77
    const bigRows=[
      ...Array.from({length:205},(_,i)=>({id:'orca-item:n-'+i,source:'orca',itemNumber:1000+i,status:'needs_you',title:'Need item '+(1000+i),owner:'BotA',ref:'item:'+(1000+i),link:'[Need item '+(1000+i)+'](item:'+(1000+i)+')',outcome:'Needs you',next:'',evidence:'Orca',at:now+i,priority:3})),
      ...Array.from({length:29},(_,i)=>({id:'orca-item:w-'+i,source:'orca',itemNumber:2000+i,status:'waiting',title:'Wait item '+(2000+i),owner:'HiddenBot',ref:'item:'+(2000+i),link:'[Wait item '+(2000+i)+'](item:'+(2000+i)+')',outcome:'Waiting',next:'',evidence:'Orca',at:now+i,priority:1})),
      {id:'orca-item:d77-1',source:'orca',itemNumber:77,ambiguousRef:true,status:'waiting',title:'Hidden 77 A',owner:'HiddenBot',ref:'item:77',outcome:'Waiting',next:'',evidence:'Orca',at:now+1,priority:1},
      {id:'orca-item:d77-2',source:'orca',itemNumber:77,ambiguousRef:true,status:'waiting',title:'Hidden 77 B',owner:'HiddenBot',ref:'item:77',outcome:'Waiting',next:'',evidence:'Orca',at:now+2,priority:1}
    ]
    const bigBoard={at:now,key:'overview',name:'overview',kind:'overview',prompt:'scan',coverage:['Orca items × 236','Bots × 2'],failed:['Orca items (duplicate #77)'],rows:bigRows,bots:[{name:'BotA',paused:false},{name:'HiddenBot',paused:false}]}
    const b0=view(bigBoard,{attention:true,en:true,part:0})
    assert(b0.meta.includes('Orca items × 205'),'Multi-batch attention meta reflects filtered 205, not 236: '+b0.meta)
    assert(!b0.meta.includes('236')&&!b0.meta.includes('#77'))
    let sum=0
    for(let p=0;p<b0.count;p++){
      const v=view(bigBoard,{attention:true,en:true,part:p})
      assert(!v.source.includes('236')&&!v.source.includes('#77')&&!v.source.includes('HiddenBot'))
      sum+=compile(v.source).ui.children[0].p.tasks.length
    }
    assert.equal(sum,205)
  `
  execFileSync(process.execPath,['--input-type=module','-e',body],{env,encoding:'utf8',stdio:'pipe'})
  // Reopen in fresh process: verify full saved board preserved AND sidebar attention view stays clean
  execFileSync(process.execPath,['--input-type=module','-e',`
    import assert from 'node:assert/strict'
    import {panel} from '${mod}'
    const full=panel({team:true,en:true})
    assert.equal(full.total,33)
    assert(full.meta.includes('Duplicate item #77'))
    const att=panel({team:true,attention:true,en:true})
    assert.equal(att.total,0)
    assert(!att.meta.includes('#77')&&!att.meta.includes('31'))
  `],{env,encoding:'utf8',stdio:'pipe'})
})

test('malformed Kanso sessions and bot chats protect populated bot boards and never throw in overview while valid empty/absent/other-bot links work cleanly',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-assoc-integrity-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const readFresh=(opts,code)=>execFileSync(process.execPath,['--input-type=module','-e',
    `import assert from 'node:assert/strict';import {panel} from '${mod}';const p=panel(${JSON.stringify(opts)});const tasks=p.page.ui.children[0].p.tasks;${code}`],
    {env,encoding:'utf8',stdio:'pipe'})

  const body=`
    import assert from 'node:assert/strict'
    import {main,panel} from '${mod}'
    const now=1700007000000
    let kansoResp=[
      {id:'k-sess',title:'Kanso Linked By Workspace Session',status:'doing',ref:'K-S1',project:'Ops',sessions:[{workspaceId:'bot:b-1',agent:'codex'}],updatedAt:now+10,priority:'high'},
      {id:'k-chat',title:'Kanso Linked By Bot Chat',status:'doing',ref:'K-C1',project:'Ops',sessions:[{sessionId:'chat-1'}],updatedAt:now+20,priority:'med'}
    ]
    let chatsResp={chats:[{id:'chat-1',preview:'SECRET_CHAT_PREVIEW_DO_NOT_KEEP'}]}
    let itemResp={items:[
      {uid:'uid-50',number:50,title:'Healthy Native #50',status:'needs_you',owner:{botId:'b-1',name:'AssocBot'},updatedAt:now+100}
    ],nextCursor:null}
    const cliStub=async(...args)=>{
      if(args[0]==='plugin')return kansoResp
      if(args[0]==='bot'&&args[1]==='list')return {bots:[
        {id:'b-1',name:'AssocBot',paused:false},
        {id:'b-2',name:'OtherBot',paused:false}
      ]}
      if(args[0]==='bot'&&args[1]==='chats')return chatsResp
      if(args[0]==='agent'&&args[1]==='list')return {agents:[{orcaSessionId:'chat-1',state:'working'}]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list'){
        const id=args[args.indexOf('--bot')+1]
        return id==='b-1'?itemResp:{items:[],nextCursor:null}
      }
      throw Error('Unexpected: '+args.join(' '))
    }
    const io={runCli:cliStub,log:()=>{},err:()=>{},write:()=>{}}

    // 1. Seed populated mixed bot board (native #50 + K-S1 via workspaceId + K-C1 via chat-1)
    const seedBot=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(seedBot.saved,true)
    assert.equal(seedBot.board.rows.length,3)
    assert(!JSON.stringify(seedBot).includes('SECRET_CHAT_PREVIEW_DO_NOT_KEEP'),'Raw chat preview never retained')
    const botKey=seedBot.board.key
    assert.equal(panel({team:false,key:botKey,en:true}).total,3)

    // 2. Malformed session containers and entries on k-sess MUST mark partial and retain all 3 rows on disk
    const badSessionCases=[
      ['non-array string','bad-sessions'],
      ['null container',null],
      ['object container',{workspaceId:'bot:b-1'}],
      ['array with null',[null]],
      ['empty object entry',[{}]],
      ['null sessionId',[{sessionId:null}]],
      ['empty sessionId',[{sessionId:'  '}]],
      ['numeric workspaceId',[{workspaceId:42}]],
      ['empty workspaceId alongside valid sessionId',[{sessionId:'chat-other',workspaceId:''}]],
      ['numeric workspaceId alongside valid sessionId',[{sessionId:'chat-other',workspaceId:42}]],
      ['agent-only entry without id',[{agent:'codex'}]]
    ]
    for(const [label,badSessions] of badSessionCases){
      kansoResp=[
        {id:'k-sess',title:'Kanso Linked By Workspace Session',status:'doing',ref:'K-S1',project:'Ops',sessions:badSessions,updatedAt:now+300,priority:'high'},
        {id:'k-chat',title:'Kanso Linked By Bot Chat',status:'doing',ref:'K-C1',project:'Ops',sessions:[{sessionId:'chat-1'}],updatedAt:now+300,priority:'med'}
      ]
      const r=await main(['scope','--bot','b-1','--en'],io)
      assert.equal(r.saved,false,'Malformed sessions ('+label+') must NOT overwrite saved bot board')
      assert(r.board.failed.some(f=>f.startsWith('Todo Kanso (invalid links')),'Invalid link failure recorded for '+label+': '+r.board.failed)
      assert.equal(r.board.sources.kanso,'partial','sources.kanso must be partial for '+label)
      const p=panel({team:false,key:botKey,en:true})
      assert.equal(p.total,3,'Prior 3 rows preserved after '+label)
      assert(p.page.ui.children[0].p.tasks.some(x=>x.t==='Kanso Linked By Workspace Session'),'k-sess preserved after '+label)
    }

    // 3. Mixed valid + invalid session entries preserve usable row in output while still refusing overwrite
    kansoResp=[
      {id:'k-sess',title:'Kanso Linked By Workspace Session',status:'doing',ref:'K-S1',project:'Ops',sessions:[null,{workspaceId:'bot:b-1',agent:'codex'}],updatedAt:now+400,priority:'high'},
      {id:'k-chat',title:'Kanso Linked By Bot Chat',status:'doing',ref:'K-C1',project:'Ops',sessions:[{sessionId:'chat-1'}],updatedAt:now+400,priority:'med'}
    ]
    const rMixSess=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rMixSess.saved,false,'Mixed valid+invalid sessions must protect prior snapshot')
    assert(rMixSess.board.rows.some(r=>r.id==='kanso:k-sess'),'Usable session link still yields row in preview')
    assert(rMixSess.board.failed.includes('Todo Kanso (invalid links × 1)'))

    // 4. Malformed bot chats ([null], [{}], [{id:''}], [{id:99}]) MUST record failure and retain k-chat
    kansoResp=[
      {id:'k-sess',title:'Kanso Linked By Workspace Session',status:'doing',ref:'K-S1',project:'Ops',sessions:[{workspaceId:'bot:b-1',agent:'codex'}],updatedAt:now+500,priority:'high'},
      {id:'k-chat',title:'Kanso Linked By Bot Chat',status:'doing',ref:'K-C1',project:'Ops',sessions:[{sessionId:'chat-1'}],updatedAt:now+500,priority:'med'}
    ]
    for(const [label,badChats] of [
      ['null chat entry',[null]],
      ['missing id',[{}]],
      ['blank id',[{id:'   '}]],
      ['numeric id',[{id:99}]]
    ]){
      chatsResp={chats:badChats}
      const r=await main(['scope','--bot','b-1','--en'],io)
      assert.equal(r.saved,false,'Malformed bot chats ('+label+') must NOT overwrite saved bot board')
      assert(r.board.failed.includes('Bot chats (invalid × 1)'),'Bot chats invalid failure recorded for '+label+': '+r.board.failed)
      assert(r.board.coverage.includes('Bot chats × 0'),'Coverage reports only valid chat IDs for '+label)
      assert.equal(r.board.sources.kanso,'partial','Malformed bot chats marks Kanso bot scope partial for '+label)
      const p=panel({team:false,key:botKey,en:true})
      assert.equal(p.total,3,'Prior k-chat preserved after '+label)
      assert(p.page.ui.children[0].p.tasks.some(x=>x.t==='Kanso Linked By Bot Chat'))
    }
    // Malformed bot chats containers ({chats: null}, {chats: 'bad'}, truncated) also protect prior snapshot
    for(const [label,badContainer,expectedFail] of [
      ['null chats container',{chats:null},'Bot chats'],
      ['string chats container',{chats:'bad'},'Bot chats'],
      ['truncated chats',{chats:[],truncated:true},'Bot chats (limit)']
    ]){
      chatsResp=badContainer
      const r=await main(['scope','--bot','b-1','--en'],io)
      assert.equal(r.saved,false,'Malformed bot chats ('+label+') must NOT overwrite saved bot board')
      assert(r.board.failed.includes(expectedFail),'Expected '+expectedFail+' for '+label+': '+r.board.failed)
      assert.equal(r.board.sources.kanso,'partial')
    }
    // Mixed valid + invalid bot chats keeps usable chat-1 match while still refusing overwrite and discarding raw preview
    chatsResp={chats:[null,{id:'chat-1',preview:'SECRET_MIXED_CHAT_TEXT'}]}
    const rMixChat=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rMixChat.saved,false)
    assert(rMixChat.board.rows.some(r=>r.id==='kanso:k-chat'),'Usable chat-1 match preserved')
    assert(rMixChat.board.coverage.includes('Bot chats × 1'))
    assert(rMixChat.board.failed.includes('Bot chats (invalid × 1)'))
    assert(rMixChat.summary.meta.includes('Unavailable Bot chats (1 invalid)'))
    assert(!JSON.stringify(rMixChat).includes('SECRET_MIXED_CHAT_TEXT'))
    const rMixChatZh=await main(['scope','--bot','b-1','--no-save'],io)
    assert(rMixChatZh.summary.meta.includes('未核实 Bot 会话（1 项无效）'),'ZH meta localizes invalid bot chats: '+rMixChatZh.summary.meta)

    // 5. Overview with malformed sessions (including [null]) MUST NOT throw in activity join and keeps healthy native #50
    chatsResp={chats:[{id:'chat-1'}]}
    const seedOv=await main(['overview','--en'],io)
    assert.equal(seedOv.saved,true)
    kansoResp=[
      {id:'k-sess',title:'Kanso With Null Session',status:'doing',ref:'K-S1',project:'Ops',sessions:[null,{sessionId:'chat-1',agent:'codex'}],updatedAt:now+600,priority:'high'},
      {id:'k-bad-s',title:'Kanso Non-Array Session',status:'doing',ref:'K-S2',project:'Ops',sessions:'bad',updatedAt:now+600,priority:'med'}
    ]
    const rOvBad=await main(['overview','--en'],io)
    assert.equal(rOvBad.saved,false,'Malformed sessions protect prior complete overview')
    assert(rOvBad.board.rows.some(r=>r.id==='orca-item:uid-50'),'Healthy native #50 preserved in overview')
    assert(rOvBad.board.rows.some(r=>r.id==='kanso:k-sess'&&r.evidence.includes('codex')),'Valid session agent joined safely without throwing')
    assert(rOvBad.board.failed.includes('Todo Kanso (invalid links × 2)'))
    assert(rOvBad.summary.meta.includes('Unavailable Todo Kanso (2 invalid links)'))
    const rOvBadZh=await main(['overview','--no-save'],io)
    assert(rOvBadZh.summary.meta.includes('未核实 Todo Kanso（2 项无效关联）'),'ZH meta localizes invalid links: '+rOvBadZh.summary.meta)
  `
  execFileSync(process.execPath,['--input-type=module','-e',body],{env,encoding:'utf8',stdio:'pipe'})
  // Reopen in a fresh process after repeated malformed refreshes: all 3 rows still intact!
  readFresh({team:false,en:true},`
    assert.equal(p.total,3,'Fresh-process reopen preserves all 3 rows after malformed refreshes')
    assert(tasks.some(x=>x.t==='Kanso Linked By Workspace Session'))
    assert(tasks.some(x=>x.t==='Kanso Linked By Bot Chat'))
    assert(tasks.some(x=>x.t==='Healthy Native #50'))
    assert.equal(p.partial,false)
  `)
  const recoveryBody=`
    import assert from 'node:assert/strict'
    import {main} from '${mod}'
    const now=1700007000000
    let kansoResp=[]
    let chatsResp={chats:[{id:'chat-1'}]}
    let itemResp={items:[
      {uid:'uid-50',number:50,title:'Healthy Native #50',status:'needs_you',owner:{botId:'b-1',name:'AssocBot'},updatedAt:now+100}
    ],nextCursor:null}
    const cliStub=async(...args)=>{
      if(args[0]==='plugin')return kansoResp
      if(args[0]==='bot'&&args[1]==='list')return {bots:[
        {id:'b-1',name:'AssocBot',paused:false},
        {id:'b-2',name:'OtherBot',paused:false}
      ]}
      if(args[0]==='bot'&&args[1]==='chats')return chatsResp
      if(args[0]==='agent'&&args[1]==='list')return {agents:[{orcaSessionId:'chat-1',state:'working'}]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list'){
        const id=args[args.indexOf('--bot')+1]
        return id==='b-1'?itemResp:{items:[],nextCursor:null}
      }
      throw Error('Unexpected: '+args.join(' '))
    }
    const io={runCli:cliStub,log:()=>{},err:()=>{},write:()=>{}}

    // 5b. Recovery with restored healthy associations (including nullable optional IDs on valid sessions) saves cleanly
    chatsResp={chats:[{id:'chat-1'}]}
    kansoResp=[
      {id:'k-sess',title:'Kanso Linked By Workspace Session',status:'doing',ref:'K-S1',project:'Ops',sessions:[{workspaceId:'bot:b-1',sessionId:null,orcaSessionId:null,agent:'codex'}],updatedAt:now+750,priority:'high'},
      {id:'k-chat',title:'Kanso Linked By Bot Chat',status:'doing',ref:'K-C1',project:'Ops',sessions:[{orcaSessionId:'chat-1',workspaceId:null}],updatedAt:now+750,priority:'med'},
      {id:'k-other-src',title:'Other Source Valid Session',status:'doing',ref:'K-O1',project:'Ops',sessions:[{orcaSessionId:'chat-other',sessionId:null,workspaceId:null}],updatedAt:now+750,priority:'low'}
    ]
    const rRestored=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rRestored.saved,true,'Recovery with healthy links including nullable optional IDs saves cleanly')
    assert.equal(rRestored.board.sources.kanso,'ok')
    assert.deepEqual(rRestored.board.failed,[])
    assert.equal(rRestored.board.rows.length,3)

    // 6. Complete valid evidence: absent optional sessions, genuinely empty sessions [], healthy other-bot link, empty bot chats [] -> legitimate removal saves cleanly
    chatsResp={chats:[]}
    kansoResp=[
      {id:'k-sess',title:'Unlinked Empty Sessions',status:'doing',ref:'K-S1',project:'Ops',sessions:[],updatedAt:now+900,priority:'high'},
      {id:'k-chat',title:'Linked To Other Bot',status:'doing',ref:'K-C1',project:'Ops',sessions:[{workspaceId:'bot:b-2'}],updatedAt:now+900,priority:'med'},
      {id:'k-absent',title:'No Optional Sessions Field',status:'doing',ref:'K-A1',project:'Ops',updatedAt:now+900,priority:'low'}
    ]
    const rRecover=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rRecover.saved,true,'Complete valid evidence allows legitimate removal of unlinked Kanso rows')
    assert.equal(rRecover.board.sources.kanso,'ok')
    assert.deepEqual(rRecover.board.failed,[])
    assert.deepEqual(rRecover.board.rows.map(r=>r.id),['orca-item:uid-50'])

    // 7. Empty attention metadata with healthy in_progress native item and empty bot chats stays clean
    itemResp={items:[{uid:'uid-50',number:50,title:'Healthy Native #50',status:'in_progress',owner:{botId:'b-1',name:'AssocBot'},updatedAt:now+1000}],nextCursor:null}
    const rAttEmpty=await main(['scope','--bot','b-1','--attention','--no-save','--en'],io)
    assert.equal(rAttEmpty.summary.total,0)
    assert(!rAttEmpty.summary.meta.includes('invalid')&&!rAttEmpty.summary.meta.includes('#50'))
    assert(rAttEmpty.summary.meta.includes('Orca items × 0')&&rAttEmpty.summary.meta.includes('Kanso × 0'))
  `
  execFileSync(process.execPath,['--input-type=module','-e',recoveryBody],{env,encoding:'utf8',stdio:'pipe'})
  readFresh({team:false,en:true},`
    assert.equal(p.total,1)
    assert(tasks.some(x=>x.t==='Healthy Native #50'))
    assert.equal(p.partial,false)
  `)
})

test('matched Kanso project fallback, authoritative precedence, conflict/repeated/ineligible/withdrawn handling and field-by-field round trips',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-kanso-proj-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const readFresh=(opts,code)=>execFileSync(process.execPath,['--input-type=module','-e',
    `import assert from 'node:assert/strict';import {panel} from '${mod}';const p=panel(${JSON.stringify(opts)});const tasks=p.page.ui.children[0].p.tasks;${code}`],
    {env,encoding:'utf8',stdio:'pipe'})

  const step1=`
    import assert from 'node:assert/strict'
    import {main,panel} from '${mod}'
    const now=1700008000000
    let kansoResp=[{id:'k-1',title:'Deploy Ops Pipeline',status:'doing',ref:'K-1',updatedAt:now+10,priority:'high'}]
    let stdinData=[{id:'note-k1',ref:'K-1',title:'Deploy Ops Pipeline',status:'in_progress',project:'Ops'}]
    const cliStub=async(...args)=>{
      if(args[0]==='plugin')return kansoResp
      if(args[0]==='bot'&&args[1]==='list')return {bots:[]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      throw Error('Unexpected: '+args.join(' '))
    }
    const io={runCli:cliStub,readStdin:()=>JSON.stringify(stdinData),log:()=>{},err:()=>{},write:()=>{}}

    // 1. Smallest case: single unassigned Kanso task + verified Ops project (preview --no-save first, then save)
    const prev=await main(['overview','--stdin','--no-save','--en'],io)
    assert.equal(prev.saved,false)
    assert.equal(prev.board.rows.length,1)
    assert.equal(prev.board.rows[0].id,'kanso:k-1')
    assert.equal(prev.board.rows[0].source,'kanso')
    assert.equal(prev.board.rows[0].project,'Ops','Preview must carry verified Ops fallback project')
    assert(prev.board.coverage.includes('Input × 1'))

    const saved1=await main(['overview','--stdin','--en'],io)
    assert.equal(saved1.saved,true)
    assert.equal(saved1.board.rows[0].project,'Ops')
    assert.deepEqual(panel({team:true,en:true}).projects,['Ops'])
    assert.equal(panel({team:true,project:'Ops',en:true}).total,1)

    // Null, empty, and whitespace-only Kanso project fields also accept Ops fallback across repeated refreshes
    for(const emptyProj of [null,'','   ']){
      kansoResp=[{id:'k-1',title:'Deploy Ops Pipeline',status:'doing',ref:'K-1',project:emptyProj,updatedAt:now+20,priority:'high'}]
      const rSame=await main(['overview','--stdin','--en'],io)
      assert.equal(rSame.saved,true)
      assert.equal(rSame.board.rows[0].project,'Ops')
      assert.deepEqual(panel({team:true,en:true}).projects,['Ops'])
    }
  `
  execFileSync(process.execPath,['--input-type=module','-e',step1],{env,encoding:'utf8',stdio:'pipe'})
  readFresh({team:true,en:true},`
    assert.deepEqual(p.projects,['Ops'],'Reopened board keeps Ops as sole project choice')
    assert.equal(p.total,1)
    assert(tasks[0].r.includes('Ops'),'Row displays Ops project')
  `)
  readFresh({team:true,project:'Ops',en:true},`
    assert.equal(p.total,1,'Filtering by Ops returns the sole Ops Kanso task')
  `)

  const step2=`
    import assert from 'node:assert/strict'
    import {main,panel} from '${mod}'
    const now=1700008000000
    let kansoResp=[{id:'k-1',title:'Deploy Ops Pipeline',status:'doing',ref:'K-1',project:'Finance',updatedAt:now+100,priority:'high'}]
    let stdinData=[]
    const cliStub=async(...args)=>{
      if(args[0]==='plugin')return kansoResp
      if(args[0]==='bot'&&args[1]==='list')return {bots:[]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      throw Error('Unexpected: '+args.join(' '))
    }
    const io={runCli:cliStub,readStdin:()=>JSON.stringify(stdinData),log:()=>{},err:()=>{},write:()=>{}}

    // 2. Authoritative Kanso project changes to Finance: moves once with no stale Ops or double-counting
    const rFin=await main(['overview','--en'],io)
    assert.equal(rFin.saved,true)
    assert.equal(rFin.board.rows.length,1)
    assert.equal(rFin.board.rows[0].project,'Finance')
    assert.deepEqual(panel({team:true,en:true}).projects,['Finance'])
    assert.equal(panel({team:true,project:'Finance',en:true}).total,1)
    assert.equal(panel({team:true,project:'Ops',en:true}).total,0)

    // Stale stdin carrying Ops against authoritative Finance: Finance wins, conflict marked without disclosing 'Ops', Input × 0
    stdinData=[{id:'stale-ops',ref:'K-1',title:'Deploy Ops Pipeline',status:'in_progress',project:'Ops'}]
    const rConflictSrc=await main(['overview','--stdin','--no-save','--en'],io)
    assert.equal(rConflictSrc.board.rows[0].project,'Finance','Authoritative Finance must take precedence over stale Ops')
    assert(rConflictSrc.board.failed.includes('Input (conflict × 1)'))
    assert(rConflictSrc.board.coverage.includes('Input × 0'))
    assert(!rConflictSrc.summary.meta.includes('Ops'),'Conflict metadata must not disclose excluded project name')

    // Same-value stdin carrying Finance agrees with zero conflict; matched reference alone does not inflate Input × 1
    stdinData=[{id:'same-fin',ref:'K-1',title:'Deploy Ops Pipeline',status:'in_progress',project:'Finance'}]
    const rSameFin=await main(['overview','--stdin','--no-save','--en'],io)
    assert.equal(rSameFin.board.rows[0].project,'Finance')
    assert.deepEqual(rSameFin.board.failed,[])
    assert(rSameFin.board.coverage.includes('Input × 0'),'Matched ref with no new field must not claim applied')

    // 3. Withdrawn / missing / whitespace-only annotation returns unassigned task to '' (no durable override)
    kansoResp=[{id:'k-1',title:'Deploy Ops Pipeline',status:'doing',ref:'K-1',updatedAt:now+200,priority:'high'}]
    const rWithdrawn=await main(['overview','--en'],io)
    assert.equal(rWithdrawn.saved,true)
    assert.equal(rWithdrawn.board.rows[0].project,'')
    assert.deepEqual(panel({team:true,en:true}).projects,[])

    stdinData=[{id:'blank-proj',ref:'K-1',title:'Deploy Ops Pipeline',status:'in_progress',project:'   '}]
    const rBlank=await main(['overview','--stdin','--no-save','--en'],io)
    assert.equal(rBlank.board.rows[0].project,'')
    assert(rBlank.board.coverage.includes('Input × 0'))

    // 4. Ineligible row (status: 'done'): untouched, Input × 0
    kansoResp=[{id:'k-1',title:'Finished Task',status:'done',ref:'K-1',updatedAt:now+300,priority:'high'}]
    stdinData=[{id:'inelig',ref:'K-1',title:'Finished Task',status:'in_progress',project:'Ops',next:'MUST_NOT_APPLY'}]
    const rDone=await main(['overview','--stdin','--no-save','--en'],io)
    assert.equal(rDone.board.rows[0].project,'')
    assert.equal(rDone.board.rows[0].next,'')
    assert.equal(rDone.board.rows[0].annotated,undefined)
    assert(rDone.board.coverage.includes('Input × 0'),'Ineligible done row must not count as applied')

    // 5. Repeated same-value vs conflicting supplied projects vs invalid type vs ambiguous Kanso ref vs scope disagreement
    kansoResp=[{id:'k-1',title:'Unassigned Task',status:'doing',ref:'K-1',updatedAt:now+400,priority:'high'}]
    // Repeated same-value Ops + extra next -> clean Ops + next
    stdinData=[
      {id:'rep-1',ref:'K-1',title:'Unassigned Task',status:'in_progress',project:'Ops'},
      {id:'rep-2',ref:'K-1',title:'Unassigned Task',status:'in_progress',project:'Ops',next:'Run check'}
    ]
    const rRep=await main(['overview','--stdin','--en'],io)
    assert.equal(rRep.saved,true)
    assert.equal(rRep.board.rows[0].project,'Ops')
    assert.equal(rRep.board.rows[0].next,'Run check')
    assert.deepEqual(rRep.board.failed,[])

    // Conflicting supplied projects (Ops vs Finance) on unassigned task -> do NOT choose arbitrarily, protect prior snapshot
    stdinData=[
      {id:'c-1',ref:'K-1',title:'Unassigned Task',status:'in_progress',project:'Ops'},
      {id:'c-2',ref:'K-1',title:'Unassigned Task',status:'in_progress',project:'Finance'}
    ]
    const rConfProj=await main(['overview','--stdin','--en'],io)
    assert.equal(rConfProj.saved,false,'Conflicting supplied projects must protect populated prior snapshot')
    assert.equal(rConfProj.board.rows[0].project,'','Must not choose arbitrarily between conflicting supplied projects')
    assert(rConfProj.board.failed.includes('Input (conflict × 2)'))
    assert(rConfProj.board.coverage.includes('Input × 0'))
    assert(!rConfProj.summary.meta.includes('Ops')&&!rConfProj.summary.meta.includes('Finance'))

    // Non-string invalid project type -> conflict
    stdinData=[{id:'bad-type',ref:'K-1',title:'Unassigned Task',status:'in_progress',project:42}]
    const rBadType=await main(['overview','--stdin','--no-save','--en'],io)
    assert.equal(rBadType.board.rows[0].project,'')
    assert(rBadType.board.failed.includes('Input (conflict × 1)'))

    // Ambiguous Kanso ref -> conflict, neither row gets Ops
    kansoResp=[
      {id:'k-a',title:'Dup A',status:'doing',ref:'K-DUP',updatedAt:now+410,priority:'high'},
      {id:'k-b',title:'Dup B',status:'doing',ref:'K-DUP',updatedAt:now+420,priority:'med'}
    ]
    stdinData=[{id:'amb-1',ref:'K-DUP',title:'Dup',status:'in_progress',project:'Ops'}]
    const rAmb=await main(['overview','--stdin','--no-save','--en'],io)
    assert(rAmb.board.rows.every(r=>r.project===''))
    assert(rAmb.board.failed.includes('Input (conflict × 1)'))

    // Scope disagreement: --project Ops with stdin carrying Finance -> conflict
    kansoResp=[{id:'k-p',title:'Ops Task',status:'doing',ref:'K-P',project:'Ops',updatedAt:now+430,priority:'high'}]
    stdinData=[{id:'scope-bad',ref:'K-P',title:'Ops Task',status:'in_progress',project:'Finance'}]
    const rScopeBad=await main(['scope','--project','Ops','--stdin','--no-save','--en'],io)
    assert.equal(rScopeBad.board.rows[0].project,'Ops')
    assert(rScopeBad.board.failed.includes('Input (conflict × 1)'))

    // 6. Field-by-field round trip (eligible vs ineligible fields on unassigned Kanso doing & unresolved review)
    kansoResp=[
      {id:'k-do',title:'Source Title Doing',status:'doing',ref:'K-DO',updatedAt:now+500,priority:'med'},
      {id:'k-rv',title:'Source Title Review',status:'review',ref:'K-RV',updatedAt:now+510,priority:'high'}
    ]
    stdinData=[
      {id:'ff-do',ref:'K-DO',title:'MUST_NOT_REPLACE_TITLE',status:'waiting',project:'Ops',owner:'OpsOwner',next:'Verify smoke',evidence:'CI log',outcome:'Waiting on staging',workers:2},
      {id:'ff-rv',ref:'K-RV',title:'MUST_NOT_REPLACE_TITLE',status:'needs_you',project:'Platform',owner:'RevOwner',next:'Sign off',evidence:'Diff checked',outcome:'Needs sign-off',workers:1}
    ]
    const rFields=await main(['overview','--stdin','--en'],io)
    assert.equal(rFields.saved,true)
    const fDo=rFields.board.rows.find(r=>r.id==='kanso:k-do')
    assert.equal(fDo.source,'kanso')
    assert.equal(fDo.title,'Source Title Doing','Ineligible title preserved')
    assert.equal(fDo.status,'in_progress','Ineligible doing lifecycle preserved')
    assert.equal(fDo.project,'Ops','Eligible fallback project preserved')
    assert.equal(fDo.owner,'OpsOwner','Eligible owner preserved')
    assert.equal(fDo.next,'Verify smoke','Eligible next preserved')
    assert.equal(fDo.inputEvidence,'CI log','Eligible inputEvidence preserved')
    assert.equal(fDo.inputOutcome,'Waiting on staging','Eligible inputOutcome preserved')
    assert.equal(fDo.workers,2,'Eligible workers preserved')
    const fRv=rFields.board.rows.find(r=>r.id==='kanso:k-rv')
    assert.equal(fRv.status,'needs_you','Unresolved review accepts verified status')
    assert.equal(fRv.project,'Platform')
  `
  execFileSync(process.execPath,['--input-type=module','-e',step2],{env,encoding:'utf8',stdio:'pipe'})
  readFresh({team:true,en:true},`
    assert.deepEqual(p.projects,['Platform','Ops'])
    const kDo=tasks.find(x=>x.t==='Source Title Doing')
    assert(kDo&&kDo.r.includes('Ops')&&kDo.o.includes('Waiting on staging')&&kDo.n==='Verify smoke')
  `)
})

test('contradictory chat vs bot-workspace pairing never attributes to either bot and inherited-property status keys are skipped cleanly',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-contra-proto-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'

  const body=`
    import assert from 'node:assert/strict'
    import {main,orcaItem,panel,task} from '${mod}'
    const now=1700009000000

    // 1. Inherited-property status keys must throw in orcaItem() and task(), and priority:'toString' must yield 0
    for(const badStatus of ['constructor','toString','__proto__','valueOf','hasOwnProperty']){
      assert.throws(()=>orcaItem({uid:'u-bad',number:99,title:'Bad',status:badStatus,owner:{botId:'b-1'}}),/Invalid Orca item/,'orcaItem must reject '+badStatus)
      assert.throws(()=>task({id:'k-bad',title:'Bad',status:badStatus,ref:'K-B',updatedAt:now}),/Invalid Kanso task/,'task must reject '+badStatus)
    }
    const prioRow=task({id:'k-prio',title:'Proto Priority',status:'doing',ref:'K-P',priority:'toString',updatedAt:now})
    assert.equal(prioRow.priority,0,'Inherited property priority must default to 0, never Function')

    // 2. Contradictory chat vs bot:<id> workspace pairing on a single session entry + healthy vs prototype-status Orca items
    let kansoResp=[
      {id:'k-b1',title:'Bot1 Legit Task',status:'doing',ref:'K-B1',project:'Ops',sessions:[{sessionId:'chat-1',workspaceId:'bot:b-1'}],updatedAt:now+10,priority:'high'},
      {id:'k-b2',title:'Bot2 Legit Task',status:'doing',ref:'K-B2',project:'Ops',sessions:[{workspaceId:'bot:b-2'}],updatedAt:now+10,priority:'high'}
    ]
    let itemsByBot={
      'b-1':[{uid:'u-60',number:60,title:'Healthy Bot1 Native #60',status:'needs_you',owner:{botId:'b-1',name:'BotOne'},updatedAt:now+20}],
      'b-2':[{uid:'u-61',number:61,title:'Healthy Bot2 Native #61',status:'in_progress',owner:{botId:'b-2',name:'BotTwo'},updatedAt:now+20}]
    }
    const cliStub=async(...args)=>{
      if(args[0]==='plugin')return kansoResp
      if(args[0]==='bot'&&args[1]==='list')return {bots:[
        {id:'b-1',name:'BotOne',paused:false},
        {id:'b-2',name:'BotTwo',paused:false}
      ]}
      if(args[0]==='bot'&&args[1]==='chats'){
        const id=args[args.indexOf('--bot')+1]
        return id==='b-1'?{chats:[{id:'chat-1'}]}:{chats:[{id:'chat-2'}]}
      }
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list'){
        const id=args[args.indexOf('--bot')+1]
        return {items:itemsByBot[id]||[],nextCursor:null}
      }
      throw Error('Unexpected: '+args.join(' '))
    }
    const io={runCli:cliStub,log:()=>{},err:()=>{},write:()=>{}}

    // Seed clean populated boards for b-1 and b-2
    const seed1=await main(['scope','--bot','b-1','--en'],io)
    const seed2=await main(['scope','--bot','b-2','--en'],io)
    assert.equal(seed1.saved,true)
    assert.equal(seed2.saved,true)
    assert.equal(seed1.board.rows.length,2)
    assert.equal(seed2.board.rows.length,2)

    // Inject ONE contradictory session entry pairing b-1's chat-1 with bot:b-2 workspace
    kansoResp=[
      {id:'k-contra',title:'Contradictory Cross-Bot Task',status:'doing',ref:'K-X',project:'Ops',sessions:[{sessionId:'chat-1',workspaceId:'bot:b-2'}],updatedAt:now+100,priority:'high'}
    ]
    const rContra1=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rContra1.saved,false,'Contradictory pairing must protect populated b-1 snapshot')
    assert(!rContra1.board.rows.some(r=>r.id==='kanso:k-contra'),'Contradictory pairing must NOT attribute work to b-1')
    assert(rContra1.board.failed.includes('Todo Kanso (invalid links × 1)'))
    assert.equal(rContra1.board.sources.kanso,'partial')
    assert.equal(panel({team:false,key:seed1.board.key,en:true}).total,2,'Prior b-1 rows preserved')

    const rContra2=await main(['scope','--bot','b-2','--en'],io)
    assert.equal(rContra2.saved,false,'Contradictory pairing must protect populated b-2 snapshot')
    assert(!rContra2.board.rows.some(r=>r.id==='kanso:k-contra'),'Contradictory pairing must NOT attribute work to b-2')
    assert(rContra2.board.failed.includes('Todo Kanso (invalid links × 1)'))
    assert.equal(rContra2.board.sources.kanso,'partial')
    assert.equal(panel({team:false,key:seed2.board.key,en:true}).total,2,'Prior b-2 rows preserved')

    // Legitimate independent links (two separate session objects) work cleanly on BOTH bots without conflict
    kansoResp=[
      {id:'k-indep',title:'Independent Multi-Bot Task',status:'doing',ref:'K-I',project:'Ops',sessions:[{sessionId:'chat-1'},{workspaceId:'bot:b-2'}],updatedAt:now+200,priority:'high'},
      {id:'k-agree',title:'Agreeing Provider+Orca Session',status:'doing',ref:'K-A',project:'Ops',sessions:[{sessionId:'codex-uuid-9',orcaSessionId:'chat-1',workspaceId:'bot:b-1'}],updatedAt:now+200,priority:'med'}
    ]
    const rIndep1=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rIndep1.saved,true,'Legitimate independent links save cleanly on b-1')
    assert(rIndep1.board.rows.some(r=>r.id==='kanso:k-indep'))
    assert(rIndep1.board.rows.some(r=>r.id==='kanso:k-agree'))
    assert.deepEqual(rIndep1.board.failed,[])
    const rIndep2=await main(['scope','--bot','b-2','--en'],io)
    assert.equal(rIndep2.saved,true,'Legitimate independent links save cleanly on b-2')
    assert(rIndep2.board.rows.some(r=>r.id==='kanso:k-indep'))
    assert(!rIndep2.board.rows.some(r=>r.id==='kanso:k-agree'))
    assert.deepEqual(rIndep2.board.failed,[])

    // 3. Malformed Orca items with status:'constructor' and status:'toString' are skipped cleanly while healthy #60 renders
    itemsByBot['b-1']=[
      {uid:'u-60',number:60,title:'Healthy Bot1 Native #60',status:'needs_you',owner:{botId:'b-1',name:'BotOne'},updatedAt:now+300},
      {uid:'u-ctor',number:62,title:'Proto Constructor Status',status:'constructor',owner:{botId:'b-1',name:'BotOne'},updatedAt:now+300},
      {uid:'u-tostr',number:63,title:'Proto ToString Status',status:'toString',owner:{botId:'b-1',name:'BotOne'},updatedAt:now+300}
    ]
    const rProto=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rProto.saved,false,'Skipped prototype-status items must protect prior snapshot')
    assert(rProto.board.rows.some(r=>r.id==='orca-item:u-60'),'Healthy native #60 still renders cleanly')
    assert(!rProto.board.rows.some(r=>r.id==='orca-item:u-ctor'||r.id==='orca-item:u-tostr'))
    assert(rProto.board.failed.includes('Orca items (skipped 2)'))
    assert.equal(rProto.board.sources.orcaItems,'partial')
    assert(rProto.summary.meta.includes('Unavailable Orca items (2 skipped)'))
  `
  execFileSync(process.execPath,['--input-type=module','-e',body],{env,encoding:'utf8',stdio:'pipe'})
})

test('cross-view project identity truth table: direct --project, overview, bot, cached (both refresh orders & native scope changes), reopen, transitions and isolation',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-cv-proj-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const readFresh=(opts,code)=>execFileSync(process.execPath,['--input-type=module','-e',
    `import assert from 'node:assert/strict';import {panel} from '${mod}';const p=panel(${JSON.stringify(opts)});const tasks=p.page?p.page.ui.children[0].p.tasks:[];${code}`],
    {env,encoding:'utf8',stdio:'pipe'})

  const phase1=`
    import assert from 'node:assert/strict'
    import {readFileSync} from 'node:fs'
    import {join} from 'node:path'
    import {main,panel} from '${mod}'
    const home=${JSON.stringify(home)}
    const now=1700010000000
    let kansoResp=[]
    let stdinData=[]
    let nativeItemsByBot={'b-1':[],'b-2':[]}
    const cliStub=async(...args)=>{
      if(args[0]==='plugin')return kansoResp
      if(args[0]==='bot'&&args[1]==='list')return {bots:[
        {id:'b-1',name:'OpsBot',paused:false},
        {id:'b-2',name:'FinBot',paused:false}
      ]}
      if(args[0]==='bot'&&args[1]==='chats')return {chats:[{id:'chat-ops-1'}]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[{orcaSessionId:'chat-ops-1',workspaceId:'bot:b-1',state:'working'}]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list'){
        const id=args[args.indexOf('--bot')+1]
        return {items:nativeItemsByBot[id]||[],nextCursor:null}
      }
      throw Error('Unexpected: '+args.join(' '))
    }
    const io={runCli:cliStub,readStdin:()=>JSON.stringify(stdinData),log:()=>{},err:()=>{},write:()=>{}}

    // 1. Blank/null/empty/whitespace source project + verified Ops fallback on direct scope --project Ops --stdin
    for(const emptyProj of [undefined,null,'','   ']){
      kansoResp=[{
        id:'k-blank-1',title:'CV_LIVE_BLANK_KANSO',status:'doing',ref:'CV-K1',
        ...(emptyProj!==undefined?{project:emptyProj}:{}),
        sessions:[{sessionId:'chat-ops-1',workspaceId:'bot:b-1',agent:'codex'}],
        updatedAt:now+10,priority:'high'
      }]
      stdinData=[{
        id:'note-ops-1',ref:'CV-K1',title:'CV_STALE_FALLBACK_TITLE',status:'waiting',
        project:'Ops',outcome:'Waiting on staging check',evidence:'Smoke log',next:'Run smoke'
      }]
      const rDirect=await main(['scope','--project','Ops','--stdin','--en'],io)
      assert.equal(rDirect.saved,true,'Direct --project Ops with blank Kanso project must save cleanly')
      assert.equal(rDirect.board.rows.length,1)
      const row=rDirect.board.rows[0]
      assert.equal(row.id,'kanso:k-blank-1','Direct --project Ops must retain live Kanso ID')
      assert.equal(row.source,'kanso','Direct --project Ops must retain Kanso provenance')
      assert.equal(row.title,'CV_LIVE_BLANK_KANSO','Direct --project Ops must retain live Kanso title')
      assert.equal(row.status,'in_progress','Direct --project Ops must retain live Kanso doing lifecycle')
      assert.equal(row.project,'Ops','Direct --project Ops must assign verified Ops project')
      assert.equal(row.annotated,true)
      assert(row.evidence.includes('codex'),'Promoted Kanso row retains session agent evidence: '+row.evidence)
      assert(rDirect.board.coverage.includes('Kanso × 1'),'Coverage reflects promoted Kanso row: '+rDirect.board.coverage)
      assert(rDirect.board.coverage.includes('Input × 1'))
      assert.deepEqual(rDirect.board.failed,[])
      const figHtml=readFileSync(join(home,rDirect.output.match(/file="([^"]+)"/)[1]),'utf8')
      assert(figHtml.includes('CV_LIVE_BLANK_KANSO')&&!figHtml.includes('CV_STALE_FALLBACK_TITLE'))
    }
    const rOvOps=await main(['overview','--stdin','--en'],io)
    assert.equal(rOvOps.saved,true)
    const rBotOps=await main(['scope','--bot','b-1','--stdin','--en'],io)
    assert.equal(rBotOps.saved,true)
    const pCached1=panel({team:true,cached:true,en:true})
    assert.equal(pCached1.total,1,'Cached overview deduplicates kanso:k-blank-1 across project and bot scopes')

    // Omitting project agrees with --project Ops; explicit blank withdraws without promoting/resurrecting
    stdinData=[{id:'omit-proj',ref:'CV-K1',title:'CV_IGNORED',status:'waiting',next:'Check'}]
    const rOmit=await main(['scope','--project','Ops','--stdin','--no-save','--en'],io)
    assert.equal(rOmit.board.rows.length,1)
    assert.equal(rOmit.board.rows[0].id,'kanso:k-blank-1')
    assert.equal(rOmit.board.rows[0].project,'Ops')

    for(const withdrawn of [null,'','   ']){
      stdinData=[{id:'withdraw-proj',ref:'CV-K1',title:'CV_WITHDRAWN_TITLE',status:'waiting',project:withdrawn}]
      const rWith=await main(['scope','--project','Ops','--stdin','--no-save','--en'],io)
      assert.equal(rWith.board.rows.length,0,'Explicitly blank project must not promote or resurrect Kanso row')
      assert(!JSON.stringify(rWith.summary).includes('CV_WITHDRAWN_TITLE'))
    }

    // 2. Live Kanso moves CV-K1 to authoritative Finance: stale Ops --stdin MUST reject without disclosing Finance or updating Ops timestamp
    const opsKey=panel({team:false,en:true}).scopes.find(s=>s.kind==='project'&&s.name==='Ops').key
    const opsSavedBefore=JSON.parse(readFileSync(join(home,'.agents/intelligent-ui/boards',opsKey+'.json'),'utf8'))
    await new Promise(r=>setTimeout(r,20))
    kansoResp=[{
      id:'k-blank-1',title:'CV_LIVE_FINANCE_TITLE',status:'doing',ref:'CV-K1',project:'Finance',
      sessions:[{sessionId:'chat-ops-1',workspaceId:'bot:b-1',agent:'codex'}],
      updatedAt:now+100,priority:'high'
    }]
    // Refresh Finance first (Order A: Finance@t2 then stale Ops@conflict then Ops@t3 + native bot@t4)
    const rDirFinA=await main(['scope','--project','Finance','--en'],io)
    assert.equal(rDirFinA.saved,true)
    assert.equal(rDirFinA.board.rows.length,1)
    assert.equal(rDirFinA.board.rows[0].project,'Finance')

    // Stale Ops --stdin conflict after Finance@t2 must preserve Ops@t1 timestamp so cached NEVER revives Ops
    await new Promise(r=>setTimeout(r,20))
    stdinData=[{
      id:'stale-ops-resurrect',ref:'CV-K1',title:'CV_STALE_OPS_RESURRECT',status:'waiting',
      project:'Ops',next:'STALE_OPS_NEXT'
    }]
    const rStaleOps=await main(['scope','--project','Ops','--stdin','--en'],io)
    assert.equal(rStaleOps.saved,false,'Conflicting stale Ops annotation must NOT overwrite saved Ops board')
    assert.equal(rStaleOps.board.rows.length,0,'Live Finance task must NEVER be resurrected under Ops')
    assert(rStaleOps.board.failed.includes('Input (conflict × 1)'))
    assert(rStaleOps.board.coverage.includes('Input × 0'))
    const staleFig=readFileSync(join(home,rStaleOps.output.match(/file="([^"]+)"/)[1]),'utf8')
    const stalePayload=JSON.stringify(rStaleOps.summary)+staleFig
    for(const forbidden of ['CV_STALE_OPS_RESURRECT','CV_LIVE_FINANCE_TITLE','Finance','STALE_OPS_NEXT']){
      assert(!stalePayload.includes(forbidden),'Direct Ops conflict output must never disclose or show: '+forbidden)
    }
    const opsSavedAfter=JSON.parse(readFileSync(join(home,'.agents/intelligent-ui/boards',opsKey+'.json'),'utf8'))
    assert.equal(opsSavedAfter.at,opsSavedBefore.at,'Prior Ops board timestamp preserved on conflict')
    const pCachedAfterConflict=panel({team:true,cached:true,en:true})
    assert.deepEqual(pCachedAfterConflict.projects,['Finance'],'Cached overview keeps Finance over older Ops@t1')

    // Native bot scope update at t3 > t2 must NOT revive Ops in cached overview
    await new Promise(r=>setTimeout(r,20))
    nativeItemsByBot['b-1']=[{uid:'u-nat-1',number:91,title:'CV_NATIVE_BOT_91',status:'needs_you',owner:{botId:'b-1',name:'OpsBot'},updatedAt:now+150}]
    const rBotAfterFin=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rBotAfterFin.saved,true)
    const pCachedAfterBot=panel({team:true,cached:true,en:true})
    assert.deepEqual(pCachedAfterBot.projects,['Finance'],'Native bot scope change never revives Ops in cached overview')
    assert.equal(pCachedAfterBot.total,2,'Cached overview holds Finance Kanso + native #91 without duplicating or reviving Ops')

    // Order A completion: refresh Ops at t4 > t3 -> previously saved sole-Ops board clears to 0 rows; cached keeps Finance
    await new Promise(r=>setTimeout(r,20))
    const rDirOpsClear=await main(['scope','--project','Ops','--en'],io)
    assert.equal(rDirOpsClear.saved,true,'Previously saved Ops board clears cleanly when its last task moves to Finance')
    assert.equal(rDirOpsClear.board.rows.length,0)
    const pCachedOrderA=panel({team:true,cached:true,en:true})
    assert.deepEqual(pCachedOrderA.projects,['Finance'],'Order A: cached never revives Ops after Ops clears')

    // 3. Order B (reverse refresh order): move task back to Ops, save Ops@t5, move to Finance, refresh Ops FIRST@t6 (clears), then refresh Finance@t7
    await new Promise(r=>setTimeout(r,20))
    kansoResp=[{id:'k-blank-1',title:'CV_BACK_TO_OPS',status:'doing',ref:'CV-K1',project:'Ops',sessions:[{sessionId:'chat-ops-1',workspaceId:'bot:b-1'}],updatedAt:now+170,priority:'high'}]
    assert.equal((await main(['scope','--project','Ops','--en'],io)).saved,true)
    await new Promise(r=>setTimeout(r,20))
    kansoResp=[{id:'k-blank-1',title:'CV_LIVE_FINANCE_ORDER_B',status:'doing',ref:'CV-K1',project:'Finance',sessions:[{sessionId:'chat-ops-1',workspaceId:'bot:b-1'}],updatedAt:now+180,priority:'high'}]
    const rOrderBOps=await main(['scope','--project','Ops','--en'],io)
    assert.equal(rOrderBOps.saved,true)
    assert.equal(rOrderBOps.board.rows.length,0,'Order B: Ops clears first to 0 rows')
    await new Promise(r=>setTimeout(r,20))
    const rOrderBFin=await main(['scope','--project','Finance','--en'],io)
    assert.equal(rOrderBFin.saved,true)
    assert.equal(rOrderBFin.board.rows.length,1)
    assert.equal(rOrderBFin.board.rows[0].project,'Finance')
    const pCachedOrderB=panel({team:true,cached:true,en:true})
    assert.deepEqual(pCachedOrderB.projects,['Finance'],'Order B: cached converges cleanly to Finance')

    // Clean overview & unknown brand-new project typo still throws
    nativeItemsByBot['b-1']=[]
    const rOvFin=await main(['overview','--en'],io)
    assert.equal(rOvFin.saved,true)
    assert.deepEqual(panel({team:true,en:true}).projects,['Finance'])
    await assert.rejects(()=>main(['scope','--project','NeverExistedTypo','--en'],io),/No matching Kanso project tasks/)

    // 4. Conflicting supplied projects on direct --project Ops --stdin (Ops vs Finance) must NOT arbitrarily apply Ops
    kansoResp=[{id:'k-blank-1',title:'CV_LIVE_BLANK_AGAIN',status:'doing',ref:'CV-K1',updatedAt:now+200,priority:'high'}]
    stdinData=[
      {id:'conf-ops',ref:'CV-K1',title:'T',status:'in_progress',project:'Ops'},
      {id:'conf-fin',ref:'CV-K1',title:'T',status:'in_progress',project:'Finance'}
    ]
    const rConfDirect=await main(['scope','--project','Ops','--stdin','--no-save','--en'],io)
    assert.equal(rConfDirect.board.rows.length,0,'Conflicting Ops vs Finance claims must not arbitrarily promote Ops')
    assert(rConfDirect.board.failed.includes('Input (conflict × 2)'))
    assert(rConfDirect.board.coverage.includes('Input × 0'))

    // 5. Ineligible done blank Kanso task on direct --project Ops --stdin: NOT promoted, NOT resurrected
    kansoResp=[{id:'k-done-1',title:'CV_DONE_BLANK',status:'done',ref:'CV-KD',updatedAt:now+250,priority:'low'}]
    stdinData=[{id:'note-done',ref:'CV-KD',title:'CV_DONE_RESURRECT',status:'in_progress',project:'Ops'}]
    const rDoneDirect=await main(['scope','--project','Ops','--stdin','--no-save','--en'],io)
    assert.equal(rDoneDirect.board.rows.length,0)
    assert(rDoneDirect.board.coverage.includes('Input × 0'))

    // 6. Truly standalone input still works cleanly on direct --project Ops --stdin alongside live Finance Kanso
    kansoResp=[{id:'k-blank-1',title:'CV_LIVE_FINANCE_ORDER_B',status:'doing',ref:'CV-K1',project:'Finance',updatedAt:now+300,priority:'high'}]
    stdinData=[{id:'stand-1',ref:'PR-404',title:'CV_TRULY_STANDALONE_OPS',status:'needs_you',project:'Ops',next:'Review PR 404'}]
    const rStand=await main(['scope','--project','Ops','--stdin','--en'],io)
    assert.equal(rStand.saved,true)
    assert.equal(rStand.board.rows.length,1)
    assert.equal(rStand.board.rows[0].source,'input')
    assert.equal(rStand.board.rows[0].title,'CV_TRULY_STANDALONE_OPS')

    // 7. Out-of-scope Kanso task referenced in scope --bot b-1 --stdin must NOT resurrect as standalone input on b-1
    kansoResp=[{id:'k-other-b2',title:'CV_OTHER_BOT_KANSO',status:'doing',ref:'CV-B2',project:'Finance',sessions:[{workspaceId:'bot:b-2'}],updatedAt:now+350,priority:'high'}]
    stdinData=[{id:'stale-b1-note',ref:'CV-B2',title:'CV_STALE_B1_RESURRECT',status:'waiting'}]
    const rCrossBotStdin=await main(['scope','--bot','b-1','--stdin','--no-save','--en'],io)
    assert(!rCrossBotStdin.board.rows.some(r=>r.title==='CV_STALE_B1_RESURRECT'||r.id==='kanso:k-other-b2'))
    assert(rCrossBotStdin.board.failed.includes('Input (conflict × 1)'))

    // 8. Local completion + undo stays consistent across overview, direct project scope, and cached views
    const ovCheck=panel({team:true,en:true})
    const finCheck=panel({team:false,key:rOrderBFin.board.key,en:true})
    assert.equal(ovCheck.checks[1].task,finCheck.checks[1].task,'Same task hash across overview and direct project scope')
    panel({team:true,action:'complete',task:ovCheck.checks[1].task,value:true,rev:ovCheck.completionRev})
    assert.equal(panel({team:true,en:true}).checks[1].checked,true)
    assert.equal(panel({team:false,key:rOrderBFin.board.key,en:true}).checks[1].checked,true)
    assert.equal(Object.values(panel({team:true,cached:true,en:true}).checks).find(c=>c.task===ovCheck.checks[1].task)?.checked,true)
    const revDone=panel({team:true,en:true}).completionRev
    panel({team:true,action:'complete',task:ovCheck.checks[1].task,value:false,rev:revDone})
    assert.equal(panel({team:true,en:true}).checks[1].checked,false)

    // 9. Kanso opt-out: direct --project Ops --stdin never queries Kanso and accepts standalone input cleanly
    let kansoCallsAfterOptOut=0
    await main(['configure','kanso','off'],{log:()=>{}})
    const optOutIo={
      runCli:async(...args)=>{if(args[0]==='plugin'){kansoCallsAfterOptOut++;throw Error('Must not call Kanso')}return cliStub(...args)},
      readStdin:()=>JSON.stringify([{id:'optout-ops',ref:'PR-505',title:'CV_OPTOUT_STANDALONE',status:'needs_you',project:'Ops'}]),
      log:()=>{},err:()=>{},write:()=>{}
    }
    const rOptOut=await main(['scope','--project','Ops','--stdin','--no-save','--en'],optOutIo)
    assert.equal(kansoCallsAfterOptOut,0,'Kanso opt-out must never query todos.list')
    assert.equal(rOptOut.board.sources.kanso,'off')
    assert.equal(rOptOut.board.rows[0].title,'CV_OPTOUT_STANDALONE')
    await main(['configure','kanso','on'],{log:()=>{}})
  `
  execFileSync(process.execPath,['--input-type=module','-e',phase1],{env,encoding:'utf8',stdio:'pipe'})
  readFresh({team:true,en:true},`
    assert.deepEqual(p.projects,['Finance'])
    assert.equal(p.total,1)
    assert(tasks[0].t==='CV_LIVE_FINANCE_ORDER_B')
  `)
})

test('closed Orca chat & S1 fail-closed truth table: bot chats --all, active->closed->reopened, sole fresh-process query, 0/1/multi valid links, older-CLI fallback and incomplete chats',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-cv-chats-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const readFresh=(opts,code)=>execFileSync(process.execPath,['--input-type=module','-e',
    `import assert from 'node:assert/strict';import {panel} from '${mod}';const p=panel(${JSON.stringify(opts)});const tasks=p.page?p.page.ui.children[0].p.tasks:[];${code}`],
    {env,encoding:'utf8',stdio:'pipe'})

  const body=`
    import assert from 'node:assert/strict'
    import {readFileSync} from 'node:fs'
    import {join} from 'node:path'
    import {main,panel} from '${mod}'
    const home=${JSON.stringify(home)}
    const now=1700011000000
    const seenChatCalls=[]
    let chatMode='modern'
    let agentsResp=[{orcaSessionId:'open-chat-1',workspaceId:'bot:b-1',state:'working'}]
    let kansoResp=[
      {id:'k-open-only',title:'CV_OPEN_CHAT_ONLY',status:'doing',ref:'CH-1',project:'Ops',sessions:[{sessionId:'open-chat-1'}],updatedAt:now+10,priority:'high'},
      {id:'k-closed-ws',title:'CV_CLOSED_CHAT_WITH_WS',status:'doing',ref:'CH-2',project:'Ops',sessions:[{sessionId:'closed-chat-1',workspaceId:'bot:b-1',agent:'codex'}],updatedAt:now+20,priority:'high'},
      {id:'k-closed-only',title:'CV_CLOSED_CHAT_ONLY',status:'doing',ref:'CH-3',project:'Ops',sessions:[{sessionId:'closed-chat-1'}],updatedAt:now+30,priority:'med'},
      {id:'k-prov-orca-ws',title:'CV_PROVIDER_PLUS_CLOSED_ORCA_WS',status:'doing',ref:'CH-4',project:'Ops',sessions:[{sessionId:'codex-cli-uuid-77',orcaSessionId:'closed-chat-1',workspaceId:'bot:b-1'}],updatedAt:now+40,priority:'med'},
      {id:'k-ws-only',title:'CV_WORKSPACE_ONLY_B1',status:'doing',ref:'CH-5',project:'Ops',sessions:[{workspaceId:'bot:b-1'}],updatedAt:now+45,priority:'med'},
      {id:'k-other-bot',title:'CV_HEALTHY_OTHER_BOT',status:'doing',ref:'CH-6',project:'Fin',sessions:[{workspaceId:'bot:b-2'}],updatedAt:now+50,priority:'low'}
    ]
    const cliStub=async(...args)=>{
      if(args[0]==='plugin')return kansoResp
      if(args[0]==='bot'&&args[1]==='list')return {bots:[
        {id:'b-1',name:'BotOne',paused:false},
        {id:'b-2',name:'BotTwo',paused:false}
      ]}
      if(args[0]==='bot'&&args[1]==='chats'){
        seenChatCalls.push(args.join(' '))
        const id=args[args.indexOf('--bot')+1]
        const hasAll=args.includes('--all')
        if(chatMode==='older-cli'){
          if(hasAll)throw Object.assign(Error('unknown flag: --all'),{stderr:'unknown flag: --all'})
          return id==='b-1'?{chats:[{id:'open-chat-1'}]}:{chats:[{id:'open-chat-2'}]}
        }
        if(chatMode==='denied')throw Object.assign(Error('permission_denied'),{stderr:'permission_denied'})
        if(chatMode==='truncated')return {chats:[{id:'open-chat-1'}],truncated:true}
        if(chatMode==='malformed')return {chats:[null,{id:'open-chat-1'}]}
        if(id==='b-1'){
          return {chats:hasAll
            ?[{id:'open-chat-1',title:'SECRET_OPEN_TITLE'},{id:'closed-chat-1',closed:true,title:'SECRET_CLOSED_TITLE',lastMessage:'SECRET_CLOSED_BODY'}]
            :[{id:'open-chat-1',title:'SECRET_OPEN_TITLE'}]}
        }
        return {chats:hasAll?[{id:'open-chat-2'},{id:'closed-chat-2',closed:true}]:[{id:'open-chat-2'}]}
      }
      if(args[0]==='agent'&&args[1]==='list')return {agents:agentsResp}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list'){
        const id=args[args.indexOf('--bot')+1]
        return id==='b-1'
          ?{items:[{uid:'u-70',number:70,title:'CV_NATIVE_B1_70',status:'needs_you',owner:{botId:'b-1',name:'BotOne'},updatedAt:now+100}],nextCursor:null}
          :{items:[{uid:'u-71',number:71,title:'CV_NATIVE_B2_71',status:'in_progress',owner:{botId:'b-2',name:'BotTwo'},updatedAt:now+100}],nextCursor:null}
      }
      throw Error('Unexpected: '+args.join(' '))
    }
    const io={runCli:cliStub,log:()=>{},err:()=>{},write:()=>{}}

    // 1. Modern Orca CLI: bot chats --all matches open-only, closed+ws, closed-only, provider+closed-orca+ws, and workspace-only; zero chat text leaked
    const rModern=await main(['scope','--bot','b-1','--en'],io)
    assert(seenChatCalls.some(c=>c.includes('--all')),'Must call bot chats with --all to include closed chats')
    assert.equal(rModern.saved,true,'Modern closed-chat scan must save cleanly')
    assert.deepEqual(rModern.board.failed,[])
    assert.equal(rModern.board.sources.kanso,'ok')
    const ids1=rModern.board.rows.map(r=>r.id)
    for(const must of ['orca-item:u-70','kanso:k-open-only','kanso:k-closed-ws','kanso:k-closed-only','kanso:k-prov-orca-ws','kanso:k-ws-only']){
      assert(ids1.includes(must),'Missing expected row on b-1: '+must)
    }
    assert(!ids1.includes('kanso:k-other-bot'),'Unrelated bot task must stay excluded')
    const figModern=readFileSync(join(home,rModern.output.match(/file="([^"]+)"/)[1]),'utf8')
    const payModern=JSON.stringify(rModern)+figModern
    for(const secret of ['SECRET_OPEN_TITLE','SECRET_CLOSED_TITLE','SECRET_CLOSED_BODY','CV_HEALTHY_OTHER_BOT']){
      assert(!payModern.includes(secret),'Must never leak chat bodies or unrelated tasks: '+secret)
    }
    const b1Key=rModern.board.key
    assert.equal(panel({team:false,key:b1Key,en:true}).total,6,'Sidebar matches refreshed chat 1:1')

    // 2. Older CLI without --all: open+ws and workspace-only work cleanly; unverified closed+ws fails safe with Bot chats (active only) and protects prior snapshot
    chatMode='older-cli'
    const rOlderMixed=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rOlderMixed.saved,false,'Older CLI without --all must protect populated snapshot when closed chat IDs cannot be verified')
    assert(!rOlderMixed.board.rows.some(r=>r.id==='kanso:k-closed-ws'),'Older CLI must not blindly credit unverified closed chat IDs')
    assert(rOlderMixed.board.rows.some(r=>r.id==='kanso:k-open-only'))
    assert(rOlderMixed.board.rows.some(r=>r.id==='kanso:k-ws-only'))
    assert(rOlderMixed.board.failed.includes('Bot chats (active only)'),'Older CLI reports active-only chat gap: '+rOlderMixed.board.failed)
    assert(rOlderMixed.summary.meta.includes('Unavailable Bot chats (closed hidden)'),'EN meta localizes active-only gap: '+rOlderMixed.summary.meta)
    const rOlderZh=await main(['scope','--bot','b-1','--no-save'],io)
    assert(rOlderZh.summary.meta.includes('未核实 Bot 会话（未含已关闭）'),'ZH meta localizes active-only gap: '+rOlderZh.summary.meta)
    // On older CLI with ONLY open chats + workspace-only tasks, scan saves cleanly with zero warnings
    const savedKanso=kansoResp
    kansoResp=[
      {id:'k-open-ws',title:'CV_OPEN_WS',status:'doing',ref:'CH-O1',project:'Ops',sessions:[{sessionId:'open-chat-1',workspaceId:'bot:b-1'}],updatedAt:now+60,priority:'high'},
      {id:'k-ws-only',title:'CV_WORKSPACE_ONLY_B1',status:'doing',ref:'CH-5',project:'Ops',sessions:[{workspaceId:'bot:b-1'}],updatedAt:now+60,priority:'med'}
    ]
    const rOlderClean=await main(['scope','--bot','b-1','--no-save','--en'],io)
    assert.deepEqual(rOlderClean.board.failed,[],'Older CLI with only open/workspace tasks has zero warnings')
    assert.equal(rOlderClean.board.rows.length,3)
    kansoResp=savedKanso

    // 3. Denied / truncated / malformed bot chats: protects populated 6-row snapshot and never credits unverified closed+ws
    for(const badMode of ['denied','truncated','malformed']){
      chatMode=badMode
      const rBad=await main(['scope','--bot','b-1','--en'],io)
      assert.equal(rBad.saved,false,'Incomplete bot chats ('+badMode+') must protect populated snapshot')
      assert(rBad.board.rows.some(r=>r.id==='kanso:k-ws-only'),'Workspace-only row still renders in preview under '+badMode)
      assert(rBad.board.rows.some(r=>r.id==='orca-item:u-70'))
      assert(!rBad.board.rows.some(r=>r.id==='kanso:k-closed-ws'),'Unverified closed chat not credited under '+badMode)
      assert.equal(rBad.board.sources.kanso,'partial')
      assert.equal(panel({team:false,key:b1Key,en:true}).total,6,'Prior 6-row snapshot preserved after '+badMode)
    }

    // 4. Supplementary S1: contradictory {sessionId:'chat-a', workspaceId:'bot:b-2'} across active -> closed -> reopened, BOTH bot orders, and 0/1/multi valid links
    chatMode='modern'
    const seedB2=await main(['scope','--bot','b-2','--en'],io)
    assert.equal(seedB2.saved,true)
    const b2Key=seedB2.board.key
    const b2BaselineCount=panel({team:false,key:b2Key,en:true}).total

    for(const phase of ['active','closed','reopened']){
      const chatId=phase==='closed'?'closed-chat-1':'open-chat-1'
      agentsResp=phase==='closed'?[]:[{orcaSessionId:chatId,workspaceId:'bot:b-1',state:'working'}]
      kansoResp=[
        {id:'k-s1-zero',title:'S1_ZERO_VALID_'+phase,status:'doing',ref:'S1-0',project:'Ops',
          sessions:[{sessionId:chatId,workspaceId:'bot:b-2'}],updatedAt:now+200,priority:'high'}
      ]
      // Test b-2 FIRST, then b-1, AND b-1 FIRST, then b-2
      for(const order of [['b-2','b-1'],['b-1','b-2']]){
        for(const targetBot of order){
          const r=await main(['scope','--bot',targetBot,'--en'],io)
          assert.equal(r.saved,false,'S1 ('+phase+' / '+targetBot+') must protect populated prior snapshot')
          assert(!r.board.rows.some(row=>row.id==='kanso:k-s1-zero'),'S1 ('+phase+' / '+targetBot+') must NEVER attribute contradictory task')
          assert(r.board.failed.includes('Todo Kanso (invalid links × 1)'),'S1 ('+phase+' / '+targetBot+') must record invalid link: '+r.board.failed)
          assert.equal(r.board.sources.kanso,'partial')
        }
      }
      assert.equal(panel({team:false,key:b2Key,en:true}).total,b2BaselineCount,'Prior b-2 snapshot preserved across '+phase)
    }

    // S1 with 1 and multiple other valid matching links on b-2 alongside 1 contradictory closed-chat link from b-1
    agentsResp=[]
    for(const [label,extraSessions] of [
      ['1 valid ws link',[{workspaceId:'bot:b-2'}]],
      ['multiple valid links',[{sessionId:'open-chat-2',workspaceId:'bot:b-2'},{sessionId:'closed-chat-2',workspaceId:'bot:b-2'}]]
    ]){
      kansoResp=[{
        id:'k-s1-mix',title:'S1_MIXED_'+label,status:'doing',ref:'S1-M',project:'Ops',
        sessions:[{sessionId:'closed-chat-1',workspaceId:'bot:b-2'},...extraSessions],
        updatedAt:now+250,priority:'high'
      }]
      const rMix=await main(['scope','--bot','b-2','--en'],io)
      assert.equal(rMix.saved,false,'S1 ('+label+') must still protect populated b-2 snapshot due to invalid link')
      assert(rMix.board.rows.some(row=>row.id==='kanso:k-s1-mix'),'Valid link keeps row visible in preview for '+label)
      assert(rMix.board.failed.includes('Todo Kanso (invalid links × 1)'))
      assert.equal(rMix.board.sources.kanso,'partial')
    }

    // 5. Legitimate independent links with closed chat on b-1 + workspace on b-2 save cleanly on BOTH bots
    kansoResp=[
      {id:'k-indep-closed',title:'CV_INDEP_CLOSED',status:'doing',ref:'CI-1',project:'Ops',sessions:[{sessionId:'closed-chat-1'},{workspaceId:'bot:b-2'}],updatedAt:now+300,priority:'high'}
    ]
    const rInd1=await main(['scope','--bot','b-1','--en'],io)
    const rInd2=await main(['scope','--bot','b-2','--en'],io)
    assert.equal(rInd1.saved,true)
    assert.equal(rInd2.saved,true)
    assert(rInd1.board.rows.some(r=>r.id==='kanso:k-indep-closed'))
    assert(rInd2.board.rows.some(r=>r.id==='kanso:k-indep-closed'))
  `
  execFileSync(process.execPath,['--input-type=module','-e',body],{env,encoding:'utf8',stdio:'pipe'})

  // 6. S1 SOLE FRESH-PROCESS QUERY on b-2 (empty agents, closed chat on b-1 paired with bot:b-2, ZERO scan of b-1!)
  const soleFresh=`
    import assert from 'node:assert/strict'
    import {main} from '${mod}'
    const chatQueries=[]
    const io={
      runCli:async(...args)=>{
        if(args[0]==='plugin')return [{
          id:'k-s1-sole',title:'S1_SOLE_CLOSED_CROSS_BOT',status:'doing',ref:'S1-SOLO',project:'Ops',
          sessions:[{sessionId:'closed-chat-a',workspaceId:'bot:b-2'}],updatedAt:1700012000000,priority:'high'
        }]
        if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'BotOne',paused:false},{id:'b-2',name:'BotTwo',paused:false}]}
        if(args[0]==='bot'&&args[1]==='chats'){
          const id=args[args.indexOf('--bot')+1]
          chatQueries.push(id)
          assert.equal(id,'b-2','Sole b-2 query must NEVER scan b-1 chats')
          assert(args.includes('--all'))
          return {chats:[{id:'open-chat-2'},{id:'closed-chat-2',closed:true}]}
        }
        if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
        if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
        if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[{uid:'u-71',number:71,title:'CV_NATIVE_B2_71',status:'in_progress',owner:{botId:'b-2',name:'BotTwo'},updatedAt:1700012000000}],nextCursor:null}
        throw Error('Unexpected: '+args.join(' '))
      },
      log:()=>{},err:()=>{},write:()=>{}
    }
    const r=await main(['scope','--bot','b-2','--en'],io)
    assert.deepEqual(chatQueries,['b-2'],'Only b-2 chats queried')
    assert.equal(r.saved,false,'Sole fresh-process b-2 query protects prior b-2 snapshot')
    assert(!r.board.rows.some(row=>row.id==='kanso:k-s1-sole'),'Closed chat of b-1 paired with bot:b-2 must NEVER be laundered into b-2')
    assert(r.board.failed.includes('Todo Kanso (invalid links × 1)'))
    assert.equal(r.board.sources.kanso,'partial')
  `
  execFileSync(process.execPath,['--input-type=module','-e',soleFresh],{env,encoding:'utf8',stdio:'pipe'})

  readFresh({team:false,en:true},`
    assert(tasks.some(x=>x.t==='CV_INDEP_CLOSED'))
    assert.equal(p.partial,false)
  `)
})

test('real subprocess CLI binds --environment local, strips pairing env, handles ENOENT and real timeout kills',async t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-subproc-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  const {cli}=await import('../intelligent-ui/scripts/orca-boards.mjs')
  const prevCmd=process.env.ORCA_CLI_COMMAND
  const prevTimeout=process.env.ORCA_CLI_TIMEOUT_MS
  const prevEnv=process.env.ORCA_ENVIRONMENT
  const prevPair=process.env.ORCA_PAIRING_CODE
  t.after(()=>{
    for(const [k,v] of [['ORCA_CLI_COMMAND',prevCmd],['ORCA_CLI_TIMEOUT_MS',prevTimeout],['ORCA_ENVIRONMENT',prevEnv],['ORCA_PAIRING_CODE',prevPair]]){
      if(v===undefined)delete process.env[k]
      else process.env[k]=v
    }
  })
  // 1. Unavailable binary
  process.env.ORCA_CLI_COMMAND=join(home,'does-not-exist-orca')
  await assert.rejects(()=>cli('bot','item','list'),err=>err.code==='ENOENT')
  // 2. Real subprocess verifies --environment local --json and cleaned env even if parent had pairing vars
  process.env.ORCA_CLI_COMMAND=process.execPath
  process.env.ORCA_ENVIRONMENT='remote-inherited'
  process.env.ORCA_PAIRING_CODE='orca://pair?code=inherited'
  process.env.ORCA_CLI_TIMEOUT_MS='5000'
  const echoScript='console.log(JSON.stringify({ok:true,result:{argv:process.argv.slice(1),env:process.env.ORCA_ENVIRONMENT,pair:process.env.ORCA_PAIRING_CODE??null}}))'
  const res=await cli('-e',echoScript,'--','bot','item','list')
  assert.deepEqual(res.argv,['bot','item','list','--environment','local','--json'])
  assert.equal(res.env,'local')
  assert.equal(res.pair,null)
  // 3. Real timeout: node script accepts production flags after -- and sleeps longer than timeout
  process.env.ORCA_CLI_TIMEOUT_MS='200'
  const started=Date.now()
  await assert.rejects(
    ()=>cli('-e','setTimeout(()=>{},10000)','--','bot','item','list'),
    err=>err.killed===true&&(Date.now()-started)>=150
  )
})

test('inline board figure pins requested locale regardless of bot name while preserving non-board render.mjs defaults',t=>{
  runIsolated(t,`
    await main(['configure','kanso','off'],{log:()=>{}})
    const bots=[
      {id:'bot-zh',name:'测试助手',paused:false},
      {id:'bot-en',name:'AlphaBot',paused:false}
    ]
    const fakeCli=async(...args)=>{
      if(args[0]==='bot'&&args[1]==='list')return {bots}
      if(args[0]==='bot'&&args[1]==='chats')return {chats:[]}
      if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list'){
        const id=args[args.indexOf('--bot')+1]
        if(id==='bot-zh')return {items:[{uid:'u-zh',number:15,title:'Check EN controls on ZH bot',status:'needs_you',owner:{botId:'bot-zh',name:'测试助手'},updatedAt:200}]}
        if(id==='bot-en')return {items:[{uid:'u-en',number:16,title:'核对英文机器人中文界面',status:'in_progress',owner:{botId:'bot-en',name:'AlphaBot'},updatedAt:200}]}
      }
      throw Error('Unexpected: '+args.join(' '))
    }
    const io={runCli:fakeCli,log:()=>{},err:()=>{},write:()=>{}}
    // 1. Complete English scan of Chinese-named bot -> MUST pin lang="en" and mount(..., true)
    const enOnZhBot=await main(['scope','--bot','bot-zh','--en','--no-save'],io)
    const enFile=enOnZhBot.output.match(/file="([^"]+)"/)[1]
    const enHtml=readFileSync(join(home,enFile),'utf8')
    assert(enHtml.startsWith('<!doctype html><html lang="en">'),'EN scan of ZH-named bot must pin html lang=en')
    assert(enHtml.endsWith(',undefined,false,undefined,true)\\n</script></html>'),'EN scan of ZH-named bot must mount with en=true')
    // 2. Complete Chinese scan of ASCII-named bot -> MUST pin lang="zh-CN" and mount(..., false)
    const zhOnEnBot=await main(['scope','--bot','bot-en','--no-save'],io)
    const zhFile=zhOnEnBot.output.match(/file="([^"]+)"/)[1]
    const zhHtml=readFileSync(join(home,zhFile),'utf8')
    assert(zhHtml.startsWith('<!doctype html><html lang="zh-CN">'),'ZH scan of ASCII-named bot must pin html lang=zh-CN')
    assert(zhHtml.endsWith(',undefined,false,undefined,false)\\n</script></html>'),'ZH scan of ASCII-named bot must mount with en=false')
  `)
  // 3. Usual non-board render.mjs behavior (without --lang) stays unchanged
  const scratch=mkdtempSync(join(tmpdir(),'render-locale-'))
  t.after(()=>rmSync(scratch,{recursive:true,force:true}))
  const runRender=(jsx,extra=[])=>execFileSync(process.execPath,['intelligent-ui/scripts/render.mjs','--reply','--compact',...extra],
    {input:'~~~ui\n'+jsx+'\n~~~',encoding:'utf8',stdio:'pipe',env:{...process.env,ORCA_CHAT_SCRATCH_DIR:scratch}})
  const enOut=runRender('<UI title="English Chart"><Text>Ok</Text></UI>')
  assert(readFileSync(join(scratch,enOut.match(/file="([^"]+)"/)[1]),'utf8').startsWith('<!doctype html><html lang="en">'))
  const zhOut=runRender('<UI title="中文图表"><Text>好</Text></UI>')
  assert(readFileSync(join(scratch,zhOut.match(/file="([^"]+)"/)[1]),'utf8').startsWith('<!doctype html><html lang="zh-CN">'))
  assert.throws(()=>runRender('<UI title="Test"><Text>Ok</Text></UI>',['--lang','fr']))
})

test('Blocker 1: native-only bot refresh with Kanso off advances populated saved snapshots across chat inventory gaps while keeping activity warnings and protecting incomplete task sources',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-b1-native-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const readFresh=(opts,code)=>execFileSync(process.execPath,['--input-type=module','-e',
    `import assert from 'node:assert/strict';import {panel} from '${mod}';const p=panel(${JSON.stringify(opts)});const tasks=p.page?p.page.ui.children[0].p.tasks:[];${code}`],
    {env,encoding:'utf8',stdio:'pipe'})

  const body=`
    import assert from 'node:assert/strict'
    import {main,panel} from '${mod}'
    const now=1700030000000
    let chatMode='ok'
    let itemMode='ok'
    let kansoResp=[]
    let itemsResp=[
      {uid:'u-101',number:101,title:'B1_ITEM_101_INITIAL',status:'needs_you',owner:{botId:'b-1',name:'BotOne'},updatedAt:now+10},
      {uid:'u-102',number:102,title:'B1_ITEM_102_TO_CLOSE',status:'in_progress',owner:{botId:'b-1',name:'BotOne'},updatedAt:now+20}
    ]
    let stdinData=[]
    const cliStub=async(...args)=>{
      if(args[0]==='plugin')return kansoResp
      if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'BotOne',paused:false},{id:'b-2',name:'BotTwo',paused:false}]}
      if(args[0]==='bot'&&args[1]==='chats'){
        if(chatMode==='truncated')return {chats:[{id:'c-1'}],truncated:true}
        if(chatMode==='denied')throw Object.assign(Error('permission_denied'),{stderr:'permission_denied'})
        if(chatMode==='malformed-entry')return {chats:[null,{id:'c-1'}]}
        if(chatMode==='malformed-container')return {chats:null}
        return {chats:[{id:'c-1'}]}
      }
      if(args[0]==='agent'&&args[1]==='list')return {agents:[{orcaSessionId:'c-1',workspaceId:'bot:b-1',state:'working'}]}
      if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
      if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list'){
        if(itemMode==='truncated')return {items:itemsResp,nextCursor:'next-page-stuck',truncated:true}
        if(itemMode==='denied')throw Object.assign(Error('permission_denied'),{stderr:'permission_denied'})
        if(itemMode==='unsupported')throw Object.assign(Error('unknown subcommand: item'),{stderr:'unknown subcommand: item'})
        if(itemMode==='skipped')return {items:[...itemsResp,{uid:'u-bad',number:199,title:'Bad',status:'constructor',owner:{botId:'b-1',name:'BotOne'},updatedAt:now+30}],nextCursor:null}
        return {items:itemsResp,nextCursor:null}
      }
      throw Error('Unexpected: '+args.join(' '))
    }
    const io={runCli:cliStub,readStdin:()=>JSON.stringify(stdinData),log:()=>{},err:()=>{},write:()=>{}}

    // Disable Kanso; seed populated native-only bot board
    await main(['configure','kanso','off'],{log:()=>{}})
    const seed=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(seed.saved,true)
    assert.equal(seed.board.rows.length,2)
    const botKey=seed.board.key

    // 1. Refresh with changed statuses, removed #102, added #103 across ALL chat inventory gaps
    const modes=[
      ['truncated','Bot chats (limit)','Unavailable Bot chats (limit)','未核实 Bot 会话（已达上限）'],
      ['denied','Bot chats','Unavailable Bot chats','未核实 Bot 会话'],
      ['malformed-entry','Bot chats (invalid × 1)','Unavailable Bot chats (1 invalid)','未核实 Bot 会话（1 项无效）'],
      ['malformed-container','Bot chats','Unavailable Bot chats','未核实 Bot 会话']
    ]
    let step=0
    for(const [mode,failTag,enMeta,zhMeta] of modes){
      step++
      chatMode=mode
      itemsResp=[
        {uid:'u-101',number:101,title:'B1_ITEM_101_UPDATED_'+step,status:'in_progress',owner:{botId:'b-1',name:'BotOne'},updatedAt:now+100*step},
        {uid:'u-103',number:103,title:'B1_ITEM_103_ADDED_'+step,status:'waiting',owner:{botId:'b-1',name:'BotOne'},updatedAt:now+100*step+1}
      ]
      const r=await main(['scope','--bot','b-1','--en'],io)
      assert.equal(r.saved,true,'Native-only refresh with Kanso off must advance saved board under chat gap: '+mode)
      assert.equal(r.board.sources.kanso,'off')
      assert.equal(r.board.sources.orcaItems,'ok')
      assert(r.board.failed.includes(failTag),'Activity warning preserved for '+mode+': '+r.board.failed)
      assert(r.summary.meta.includes(enMeta),'EN activity warning visible for '+mode+': '+r.summary.meta)
      const p=panel({team:false,key:botKey,en:true})
      assert.equal(p.total,2,'Reopened sidebar has 2 updated native items after '+mode)
      assert.equal(p.partial,true,'Partial flag stays true so incomplete chat activity is never promoted as complete')
      const titles=p.page.ui.children[0].p.tasks.map(x=>x.t)
      assert(titles.includes('B1_ITEM_101_UPDATED_'+step))
      assert(titles.includes('B1_ITEM_103_ADDED_'+step))
      assert(!titles.includes('B1_ITEM_102_TO_CLOSE'))
      const rZh=await main(['scope','--bot','b-1','--no-save'],io)
      assert(rZh.summary.meta.includes(zhMeta),'ZH activity warning visible for '+mode+': '+rZh.summary.meta)
    }

    // 2. --no-save still never overwrites disk even under native-only + truncated chat list
    chatMode='truncated'
    itemsResp=[{uid:'u-nosave',number:109,title:'B1_NOSAVE_ONLY',status:'needs_you',owner:{botId:'b-1',name:'BotOne'},updatedAt:now+900}]
    const rNoSave=await main(['scope','--bot','b-1','--no-save','--en'],io)
    assert.equal(rNoSave.saved,false)
    assert(!panel({team:false,key:botKey,en:true}).page.ui.children[0].p.tasks.some(x=>x.t==='B1_NOSAVE_ONLY'))

    // 3. Genuine task-source failures with Kanso off MUST STILL protect populated snapshot
    itemsResp=[{uid:'u-101',number:101,title:'B1_SHOULD_NOT_OVERWRITE',status:'needs_you',owner:{botId:'b-1',name:'BotOne'},updatedAt:now+1000}]
    for(const badItemMode of ['truncated','skipped','denied','unsupported']){
      itemMode=badItemMode
      if(badItemMode==='denied'||badItemMode==='unsupported'){
        await assert.rejects(()=>main(['scope','--bot','b-1','--en'],io))
      }else{
        const rBad=await main(['scope','--bot','b-1','--en'],io)
        assert.equal(rBad.saved,false,'Incomplete native items ('+badItemMode+') must protect prior snapshot')
        assert.equal(rBad.board.sources.orcaItems,'partial')
      }
      const pAfterBad=panel({team:false,key:botKey,en:true})
      assert(pAfterBad.page.ui.children[0].p.tasks.some(x=>x.t==='B1_ITEM_101_UPDATED_4'),'Prior snapshot preserved after '+badItemMode)
    }
    itemMode='ok'
    // Stdin conflict with Kanso off + truncated chat list MUST STILL protect populated snapshot
    stdinData=[{id:'orca-item:u-missing',title:'Bad Stdin',status:'needs_you'}]
    const rConf=await main(['scope','--bot','b-1','--stdin','--en'],io)
    assert.equal(rConf.saved,false,'Stdin conflict must protect prior snapshot even with Kanso off')
    assert(rConf.board.failed.includes('Input (conflict × 1)'))

    // 4. Complete empty native-only result (all items closed) advances cleanly even with truncated chat list
    itemsResp=[]
    const rEmpty=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rEmpty.saved,true,'Complete empty native-only read advances populated snapshot when Kanso is off')
    assert.equal(panel({team:false,key:botKey,en:true}).total,0)

    // 5. Re-enable Kanso: mixed board with Kanso ON + truncated chat list MUST STILL protect populated mixed snapshot!
    await main(['configure','kanso','on'],{log:()=>{}})
    chatMode='ok'
    kansoResp=[{id:'k-mix-1',title:'B1_KANSO_ROW',status:'doing',ref:'KM-1',project:'Ops',sessions:[{sessionId:'c-1',workspaceId:'bot:b-1'}],updatedAt:now+1500,priority:'high'}]
    itemsResp=[{uid:'u-105',number:105,title:'B1_MIXED_NATIVE_105',status:'needs_you',owner:{botId:'b-1',name:'BotOne'},updatedAt:now+1500}]
    const rMixSeed=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rMixSeed.saved,true)
    assert.equal(rMixSeed.board.rows.length,2)
    chatMode='truncated'
    itemsResp=[{uid:'u-105',number:105,title:'B1_MIXED_NATIVE_105_NEW',status:'in_progress',owner:{botId:'b-1',name:'BotOne'},updatedAt:now+1600}]
    const rMixBlocked=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rMixBlocked.saved,false,'Mixed board with Kanso ON must still be protected on truncated chat list')
    assert.equal(rMixBlocked.board.sources.kanso,'partial')
    assert.equal(panel({team:false,key:botKey,en:true}).total,2)
    assert(panel({team:false,key:botKey,en:true}).page.ui.children[0].p.tasks.some(x=>x.t==='B1_KANSO_ROW'))
  `
  execFileSync(process.execPath,['--input-type=module','-e',body],{env,encoding:'utf8',stdio:'pipe'})
  readFresh({team:false,en:true},`
    assert.equal(p.total,2)
    assert(tasks.some(x=>x.t==='B1_KANSO_ROW'))
    assert(tasks.some(x=>x.t==='B1_MIXED_NATIVE_105'))
  `)
})

test('Blocker 2: saved-only aggregate preserves verified Ops project attribution across unannotated bot refreshes in both orders while respecting authority, withdrawal, conflict, expiry, ineligibility and opt-out',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-b2-saved-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const readFresh=(opts,code)=>execFileSync(process.execPath,['--input-type=module','-e',
    `import assert from 'node:assert/strict';import {panel} from '${mod}';const p=panel(${JSON.stringify(opts)});const tasks=p.page?p.page.ui.children[0].p.tasks:[];${code}`],
    {env,encoding:'utf8',stdio:'pipe'})

  const runScript=code=>execFileSync(process.execPath,['--input-type=module','-e',`
    import assert from 'node:assert/strict'
    import {readFileSync,writeFileSync} from 'node:fs'
    import {join} from 'node:path'
    import {main,panel,aggregate} from '${mod}'
    const home=${JSON.stringify(home)}
    const now=1700040000000
    ${code}
  `],{env,encoding:'utf8',stdio:'pipe'})

  // Phase 1: Order A (sole Ops row) — direct --project Ops --stdin -> unannotated --bot b-1 (status changes doing -> review/needs_you)
  runScript(`
    let kansoResp=[{
      id:'k-sv-1',title:'B2_VERIFIED_OPS_TASK',status:'doing',ref:'SV-1',
      sessions:[{sessionId:'c-ops',workspaceId:'bot:b-1',agent:'codex'}],
      updatedAt:now+10,priority:'high'
    }]
    let stdinData=[{id:'n1',ref:'SV-1',title:'Ignored',status:'in_progress',project:'Ops',next:'Ship check'}]
    const io={
      runCli:async(...args)=>{
        if(args[0]==='plugin')return kansoResp
        if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'OpsBot',paused:false}]}
        if(args[0]==='bot'&&args[1]==='chats')return {chats:[{id:'c-ops'}]}
        if(args[0]==='agent'&&args[1]==='list')return {agents:[{orcaSessionId:'c-ops',workspaceId:'bot:b-1',state:'working'}]}
        if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
        if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[],nextCursor:null}
        throw Error(args.join(' '))
      },
      readStdin:()=>JSON.stringify(stdinData),log:()=>{},err:()=>{},write:()=>{}
    }
    const rOps=await main(['scope','--project','Ops','--stdin','--en'],io)
    assert.equal(rOps.saved,true)
    await new Promise(r=>setTimeout(r,20))
    // Now Kanso updates lifecycle to review (needs_you), project STILL blank; refresh bot WITHOUT --stdin!
    kansoResp=[{
      id:'k-sv-1',title:'B2_VERIFIED_OPS_TASK',status:'review',ref:'SV-1',description:'- [ ] Your approval needed',
      sessions:[{sessionId:'c-ops',workspaceId:'bot:b-1',agent:'codex'}],
      updatedAt:now+100,priority:'high'
    }]
    const rBot=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rBot.saved,true)
    assert.equal(rBot.board.rows[0].project,'','Bot scope itself stays faithful to live blank Kanso')
    assert.equal(rBot.board.rows[0].status,'needs_you')
  `)
  // Reopen in fresh process: Saved only MUST keep 'Ops' in picker AND filter 'Ops' MUST return updated needs_you task!
  readFresh({team:true,cached:true,en:true},`
    assert.deepEqual(p.projects,['Ops'],'Order A sole Ops row: Saved only keeps Ops in project picker')
    assert.equal(p.total,1)
    assert.equal(tasks[0].t,'B2_VERIFIED_OPS_TASK')
    assert.equal(tasks[0].s,'needs_you','Saved only reflects newer lifecycle status from bot refresh')
  `)
  readFresh({team:true,cached:true,project:'Ops',en:true},`
    assert.equal(p.total,1,'Saved only filtered by Ops keeps k-sv-1')
    assert.equal(tasks[0].t,'B2_VERIFIED_OPS_TASK')
    assert.equal(tasks[0].s,'needs_you')
  `)

  // Phase 2: With another Ops row keeping Ops in picker, BOTH Ops rows appear under Saved only filter
  runScript(`
    const kansoResp=[
      {id:'k-sv-1',title:'B2_VERIFIED_OPS_TASK',status:'review',ref:'SV-1',description:'- [ ] Your approval needed',sessions:[{sessionId:'c-ops',workspaceId:'bot:b-1'}],updatedAt:now+120,priority:'high'},
      {id:'k-sv-2',title:'B2_SECOND_OPS_TASK',status:'doing',ref:'SV-2',project:'Ops',sessions:[{sessionId:'c-ops',workspaceId:'bot:b-1'}],updatedAt:now+120,priority:'med'}
    ]
    const io={
      runCli:async(...args)=>{
        if(args[0]==='plugin')return kansoResp
        if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'OpsBot',paused:false}]}
        if(args[0]==='bot'&&args[1]==='chats')return {chats:[{id:'c-ops'}]}
        if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
        if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
        if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[],nextCursor:null}
        throw Error(args.join(' '))
      },
      log:()=>{},err:()=>{},write:()=>{}
    }
    const rBot2=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rBot2.saved,true)
  `)
  readFresh({team:true,cached:true,project:'Ops',en:true},`
    assert.equal(p.total,2,'With another Ops row, Saved only Ops filter returns BOTH verified and authoritative Ops tasks')
    const titles=tasks.map(x=>x.t)
    assert(titles.includes('B2_VERIFIED_OPS_TASK'))
    assert(titles.includes('B2_SECOND_OPS_TASK'))
  `)

  // Phase 3: Explicit withdrawal via scope --bot --stdin (project: null) FOLLOWED BY another unannotated bot refresh!
  runScript(`
    const kansoResp=[
      {id:'k-sv-1',title:'B2_VERIFIED_OPS_TASK',status:'doing',ref:'SV-1',sessions:[{sessionId:'c-ops',workspaceId:'bot:b-1'}],updatedAt:now+200,priority:'high'}
    ]
    let stdinData=[{id:'w-1',ref:'SV-1',title:'Withdraw',status:'in_progress',project:null}]
    const io={
      runCli:async(...args)=>{
        if(args[0]==='plugin')return kansoResp
        if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'OpsBot',paused:false}]}
        if(args[0]==='bot'&&args[1]==='chats')return {chats:[{id:'c-ops'}]}
        if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
        if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
        if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[],nextCursor:null}
        throw Error(args.join(' '))
      },
      readStdin:()=>JSON.stringify(stdinData),log:()=>{},err:()=>{},write:()=>{}
    }
    await new Promise(r=>setTimeout(r,20))
    const rWithdraw=await main(['scope','--bot','b-1','--stdin','--en'],io)
    assert.equal(rWithdraw.saved,true)
  `)
  readFresh({team:true,cached:true,en:true},`
    assert.deepEqual(p.projects,[],'Explicit withdrawal clears Ops from Saved only immediately')
  `)
  // Follow with ANOTHER unannotated bot refresh — withdrawn Ops must stay withdrawn!
  runScript(`
    const kansoResp=[
      {id:'k-sv-1',title:'B2_VERIFIED_OPS_TASK',status:'doing',ref:'SV-1',sessions:[{sessionId:'c-ops',workspaceId:'bot:b-1'}],updatedAt:now+250,priority:'high'}
    ]
    const io={
      runCli:async(...args)=>{
        if(args[0]==='plugin')return kansoResp
        if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'OpsBot',paused:false}]}
        if(args[0]==='bot'&&args[1]==='chats')return {chats:[{id:'c-ops'}]}
        if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
        if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
        if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[],nextCursor:null}
        throw Error(args.join(' '))
      },
      log:()=>{},err:()=>{},write:()=>{}
    }
    await new Promise(r=>setTimeout(r,20))
    const rUnannAfterWithdraw=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rUnannAfterWithdraw.saved,true)
  `)
  readFresh({team:true,cached:true,en:true},`
    assert.deepEqual(p.projects,[],'Unannotated bot refresh after explicit withdrawal MUST NOT resurrect Ops')
  `)

  // Phase 4: Re-assign Ops (Order B: bot first -> Ops --stdin -> unannotated bot), then source changes to Finance, then source clears to blank!
  runScript(`
    let kansoResp=[{id:'k-sv-1',title:'B2_VERIFIED_OPS_TASK',status:'doing',ref:'SV-1',sessions:[{sessionId:'c-ops',workspaceId:'bot:b-1'}],updatedAt:now+300,priority:'high'}]
    let stdinData=[{id:'re-1',ref:'SV-1',title:'Reassign',status:'in_progress',project:'Ops'}]
    const io={
      runCli:async(...args)=>{
        if(args[0]==='plugin')return kansoResp
        if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'OpsBot',paused:false}]}
        if(args[0]==='bot'&&args[1]==='chats')return {chats:[{id:'c-ops'}]}
        if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
        if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
        if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[],nextCursor:null}
        throw Error(args.join(' '))
      },
      readStdin:()=>JSON.stringify(stdinData),log:()=>{},err:()=>{},write:()=>{}
    }
    await new Promise(r=>setTimeout(r,20))
    assert.equal((await main(['scope','--project','Ops','--stdin','--en'],io)).saved,true)
    assert.deepEqual(panel({team:true,cached:true,en:true}).projects,['Ops'],'Re-assignment after withdrawal restores Ops')

    // Authoritative source change to Finance supersedes Ops!
    await new Promise(r=>setTimeout(r,20))
    kansoResp=[{id:'k-sv-1',title:'B2_NOW_FINANCE',status:'doing',ref:'SV-1',project:'Finance',sessions:[{sessionId:'c-ops',workspaceId:'bot:b-1'}],updatedAt:now+400,priority:'high'}]
    assert.equal((await main(['scope','--bot','b-1','--en'],io)).saved,true)
    assert.deepEqual(panel({team:true,cached:true,en:true}).projects,['Finance'],'Authoritative Finance supersedes verified Ops')

    // Source clears Finance back to blank; unannotated bot refresh MUST NOT resurrect stale Ops@earlier!
    await new Promise(r=>setTimeout(r,20))
    kansoResp=[{id:'k-sv-1',title:'B2_CLEARED_AFTER_FINANCE',status:'doing',ref:'SV-1',sessions:[{sessionId:'c-ops',workspaceId:'bot:b-1'}],updatedAt:now+500,priority:'high'}]
    assert.equal((await main(['scope','--bot','b-1','--en'],io)).saved,true)
  `)
  readFresh({team:true,cached:true,en:true},`
    assert.deepEqual(p.projects,[],'Clearing authoritative Finance to blank MUST NOT resurrect older Ops fallback')
    assert.equal(tasks[0].t,'B2_CLEARED_AFTER_FINANCE')
  `)

  // Phase 5: Unit verification of conflicting scopes, expired (>24h), partial/ineligible evidence, done/canceled lifecycle, and opt-out privacy
  runScript(`
    const baseRow={id:'kanso:k-edge',source:'kanso',status:'in_progress',title:'Edge Task',ref:'E-1',project:'',outcome:'进行中 · Doing',owner:'OpsBot',next:'',evidence:'Kanso · E-1',at:now,priority:2}
    // 5a. Conflicting saved fallback scopes (Ops vs Beta) -> neither wins on unannotated bot refresh
    const confMerged=aggregate([
      {key:'a'.repeat(64),at:now+1000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:'Ops',projectSource:'input',projectAt:now+1000,annotated:true}]},
      {key:'b'.repeat(64),at:now+2000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:'Beta',projectSource:'input',projectAt:now+2000,annotated:true}]},
      {key:'c'.repeat(64),at:now+3000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:''}]}
    ])
    assert.equal(confMerged[0].project,'','Conflicting fallback claims across saved scopes must not pick either')

    // 5b. Expired fallback (>24h older than fresh unannotated refresh) -> not carried forward
    const expMerged=aggregate([
      {key:'a'.repeat(64),at:now,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:'Ops',projectSource:'input',projectAt:now,annotated:true}]},
      {key:'c'.repeat(64),at:now+86400001,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:''}]}
    ])
    assert.equal(expMerged[0].project,'','Expired (>24h) fallback must not carry onto fresh unannotated refresh')

    // 5c. Partial/failed Ops board -> ineligible fallback
    const partMerged=aggregate([
      {key:'a'.repeat(64),at:now+1000,failed:['Todo Kanso (invalid links × 1)'],sources:{kanso:'partial'},rows:[{...baseRow,project:'Ops',projectSource:'input',projectAt:now+1000,annotated:true}]},
      {key:'c'.repeat(64),at:now+2000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:''}]}
    ])
    assert.equal(partMerged[0].project,'','Partial saved scope must not supply fallback project')

    // 5d. Ineligible done/canceled lifecycle -> does not inherit fallback project
    for(const closedStatus of ['done','canceled']){
      const closedMerged=aggregate([
        {key:'a'.repeat(64),at:now+1000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:'Ops',projectSource:'input',projectAt:now+1000,annotated:true}]},
        {key:'c'.repeat(64),at:now+2000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,status:closedStatus,project:''}]}
      ])
      assert.equal(closedMerged[0].project,'','Closed ('+closedStatus+') row must not inherit unverified fallback project')
    }

    // 5e. Opt-out privacy: disabling kanso hides Kanso rows from Saved only without undoing opt-out
    await main(['configure','kanso','off'],{log:()=>{}})
    const pOptOut=panel({team:true,cached:true,en:true})
    assert.equal(pOptOut.total,0,'Kanso opt-out hides saved Kanso rows from Saved only')
    assert.deepEqual(pOptOut.projects,[])
    await main(['configure','kanso','on'],{log:()=>{}})
  `)
})

test('Blocker 2 follow-up: older Finance source snapshot must not retire newer Ops assignment on subsequent unannotated bot saves, across overwrites, withdrawals, competing claims, timestamp ties, partial/expired/closed states and local checkbox undo',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-b2-seq-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const readFresh=(opts,code)=>execFileSync(process.execPath,['--input-type=module','-e',
    `import assert from 'node:assert/strict';import {panel} from '${mod}';const p=panel(${JSON.stringify(opts)});const tasks=p.page?p.page.ui.children[0].p.tasks:[];${code}`],
    {env,encoding:'utf8',stdio:'pipe'})
  const runScript=code=>execFileSync(process.execPath,['--input-type=module','-e',`
    import assert from 'node:assert/strict'
    import {main,panel,aggregate} from '${mod}'
    const now=1700050000000
    ${code}
  `],{env,encoding:'utf8',stdio:'pipe'})

  // 1. Exact sequence.mjs withPrevious reproduction + second unannotated save + cross-view parity + local checkbox check/undo
  runScript(`
    const task={id:'k-sv-1',title:'B2_VERIFIED_OPS_TASK',status:'doing',ref:'SV-1',sessions:[{sessionId:'c-ops',workspaceId:'bot:b-1',agent:'codex'}],updatedAt:now+10,priority:'high'}
    let extraTasks=[]
    let stdinData=[{id:'n1',ref:'SV-1',title:'Ignored',status:'in_progress',project:'Ops',next:'Ship check'}]
    const io={
      runCli:async(...args)=>{
        if(args[0]==='plugin')return [task,...extraTasks]
        if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'OpsBot',paused:false}]}
        if(args[0]==='bot'&&args[1]==='chats')return {chats:[{id:'c-ops'}]}
        if(args[0]==='agent'&&args[1]==='list')return {agents:[{orcaSessionId:'c-ops',workspaceId:'bot:b-1',state:'working'}]}
        if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
        if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[],nextCursor:null}
        throw Error('unhandled fixture: '+args.join(' '))
      },
      readStdin:()=>JSON.stringify(stdinData),log:()=>{},err:()=>{},write:()=>{}
    }
    const tick=()=>new Promise(r=>setTimeout(r,20))

    // Step 1: Finance saved source project snapshot
    task.project='Finance'
    const rFin=await main(['scope','--project','Finance','--en'],io)
    assert.equal(rFin.saved,true)
    assert.equal(rFin.board.rows[0].project,'Finance')
    delete task.project

    // Step 2: Kanso has no project; newer verified Ops assignment appears cleanly
    await tick()
    task.updatedAt=now+20
    const rOps=await main(['scope','--project','Ops','--stdin','--en'],io)
    assert.equal(rOps.saved,true)
    assert.equal(rOps.board.rows[0].project,'Ops')

    // Step 3: Unannotated bot refresh changes status to needs_you — Ops MUST remain count 1 with updated status!
    await tick()
    task.status='review'
    task.description='- [ ] Your approval needed'
    task.updatedAt=now+30
    const rBot1=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rBot1.saved,true)
    assert.equal(rBot1.board.rows[0].project,'')
    assert.equal(rBot1.board.rows[0].status,'needs_you')

    // Step 4: At least one more unannotated save — Ops MUST still remain count 1 with updated status!
    await tick()
    task.updatedAt=now+40
    const rBot2=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rBot2.saved,true)

    // Compare all affected views right away: Finance scope, Ops scope, Bot scope, Saved only (all, Ops, Finance, attention)
    const pFinScope=panel({team:false,key:rFin.board.key,en:true})
    const pOpsScope=panel({team:false,key:rOps.board.key,en:true})
    const pBotScope=panel({team:false,key:rBot2.board.key,en:true})
    assert.deepEqual(pFinScope.projects,['Finance'])
    assert.deepEqual(pOpsScope.projects,['Ops'])
    assert.deepEqual(pBotScope.projects,[])
    assert.equal(pBotScope.page.ui.children[0].p.tasks[0].s,'needs_you')

    const pSaved=panel({team:true,cached:true,en:true})
    assert.deepEqual(pSaved.projects,['Ops'])
    assert.equal(pSaved.total,1)
    assert.equal(pSaved.page.ui.children[0].p.tasks[0].s,'needs_you')
    assert.equal(panel({team:true,cached:true,project:'Ops',en:true}).total,1)
    assert.equal(panel({team:true,cached:true,project:'Finance',en:true}).total,0)
    assert.equal(panel({team:true,cached:true,attention:true,en:true}).total,1)
    assert.equal(panel({team:true,cached:true,project:'Ops',attention:true,en:true}).total,1)

    // Local completion checkbox + undo in Saved only must preserve Ops picker & filter so undo stays reachable!
    const chk=pSaved.checks['1']
    assert(chk&&!chk.checked&&!chk.disabled)
    panel({team:true,cached:true,action:'complete',task:chk.task,value:true,rev:pSaved.completionRev})
    const pChecked=panel({team:true,cached:true,en:true})
    const pCheckedOps=panel({team:true,cached:true,project:'Ops',en:true})
    assert.deepEqual(pChecked.projects,['Ops'],'Local checkbox completion must not drop Ops from Saved only picker')
    assert.equal(pCheckedOps.total,1,'Locally checked row remains visible under Ops filter for undo')
    assert.equal(pCheckedOps.checks['1'].checked,true)
    assert.equal(pCheckedOps.checks['1'].disabled,false)
    panel({team:true,cached:true,action:'complete',task:chk.task,value:false,rev:pChecked.completionRev})
    assert.equal(panel({team:true,cached:true,project:'Ops',en:true}).page.ui.children[0].p.tasks[0].s,'needs_you')

    // Step 5: Overwrite the old Finance scope (now 0 rows, carries priorBoard.at <= t1) + another unannotated bot refresh -> Ops STILL remains!
    await tick()
    const rFinCleared=await main(['scope','--project','Finance','--en'],io)
    assert.equal(rFinCleared.saved,true)
    assert.equal(rFinCleared.board.rows.length,0)
    await tick()
    const rBot3=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rBot3.saved,true)
  `)
  // Reopen in fresh process after Finance overwrite + third unannotated bot save
  readFresh({team:true,cached:true,en:true},`
    assert.deepEqual(p.projects,['Ops'],'Fresh reopen keeps Ops after Finance overwrite + unannotated bot saves')
    assert.equal(p.total,1)
    assert.equal(tasks[0].t,'B2_VERIFIED_OPS_TASK')
    assert.equal(tasks[0].s,'needs_you')
  `)
  readFresh({team:true,cached:true,project:'Ops',en:true},`
    assert.equal(p.total,1)
    assert.equal(tasks[0].s,'needs_you')
  `)
  readFresh({team:true,cached:true,project:'Ops',attention:true,en:true},`
    assert.equal(p.total,1)
    assert.equal(tasks[0].s,'needs_you')
  `)

  // 2. Explicit withdrawal -> unannotated save (stays cleared) -> newer verified reassignment -> unannotated saves (stays Ops)
  //    AND reverse refresh order (Finance -> unannotated Bot -> Ops --stdin -> unannotated Bot -> unannotated Bot)
  runScript(`
    const task={id:'k-sv-1',title:'B2_VERIFIED_OPS_TASK',status:'review',ref:'SV-1',description:'- [ ] Your approval needed',sessions:[{sessionId:'c-ops',workspaceId:'bot:b-1',agent:'codex'}],updatedAt:now+100,priority:'high'}
    let stdinData=[{id:'w1',ref:'SV-1',title:'Withdraw',status:'in_progress',project:null}]
    const io={
      runCli:async(...args)=>{
        if(args[0]==='plugin')return [task]
        if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'OpsBot',paused:false}]}
        if(args[0]==='bot'&&args[1]==='chats')return {chats:[{id:'c-ops'}]}
        if(args[0]==='agent'&&args[1]==='list')return {agents:[{orcaSessionId:'c-ops',workspaceId:'bot:b-1',state:'working'}]}
        if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
        if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[],nextCursor:null}
        throw Error(args.join(' '))
      },
      readStdin:()=>JSON.stringify(stdinData),log:()=>{},err:()=>{},write:()=>{}
    }
    const tick=()=>new Promise(r=>setTimeout(r,20))

    // Explicit withdrawal on Bot scope
    await tick()
    assert.equal((await main(['scope','--bot','b-1','--stdin','--en'],io)).saved,true)
    assert.deepEqual(panel({team:true,cached:true,en:true}).projects,[])
    // Unannotated bot refresh after withdrawal must keep Ops suppressed
    await tick()
    assert.equal((await main(['scope','--bot','b-1','--en'],io)).saved,true)
    assert.deepEqual(panel({team:true,cached:true,en:true}).projects,[])

    // Reassign Beta -> withdraw on Bot -> reassign Ops directly on Bot (overwriting Bot's withdrawal!) -> Beta must stay retired, Ops must win!
    await tick()
    stdinData=[{id:'b1',ref:'SV-1',title:'Beta',status:'in_progress',project:'Beta'}]
    assert.equal((await main(['scope','--project','Beta','--stdin','--en'],io)).saved,true)
    assert.deepEqual(panel({team:true,cached:true,en:true}).projects,['Beta'])
    await tick()
    stdinData=[{id:'w2',ref:'SV-1',title:'Withdraw',status:'in_progress',project:null}]
    assert.equal((await main(['scope','--bot','b-1','--stdin','--en'],io)).saved,true)
    assert.deepEqual(panel({team:true,cached:true,en:true}).projects,[])
    await tick()
    stdinData=[{id:'ops-re',ref:'SV-1',title:'Ops',status:'in_progress',project:'Ops'}]
    assert.equal((await main(['scope','--bot','b-1','--stdin','--en'],io)).saved,true)
    assert.deepEqual(panel({team:true,cached:true,en:true}).projects,['Ops'],'Overwriting Bot withdrawal with newer Ops must preserve earlier withdrawal against stale Beta')
    await tick()
    assert.equal((await main(['scope','--project','Ops','--stdin','--en'],io)).saved,true)
    await tick()
    assert.equal((await main(['scope','--bot','b-1','--en'],io)).saved,true)
    assert.deepEqual(panel({team:true,cached:true,en:true}).projects,['Ops'])
    await tick()
    assert.equal((await main(['scope','--bot','b-1','--en'],io)).saved,true)
    assert.deepEqual(panel({team:true,cached:true,en:true}).projects,['Ops'])

    // Reverse order with authoritative Finance removal:
    // Finance@tA -> Kanso clears -> unannotated Bot@tB (must suppress older Ops!) -> newer Ops --stdin@tC -> unannotated Bot@tD -> unannotated Bot@tE
    await tick()
    task.project='Finance'
    assert.equal((await main(['scope','--project','Finance','--en'],io)).saved,true)
    assert.deepEqual(panel({team:true,cached:true,en:true}).projects,['Finance'])
    delete task.project
    await tick()
    assert.equal((await main(['scope','--bot','b-1','--en'],io)).saved,true)
    assert.deepEqual(panel({team:true,cached:true,en:true}).projects,[],'Removing authoritative Finance suppresses older Ops')
    // Also overwrite Finance scope (0 rows, carries Finance@tA cutoff) -> still suppressed!
    await tick()
    assert.equal((await main(['scope','--project','Finance','--en'],io)).saved,true)
    assert.deepEqual(panel({team:true,cached:true,en:true}).projects,[],'Overwriting Finance scope preserves suppression of older Ops')
    // Now newer verified Ops assignment after Finance removal + TWO unannotated bot refreshes
    await tick()
    stdinData=[{id:'ops-after-fin',ref:'SV-1',title:'Ops',status:'in_progress',project:'Ops'}]
    assert.equal((await main(['scope','--project','Ops','--stdin','--en'],io)).saved,true)
    await tick()
    task.status='doing'
    delete task.description
    assert.equal((await main(['scope','--bot','b-1','--en'],io)).saved,true)
    await tick()
    task.status='review'
    task.description='- [ ] Your approval needed'
    assert.equal((await main(['scope','--bot','b-1','--en'],io)).saved,true)

    // Same-stdin conflict between assignment and explicit withdrawal must reject BOTH orders
    for(const pair of [
      [{id:'p1',ref:'SV-1',title:'T',status:'in_progress',project:'Ops'},{id:'p2',ref:'SV-1',title:'T',status:'in_progress',project:null}],
      [{id:'p2',ref:'SV-1',title:'T',status:'in_progress',project:null},{id:'p1',ref:'SV-1',title:'T',status:'in_progress',project:'Ops'}]
    ]){
      stdinData=pair
      const rMix=await main(['scope','--bot','b-1','--stdin','--no-save','--en'],io)
      assert(rMix.board.failed.includes('Input (conflict × 2)'),'Conflicting Ops + null in same stdin must fail closed in both orders')
      assert.equal(rMix.board.rows[0].project,'')
    }
  `)
  readFresh({team:true,cached:true,en:true},`
    assert.deepEqual(p.projects,['Ops'],'Fresh reopen after reverse order + Finance overwrite + 2 unannotated saves preserves Ops')
    assert.equal(p.total,1)
    assert.equal(tasks[0].s,'needs_you')
  `)

  // 3. Kanso opt-out overwrite of a Bot board that held authoritative Finance must NOT resurrect older Ops when Kanso is re-enabled
  runScript(`
    const task={id:'k-opt-1',title:'OPT_OUT_BOUNDARY',status:'doing',ref:'OPT-1',sessions:[{sessionId:'c-ops',workspaceId:'bot:b-1'}],updatedAt:now+300,priority:'high'}
    let stdinData=[{id:'o1',ref:'OPT-1',title:'Ops',status:'in_progress',project:'Ops'}]
    const io={
      runCli:async(...args)=>{
        if(args[0]==='plugin')return [task]
        if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'OpsBot',paused:false}]}
        if(args[0]==='bot'&&args[1]==='chats')return {chats:[{id:'c-ops'}]}
        if(args[0]==='agent'&&args[1]==='list')return {agents:[{orcaSessionId:'c-ops',workspaceId:'bot:b-1',state:'working'}]}
        if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
        if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[{uid:'u-opt',number:501,title:'Native #501',status:'in_progress',owner:{botId:'b-1',name:'OpsBot'},updatedAt:now+310}],nextCursor:null}
        throw Error(args.join(' '))
      },
      readStdin:()=>JSON.stringify(stdinData),log:()=>{},err:()=>{},write:()=>{}
    }
    const tick=()=>new Promise(r=>setTimeout(r,20))
    await tick()
    assert.equal((await main(['scope','--project','Ops','--stdin','--en'],io)).saved,true)
    await tick()
    task.project='Finance'
    assert.equal((await main(['scope','--bot','b-1','--en'],io)).saved,true)
    await main(['configure','kanso','off'],{log:()=>{}})
    await tick()
    assert.equal((await main(['scope','--bot','b-1','--en'],io)).saved,true)
    assert.equal(panel({team:true,cached:true,en:true}).projects.length,0,'Kanso off hides Kanso projects')
    await main(['configure','kanso','on'],{log:()=>{}})
    const afterReEnable=panel({team:true,cached:true,project:'Ops',en:true})
    assert(!afterReEnable.page.ui.children[0].p.tasks.some(x=>x.t==='OPT_OUT_BOUNDARY'),'Overwriting Bot while Kanso was off must not resurrect stale Ops superseded by Finance')
  `)

  // 4. Direct aggregate() unit tests: timestamp equality (both key orders), partial latest input, expired latest input, boundary 86400000 vs 86400001, source-closed latest input, competing latest input
  runScript(`
    const baseRow={id:'kanso:k-eq',source:'kanso',status:'in_progress',title:'Eq Task',ref:'EQ-1',project:'',outcome:'进行中 · Doing',owner:'OpsBot',next:'',evidence:'Kanso · EQ-1',at:now,priority:2}

    // 4a. Timestamp equality: authoritative source@T vs input@T must ALWAYS yield Finance regardless of SHA-256 key order
    for(const [finKey,opsKey] of [['0'.repeat(64),'f'.repeat(64)],['f'.repeat(64),'0'.repeat(64)]]){
      const res=aggregate([
        {key:finKey,at:now+1000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:'Finance',projectSource:'source'}]},
        {key:opsKey,at:now+1000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:'Ops',projectSource:'input',projectAt:now+1000,annotated:true}]}
      ])
      assert.equal(res[0].project,'Finance','Equal-timestamp source must beat input in key order '+finKey[0]+'/'+opsKey[0])
    }

    // 4b. Timestamp equality: input@T vs withdrawal@T -> fail-closed ''
    const tieWithdraw=aggregate([
      {key:'a'.repeat(64),at:now+1000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:'Ops',projectSource:'input',projectAt:now+1000,annotated:true}]},
      {key:'b'.repeat(64),at:now+1000,failed:[],sources:{kanso:'ok'},withdrawnProjects:[{id:'kanso:k-eq',at:now+1000}],rows:[{...baseRow,project:''}]}
    ])
    assert.equal(tieWithdraw[0].project,'','Equal-timestamp withdrawal must fail closed')

    // 4c. Timestamp equality: source@T + input@T + unannotated none@(T+1) -> fail-closed '' (input@T was NOT strictly newer than source@T)
    const tieSrcThenNone=aggregate([
      {key:'a'.repeat(64),at:now+1000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:'Finance',projectSource:'source'}]},
      {key:'b'.repeat(64),at:now+1000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:'Ops',projectSource:'input',projectAt:now+1000,annotated:true}]},
      {key:'c'.repeat(64),at:now+1001,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:''}]}
    ])
    assert.equal(tieSrcThenNone[0].project,'','Input at same timestamp as source must stay suppressed after unannotated refresh')

    // 4d. Timestamp equality: input@T + unannotated none@T (no prior source/withdrawal) in both key orders -> preserves Ops
    for(const [opsKey,botKey] of [['0'.repeat(64),'f'.repeat(64)],['f'.repeat(64),'0'.repeat(64)]]){
      const tieNone=aggregate([
        {key:opsKey,at:now+1000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:'Ops',projectSource:'input',projectAt:now+1000,annotated:true}]},
        {key:botKey,at:now+1000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:''}]}
      ])
      assert.equal(tieNone[0].project,'Ops','Equal-timestamp input + none preserves Ops in key order '+opsKey[0]+'/'+botKey[0])
    }

    // 4e. Latest board is partial/ineligible with input project -> MUST NOT leak Ops!
    const partialLatest=aggregate([
      {key:'a'.repeat(64),at:now+1000,failed:['Todo Kanso (invalid links × 1)'],sources:{kanso:'partial'},rows:[{...baseRow,project:'Ops',projectSource:'input',projectAt:now+1000,annotated:true}]}
    ])
    assert.equal(partialLatest[0].project,'','Partial latest board must not leak ineligible input project')

    // 4f. Latest board is source-closed (done/canceled) with input project -> MUST NOT leak Ops!
    for(const closedStatus of ['done','canceled']){
      const closedLatest=aggregate([
        {key:'a'.repeat(64),at:now+1000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,status:closedStatus,project:'Ops',projectSource:'input',projectAt:now+1000,annotated:true}]}
      ])
      assert.equal(closedLatest[0].project,'','Source-closed ('+closedStatus+') latest board must not retain input project')
    }

    // 4g. Expiry boundary: exactly 86400000ms survives; 86400001ms expires (both on unannotated latest AND on input latest)
    const atBoundary=aggregate([
      {key:'a'.repeat(64),at:now,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:'Ops',projectSource:'input',projectAt:now,annotated:true}]},
      {key:'b'.repeat(64),at:now+86400000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:''}]}
    ])
    assert.equal(atBoundary[0].project,'Ops','Input claim at exact 24h boundary survives')
    const pastBoundary=aggregate([
      {key:'a'.repeat(64),at:now+86400001,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:'Ops',projectSource:'input',projectAt:now,annotated:true}]}
    ])
    assert.equal(pastBoundary[0].project,'','Expired projectAt on latest input row is stripped')

    // 4h. Competing values when Beta is latest (no trailing unannotated board) -> neither wins
    const competingLatest=aggregate([
      {key:'a'.repeat(64),at:now+1000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:'Ops',projectSource:'input',projectAt:now+1000,annotated:true}]},
      {key:'b'.repeat(64),at:now+2000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:'Beta',projectSource:'input',projectAt:now+2000,annotated:true}]}
    ])
    assert.equal(competingLatest[0].project,'','Competing saved input claims must not let latest arbitrary value win')
  `)
})

test('integrity R10 Finding 1: full project identity independent of 60-char display labels across >60-char equal prefixes, Unicode, short/missing projects, exact ref/id lookup, Overview, attention and Saved only',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-f1-projid-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const readFresh=(opts,code)=>execFileSync(process.execPath,['--input-type=module','-e',
    `import assert from 'node:assert/strict';import {panel} from '${mod}';const p=panel(${JSON.stringify(opts)});const tasks=p.page?p.page.ui.children[0].p.tasks:[];${code}`],
    {env,encoding:'utf8',stdio:'pipe'})

  const body=`
    import assert from 'node:assert/strict'
    import {readFileSync} from 'node:fs'
    import {join} from 'node:path'
    import {main,panel,aggregate} from '${mod}'
    const home=${JSON.stringify(home)}
    const now=1700060000000
    const p60='A'.repeat(60)
    const projAlpha=p60+'-alpha'
    const projBeta=p60+'-beta'
    const p75='B'.repeat(75)
    const projLong1=p75+'-one'
    const projLong2=p75+'-two'
    const uniBase='项目🚀'.repeat(20)
    const projUniA=uniBase+'甲'
    const projUniB=uniBase+'乙'
    let kansoResp=[
      {id:'k-alpha',title:'ALPHA_SECRET_TITLE',status:'review',description:'- [ ] Your approval needed',ref:'PRJ-1',project:projAlpha,updatedAt:now+10,priority:'high'},
      {id:'k-beta',title:'BETA_REAL_TITLE',status:'doing',ref:'PRJ-2',project:projBeta,updatedAt:now+20,priority:'med'},
      {id:'k-uni-a',title:'UNI_ALPHA_TASK',status:'review',description:'- [ ] Your approval needed',ref:'UNI-1',project:projUniA,updatedAt:now+30,priority:'high'},
      {id:'k-uni-b',title:'UNI_BETA_TASK',status:'doing',ref:'UNI-2',project:projUniB,updatedAt:now+40,priority:'med'},
      {id:'k-long-1',title:'LONG_ONE_TASK',status:'doing',ref:'LNG-1',project:projLong1,updatedAt:now+50,priority:'low'},
      {id:'k-short',title:'SHORT_OPS_TASK',status:'doing',ref:'OPS-1',project:'Ops',updatedAt:now+60,priority:'low'},
      {id:'k-missing',title:'MISSING_PROJ_TASK',status:'doing',ref:'MIS-1',project:'   ',updatedAt:now+70,priority:'low'}
    ]
    let stdinData=[]
    const io={
      runCli:async(...args)=>{
        if(args[0]==='plugin')return kansoResp
        if(args[0]==='bot'&&args[1]==='list')return {bots:[]}
        if(args[0]==='agent'&&args[1]==='list')return {agents:[]}
        if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
        throw Error('Unexpected: '+args.join(' '))
      },
      readStdin:()=>JSON.stringify(stdinData),log:()=>{},err:()=>{},write:()=>{}
    }

    // 1. Cross-project exact ref lookup AND exact Kanso ID lookup with stale annotation carrying projBeta / omitted / null must NEVER pull k-alpha into projBeta!
    for(const staleItem of [
      {id:'stale-ref-beta',ref:'PRJ-1',title:'Stale Beta Note',status:'in_progress',project:projBeta,next:'Follow up'},
      {id:'stale-ref-omit',ref:'PRJ-1',title:'Stale Omit Note',status:'in_progress',next:'Follow up'},
      {id:'stale-ref-null',ref:'PRJ-1',title:'Stale Null Note',status:'in_progress',project:null},
      {id:'kanso:k-alpha',ref:'PRJ-1',title:'Stale ID Note',status:'in_progress',project:projBeta}
    ]){
      stdinData=[staleItem]
      const r=await main(['scope','--project',projBeta,'--stdin','--no-save','--en'],io)
      assert(r.board.failed.includes('Input (conflict × 1)'),'Stale cross-project annotation must conflict: '+staleItem.id)
      assert(!r.board.rows.some(x=>x.id==='kanso:k-alpha'),'k-alpha must never enter projBeta: '+staleItem.id)
      assert.deepEqual(r.board.rows.map(x=>x.id),['kanso:k-beta'])
      const figHtml=readFileSync(join(home,r.output.match(/file="([^"]+)"/)[1]),'utf8')
      const rawJson=JSON.stringify(r.board)+JSON.stringify(r.summary)+figHtml
      for(const forbidden of [projAlpha,'k-alpha','ALPHA_SECRET_TITLE','PRJ-1']){
        assert(!rawJson.includes(forbidden),'Direct projBeta output leaked '+forbidden+' on '+staleItem.id)
      }
    }

    // 2. Same check when projLong2 has 0 own Kanso tasks (empty target project sharing 75-char prefix with projLong1)
    stdinData=[{id:'stale-long',ref:'LNG-1',title:'Stale Long Note',status:'in_progress',project:projLong2}]
    const rLong2=await main(['scope','--project',projLong2,'--stdin','--en'],io)
    assert.equal(rLong2.saved,true)
    assert.equal(rLong2.board.rows.length,0,'Empty projLong2 must not admit projLong1 task')
    assert(rLong2.board.failed.includes('Input (conflict × 1)'))
    const long2Disk=readFileSync(join(home,'.agents/intelligent-ui/boards',rLong2.board.key+'.json'),'utf8')
    for(const forbidden of [projLong1,'k-long-1','LONG_ONE_TASK','LNG-1']){
      assert(!long2Disk.includes(forbidden),'Persisted projLong2 leaked '+forbidden)
    }

    // 3. Unicode >60 code units cross-project exact ref collision must also conflict without leaking
    stdinData=[{id:'stale-uni',ref:'UNI-1',title:'Stale Uni Note',status:'in_progress',project:projUniB}]
    const rUniB=await main(['scope','--project',projUniB,'--stdin','--no-save','--en'],io)
    assert(rUniB.board.failed.includes('Input (conflict × 1)'))
    assert.deepEqual(rUniB.board.rows.map(x=>x.id),['kanso:k-uni-b'])
    assert(!JSON.stringify(rUniB.summary).includes('UNI_ALPHA_TASK'))

    // 4. Competing supplied projects sharing 60-char prefix on blank Kanso task must conflict (NOT collapse into 1 display label!)
    stdinData=[
      {id:'c-a',ref:'MIS-1',title:'T',status:'in_progress',project:projAlpha},
      {id:'c-b',ref:'MIS-1',title:'T',status:'in_progress',project:projBeta}
    ]
    const rComp=await main(['overview','--stdin','--no-save','--en'],io)
    assert(rComp.board.failed.includes('Input (conflict × 2)'))
    assert.equal(rComp.board.rows.find(x=>x.id==='kanso:k-missing').project,'','Competing >60-char projects must not arbitrarily win')

    // Also in aggregate(): competing saved input scopes with shared 60-char prefix must fail closed
    const baseRow={id:'kanso:k-missing',source:'kanso',status:'in_progress',title:'MISSING_PROJ_TASK',ref:'MIS-1',project:'',outcome:'进行中 · Doing',owner:'',next:'',evidence:'Kanso · MIS-1',at:now,priority:1}
    const aggComp=aggregate([
      {key:'a'.repeat(64),at:now+1000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:projAlpha,projectSource:'input',projectAt:now+1000,annotated:true}]},
      {key:'b'.repeat(64),at:now+2000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:projBeta,projectSource:'input',projectAt:now+2000,annotated:true}]}
    ])
    assert.equal(aggComp[0].project,'','Aggregate must compare full project identities when detecting competing claims')

    // 5. Save clean scopes for projAlpha, projBeta, projUniA, projUniB, Ops, plus Overview -> verify full identity picker & filtering
    assert.equal((await main(['scope','--project',projAlpha,'--en'],io)).saved,true)
    assert.equal((await main(['scope','--project',projBeta,'--en'],io)).saved,true)
    assert.equal((await main(['scope','--project',projUniA,'--en'],io)).saved,true)
    assert.equal((await main(['scope','--project',projUniB,'--en'],io)).saved,true)
    assert.equal((await main(['scope','--project','Ops','--en'],io)).saved,true)
    assert.equal((await main(['overview','--en'],io)).saved,true)
  `
  execFileSync(process.execPath,['--input-type=module','-e',body],{env,encoding:'utf8',stdio:'pipe'})

  const p60='A'.repeat(60)
  const projAlpha=p60+'-alpha'
  const projBeta=p60+'-beta'
  const uniBase='项目🚀'.repeat(20)
  const projUniA=uniBase+'甲'
  const projUniB=uniBase+'乙'

  // Fresh-process reopen: Overview and Saved only keep BOTH >60-char projects distinct in picker and filter cleanly without cross-leakage
  for(const opts of [{team:true,en:true},{team:true,cached:true,en:true}]){
    readFresh(opts,`
      assert(p.projects.includes(${JSON.stringify(projAlpha)}),'Full projAlpha in picker')
      assert(p.projects.includes(${JSON.stringify(projBeta)}),'Full projBeta in picker')
      assert(p.projects.includes(${JSON.stringify(projUniA)}),'Full projUniA in picker')
      assert(p.projects.includes(${JSON.stringify(projUniB)}),'Full projUniB in picker')
      assert(p.projects.includes('Ops'),'Short Ops in picker')
    `)
    readFresh({...opts,project:projAlpha},`
      assert.equal(p.total,1,'projAlpha filter returns exactly 1 row')
      assert.equal(tasks[0].t,'ALPHA_SECRET_TITLE')
      assert(!JSON.stringify(p.page).includes('BETA_REAL_TITLE'))
    `)
    readFresh({...opts,project:projBeta},`
      assert.equal(p.total,1,'projBeta filter returns exactly 1 row')
      assert.equal(tasks[0].t,'BETA_REAL_TITLE')
      assert(!JSON.stringify(p.page).includes('ALPHA_SECRET_TITLE'))
    `)
    readFresh({...opts,project:projAlpha,attention:true},`
      assert.equal(p.total,1,'projAlpha + attention returns ALPHA_SECRET_TITLE')
      assert.equal(tasks[0].t,'ALPHA_SECRET_TITLE')
    `)
    readFresh({...opts,project:projBeta,attention:true},`
      assert.equal(p.total,0,'projBeta + attention has 0 needs_you rows and never pulls projAlpha')
    `)
    readFresh({...opts,project:projUniB},`
      assert.equal(p.total,1,'Unicode >60-char projUniB filter returns exactly 1 row')
      assert.equal(tasks[0].t,'UNI_BETA_TASK')
      assert(!JSON.stringify(p.page).includes('UNI_ALPHA_TASK'))
    `)
  }
})

test('integrity R10 Finding 2: real v4.9.0 snapshot upgrade preserves authoritative annotated Finance without inventing provenance across orders, edits, withdrawals, expiry and reassignment',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-f2-v490-'))
  const v490Dir=mkdtempSync(join(tmpdir(),'boards-f2-v490-code-'))
  t.after(()=>{rmSync(home,{recursive:true,force:true});rmSync(v490Dir,{recursive:true,force:true})})
  if(!seedFromGit('05e0e60',join(v490Dir,'intelligent-ui'))){
    t.skip('Git object 05e0e60 (4.9.0) unavailable in shallow checkout')
    return
  }
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const v490Mod=pathToFileURL(join(v490Dir,'intelligent-ui','scripts','orca-boards.mjs')).href
  const candMod=pathToFileURL(resolve('intelligent-ui','scripts','orca-boards.mjs')).href
  const runIn=(modUrl,code)=>execFileSync(process.execPath,['--input-type=module','-e',`
    import assert from 'node:assert/strict'
    import {main,panel,aggregate} from ${JSON.stringify(modUrl)}
    const now=1700070000000
    ${code}
  `],{env,encoding:'utf8',stdio:'pipe'})

  // 1. Generate REAL v4.9.0 snapshots: old verified Ops on bot scope + newer authoritative Finance annotated only with a next step!
  runIn(v490Mod,`
    let kansoTask={id:'k-up-1',title:'UPGRADE_LEGACY_TASK',status:'doing',ref:'UP-1',sessions:[{sessionId:'c-1',workspaceId:'bot:b-1'}],updatedAt:now+10,priority:'high'}
    let stdinData=[{id:'n-ops',ref:'UP-1',title:'Ignored',status:'in_progress',project:'Ops'}]
    const io={
      runCli:async(...args)=>{
        if(args[0]==='plugin')return [kansoTask]
        if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'OpsBot',paused:false}]}
        if(args[0]==='bot'&&args[1]==='chats')return {chats:[{id:'c-1'}]}
        if(args[0]==='agent'&&args[1]==='list')return {agents:[{orcaSessionId:'c-1',workspaceId:'bot:b-1',state:'working'}]}
        if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
        if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[],nextCursor:null}
        throw Error('unhandled: '+args.join(' '))
      },
      readStdin:()=>JSON.stringify(stdinData),log:()=>{},err:()=>{},write:()=>{}
    }
    const rBot=await main(['scope','--bot','b-1','--stdin','--en'],io)
    assert.equal(rBot.saved,true)
    await new Promise(r=>setTimeout(r,25))
    kansoTask={...kansoTask,project:'Finance',updatedAt:now+100}
    stdinData=[{id:'n-fin',ref:'UP-1',title:'Ignored',status:'in_progress',next:'Ship Finance report'}]
    const rFin=await main(['scope','--project','Finance','--stdin','--en'],io)
    assert.equal(rFin.saved,true)
    assert.equal(rFin.board.rows[0].annotated,true)
    assert.equal(rFin.board.rows[0].project,'Finance')
    assert.equal(rFin.board.rows[0].projectSource,undefined,'v4.9.0 did not write projectSource')
    assert.deepEqual(panel({team:true,cached:true,en:true}).projects,['Finance'],'v4.9.0 baseline shows Finance')
  `)

  // 2. Reopen those EXACT v4.9.0 files on the upgraded candidate -> MUST keep Finance without inventing provenance!
  runIn(candMod,`
    const pSaved=panel({team:true,cached:true,en:true})
    const pFin=panel({team:true,cached:true,project:'Finance',en:true})
    const pOps=panel({team:true,cached:true,project:'Ops',en:true})
    assert.deepEqual(pSaved.projects,['Finance'],'Upgraded Saved only preserves authoritative legacy Finance')
    assert.equal(pFin.total,1,'Finance filter returns the task after upgrade')
    assert.equal(pOps.total,0,'Stale Ops is not shown')

    // 3. Post-upgrade transitions:
    //    (a) Kanso clears Finance -> unannotated bot refresh does NOT invent provenance or revive legacy Ops!
    let kansoTask={id:'k-up-1',title:'UPGRADE_LEGACY_TASK',status:'doing',ref:'UP-1',sessions:[{sessionId:'c-1',workspaceId:'bot:b-1'}],updatedAt:now+200,priority:'high'}
    let stdinData=[]
    const io={
      runCli:async(...args)=>{
        if(args[0]==='plugin')return [kansoTask]
        if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'OpsBot',paused:false}]}
        if(args[0]==='bot'&&args[1]==='chats')return {chats:[{id:'c-1'}]}
        if(args[0]==='agent'&&args[1]==='list')return {agents:[{orcaSessionId:'c-1',workspaceId:'bot:b-1',state:'working'}]}
        if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
        if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[],nextCursor:null}
        throw Error('unhandled: '+args.join(' '))
      },
      readStdin:()=>JSON.stringify(stdinData),log:()=>{},err:()=>{},write:()=>{}
    }
    await new Promise(r=>setTimeout(r,25))
    assert.equal((await main(['scope','--bot','b-1','--en'],io)).saved,true)
    assert.deepEqual(panel({team:true,cached:true,en:true}).projects,[],'Unannotated refresh after legacy Finance does not revive legacy Ops or invent Finance input claim')

    //    (b) Post-upgrade verified Ops reassignment after legacy Finance -> survives subsequent unannotated bot refresh!
    await new Promise(r=>setTimeout(r,25))
    stdinData=[{id:'re-ops',ref:'UP-1',title:'Ignored',status:'in_progress',project:'Ops',next:'Verified check'}]
    assert.equal((await main(['scope','--project','Ops','--stdin','--en'],io)).saved,true)
    assert.deepEqual(panel({team:true,cached:true,en:true}).projects,['Ops'])
    await new Promise(r=>setTimeout(r,25))
    kansoTask={...kansoTask,status:'review',description:'- [ ] Your approval needed',updatedAt:now+300}
    assert.equal((await main(['scope','--bot','b-1','--en'],io)).saved,true)
    const pAfterRe=panel({team:true,cached:true,project:'Ops',en:true})
    assert.equal(pAfterRe.total,1,'Verified Ops reassignment after legacy Finance survives unannotated bot refresh')
    assert.equal(pAfterRe.page.ui.children[0].p.tasks[0].s,'needs_you')

    //    (c) Direct aggregate() legacy tie & withdrawal checks
    const baseRow={id:'kanso:k-leg',source:'kanso',status:'in_progress',title:'Leg',ref:'L-1',project:'',outcome:'进行中 · Doing',owner:'',next:'',evidence:'Kanso · L-1',at:now,priority:1}
    // Unannotated source@T beats legacy annotated@T on equal timestamp in both key orders
    for(const [sk,lk] of [['0'.repeat(64),'f'.repeat(64)],['f'.repeat(64),'0'.repeat(64)]]){
      const tie=aggregate([
        {key:sk,at:now+1000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:'Finance'}]},
        {key:lk,at:now+1000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:'Ops',annotated:true}]}
      ])
      assert.equal(tie[0].project,'Finance')
    }
    // Newer explicit withdrawal clears legacy annotated row
    const legWithdrawn=aggregate([
      {key:'a'.repeat(64),at:now+1000,failed:[],sources:{kanso:'ok'},rows:[{...baseRow,project:'Ops',annotated:true}]},
      {key:'b'.repeat(64),at:now+2000,failed:[],sources:{kanso:'ok'},withdrawnProjects:[{id:'kanso:k-leg',at:now+2000}],rows:[]}
    ])
    assert.equal(legWithdrawn[0].project,'','Newer explicit withdrawal clears legacy annotated project')
  `)
})

test('integrity R10 Finding 3: modern -> older CLI fallback protects closed-chat-only task lacking workspaceId while allowing genuinely removed rows, unrelated bots, recovery and native-only saves',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-f3-older-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const readFresh=(opts,code)=>execFileSync(process.execPath,['--input-type=module','-e',
    `import assert from 'node:assert/strict';import {panel} from '${mod}';const p=panel(${JSON.stringify(opts)});const tasks=p.page?p.page.ui.children[0].p.tasks:[];${code}`],
    {env,encoding:'utf8',stdio:'pipe'})

  const body=`
    import assert from 'node:assert/strict'
    import {main,panel} from '${mod}'
    const now=1700080000000
    let chatMode='modern'
    let agentsResp=[]
    let kansoResp=[
      {id:'k-open-only',title:'OPEN_CHAT_TASK',status:'doing',ref:'CH-1',project:'Ops',sessions:[{sessionId:'open-chat-1'}],updatedAt:now+10,priority:'high'},
      {id:'k-closed-only',title:'CLOSED_CHAT_ONLY_TASK',status:'doing',ref:'CH-3',project:'Ops',sessions:[{sessionId:'closed-chat-1'}],updatedAt:now+20,priority:'high'},
      {id:'k-other-ws',title:'OTHER_BOT_WS_TASK',status:'doing',ref:'CH-B2',project:'Fin',sessions:[{sessionId:'b2-closed',workspaceId:'bot:b-2'}],updatedAt:now+25,priority:'low'},
      {id:'k-other-agent',title:'OTHER_BOT_ACTIVE_TASK',status:'doing',ref:'CH-B2A',project:'Fin',sessions:[{sessionId:'b2-open'}],updatedAt:now+26,priority:'low'}
    ]
    let itemsResp=[{uid:'u-70',number:70,title:'NATIVE_70',status:'needs_you',owner:{botId:'b-1',name:'BotOne'},updatedAt:now+30}]
    const io={
      runCli:async(...args)=>{
        if(args[0]==='plugin')return kansoResp
        if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'BotOne',paused:false},{id:'b-2',name:'BotTwo',paused:false}]}
        if(args[0]==='bot'&&args[1]==='chats'){
          const hasAll=args.includes('--all')
          if(chatMode==='older'){
            if(hasAll)throw Object.assign(Error('unknown flag: --all'),{stderr:'unknown flag: --all'})
            return {chats:[{id:'open-chat-1'}]}
          }
          if(chatMode==='older-empty'){
            if(hasAll)throw Object.assign(Error('unknown flag: --all'),{stderr:'unknown flag: --all'})
            return {chats:[]}
          }
          if(chatMode==='unsupported')throw Object.assign(Error('unknown command: chats'),{stderr:'unknown command: chats'})
          if(chatMode==='malformed')return {chats:[null,{id:'open-chat-1'}]}
          return {chats:hasAll?[{id:'open-chat-1'},{id:'closed-chat-1',closed:true}]:[{id:'open-chat-1'}]}
        }
        if(args[0]==='agent'&&args[1]==='list')return {agents:agentsResp}
        if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
        if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:itemsResp,nextCursor:null}
        throw Error('unhandled: '+args.join(' '))
      },
      log:()=>{},err:()=>{},write:()=>{}
    }
    const tick=()=>new Promise(r=>setTimeout(r,20))

    // 1. Modern CLI saves complete 3-row snapshot (open-only + closed-only + native #70)
    agentsResp=[{orcaSessionId:'b2-open',workspaceId:'bot:b-2',state:'working'}]
    const rMod=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rMod.saved,true)
    assert.equal(rMod.board.sources.kanso,'ok')
    assert.deepEqual(rMod.board.failed,[])
    assert.equal(rMod.board.rows.length,3)
    const key=rMod.board.key

    // 2. Switch to older CLI fallback with empty agents: MUST mark partial + Bot chats (active only) and KEEP 3-row snapshot!
    await tick()
    chatMode='older'
    agentsResp=[]
    const rOld=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rOld.saved,false,'Older CLI fallback must protect complete snapshot when closed-chat-only membership cannot be proven')
    assert.equal(rOld.board.sources.kanso,'partial','Degraded read must never be labeled complete')
    assert(rOld.board.failed.includes('Bot chats (active only)'))
    assert.equal(panel({team:false,key,en:true}).total,3,'Complete 3-row snapshot retained on disk')

    // 3. Also protect under older-empty, unsupported, and malformed bot chats
    for(const mode of ['older-empty','unsupported','malformed']){
      chatMode=mode
      const rBad=await main(['scope','--bot','b-1','--en'],io)
      assert.equal(rBad.saved,false,'Degraded mode '+mode+' must protect snapshot')
      assert.equal(rBad.board.sources.kanso,'partial')
      assert.equal(panel({team:false,key,en:true}).total,3)
    }

    // 4. Switch back to modern CLI: recovers cleanly!
    await tick()
    chatMode='modern'
    agentsResp=[{orcaSessionId:'b2-open',workspaceId:'bot:b-2',state:'working'}]
    const rRec=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rRec.saved,true,'Recovery on modern CLI saves cleanly')
    assert.equal(rRec.board.sources.kanso,'ok')
    assert.deepEqual(rRec.board.failed,[])
    assert.equal(rRec.board.rows.length,3)

    // 5. Genuinely removed closed-chat-only row (deleted or unlinked or moved to b-2) + unrelated b-2 tasks under older CLI saves cleanly!
    await tick()
    chatMode='older'
    kansoResp=[
      {id:'k-open-only',title:'OPEN_CHAT_TASK',status:'doing',ref:'CH-1',project:'Ops',sessions:[{sessionId:'open-chat-1'}],updatedAt:now+100,priority:'high'},
      {id:'k-other-ws',title:'OTHER_BOT_WS_TASK',status:'doing',ref:'CH-B2',project:'Fin',sessions:[{sessionId:'b2-closed',workspaceId:'bot:b-2'}],updatedAt:now+100,priority:'low'},
      {id:'k-other-agent',title:'OTHER_BOT_ACTIVE_TASK',status:'doing',ref:'CH-B2A',project:'Fin',sessions:[{sessionId:'b2-open'}],updatedAt:now+100,priority:'low'},
      {id:'k-unlinked',title:'UNLINKED_TASK',status:'doing',ref:'CH-U',project:'Ops',sessions:[],updatedAt:now+100,priority:'low'}
    ]
    const rGenRem=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rGenRem.saved,true,'Genuinely removed closed-chat task with only proven unrelated/unlinked tasks saves cleanly on older CLI')
    assert.equal(rGenRem.board.sources.kanso,'ok')
    assert.deepEqual(rGenRem.board.failed,[])
    assert.equal(rGenRem.board.rows.length,2)

    // 6. Native-only healthy save with Kanso off on older CLI succeeds cleanly!
    await main(['configure','kanso','off'],{log:()=>{}})
    await tick()
    itemsResp=[{uid:'u-70',number:70,title:'NATIVE_70_UPDATED',status:'in_progress',owner:{botId:'b-1',name:'BotOne'},updatedAt:now+200}]
    const rNat=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rNat.saved,true,'Native-only healthy save works on older CLI when Kanso is off')
    assert.equal(rNat.board.sources.kanso,'off')
    assert.equal(rNat.board.sources.orcaItems,'ok')
    await main(['configure','kanso','on'],{log:()=>{}})
  `
  execFileSync(process.execPath,['--input-type=module','-e',body],{env,encoding:'utf8',stdio:'pipe'})
  readFresh({team:false,en:true},`
    assert.equal(p.total,1)
    assert.equal(tasks[0].t,'NATIVE_70_UPDATED')
  `)
})

test('integrity R10 Finding 4: local checked/unchecked states never alter source truth across source done/canceled, reopen, undo before/after reopen, changed/cleared projects and opt-outs',t=>{
  const home=mkdtempSync(join(tmpdir(),'boards-f4-local-'))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  deploy(home)
  const env={...process.env,USERPROFILE:home,HOME:home,ORCA_CHAT_SCRATCH_DIR:home,ORCA_ENVIRONMENT:'local'}
  const mod='./intelligent-ui/scripts/orca-boards.mjs'
  const readFresh=(opts,code)=>execFileSync(process.execPath,['--input-type=module','-e',
    `import assert from 'node:assert/strict';import {panel} from '${mod}';const p=panel(${JSON.stringify(opts)});const tasks=p.page?p.page.ui.children[0].p.tasks:[];${code}`],
    {env,encoding:'utf8',stdio:'pipe'})
  const runScript=code=>execFileSync(process.execPath,['--input-type=module','-e',`
    import assert from 'node:assert/strict'
    import {main,panel} from '${mod}'
    const now=1700090000000
    ${code}
  `],{env,encoding:'utf8',stdio:'pipe'})

  // 1. Old Ops claim -> newer open bot snapshot -> local check -> source closes to done -> bot refresh
  runScript(`
    let task={id:'k-lc-1',title:'LOCAL_CHECK_TRUTH',status:'doing',ref:'LC-1',sessions:[{sessionId:'c-1',workspaceId:'bot:b-1'}],updatedAt:now+10,priority:'high'}
    let stdinData=[{id:'n-ops',ref:'LC-1',title:'Ignored',status:'in_progress',project:'Ops'}]
    const io={
      runCli:async(...args)=>{
        if(args[0]==='plugin')return [task]
        if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'OpsBot',paused:false}]}
        if(args[0]==='bot'&&args[1]==='chats')return {chats:[{id:'c-1'}]}
        if(args[0]==='agent'&&args[1]==='list')return {agents:[{orcaSessionId:'c-1',workspaceId:'bot:b-1',state:'working'}]}
        if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
        if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[],nextCursor:null}
        throw Error(args.join(' '))
      },
      readStdin:()=>JSON.stringify(stdinData),log:()=>{},err:()=>{},write:()=>{}
    }
    const tick=()=>new Promise(r=>setTimeout(r,20))

    assert.equal((await main(['scope','--project','Ops','--stdin','--en'],io)).saved,true)
    await tick()
    const rBotOpen=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rBotOpen.saved,true)
    const botKey=rBotOpen.board.key

    // Check locally while open -> Ops stays in picker and filter for undo
    const pOpen=panel({team:true,cached:true,en:true})
    const chk=pOpen.checks['1']
    panel({team:true,cached:true,action:'complete',task:chk.task,value:true,rev:pOpen.completionRev})
    assert.deepEqual(panel({team:true,cached:true,en:true}).projects,['Ops'])
    assert.equal(panel({team:true,cached:true,project:'Ops',en:true}).checks['1'].checked,true)

    // Source closes to done + bot refreshes -> BOTH direct bot and Saved only must show source Done, disabled:true, and NO stale Ops revival!
    await tick()
    task={...task,status:'done',updatedAt:now+100}
    assert.equal((await main(['scope','--bot','b-1','--en'],io)).saved,true)
    const pDirectDone=panel({team:false,key:botKey,en:true})
    const pSavedDone=panel({team:true,cached:true,en:true})
    assert.deepEqual(pDirectDone.projects,[])
    assert.deepEqual(pSavedDone.projects,[],'Source-closed task must NOT revive stale Ops even while locally checked')
    assert.equal(panel({team:true,cached:true,project:'Ops',en:true}).total,0)
    assert.equal(pDirectDone.checks['1'].disabled,true,'Direct source-closed checkbox disabled')
    assert.equal(pSavedDone.checks['1'].disabled,true,'Saved-only source-closed checkbox disabled')
    assert.equal(pDirectDone.page.ui.children[0].p.tasks[0].o,'Done')
    assert.equal(pSavedDone.page.ui.children[0].p.tasks[0].o,'Done')
    assert.throws(()=>panel({team:true,cached:true,action:'complete',task:chk.task,value:false,rev:pSavedDone.completionRev}),/Task changed/)
  `)
  // Reopen in fresh process while source-closed
  readFresh({team:true,cached:true,en:true},`
    assert.deepEqual(p.projects,[])
    assert.equal(p.checks['1'].checked,true)
    assert.equal(p.checks['1'].disabled,true)
    assert.equal(tasks[0].s,'done')
    assert.equal(tasks[0].o,'Done')
  `)

  // 2. Reopen in Kanso (done -> doing) -> local undo AFTER reopen, then changed/cleared projects while checked, then source canceled, then opt-outs!
  runScript(`
    let task={id:'k-lc-1',title:'LOCAL_CHECK_TRUTH',status:'doing',ref:'LC-1',sessions:[{sessionId:'c-1',workspaceId:'bot:b-1'}],updatedAt:now+200,priority:'high'}
    let nativeItem={uid:'u-can',number:404,title:'CANCELED_NATIVE_404',status:'in_progress',owner:{botId:'b-1',name:'OpsBot'},updatedAt:now+200}
    const io={
      runCli:async(...args)=>{
        if(args[0]==='plugin')return [task]
        if(args[0]==='bot'&&args[1]==='list')return {bots:[{id:'b-1',name:'OpsBot',paused:false}]}
        if(args[0]==='bot'&&args[1]==='chats')return {chats:[{id:'c-1'}]}
        if(args[0]==='agent'&&args[1]==='list')return {agents:[{orcaSessionId:'c-1',workspaceId:'bot:b-1',state:'working'}]}
        if(args[0]==='worktree'&&args[1]==='list')return {worktrees:[]}
        if(args[0]==='bot'&&args[1]==='item'&&args[2]==='list')return {items:[nativeItem],nextCursor:null}
        throw Error(args.join(' '))
      },
      log:()=>{},err:()=>{},write:()=>{}
    }
    const tick=()=>new Promise(r=>setTimeout(r,20))

    // Reopen k-lc-1 to doing -> local undo AFTER reopen works cleanly!
    await tick()
    const rReopen=await main(['scope','--bot','b-1','--en'],io)
    assert.equal(rReopen.saved,true)
    const pReopened=panel({team:true,cached:true,en:true})
    const kRowCheck=Object.values(pReopened.checks).find(c=>c.checked&&!c.disabled)
    assert(kRowCheck,'Reopened task exposes undoable local check')
    panel({team:true,cached:true,action:'complete',task:kRowCheck.task,value:false,rev:pReopened.completionRev})
    const pAfterUndo=panel({team:true,cached:true,project:'Ops',en:true})
    assert.equal(pAfterUndo.page.ui.children[0].p.tasks[0].s,'in_progress')

    // Local check native #404 -> then source cancels #404 -> MUST show Canceled (disabled:true, checked:false), NEVER Completed locally / Done!
    const pNatOpen=panel({team:true,cached:true,en:true})
    const natChk=pNatOpen.checks['404']
    panel({team:true,cached:true,action:'complete',task:natChk.task,value:true,rev:pNatOpen.completionRev})
    await tick()
    nativeItem={...nativeItem,status:'canceled',updatedAt:now+300}
    assert.equal((await main(['scope','--bot','b-1','--en'],io)).saved,true)
    const pNatCan=panel({team:true,cached:true,en:true})
    const canRow=pNatCan.page.ui.children[0].p.tasks.find(x=>x.id==='404')
    assert.equal(canRow.s,'canceled','Source canceled must never be overwritten to done by prior local check')
    assert.equal(pNatCan.checks['404'].checked,false)
    assert.equal(pNatCan.checks['404'].disabled,true)

    // Local check while open + changed project (Finance) + cleared project ('') + opt-out (kanso off)
    const pCur=panel({team:true,cached:true,en:true})
    panel({team:true,cached:true,action:'complete',task:kRowCheck.task,value:true,rev:pCur.completionRev})
    await tick()
    task={...task,project:'Finance',updatedAt:now+400}
    assert.equal((await main(['scope','--bot','b-1','--en'],io)).saved,true)
    assert.deepEqual(panel({team:true,cached:true,en:true}).projects,['Finance'],'Changed source project Finance wins while locally checked')
    await tick()
    delete task.project
    assert.equal((await main(['scope','--bot','b-1','--en'],io)).saved,true)
    assert.deepEqual(panel({team:true,cached:true,en:true}).projects,[],'Cleared source project stays cleared while locally checked (no stale Ops revival)')

    // Opt-out privacy while locally checked
    await main(['configure','kanso','off'],{log:()=>{}})
    const pOff=panel({team:true,cached:true,en:true})
    assert(!pOff.page.ui.children[0].p.tasks.some(x=>x.t==='LOCAL_CHECK_TRUTH'),'Kanso opt-out hides locally checked Kanso row')
    await main(['configure','kanso','on'],{log:()=>{}})
  `)
})

test('upgrade contract: stable 4.8.0, 4.8.1, 4.9.0 and previous candidates -> 4.9.1-rc.3 -> next release recognition, automatic upgrade ordering, backups, autoSkill opt-out preservation and tamper refusal',async t=>{
  const skillPkg=JSON.parse(readFileSync('intelligent-ui/package.json','utf8'))
  const manifestPkg=JSON.parse(readFileSync('orca-plugin.json','utf8'))
  const deploySrc=readFileSync('deploy.mjs','utf8')

  await t.test('automatic upgrade version ordering and manifest fingerprint registration',()=>{
    assert.equal(skillPkg.version,manifestPkg.version)
    assert.equal(skillPkg.version,'4.9.1-rc.3')
    assert.equal(newer(manifestPkg.version,'4.8.0'),true,'Automatic upgrade recognizes candidate newer than 4.8.0')
    assert.equal(newer(manifestPkg.version,'4.8.1'),true,'Automatic upgrade recognizes candidate newer than published 4.8.1')
    assert.equal(newer(manifestPkg.version,'4.8.2-rc.1'),true,'Automatic upgrade recognizes candidate newer than 4.8.2-rc.1')
    assert.equal(newer(manifestPkg.version,'4.9.0-rc.1'),true,'Automatic upgrade recognizes candidate newer than 4.9.0-rc.1')
    assert.equal(newer(manifestPkg.version,'4.9.0'),true,'Automatic upgrade recognizes candidate newer than published 4.9.0')
    assert.equal(newer(manifestPkg.version,'4.9.1-rc.1'),true,'Automatic upgrade recognizes candidate newer than 4.9.1-rc.1')
    assert.equal(newer(manifestPkg.version,'4.8.1-rc.1'),true,'Automatic upgrade recognizes candidate newer than 4.8.1-rc.1')
    assert.equal(newer(manifestPkg.version,'4.8.1-rc.2'),true,'Automatic upgrade recognizes candidate newer than 4.8.1-rc.2')
    assert.equal(newer(manifestPkg.version,'4.8.1-rc.3'),true,'Automatic upgrade recognizes candidate newer than 4.8.1-rc.3')
    assert.equal(newer(manifestPkg.version,'4.8.1-rc.4'),true,'Automatic upgrade recognizes candidate newer than 4.8.1-rc.4')
    assert.equal(newer(manifestPkg.version,'4.8.1-rc.5'),true,'Automatic upgrade recognizes candidate newer than 4.8.1-rc.5')
    assert.equal(newer(manifestPkg.version,'4.8.1-rc.6'),true,'Automatic upgrade recognizes candidate newer than 4.8.1-rc.6')
    assert.equal(newer(manifestPkg.version,'4.8.1-rc.7'),true,'Automatic upgrade recognizes candidate newer than 4.8.1-rc.7')
    assert.equal(newer('4.9.1',manifestPkg.version),true,'Next patch release 4.9.1 is newer than candidate')
    assert.equal(newer('4.10.0',manifestPkg.version),true,'Next minor release is newer than candidate')
    assert.equal(newer('4.9.1-rc.1',manifestPkg.version),false,'Candidate does not downgrade to 4.9.1-rc.1')
    assert.equal(newer('4.9.0',manifestPkg.version),false,'Candidate does not downgrade to 4.9.0')
    assert.equal(newer('4.8.1',manifestPkg.version),false,'Candidate does not downgrade to 4.8.1')
    assert.equal(newer('4.8.0',manifestPkg.version),false,'Candidate does not downgrade to 4.8.0')
    const h=f=>createHash('sha256').update(readFileSync(join('intelligent-ui',f))).digest('hex')
    const liveManifest=Object.fromEntries(deployFiles.map(f=>[f,h(f)]))
    const liveFingerprint=createHash('sha256').update(JSON.stringify(Object.entries(liveManifest).sort())).digest('hex')
    assert(deploySrc.includes("'"+skillPkg.version+"':'"+liveFingerprint+"'"),'Current skill manifest fingerprint must be registered in deploy.mjs')
    assert(deploySrc.includes("'4.9.1-rc.1':'70fb6c45055b8db425d38fc71cfd68900a35992c251f43f7650d06678f002bb7'"),'Previous public candidate 4.9.1-rc.1 fingerprint preserved')
    assert(deploySrc.includes("'4.9.0':'cc9513fdff346667751ed87b324d6e325d56fa0c6aa5167c8626424c47dc626f'"),'Published 4.9.0 fingerprint preserved')
    assert(deploySrc.includes("'4.9.0-rc.1':'76278df9a715ea441bf400bcbddf99829e29f655414c8b291c5264af17af9e0b'"),'Previous candidate 4.9.0-rc.1 fingerprint preserved')
    assert(deploySrc.includes("'4.8.2-rc.1':'ecc1c1832732e229389c1efd0bcc6aa3591a5f1eb031f4ee16a0517564cb3a3f'"),'Previous candidate 4.8.2-rc.1 fingerprint preserved')
    assert(deploySrc.includes("'4.8.1':'c54823bf5055ac27de590cf4da10a391b9c79221ce7838d605359d5d7effdbec'"),'Published 4.8.1 fingerprint preserved')
    assert(deploySrc.includes("'4.8.1-rc.7':'0b2a34ffe6f17b4636b4f0337b7761a5b14a182d0e1b0cf35ada4ad775dcab5e'"),'Previous candidate 4.8.1-rc.7 fingerprint preserved')
    assert(deploySrc.includes("'4.8.1-rc.6':'1685fc084d1d16d86024cb882a8416acdd92db8f3736d3971900bac27b0538b9'"),'Previous candidate 4.8.1-rc.6 fingerprint preserved')
    assert(deploySrc.includes("'4.8.1-rc.5':'47daa2548a7bcd19beff8345fe206576c3419a325e5851a5bf26a8cd974cf619'"),'Previous candidate 4.8.1-rc.5 fingerprint preserved')
    assert(deploySrc.includes("'4.8.1-rc.4':'0caacd7b5a0b80e70b3976c5c7be00dedbb539e5ced1ade59fbc3323a6c921dc'"),'Previous candidate 4.8.1-rc.4 fingerprint preserved')
    assert(deploySrc.includes("'4.8.1-rc.3':'d67937e233f88374c445d970f789ae4264b4185276182f1ca0a114a9bfa52a5c'"),'Previous candidate 4.8.1-rc.3 fingerprint preserved')
    assert(deploySrc.includes("'4.8.1-rc.2':'35195431b3a4f20991f16760fb9d6f43d045942a1f44ee643f7522939e586753'"),'Previous candidate 4.8.1-rc.2 fingerprint preserved')
    assert(deploySrc.includes("'4.8.1-rc.1':'1eaff0f30f77e1a6d9dd17c39b32de588b83f20532fdcc7a1b4623acfab17f9f'"),'Previous candidate 4.8.1-rc.1 fingerprint preserved')
    assert(deploySrc.includes("'4.8.0':'599cfc4291efc8d65ebc0637fc666c47e6f35642cb9fb7d454f27de45ca29823'"),'Published 4.8.0 fingerprint preserved')
  })

  for(const [ref,ver] of [['f6364d6','4.9.1-rc.1'],['05e0e60','4.9.0'],['1a93817','4.9.0-rc.1'],['c43f611','4.8.2-rc.1'],['c18ac59','4.8.1'],['518b30e','4.8.1-rc.7'],['bdd0ba6','4.8.0'],['369eeae','4.8.1-rc.1'],['fa943ca','4.8.1-rc.2'],['94139bf','4.8.1-rc.3'],['1968568','4.8.1-rc.4'],['7e42415','4.8.1-rc.5'],['421aab5','4.8.1-rc.6']]){
    await t.test('legacy upgrade and restore from '+ver+' ('+ref+')',st=>{
      const home=mkdtempSync(join(tmpdir(),'boards-upgrade-'+ver+'-'))
      st.after(()=>rmSync(home,{recursive:true,force:true}))
      const shared=join(home,'.agents','skills','intelligent-ui')
      if(!seedFromGit(ref,shared)){
        st.skip('Git object '+ref+' ('+ver+') unavailable in shallow checkout')
        return
      }
      assert.equal(deploy(home,'--upgrade'),'Installed V4','Upgrades cleanly from '+ver)
      assert(existsSync(join(home,'.agents','.orca-skill-backups','intelligent-ui-v'+ver,'scripts','orca-boards.mjs')))
      assert.equal(deploy(home,'--restore-'+ver),'Restored V'+ver,'Safe rollback to '+ver)
      assert.equal(deploy(home,'--upgrade'),'Installed V4','Re-upgrades cleanly from '+ver)
      assert.equal(deploy(home,'--upgrade'),'Kept')
    })
  }

  await t.test('upstream 4.9.0 autoSkill opt-in upgrades published 4.9.0 to 4.9.1-rc.3 while preserving board opt-outs',st=>{
    const home=mkdtempSync(join(tmpdir(),'boards-autoskill-490-'))
    st.after(()=>rmSync(home,{recursive:true,force:true}))
    const shared=join(home,'.agents','skills','intelligent-ui')
    if(!seedFromGit('05e0e60',shared)){
      st.skip('Git object 05e0e60 (4.9.0) unavailable in shallow checkout')
      return
    }
    const boardsDir=join(home,'.agents','intelligent-ui','boards')
    mkdirSync(boardsDir,{recursive:true})
    const prefsPath=join(boardsDir,'settings.json')
    writeFileSync(prefsPath,JSON.stringify({key:'settings',schema:1,rev:'r-optout',saved:1,save:false,kanso:false,orca:false}))
    writeFileSync(join(home,'.agents','intelligent-ui','orca-downloads.json'),JSON.stringify({enabled:false,port:0,key:'f'.repeat(64)}))
    const workerUrl=new URL('../plugin/worker.mjs',import.meta.url).href
    execFileSync(process.execPath,['--input-type=module','-e',`
      import assert from 'node:assert/strict'
      import activate from ${JSON.stringify(workerUrl)}
      const methods={}
      activate({panels:{handle:(k,fn)=>{methods[k]=fn}},settings:{get:k=>k==='autoSkill'}})
      const res=await methods.catalog({lang:'en'})
      assert.equal(res.ok,true,res.error)
      assert.equal(res.value.version,'4.9.1-rc.3')
      assert.equal(res.value.retained,false)
    `],{env:{...process.env,HOME:home,USERPROFILE:home},timeout:15000})
    const after=JSON.parse(readFileSync(prefsPath,'utf8'))
    assert.equal(after.save,false)
    assert.equal(after.kanso,false)
    assert.equal(after.orca,false)
    assert(existsSync(join(home,'.agents','.orca-skill-backups','intelligent-ui-v4.9.0','scripts','orca-boards.mjs')))
  })

  await t.test('simulated next release upgrade and backup from installed candidate',st=>{
    const home=mkdtempSync(join(tmpdir(),'boards-next-home-'))
    st.after(()=>rmSync(home,{recursive:true,force:true}))
    assert.equal(deploy(home),'Installed V4')
    const nextRepo=mkdtempSync(join(tmpdir(),'boards-next-'))
    st.after(()=>rmSync(nextRepo,{recursive:true,force:true}))
    for(const f of deployFiles){
      const dest=join(nextRepo,'intelligent-ui',f)
      mkdirSync(dirname(dest),{recursive:true})
      writeFileSync(dest,readFileSync(join('intelligent-ui',f)))
    }
    writeFileSync(join(nextRepo,'intelligent-ui','SKILL.md'),readFileSync(join('intelligent-ui','SKILL.md'),'utf8')+'\n<!-- next -->\n')
    writeFileSync(join(nextRepo,'deploy.mjs'),deploySrc)
    const nextRes=execFileSync(process.execPath,['--input-type=module','-e',
      "import {deploy} from './deploy.mjs';console.log(deploy("+JSON.stringify(home)+",'--upgrade'))"],
      {cwd:nextRepo,encoding:'utf8'}).trim()
    assert.equal(nextRes,'Installed V4','Next release must recognize installed candidate and upgrade cleanly')
    assert(existsSync(join(home,'.agents','.orca-skill-backups','intelligent-ui-v'+skillPkg.version,'scripts','orca-boards.mjs')))
  })

  await t.test('modified-file tamper refusal',st=>{
    const tamperHome=mkdtempSync(join(tmpdir(),'boards-tamper-'))
    st.after(()=>rmSync(tamperHome,{recursive:true,force:true}))
    assert.equal(deploy(tamperHome),'Installed V4')
    writeFileSync(join(tamperHome,'.agents','skills','intelligent-ui','SKILL.md'),readFileSync(join('intelligent-ui','SKILL.md'),'utf8')+'\n<!-- tampered -->\n')
    assert.throws(()=>deploy(tamperHome,'--upgrade'),/Different installed files/)
  })
})
