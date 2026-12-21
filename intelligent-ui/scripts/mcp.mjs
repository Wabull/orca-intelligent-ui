import {createInterface} from 'node:readline'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {lstatSync} from 'node:fs'
import {isAbsolute} from 'node:path'
import {list} from '../engine/library.mjs'

const renderer=fileURLToPath(new URL('./render.mjs',import.meta.url))
const dir=process.env.ORCA_CHAT_SCRATCH_DIR
const active=()=>!!(dir && isAbsolute(dir) && lstatSync(dir,{throwIfNoEntry:false})?.isDirectory())
const versions=['2025-11-25','2025-06-18','2025-03-26','2024-11-05']
const tools=[
  {name:'visual_list', description:'List templates. Include query for matching parameter examples.',
   inputSchema:{type:'object',properties:{query:{type:'string'}},additionalProperties:false}},
  {name:'visual_render',description:'Render one Orca figure. Insert the returned directive on its own line.',
   inputSchema:{type:'object',properties:{source:{type:'string',description:'Restricted <UI title="...">...</UI> or {"use":"id","params":{}}. Include visible legends.'}},required:['source'],additionalProperties:false}}
]
function call(name,args={}) {
  if(!active())throw Error('No active Orca chat')
  if(!args || typeof args!=='object' || Array.isArray(args)) throw Error('Invalid arguments')
  if(name==='visual_list' && Object.keys(args).every(k=>k==='query') && typeof (args.query??'')==='string'){
    const query=args.query?.trim()??''
    const items=list(query)
    return JSON.stringify(query?items:items.map(({tier,title,example})=>({tier,title,use:example.use})))
  }
  if(name!=='visual_render' || Object.keys(args).length!==1 || typeof args.source!=='string') throw Error('Invalid tool call')
  const src=args.source.trim()
  if(!src || Buffer.byteLength(src)>131072 || src.split('\n').some(l=>/^(~{3,}|\x60{3,})/.test(l))) throw Error('Expected one figure without fences')
  try {
    const fence='\x60\x60\x60'
    const out=execFileSync(process.execPath,[renderer,'--reply'],{
      input:fence+'ui\n'+src+'\n'+fence,encoding:'utf8',stdio:'pipe',windowsHide:true,timeout:10000
    }).trim()
    if(/^::orca-visual\{file="ui-[a-f0-9-]+\.html" title="[^"\\\x00-\x1f\x7f]{1,120}"\}$/.test(out)) return out
  } catch(error) {
    const hint=String(error.stderr??'').match(/^Error: (Line \d+ <[A-Za-z]+> [^\r\n]+)/m)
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
  if(method==='initialize') result={
    protocolVersion:versions.includes(params?.protocolVersion)?params.protocolVersion:versions[0],
    capabilities:active()?{tools:{}}:{},serverInfo:{name:'intelligent-ui',version:'4.5.2-rc.2'},
    instructions:active()?'Use one renderer per figure, including follow-ups. Never share files between chats.':undefined
  }
  else if(method==='ping') result={}
  else if(method==='tools/list') result={tools:active()?tools:[]}
  else if(method==='tools/call') {
    if(!tools.some(t=>t.name===params?.name)) return fail(-32602,'Unknown tool')
    try { result={content:[{type:'text',text:call(params.name,params.arguments)}]} }
    catch(e) { result={isError:true,content:[{type:'text',text:e.message}]} }
  } else return fail(-32601,'Method not found')
  return {jsonrpc:'2.0',id,result}
}
for await (const line of createInterface({input:process.stdin,crlfDelay:Infinity})) {
  let response
  try { response=handle(JSON.parse(line)) }
  catch { response={jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}} }
  if(response) console.log(JSON.stringify(response))
}
