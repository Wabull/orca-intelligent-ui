import {readFileSync} from 'node:fs'
import {mount} from '../intelligent-ui/engine/runtime.mjs'
import {evaluate} from '../intelligent-ui/engine/expressions.mjs'
import {drawPlot} from '../intelligent-ui/engine/plot.mjs'
import {drawRelation} from '../intelligent-ui/engine/relations.mjs'

export const info={name:'intelligent-ui',version:'0.1.1'}
const css=readFileSync(new URL('../intelligent-ui/engine/theme.css',import.meta.url),'utf8')

function connect(appInfo){
  const main=document.querySelector('main')
  const send=body=>parent.postMessage({jsonrpc:'2.0',...body},'*')
  let dispose,ready=false
  function theme(context){
    if(context?.theme)document.body.className=context.theme
  }
  addEventListener('message',({source,data})=>{
    if(source!==parent || data?.jsonrpc!=='2.0')return
    if(!ready && data.id===1 && data.result){
      ready=true
      theme(data.result.hostContext)
      send({method:'ui/notifications/initialized',params:{}})
      new ResizeObserver(()=>send({method:'ui/notifications/size-changed',params:{height:main.offsetHeight}})).observe(main)
    }
    if(!ready)return
    if(data.method==='ui/notifications/host-context-changed')theme(data.params)
    if(data.method!=='ui/notifications/tool-result')return
    dispose?.()
    main.replaceChildren()
    const page=data.params?.structuredContent?.page
    if(!page){
      main.textContent=data.params?.content?.[0]?.text??'Unable to display figure'
      return
    }
    const title=page.ui.p.title
    const en=!/[\u3400-\u9fff]/.test(title)
    document.documentElement.lang=en?'en':'zh-CN'
    const heading=document.createElement('h2')
    heading.textContent=title
    main.append(heading)
    dispose=mount(page,evaluate,drawPlot,drawRelation,main,true,undefined,en)
  })
  send({id:1,method:'ui/initialize',params:{protocolVersion:'2026-01-26',appInfo,appCapabilities:{}}})
}

export const html=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>${css}
body{background:transparent;color-scheme:light}
body.dark{color-scheme:dark;--background:#181a1e;--foreground:#edf0f4;--muted-foreground:#b7bcc4;--muted:#272b32;--border:#424953;--chart-1:#43c6b8}
main{padding:8px 2px;gap:10px}
</style><main></main><script>'use strict';
${evaluate}
${drawPlot}
${drawRelation}
${mount}
(${connect})(${JSON.stringify(info)})
</script>`
