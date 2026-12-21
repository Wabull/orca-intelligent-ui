import {createServer} from 'node:http'
import {createHmac,randomBytes} from 'node:crypto'
import {readFileSync,writeFileSync,lstatSync,renameSync,mkdirSync} from 'node:fs'
import {join,basename} from 'node:path'
import {homedir} from 'node:os'
import {once} from 'node:events'

const address='127.0.0.1'
const sign=(key,input)=>createHmac('sha256',key).update(input).digest('hex')
const marker='__IUI_SIGNATURE__'
const folder=join(homedir(),'.agents','intelligent-ui')
const config=join(folder,'orca-downloads.json')
function settings(){
  try{return JSON.parse(readFileSync(config,'utf8'))}
  catch(e){if(e.code==='ENOENT')return {};throw e}
}

export function downloadsEnabled(){
  try{return settings().enabled!==false}catch{return false}
}

// The plugin owns the listener. A short-lived chat command only signs the current figure.
export function serve(root,key,port=0){
  const server=createServer((req,res)=>{
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
    const reject=()=>res.writeHead(404).end()
    if(req.method!=='GET'||req.headers.host!==address+':'+server.address()?.port)return reject()
    if(req.url==='/ping')return res.end(sign(key,'ping'))
    const match=/^\/([a-f0-9]{32})\/(ui-[0-9a-f-]{36}\.html)\/([a-f0-9]{64})\/(PNG|SVG)$/.exec(req.url)
    if(!match)return reject()
    const [,chat,file,sig]=match
    try{
      const dir=join(root,chat),path=join(dir,file),stat=lstatSync(path)
      if(!lstatSync(dir).isDirectory()||!stat.isFile()||stat.size>=512000)return reject()
      const html=readFileSync(path,'utf8')
      if(sign(key,chat+file+html.replace(sig,marker))!==sig)return reject()
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)
    }catch{return reject()}
  })
  return server.listen(port,address)
}

export async function endpoint(dir){
  const {port,key,enabled}=settings()
  if(enabled===false)return null
  const chat=basename(dir)
  if(!/^[0-9a-f]{32}$/.test(chat)||!Number.isInteger(port)||port<1024||port>65535||!/^[a-f0-9]{64}$/.test(key))
    throw Error('Open Intelligent UI in Orca to enable downloads')
  const res=await fetch('http://'+address+':'+port+'/ping',{redirect:'error',signal:AbortSignal.timeout(1000)})
  if(await res.text()!==sign(key,'ping'))throw Error('Download listener unavailable')
  return {port,key,chat}
}

let listener
export async function configureDownloads(enabled){
  const saved=settings()
  enabled??=saved.enabled!==false
  const key=saved.key??randomBytes(32).toString('hex')
  let port=saved.port??0
  if(enabled && !listener?.listening){
    const start=async port=>{
      const server=serve(root,key,port)
      await once(server,'listening')
      return server
    }
    const userData=process.env.ORCA_USER_DATA_PATH??join(process.env.APPDATA??process.env.XDG_CONFIG_HOME??
      join(homedir(),process.platform==='darwin'?'Library/Application Support':'.config'),'orca')
    const root=join(userData,'chat-scratch')
    try{listener=await start(port)}
    catch(e){if(e.code!=='EADDRINUSE')throw e;listener=await start(0)}
    listener.unref()
    port=listener.address().port
  }
  if(saved.enabled!==enabled||saved.port!==port||saved.key!==key){
    mkdirSync(folder,{recursive:true})
    const temp=config+'.'+randomBytes(8).toString('hex')
    try{
      writeFileSync(temp,JSON.stringify({enabled,port,key}),{mode:0o600,flag:'wx'})
      renameSync(temp,config)
    }catch(e){listener?.close();throw e}
  }
  if(!enabled && listener?.listening)listener.close()
  return enabled
}

