import {panel} from '../intelligent-ui/scripts/orca-boards.mjs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {english} from './english.mjs'
import {homedir} from 'node:os'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {splitReply} from '../intelligent-ui/engine/reply.mjs'
import {compile} from '../intelligent-ui/engine/compiler.mjs'
import {archive,list,load,save} from '../intelligent-ui/engine/library.mjs'
import {configureDownloads} from '../intelligent-ui/scripts/chat-download.mjs'
import {readPreferences,writePreferences} from '../intelligent-ui/scripts/orca-preferences.mjs'
import {deploy} from '../deploy.mjs'
import {newer,updateOrca} from './updates.mjs'

const manifest=JSON.parse(readFileSync(new URL('../orca-plugin.json',import.meta.url),'utf8'))
const {enum:samples,enumLabels}=manifest.contributes.settings.find(s=>s.key==='sample')
// Translate bundled JSX literals before binding any caller-provided parameters.
function translate(node) {
  if((node.type==='Literal'||node.type==='JSXText') && typeof node.value==='string' && Object.hasOwn(english,node.value))
    node.value=english[node.value]
  for(const child of Object.values(node))if(child && typeof child==='object')translate(child)
}
function version(){
  try {return JSON.parse(readFileSync(join(homedir(),'.agents','skills','intelligent-ui','package.json'),'utf8')).version}
  catch {return null}
}
export default function activate(orca) {
  const handle=(method,fn)=>orca.panels.handle(method,async data=>{
    try { return {ok:true,value:await fn(data)} }
    catch (e) {return {ok:false,error:e.message}}
  })
  handle('boards',panel)
  let downloads,downloadError
  handle('trackerPreferences',data=>data?writePreferences(data):readPreferences())
  const ready=orca.host && configureDownloads().then(value=>{downloads=value},e=>{downloadError=e.message})
  handle('downloads',async enabled=>{
    if(typeof enabled!=='boolean')throw Error('Invalid preference')
    await ready
    downloads=await configureDownloads(enabled)
    downloadError=undefined
    return downloads
  })
  let checking=false
  handle('updates',async ({action,expected}={})=>{
    if(!['check','install','auto'].includes(action))throw Error('action')
    if(checking)throw Error('busy')
    checking=true
    try {
      if(action==='auto'){
        if(await orca.settings.get('autoUpdate')!==true)return null
        const last=await orca.settings.get('lastAutoCheck')
        if(last<=Date.now() && Date.now()-last<86400000)return null
        await orca.settings.set('lastAutoCheck',Date.now())
      }
      return await updateOrca(manifest.version,async latest=>action==='auto'
        ? await orca.settings.get('autoUpdate')===true
        : action==='install' && expected===latest)
    } finally {checking=false}
  })
  handle('catalog',async ({lang}={})=>{
    await ready
    if(downloads===undefined){
      try{downloads=await configureDownloads();downloadError=undefined}
      catch(e){downloadError=e.message;downloads=false}
    }
    const skill=version()
    let retained=false
    if(skill && newer(manifest.version,skill) && await orca.settings?.get('autoUpdate')===true){
      try{deploy(homedir(),'--upgrade')}catch{retained=true}
    }
    const trackerPreferences=readPreferences()
    const items=list('',Infinity,undefined,trackerPreferences.values)
    if(lang==='en')for(const item of items)if(item.tier==='basic')item.title=english[item.title]??item.title
    const node=await promisify(execFile)('node',['--version'],{timeout:3000,windowsHide:true})
      .then(({stdout})=>stdout.trim(),()=>null)
    return {node,downloads,downloadError:downloadError??null,version:version(),retained,samples,enumLabels,items,trackerPreferences}
  })
  handle('preview',({id,sample,basic,params,lang})=>{
    if(sample && !samples.includes(id)) throw Error('Unknown example')
    const src=sample?readFileSync(new URL('../examples/'+id+'.jsx',import.meta.url),'utf8'):load(basic?'basic:'+id.replace(/^basic:/,''):id)
    return {page:compile(src,params,false,lang==='en'&&(basic||sample)?translate:undefined,undefined,readPreferences().values),source:src}
  })
  handle('recover',({text})=>{
    if(typeof text!=='string' || Buffer.byteLength(text)>=512*1024) throw Error('Expected a draft under 512 KiB')
    const draft=text.trim()
    const sources=draft.startsWith('<UI')?[draft]:splitReply(draft).filter((_,i)=>i%2)
    const {values}=readPreferences()
    return sources.map(source=>compile(source,{},false,undefined,undefined,values))
  })
  handle('add',({id,source})=>save(id,source,readPreferences().values))
  handle('archive',({id,source})=>{archive(id,source);return id})
  handle('install',()=>deploy(homedir(),'--upgrade'))
}
