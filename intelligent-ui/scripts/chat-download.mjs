import {createServer} from 'node:http'
import {createHmac,randomBytes} from 'node:crypto'
import {fork} from 'node:child_process'
import {readFileSync,writeFileSync,lstatSync,renameSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

const address='127.0.0.1'
const sign=(key,input)=>createHmac('sha256',key).update(input).digest('hex')
const marker='__IUI_SIGNATURE__'

// Each chat owns a read-only loopback listener. Never serve an edited file or accept a path.
export function serve(dir,key,port=0){
  const server=createServer((req,res)=>{
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
    const reject=()=>res.writeHead(404).end()
    if(req.method!=='GET'||req.headers.host!==address+':'+server.address().port)return reject()
    if(req.url==='/ping'){timer.refresh();return res.end(sign(key,'ping'))}
    const match=/^\/(ui-[0-9a-f-]{36}\.html)\/([a-f0-9]{64})\/(PNG|SVG)$/.exec(req.url)
    if(!match)return reject()
    const [,file,sig]=match
    try {
      const path=join(dir,file),stat=lstatSync(path)
      if(!stat.isFile()||stat.size>=512000)return reject()
      const html=readFileSync(path,'utf8')
      if(sign(key,file+html.replace(sig,marker))!==sig)return reject()
      timer.refresh()
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)
    }catch{return reject()}
  })
  const timer=setTimeout(()=>server.close(),4*3600000)
  server.on('close',()=>clearTimeout(timer))
  return server.listen(port,address)
}

const self=fileURLToPath(import.meta.url)
if(process.argv[1]===self && process.send){
  process.once('message',({dir,key,port})=>{
    const server=serve(dir,key,port)
    server.on('listening',()=>process.send(server.address().port))
  })
}

export async function endpoint(dir){
  const path=join(dir,'.iui-download.json')
  let key=randomBytes(32).toString('hex'),port=0
  try{
    const saved=JSON.parse(readFileSync(path,'utf8'))
    if(Number.isInteger(saved.port)&&saved.port>=1024&&saved.port<65536&&/^[a-f0-9]{64}$/.test(saved.key)){
      key=saved.key
      port=saved.port
      const res=await fetch('http://'+address+':'+port+'/ping',{redirect:'error',signal:AbortSignal.timeout(700)})
      if(await res.text()===sign(key,'ping'))return {port,key}
      port=0
    }
  }catch{}
  const start=port=>new Promise((resolve,reject)=>{
    const child=fork(self,[],{detached:true,windowsHide:true,stdio:'ignore',execArgv:[],env:{SystemRoot:process.env.SystemRoot}})
    child.once('error',reject)
    child.send({dir,key,port})
    child.once('exit',()=>reject(Error('Download helper stopped')))
    child.once('message',value=>{child.disconnect();child.unref();resolve(value)})
  })
  port=await start(port).catch(()=>start(0))
  const temp=path+'.'+process.pid
  writeFileSync(temp,JSON.stringify({port,key}),{mode:0o600,flag:'wx'})
  renameSync(temp,path)
  return {port,key}
}

// Orca forwards only real HTTP link clicks. Replay changed controls in the browser, never in the host.
function chatDownload(base){
  const bar=document.querySelector('.iui-export')
  const buttons=[...bar.querySelectorAll('button')]
  const controls=[...document.querySelectorAll('main input,main details,main button[aria-pressed],main button[role=switch]')]
  const value=el=>el.type==='checkbox'?el.checked:el.tagName==='INPUT'?el.value:
    el.tagName==='DETAILS'?el.open:el.matches('[aria-checked=true],[aria-pressed=true]')
  const en=document.documentElement.lang==='en'
  if(window.self!==window.top){
    const initial=controls.map(value)
    const links=buttons.map(button=>{
      const a=document.createElement('a')
      a.textContent=button.textContent
      a.title=button.title
      a.style.cssText='padding:3px 7px;border:1px solid var(--rule,#888);border-radius:8px;font:12px system-ui;color:inherit;background:var(--surface,#eee);text-decoration:none'
      button.replaceWith(a)
      return a
    })
    const update=()=>{
      const changes=[]
      controls.forEach((el,i)=>{
        const current=value(el)
        if(initial[i]!==current && !(el.type==='button' && el.parentElement.matches('.options,.categories,nav') && !current))
          changes.push([i,current])
      })
      const hash='#'+encodeURIComponent(JSON.stringify([innerWidth,changes]))
      for(const link of links){
        const url=base+link.textContent
        link.href=url+(url.length+hash.length<=2048?hash:'#manual')
      }
    }
    update()
    bar.addEventListener('pointerdown',update)
    bar.addEventListener('focusin',update)
    bar.addEventListener('keydown',update)
    return
  }
  if(location.href.split('#')[0]!==base+'PNG' && location.href.split('#')[0]!==base+'SVG')return
  const format=location.pathname.split('/').at(-1)
  const note=document.createElement('p')
  note.style.cssText='font:14px system-ui;padding:12px'
  document.body.prepend(note)
  if(location.hash==='#manual'){
    note.textContent=en?'Too many changes. Adjust the preview and select PNG or SVG.':'状态过长，请在预览中调整后点击 PNG 或 SVG。'
    return
  }
  const [width,changes]=JSON.parse(decodeURIComponent(location.hash.slice(1)||'[0,[]]'))
  if(!Number.isInteger(width)||!Array.isArray(changes))return
  if(width>0 && width<=16000)document.querySelector('main').style.width=width+'px'
  for(const [i,v] of changes){
    const el=controls[i]
    if(!el||value(el)===v)continue
    if(el.tagName==='DETAILS')el.open=!!v
    else if(el.tagName==='INPUT'&&el.type!=='checkbox'){
      el.value=v
      el.dispatchEvent(new Event('input'))
    }else el.click()
  }
  note.textContent=en?'Download requested. If blocked, select PNG or SVG again.':'已请求下载。如果浏览器拦截，请再点图上的 PNG 或 SVG。'
  requestAnimationFrame(()=>requestAnimationFrame(()=>buttons.find(b=>b.textContent===format)?.click()))
}

export function withDownloads(html,file,{port,key}){
  const base='http://'+address+':'+port+'/'+file+'/'+marker+'/'
  const end=html.lastIndexOf('</script>')
  const page=html.slice(0,end)+'\n;('+chatDownload+')('+JSON.stringify(base)+')\n'+html.slice(end)
  return page.replace(base,()=>base.replace(marker,sign(key,file+page)))
}
