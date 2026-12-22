import {deploy} from '../deploy.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {compile} from '../intelligent-ui/engine/compiler.mjs'
import {task,view,aggregate} from '../intelligent-ui/scripts/orca-boards.mjs'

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
