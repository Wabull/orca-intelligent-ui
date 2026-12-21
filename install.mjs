import { execFileSync } from 'node:child_process'
import { lstatSync, mkdirSync, realpathSync, symlinkSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join, relative, sep } from 'node:path'
import { deploy } from './deploy.mjs'
import assert from 'node:assert/strict'

const home = homedir()
const name = 'intelligent-ui'
const action=process.argv[2]
assert([undefined,'--upgrade','--rollback','--restore-2.0','--restore-2.1','--restore-2.2','--restore-3.0','--restore-4.0','--restore-4.0.1','--restore-4.1.0','--restore-4.1.0-legend','--restore-4.1.0-library','--restore-4.1.0-compose','--restore-4.2.0','--restore-4.2.0-panel','--restore-4.2.1','--restore-4.2.2','--restore-4.2.3','--restore-4.2.4','--restore-4.3.2','--restore-4.4.0','--restore-4.5.0-rc.3','--restore-4.5.0','--restore-4.6.1'].includes(action) && process.argv.length<=3,'Use --upgrade, --restore-4.6.1, --restore-4.5.0, --restore-4.5.0-rc.3, --restore-4.4.0, --restore-4.3.2, --restore-4.2.4, --restore-4.2.3, --restore-4.2.2, --restore-4.2.1, --restore-4.2.0-panel, --restore-4.2.0, --restore-4.1.0-compose, --restore-4.1.0-library, --restore-4.1.0-legend, --restore-4.1.0, --restore-4.0.1, --restore-4.0, --restore-3.0, --restore-2.2, --restore-2.1, --restore-2.0 or --rollback')
const shared = join(home,'.agents','skills',name)
// Ask the installed Orca build where each detected agent reads shared skills.
const cli = process.env.ORCA_CLI_COMMAND || (process.platform === 'win32' ? 'orca.exe' : 'orca')
const {plan} = JSON.parse(execFileSync(cli, ['skills','install','--skill','orca-cli','--dry-run','--json'], {encoding:'utf8',windowsHide:true}))
assert.equal(plan.homeDirectory,home)
const ops = plan.skills.find(s=>s.name==='orca-cli').ops
const targets = new Set()
for (const op of ops) {
  const dir = dirname(op.path)
  const parts = relative(home,dir).split(sep)
  assert(basename(op.path)==='orca-cli' && parts[0].startsWith('.') && !parts.includes('..') && basename(dir)==='skills', 'Unsupported skills directory: '+dir)
  if (join(dir,name)!==shared) targets.add(join(dir,name))
}
const pending = []
for (const dest of targets) {
  const current = lstatSync(dest,{throwIfNoEntry:false})
  if (!current) pending.push(dest)
  else {
    assert(current.isSymbolicLink() && realpathSync(dest)===realpathSync(shared), 'Conflict: '+dest)
  }
}
console.log(deploy(home,action),shared)
for (const dest of pending) {
  mkdirSync(dirname(dest),{recursive:true})
  symlinkSync(shared,dest,process.platform === 'win32' ? 'junction' : 'dir')
}
for (const dest of targets) console.log(pending.includes(dest) ? 'Installed' : 'Kept',dest)
