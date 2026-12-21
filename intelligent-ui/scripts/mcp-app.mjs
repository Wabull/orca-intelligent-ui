import {readFileSync} from 'node:fs'
import {mount} from '../engine/runtime.mjs'
import {evaluate} from '../engine/expressions.mjs'
import {drawPlot} from '../engine/plot.mjs'
import {drawRelation} from '../engine/relations.mjs'
import {exportTools} from '../engine/export.mjs'

const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
export const {version}=JSON.parse(read('../package.json'))
export const resource={name:'Intelligent UI',uri:'ui://intelligent-ui/orca/figure.html',mimeType:'text/html;profile=mcp-app'}

// The document is static. Orca supplies each call's data to its own frame.
function connect(appInfo){
  const main=document.querySelector('main')
  const send=body=>parent.postMessage({jsonrpc:'2.0',...body},'*')
  const sizes=new ResizeObserver(()=>send({method:'ui/notifications/size-changed',params:{height:main.offsetHeight}}))
  const pending=new Map()
  let ready=false,canSave=false,id=1,dispose,lastResult
  function theme(context){
    if(context?.theme)document.body.classList.toggle('dark',context.theme==='dark')
  }
  // Adapt the existing sidebar exporter to the sandbox's host-mediated save dialog.
  async function saveAs({suggestedName:name,mimeType,data}){
    const reader=new FileReader()
    const blob=await new Promise((resolve,reject)=>{
      reader.onload=()=>resolve(reader.result.split(',')[1])
      reader.onerror=()=>reject(reader.error)
      reader.readAsDataURL(new Blob([data],{type:mimeType}))
    })
    const key=++id
    return new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>{pending.delete(key);reject(Error('Save timed out'))},60000)
      pending.set(key,error=>{
        clearTimeout(timeout)
        pending.delete(key)
        if(error)reject(Error('Save failed'))
        else resolve()
      })
      send({id:key,method:'ui/download-file',params:{contents:[{type:'resource',resource:{
        uri:'ui://intelligent-ui/'+name,name,mimeType,blob
      }}]}})
    })
  }
  addEventListener('message',({source,data})=>{
    if(source!==parent || data?.jsonrpc!=='2.0')return
    if(!data.method && pending.has(data.id))return pending.get(data.id)(data.error)
    if(!ready && data.id===1 && data.result){
      ready=true
      theme(data.result.hostContext)
      canSave=!!data.result.hostCapabilities?.downloadFile
      if(canSave)window.orca={files:{saveAs}}
      send({method:'ui/notifications/initialized',params:{}})
      sizes.observe(main)
    }
    if(!ready)return
    if(data.method==='ui/resource-teardown'){
      dispose?.()
      lastResult=undefined
      sizes.disconnect()
      for(const finish of pending.values())finish(true)
      ready=false
      send({id:data.id,result:{}})
      return
    }
    if(data.method==='ui/notifications/host-context-changed')theme(data.params)
    if(data.method!=='ui/notifications/tool-result')return
    const {page,downloads}=data.params?.structuredContent??{}
    if(!page){
      if(!lastResult)main.textContent=data.params?.content?.[0]?.text??'Unable to display figure'
      return
    }
    const key=JSON.stringify([page,downloads])
    if(key===lastResult)return
    dispose?.()
    main.replaceChildren()
    const heading=document.createElement('h2')
    heading.textContent=page.ui.p.title
    const en=!/[\u3400-\u9fff]/.test(heading.textContent)
    document.documentElement.lang=en?'en':'zh-CN'
    main.append(heading)
    dispose=mount(page,evaluate,drawPlot,drawRelation,main,true,undefined,en)
    if(canSave && downloads===true)exportTools(main,en)
    lastResult=key
  })
  send({id:1,method:'ui/initialize',params:{protocolVersion:'2026-01-26',appInfo,appCapabilities:{availableDisplayModes:['inline','fullscreen']}}})
}

export function app(){
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>${read('../engine/theme.css')}
body{background:transparent;color-scheme:light}
body.dark{color-scheme:dark;--background:#181a1e;--foreground:#edf0f4;--muted-foreground:#b7bcc4;--muted:#272b32;--border:#424953;--chart-1:#43c6b8}
main{padding:10px 6px;gap:10px}
main>figure{width:min(100%,520px);margin-inline:auto}
</style><main></main><script>'use strict';
${evaluate}
${drawPlot}
${drawRelation}
${exportTools}
${mount}
(${connect})(${JSON.stringify({name:'intelligent-ui',version})})
</script>`
}