// Orca forwards only real HTTP link clicks. Replay changed controls in the browser, never in the host.
function chatDownload(base){
  const bar=document.querySelector('.iui-export')
  const buttons=[...bar.querySelectorAll('button')]
  const controls=[...document.querySelectorAll('main input,main select,main details,main button[aria-pressed],main button[role=switch]')]
    .filter(el=>!el.closest('.tracker'))
  const trackerEls=[...document.querySelectorAll('main .tracker')]
  const maxQuery=200,maxUrl=2048
  const overlongQuery=entry=>Array.isArray(entry) && typeof entry[1]?.q==='string' && entry[1].q.length>maxQuery
  const validStatuses=new Set(['needs_you','in_progress','waiting','planned','done','canceled'])
  const value=el=>el.type==='checkbox'?el.checked:el.tagName==='INPUT'||el.tagName==='SELECT'?el.value:
    el.tagName==='DETAILS'?el.open:el.matches('[aria-checked=true],[aria-pressed=true]')
  const readTracker=tr=>{
    const out={}
    const sel=tr.querySelector('.t-select')
    if(sel?.value && sel.value!=='-1')out.b=sel.value
    const rbtn=tr.querySelector('.t-roster-btn')
    const bots=rbtn?.getAttribute('aria-pressed')==='true'
    if(bots)out.v='bots'
    const q=tr.querySelector('.t-search')?.value||''
    if(q)out.q=q
    if(!bots){
      const chip=tr.querySelector('.t-chip[aria-pressed=true]')
      const st=chip && [...chip.classList].find(c=>c.startsWith('s-'))?.slice(2)
      if(st && validStatuses.has(st))out.s=st
    }
    const page=Number(tr.getAttribute('data-page')||0)
    if(Number.isInteger(page) && page>0)out.p=page
    if(!bots){
      const open=[...tr.querySelectorAll('details.t-row[open]')].map(d=>d.getAttribute('data-id')).filter(Boolean)
      if(open.length)out.o=open
    }
    return Object.keys(out).length?out:null
  }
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
      const trackers=[]
      trackerEls.forEach((tr,i)=>{
        const st=readTracker(tr)
        if(st)trackers.push([i,st])
      })
      const payload=trackers.length?[innerWidth,changes,trackers]:[innerWidth,changes]
      const hash='#'+encodeURIComponent(JSON.stringify(payload))
      const manual=trackers.some(overlongQuery)
      for(const link of links){
        const url=base+link.textContent
        link.href=url+(!manual && url.length+hash.length<=maxUrl?hash:'#manual')
      }
    }
    update()
    bar.addEventListener('pointerdown',update)
    bar.addEventListener('focusin',update)
    bar.addEventListener('keydown',update)
    bar.addEventListener('click',update,true)
    return
  }
  if(location.href.split('#')[0]!==base+'PNG' && location.href.split('#')[0]!==base+'SVG')return
  document.querySelector('main').classList.add('download')
  const format=location.pathname.split('/').at(-1)
  const note=document.createElement('p')
  note.style.cssText='font:14px system-ui;padding:12px'
  document.body.prepend(note)
  const manual=()=>{
    note.textContent=en?'Too many changes. Adjust the preview and select PNG or SVG.':'状态过长，请在预览中调整后点击 PNG 或 SVG。'
  }
  if(location.hash==='#manual'||location.href.length>maxUrl)return manual()
  let parsed
  try{parsed=JSON.parse(decodeURIComponent(location.hash.slice(1)||'[0,[]]'))}catch{return}
  if(!Array.isArray(parsed))return
  const [width,changes,trackers]=parsed
  if(!Number.isInteger(width)||!Array.isArray(changes))return
  if(Array.isArray(trackers)&&trackers.some(overlongQuery))return manual()
  if(width>0 && width<=16000)document.querySelector('main').style.width=width+'px'
  for(const [i,v] of changes){
    const el=controls[i]
    if(!el||value(el)===v)continue
    if(el.tagName==='DETAILS')el.open=!!v
    else if(el.tagName==='SELECT'){
      el.value=v
      el.dispatchEvent(new Event('change'))
    }else if(el.tagName==='INPUT'&&el.type!=='checkbox'){
      el.value=v
      el.dispatchEvent(new Event('input'))
    }else el.click()
  }
  if(Array.isArray(trackers)){
    for(const entry of trackers){
      if(!Array.isArray(entry))continue
      const [ti,ts]=entry
      const tr=Number.isInteger(ti)?trackerEls[ti]:null
      if(!tr||!ts||typeof ts!=='object')continue
      const sel=tr.querySelector('.t-select')
      if(typeof ts.b==='string' && sel && [...sel.options].some(o=>o.value===ts.b) && sel.value!==ts.b){
        sel.value=ts.b
        sel.dispatchEvent(new Event('change'))
      }
      const rbtn=tr.querySelector('.t-roster-btn')
      if(ts.v==='bots' && rbtn && rbtn.getAttribute('aria-pressed')!=='true')rbtn.click()
      const search=tr.querySelector('.t-search')
      if(typeof ts.q==='string' && search && search.value!==ts.q){
        search.value=ts.q
        search.dispatchEvent(new Event('input'))
      }
      if(ts.v!=='bots' && typeof ts.s==='string' && validStatuses.has(ts.s)){
        const chip=tr.querySelector('.t-chip.s-'+ts.s)
        if(chip && chip.getAttribute('aria-pressed')!=='true')chip.click()
      }
      if(Number.isInteger(ts.p) && ts.p>0 && ts.p<=200){
        const nextBtn=tr.querySelector('.t-next')
        let steps=0
        while(nextBtn && !nextBtn.disabled && Number(tr.getAttribute('data-page')||0)<ts.p && steps++<200)nextBtn.click()
      }
      if(ts.v!=='bots' && Array.isArray(ts.o)){
        const openIds=new Set(ts.o.filter(x=>typeof x==='string'))
        for(const d of tr.querySelectorAll('details.t-row')){
          if(openIds.has(d.getAttribute('data-id')) && !d.open){
            d.open=true
            d.dispatchEvent(new Event('toggle'))
          }
        }
      }
    }
  }
  note.textContent=en?'Download requested. If blocked, select PNG or SVG again.':'已请求下载。如果浏览器拦截，请再点图上的 PNG 或 SVG。'
  requestAnimationFrame(()=>requestAnimationFrame(()=>buttons.find(b=>b.textContent===format)?.click()))
}

export function withDownloads(html,file,{port,key,chat}){
  const base='http://'+address+':'+port+'/'+chat+'/'+file+'/'+marker+'/'
  const end=html.lastIndexOf('</script>')
  const page=html.slice(0,end)+'\n;('+chatDownload+')('+JSON.stringify(base)+')\n'+html.slice(end)
  return page.replace(base,()=>base.replace(marker,sign(key,chat+file+page)))
}
