import {writeFileSync} from 'node:fs'
import {app} from '../intelligent-ui/scripts/mcp-app.mjs'
import {compile} from '../intelligent-ui/engine/compiler.mjs'

// Run inside a sandboxed frame. The parent can only exchange messages with it.
async function exercise(){
  const wait=()=>new Promise(resolve=>setTimeout(resolve,30))
  const until=async fn=>{
    for(let i=0;i<120;i++){
      if(fn())return
      await wait()
    }
    throw Error('Timeout: '+fn)
  }
  const buttons=()=>document.querySelectorAll('.iui-export button')
  try{
    await until(()=>buttons().length===2 && document.body.classList.contains('dark'))
    const box=document.querySelector('.checklist input')
    box.click()
    parent.postMessage('replay','*')
    await until(()=>document.body.classList.contains('dark')===false)
    if(document.querySelector('.checklist input')!==box)throw Error('Duplicate result replaced a finished card')
    const slider=document.querySelector('input[type=range]')
    const ticks=[...document.querySelectorAll('.ticks span')].map(x=>x.textContent)
    if(ticks.join()!=='1,3,5,7,9,11,13')throw Error('Ticks')
    slider.value='12'
    slider.dispatchEvent(new Event('input'))
    if(slider.getAttribute('aria-valuetext')!=='12')throw Error('Lost slider precision')
    if(!box.checked || document.documentElement.scrollWidth>innerWidth)throw Error('Layout or checkbox')
    for(const button of buttons()){
      button.click()
      await until(()=>!button.disabled)
      if(!/^(PNG|SVG)$/.test(button.textContent))throw Error(button.textContent)
    }
    parent.postMessage('change','*')
    await until(()=>document.querySelector('h2')?.textContent==='Next' && !document.body.classList.contains('dark'))
    if(buttons().length || document.querySelector('.checklist input').checked)throw Error('Leaked card state')
    parent.postMessage('passed','*')
  }catch(e){parent.postMessage('failed '+e.message,'*')}
}

function host(html,page){
  const frame=document.querySelector('iframe')
  const send=msg=>frame.contentWindow.postMessage({jsonrpc:'2.0',...msg},'*')
  const result=downloads=>send({method:'ui/notifications/tool-result',params:{structuredContent:{page,downloads}}})
  const files=[]
  window.check=new Promise(resolve=>{
    setTimeout(()=>resolve('MCP app timed out'),10000)
    addEventListener('message',({source,data})=>{
      if(source!==frame.contentWindow)return
      if(data.method==='ui/initialize')send({id:data.id,result:{hostContext:{theme:'dark'},hostCapabilities:{downloadFile:{}}}})
      if(data.method==='ui/notifications/initialized')result(true)
      if(data==='replay'){
        send({method:'ui/notifications/tool-input-partial',params:{arguments:{}}})
        send({method:'ui/notifications/tool-result',params:{}})
        result(true)
        send({method:'ui/notifications/host-context-changed',params:{theme:'light'}})
      }
      if(data.method==='ui/notifications/size-changed')frame.height=data.params.height
      if(data.method==='ui/download-file'){
        const file=data.params.contents[0].resource
        const raw=atob(file.blob)
        if(file.mimeType==='image/png' && raw.startsWith('\x89PNG'))files.push('png')
        if(file.mimeType==='image/svg+xml' && raw.includes('<svg') && raw.includes('checked='))files.push('svg')
        send({id:data.id,result:{}})
      }
      if(data==='change'){
        send({method:'ui/notifications/host-context-changed',params:{theme:'light'}})
        page.ui.p.title='Next'
        result(false)
      }
      if(typeof data==='string') {
        if(data.startsWith('failed'))resolve(data)
        if(data==='passed')resolve(files.join(',')==='png,svg' && Number(frame.height)>50?'passed':'Missing export or size')
      }
    })
  })
  frame.srcdoc=html
}

export function appFixture(file){
  const html=app().replace('</script>',()=>';('+exercise+')()</script>')
  const page=compile('<UI title="Trip"><Use id="checklist" items="Ticket|ID"/><State name="n" initial={1}/><Slider label="Step" bind="n" min={1} max={13} ticks/></UI>')
  writeFileSync(file,'<!doctype html><style>body{margin:0}iframe{width:100%;border:0}</style><iframe sandbox="allow-scripts"></iframe><script>('+host+')('+
    JSON.stringify(html).replaceAll('<','\\u003c')+','+JSON.stringify(page)+')</script>')
}
