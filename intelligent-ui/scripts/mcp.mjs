import {createInterface} from 'node:readline'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {lstatSync} from 'node:fs'
import {isAbsolute} from 'node:path'
import {list,load} from '../engine/library.mjs'
import {compile} from '../engine/compiler.mjs'
import {readPreferences} from './orca-preferences.mjs'
import {downloadsEnabled} from './chat-download.mjs'
import {app,resource,version} from './mcp-app.mjs'

const renderer=fileURLToPath(new URL('./render.mjs',import.meta.url))
const dir=process.env.ORCA_CHAT_SCRATCH_DIR
const chat=()=>!!(dir && isAbsolute(dir) && lstatSync(dir,{throwIfNoEntry:false})?.isDirectory())
const orca=process.env.INTELLIGENT_UI_ORCA==='1'
let native=false
const active=()=>native||chat()
function supportsApp(params){
  // Orca's shared Codex server can omit both the scratch directory and UI extension.
  const ui=params?.capabilities?.extensions?.['io.modelcontextprotocol/ui']
  if(ui!==undefined)return (orca||chat()) && !!ui && typeof ui==='object' && !Array.isArray(ui) &&
    (ui.mimeTypes===undefined || (Array.isArray(ui.mimeTypes) && ui.mimeTypes.includes(resource.mimeType)))
  return orca && ['codex-mcp-client','claude-code','claude-ai'].includes(params?.clientInfo?.name)
}
const versions=['2025-11-25','2025-06-18','2025-03-26','2024-11-05']
const tools=[
  {name:'visual_list', description:'List templates. Include query for matching parameter examples.',
   inputSchema:{type:'object',properties:{query:{type:'string'}},additionalProperties:false}},
  {name:'visual_render',description:'Render one inline figure per call. Repeat for distinct topics in the same reply. Copy the returned ::orca-visual directive exactly once on its own line beside the explanation. This is not a native card.',
   inputSchema:{type:'object',properties:{source:{type:'string',description:'Restricted <UI title="...">...</UI> or {"use":"id","params":{}}. Include visible legends.'}},required:['source'],additionalProperties:false}}
]
const appTool={...tools[1],title:'Intelligent UI',
  description:'Attach one complete interactive figure to this tool call. Use restricted JSX or template JSON. Give a self-contained final answer with the key findings. Never refer to the card position, echo code, or claim it is visible.',
  annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false},
  _meta:{ui:{resourceUri:resource.uri}}}

// Accept the older brief format without ever passing caller HTML to the app.
function brief(spec){
  const check=ok=>{if(!ok)throw Error('For a report use title and body with text, metrics, fold or tabs. Use restricted JSX for other components.')}
  const literal=value=>{
    check(typeof value==='string' && value.trim())
    return '{'+JSON.stringify(value)+'}'
  }
  const object=x=>x && typeof x==='object' && !Array.isArray(x)
  function blocks(items,depth=0){
    check(depth<=8 && Array.isArray(items) && items.length && items.length<=100)
    return items.map(b=>{
      if(typeof b==='string')return '<Text>'+literal(b)+'</Text>'
      check(object(b))
      const keys=Object.keys(b)
      if(keys.length===2 && 'fold' in b && 'body' in b)
        return '<Fold label='+literal(b.fold)+'>'+blocks(b.body,depth+1)+'</Fold>'
      if(keys.length===1 && object(b.metrics)){
        const pairs=Object.entries(b.metrics)
        check(pairs.length && pairs.length<=6)
        return '<Grid>'+pairs.map(([k,v])=>'<Metric label='+literal(k)+' value='+literal(v)+'/>').join('')+'</Grid>'
      }
      check(object(b.tabs) && keys.every(k=>k==='tabs'||k==='at'))
      const labels=Object.keys(b.tabs),at=Object.hasOwn(b,'at')?b.at:0
      check(labels.length>=2 && labels.length<=8 && labels.every(s=>!s.includes('|')) && Number.isSafeInteger(at))
      return '<Tabs label="'+(/[\u3400-\u9fff]/.test(spec.title)?'分类':'Categories')+'" options='+literal(labels.join('|'))+' initial={'+at+'}>'+
        labels.map(k=>'<Stack>'+blocks(b.tabs[k],depth+1)+'</Stack>').join('')+'</Tabs>'
    }).join('')
  }
  check(object(spec) && Object.keys(spec).every(k=>['title','body','source'].includes(k)))
  const source=spec.source===undefined?'':' source='+literal(spec.source)
  return compile('<UI title='+literal(spec.title)+source+'>'+blocks(spec.body)+'</UI>')
}

