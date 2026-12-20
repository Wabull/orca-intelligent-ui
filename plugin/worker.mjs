import {english} from './english.mjs'
import {homedir} from 'node:os'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {splitReply} from '../intelligent-ui/engine/reply.mjs'
import {compile} from '../intelligent-ui/engine/compiler.mjs'
import {archive,list,load,save} from '../intelligent-ui/engine/library.mjs'
import {deploy} from '../deploy.mjs'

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
    try { return {ok:true,value:fn(data)} }
    catch (e) {return {ok:false,error:e.message}}
  })
  handle('catalog',({lang}={})=>{
    const items=list('',Infinity)
    if(lang==='en')for(const item of items)if(item.tier==='basic')item.title=english[item.title]??item.title
    return {version:version(),samples,enumLabels,items}
  })
  handle('preview',({id,sample,basic,params,lang})=>{
    if(sample && !samples.includes(id)) throw Error('Unknown example')
    const src=sample?readFileSync(new URL('../examples/'+id+'.jsx',import.meta.url),'utf8'):load(basic?'basic:'+id.replace(/^basic:/,''):id)
    return {page:compile(src,params,false,lang==='en'&&(basic||sample)?translate:undefined),source:src}
  })
  handle('recover',({text})=>{
    if(typeof text!=='string' || Buffer.byteLength(text)>=512*1024) throw Error('Expected a draft under 512 KiB')
    const draft=text.trim()
    const sources=draft.startsWith('<UI')?[draft]:splitReply(draft).filter((_,i)=>i%2)
    return sources.map(source=>compile(source))
  })
  handle('add',({id,source})=>save(id,source))
  handle('archive',({id,source})=>{archive(id,source);return id})
  handle('install',()=>deploy(homedir(),'--upgrade'))
}
