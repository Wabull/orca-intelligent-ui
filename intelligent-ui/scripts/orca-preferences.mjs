import {createHash,randomUUID} from 'node:crypto'
import {copyFileSync,constants,lstatSync,mkdirSync,readFileSync,renameSync,rmdirSync,unlinkSync,writeFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'

const folder=join(homedir(),'.agents','intelligent-ui')
const file=join(folder,'orca-preferences.json')
const keys=['singleTaskTracker','teamTaskTracker']
const defaults=Object.fromEntries(keys.map(key=>[key,true]))
let previous={}

export function readPreferences(){
  let revision=null,error=null
  let values=Object.fromEntries(keys.map(key=>[key,previous[key]??null]))
  try {
    const info=lstatSync(file,{throwIfNoEntry:false})
    if(!info){
      revision='missing'
      values={...defaults}
    }else{
      if(!info.isFile()||info.size>4096)throw Error('Expected a small preferences file')
      const raw=readFileSync(file,'utf8')
      revision=createHash('sha256').update(raw).digest('hex')
      const parsed=JSON.parse(raw)
      if(!parsed || typeof parsed!=='object' || Array.isArray(parsed))throw Error('Invalid preferences')
      error=Object.keys(parsed).some(key=>!keys.includes(key)||typeof parsed[key]!=='boolean')
      for(const key of keys){
        if(typeof parsed[key]==='boolean')values[key]=parsed[key]
        else if(!Object.hasOwn(parsed,key))values[key]=true
      }
    }
  }catch{error=true}
  previous={...values}
  return {values,revision,error:error?'Task tracker preferences need repair in Intelligent UI settings.':null}
}

export function writePreferences({key,value,revision,reset}={}){
  if(reset!==true && (!keys.includes(key)||typeof value!=='boolean'))throw Error('Invalid task tracker preference')
  mkdirSync(folder,{recursive:true})
  const lock=file+'.lock'
  try{mkdirSync(lock)}catch(e){
    if(e.code==='EEXIST')throw Error('Preferences are being saved. Refresh and try again.')
    throw e
  }
  const temp=file+'.'+randomUUID()
  try{
    const current=readPreferences()
    if(!revision||current.revision!==revision)throw Error('Preferences changed or could not be read. Refresh and try again.')
    if(reset===true){
      if(!current.error)throw Error('Preferences do not need resetting')
      copyFileSync(file,temp+'.bak',constants.COPYFILE_EXCL)
    }else if(current.error)throw Error(current.error)
    const next=reset===true?defaults:{...current.values,[key]:value}
    writeFileSync(temp,JSON.stringify(next)+'\n',{flag:'wx',mode:0o600})
    renameSync(temp,file)
    return readPreferences()
  }finally{
    try{unlinkSync(temp)}catch(e){if(e.code!=='ENOENT')throw e}
    finally{rmdirSync(lock)}
  }
}
