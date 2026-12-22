import {readFileSync,readdirSync} from 'node:fs'
import {createInterface} from 'node:readline'
import {compile} from './engine/compiler.mjs'

const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const {name,version}=JSON.parse(read('plugin.json'))
const keywords=JSON.parse(read('keywords.json'))
const versions=['2025-11-25','2025-06-18','2025-03-26','2024-11-05']
// Orca can discover the same plugin via shared skills. Never compete with its renderer.
const orca=!!(process.env.ORCA_CHAT_SCRATCH_DIR || process.env.ORCA_AGENT_SESSION_ID || process.env.ORCA_STRUCTURED_SESSION==='1')
let interactive=false
const resource={name:'Intelligent UI',uri:'ui://intelligent-ui/figure.html',mimeType:'text/html;profile=mcp-app'}
const annotations={readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}
const tools=[
  {name:'visual_list',description:'List templates. Include query for matching parameter examples.',
   inputSchema:{type:'object',properties:{query:{type:'string'}},additionalProperties:false},annotations},
  {name:'visual_render',title:'Intelligent UI',
   description:'Render one inline Antigravity figure near its explanation.',
   inputSchema:{type:'object',properties:{
     source:{type:'string',maxLength:32768,description:'Restricted JSX, e.g. <UI title="Trip"><Use id="checklist" items="Ticket|ID"/></UI>.'},
     summary:{type:'string',maxLength:2048,description:'Short text equivalent with key results.'}
   },required:['source','summary'],additionalProperties:false},annotations,_meta:{ui:{resourceUri:resource.uri}}}
]
const text=value=>({content:[{type:'text',text:value}]})
function call(tool,args={}){
  if(tool==='visual_list' && Object.keys(args).every(k=>k==='query') && typeof (args.query??'')==='string'){
    const query=args.query?.trim().toLowerCase()
    const catalog=readdirSync(new URL('./basic/',import.meta.url)).filter(f=>f.endsWith('.jsx')).sort().map(file=>{
      const {ui,defaults}=compile(read('./basic/'+file))
      return {id:file.slice(0,-4),title:ui.p.title,params:defaults}
    })
    const items=query?catalog.filter(({id,title,params})=>[id,title,...Object.keys(params),keywords[id]??''].some(s=>s.toLowerCase().includes(query)))
      :catalog.map(({id,title})=>({id,title}))
    return text(JSON.stringify(items))
  }
  const {source,summary}=args
  if(tool!=='visual_render'||Object.keys(args).length!==2||typeof source!=='string'||source.length>32768||
    typeof summary!=='string'||!summary.trim()||summary.length>2048)throw Error('Expected source and a plain-text summary')
  const page=compile(source)
  if(!interactive)return text(summary)
  const result={...text(summary),structuredContent:{page}}
  if(Buffer.byteLength(JSON.stringify(result))>1000000)throw Error('Split this figure into smaller cards')
  return result
}

function handle(req){
  const {id,method,params}=req??{}
  const fail=(code,message)=>({jsonrpc:'2.0',id:id??null,error:{code,message}})
  if(req?.jsonrpc!=='2.0'||typeof method!=='string')return fail(-32600,'Invalid request')
  if(id===undefined)return
  let result
  if(method==='initialize'){
    interactive=!orca && !!params?.capabilities?.extensions?.['io.modelcontextprotocol/ui']
    result={
      protocolVersion:versions.includes(params?.protocolVersion)?params.protocolVersion:versions[0],
      serverInfo:{name,version},capabilities:orca?{}:interactive?{tools:{},resources:{}}:{tools:{}}
    }
  }
  else if(method==='ping')result={}
  else if(method==='tools/list')result={tools:orca?[]:tools}
  else if(method==='resources/list')result={resources:interactive?[resource]:[]}
  else if(method==='resources/templates/list')result={resourceTemplates:[]}
  else if(method==='resources/read'){
    if(!interactive || params?.uri!==resource.uri)return fail(-32602,'Unknown resource')
    result={contents:[{...resource,text:read('figure.html'),_meta:{ui:{prefersBorder:false}}}]}
  }else if(method==='tools/call'){
    if(orca || !tools.some(t=>t.name===params?.name))return fail(-32602,'Unknown tool')
    try{result=call(params.name,params.arguments)}
    catch(e){result={isError:true,...text(e.message.slice(0,300))}}
  }else return fail(-32601,'Method not found')
  return {jsonrpc:'2.0',id,result}
}

for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  let req
  try{req=JSON.parse(line)}
  catch{console.log(JSON.stringify({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}}));continue}
  const response=handle(req)
  if(response)console.log(JSON.stringify(response))
}