function nativePage(src,preferences){
  if(src.startsWith('<'))return compile(src,{},false,undefined,undefined,preferences)
  const spec=JSON.parse(src)
  if(spec && Object.hasOwn(spec,'body'))return brief(spec)
  if(!spec || typeof spec.use!=='string' || Object.keys(spec).some(k=>!['use','params'].includes(k)))
    throw Error('Expected restricted JSX or a template with use and optional params')
  return compile(load(spec.use),spec.params,false,undefined,undefined,preferences)
}
function call(name,args={}) {
  if(!active())throw Error('No active Orca chat')
  if(!args || typeof args!=='object' || Array.isArray(args)) throw Error('Invalid arguments')
  if(name==='visual_list' && Object.keys(args).every(k=>k==='query') && typeof (args.query??'')==='string'){
    const query=args.query?.trim()??''
    const {values,error}=readPreferences()
    const items=list(query,undefined,undefined,values)
    if(error)console.error(error)
    return JSON.stringify(query?items:items.map(({tier,title,example})=>({tier,title,use:example.use})))
  }
  if(name!=='visual_render' || Object.keys(args).length!==1 || typeof args.source!=='string') throw Error('Invalid tool call')
  const src=args.source.trim()
  if(!src || Buffer.byteLength(src)>131072 || src.split('\n').some(l=>/^(~{3,}|\x60{3,})/.test(l))) throw Error('Expected one figure without fences')
  if(native){
    const page=nativePage(src,readPreferences().values)
    const result={content:[{type:'text',text:'Interactive card: '+page.ui.p.title}],
      structuredContent:{page,downloads:downloadsEnabled()}}
    if(Buffer.byteLength(JSON.stringify(result))>512000)throw Error('Split this figure into smaller cards')
    return result
  }
  try {
    const fence='\x60\x60\x60'
    const out=execFileSync(process.execPath,[renderer,'--reply'],{
      input:fence+'ui\n'+src+'\n'+fence,encoding:'utf8',stdio:'pipe',windowsHide:true,timeout:10000
    }).trim()
    if(/^::orca-visual\{file="ui-[a-f0-9-]+\.html" title="[^"\\\x00-\x1f\x7f]{1,120}"\}$/.test(out)) return out
  } catch(error) {
    const hint=String(error.stderr??'').match(/^Error: ((?:Figure \d+: )?Line \d+ <[A-Za-z]+> [^\r\n]+)/m)
    if(hint)throw Error(hint[1].slice(0,512))
  }
  throw Error('Render failed. Check JSX, parameters and chat access. Use render.mjs for local diagnostics.')
}
function handle(req) {
  const {id,method,params}=req??{}
  const fail=(code,message)=>({jsonrpc:'2.0',id:id??null,error:{code,message}})
  if(req?.jsonrpc!=='2.0' || typeof method!=='string') return fail(-32600,'Invalid request')
  if(id===undefined) return
  let result
  if(method==='initialize') {
    native=process.env.INTELLIGENT_UI_NATIVE_CARDS==='1' && supportsApp(params)
    result={
      protocolVersion:versions.includes(params?.protocolVersion)?params.protocolVersion:versions[0],
      capabilities:native?{tools:{},resources:{}}:chat()?{tools:{}}:{},serverInfo:{name:'intelligent-ui',version},
      instructions:native?'Use visual_render once per finished figure. The app belongs to the tool call. Write a complete final answer with key facts and sources even if the tool is collapsed. Do not mention rendering or repeat the figure.':
        chat()?'Keep separate explanations and their figures together. Place each successful ::orca-visual directive once in the final answer near the relevant finding. Never describe these as native cards or reuse files between chats.':undefined
    }
  }
  else if(method==='ping') result={}
  else if(method==='tools/list') result={tools:native?[tools[0],appTool]:chat()?tools:[]}
  else if(method==='resources/list') result={resources:native?[resource]:[]}
  else if(method==='resources/templates/list') result={resourceTemplates:[]}
  else if(method==='resources/read') {
    if(!native || params?.uri!==resource.uri)return fail(-32602,'Unknown resource')
    result={contents:[{...resource,text:app(),_meta:{ui:{prefersBorder:false}}}]}
  }
  else if(method==='tools/call') {
    if(!tools.some(t=>t.name===params?.name)) return fail(-32602,'Unknown tool')
    try {
      const value=call(params.name,params.arguments)
      result=typeof value==='string'?{content:[{type:'text',text:value}]}:value
    }
    catch(e) { result={isError:true,content:[{type:'text',text:e.message.slice(0,512)}]} }
  } else return fail(-32601,'Method not found')
  return {jsonrpc:'2.0',id,result}
}
for await (const line of createInterface({input:process.stdin,crlfDelay:Infinity})) {
  let response
  try { response=handle(JSON.parse(line)) }
  catch { response={jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}} }
  if(response) console.log(JSON.stringify(response))
}
