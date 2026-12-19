import {linkSync,unlinkSync,lstatSync,mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {compile,render} from './compiler.mjs'

// Keep local components outside both chat scratch and the versioned installation.
const base=join(homedir(),'.agents','intelligent-ui')
const dir=join(base,'components')
function checkDir() {
  for (const path of [base,dir]) {
    const info=lstatSync(path,{throwIfNoEntry:false})
    if (!info) return false
    assert(info.isDirectory(),'Expected a real component directory')
  }
  return true
}
function pathFor(id) {
  assert(typeof id==='string' && /^[a-z][a-z0-9-]{0,47}$/.test(id) &&
    !/^(con|prn|aux|nul|com\d|lpt\d)$/.test(id),'Use a short lowercase component id')
  return join(dir,id+'.jsx')
}
function entries() {
  return checkDir()?readdirSync(dir).filter(f=>f.endsWith('.jsx')).map(f=>f.slice(0,-4)):[]
}
export function load(id) {
  const file=pathFor(id)
  const info=checkDir() && lstatSync(file,{throwIfNoEntry:false})
  assert(info && info.isFile() && info.size<=128*1024,'Missing or invalid component: '+id)
  return readFileSync(file,'utf8')
}
export function reuse(id,params) {
  return render(load(id),params)
}
export function list(query='',limit=16) {
  const matches=[]
  for(const id of entries()) {
    try {
      const {ui,defaults}=compile(load(id))
      const title=ui.p.title
      if ([id,title,...Object.keys(defaults)].some(s=>s.toLowerCase().includes(query.toLowerCase())))
        matches.push({title,example:{use:id,params:defaults}})
    } catch { console.error('Skipped invalid component',JSON.stringify(id)) }
  }
  if (matches.length>limit) console.error('Showing 16 of '+matches.length+'. Narrow the search with --list keyword.')
  return matches.slice(0,limit)
}
export function save(id,source) {
  const file=pathFor(id)
  source=source.trim().replaceAll('\r\n','\n')
  const {ui,defaults}=compile(source)
  assert(Object.keys(defaults).length,'Define reusable Param values first')
  // The caller must supply a generic template. Never capture a reply or its arguments.
  assert(!ui.p.source && !/<Series\b|[a-z]:[\\/]|\/\/|\/\*|@|(?:api[_-]?key|password|token)\s*[:=]/i.test(source),
    'Remove data series, references, paths, comments and private values before saving')
  assert(Buffer.byteLength(render(source))<512000,'Template preview too large')
  for (const other of entries()) {
    let existing
    try { existing=load(other) } catch { continue }
    if (existing===source) return {status:'kept',use:other,params:defaults}
  }
  assert(!lstatSync(file,{throwIfNoEntry:false}),'Name in use. Choose a different component id.')
  mkdirSync(dir,{recursive:true,mode:0o700})
  checkDir()
  writeFileSync(file,source,{flag:'wx',mode:0o600})
  return {status:'saved',use:id,params:defaults}
}

export function archive(id,expected) {
  const file=pathFor(id)
  assert(load(id)===expected,'Template changed. Refresh first.')
  const backup=file+'.'+Date.now()+'.bak'
  linkSync(file,backup)
  unlinkSync(file)
}
