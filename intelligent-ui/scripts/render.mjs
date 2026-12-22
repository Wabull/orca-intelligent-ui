import {exportTools} from '../engine/export.mjs'
import {splitReply} from '../engine/reply.mjs'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { isAbsolute, join, dirname } from 'node:path'
import { strict as assert } from 'node:assert'

function escape(value) {
  assert(typeof value === 'string' && value.trim(), 'Expected non-empty text')
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}
function fields(obj, allowed) {
  assert(obj && typeof obj === 'object' && !Array.isArray(obj), 'Expected an object')
  for (const key of Object.keys(obj)) assert(allowed.includes(key), 'Unknown key: ' + key)
}
function list(xs, min = 1, max = 100) {
  assert(Array.isArray(xs) && xs.length >= min && xs.length <= max, 'Expected ' + min + '–' + max + ' items')
  return xs
}
function entries(obj, min, max) {
  assert(obj && typeof obj === 'object' && !Array.isArray(obj))
  return list(Object.entries(obj), min, max)
}
const palette = ['#087e78','#be5a16','#5855be','#b73771','#3474ce']
const color = i => 'var(--chart-' + (i+1) + ',' + palette[i] + ')'
const indexOf = (index, size) => {
  assert(Number.isInteger(index) && index >= 0 && index < size, 'Invalid zero-based index')
  return index
}
const unitOf = unit => unit === undefined ? '' : escape(unit)
const button = (name, on) => `<button type="button" aria-pressed="${on}">${escape(name)}</button>`
function range(label, labels, selected) {
  return `<label><span>${escape(label)}</span><output>${escape(labels[selected])}</output>
    <input type="range" min="0" max="${labels.length-1}" value="${selected}" aria-label="${escape(label)}" aria-valuetext="${escape(labels[selected])}">
    <small>${escape(labels[0])}</small><small>${escape(labels.at(-1))}</small></label>`
}
function panels(items, selected, content) {
  return items.map((item,i) => `<div class="panel" ${selected === i ? '' : 'hidden'}>${content(item,i)}</div>`).join('')
}
function plot(b) {
  fields(b,['plot','x','series','unit','at','notes'])
  const x = list(b.x,2,200)
  const labels = x.map(escape)
  const lines = entries(b.series,1,5)
  const at = indexOf(b.at ?? x.length-1,x.length)
  const unit = unitOf(b.unit)
  for (const [,ys] of lines) {
    assert(list(ys,x.length,x.length).every(Number.isFinite), 'Expected finite y values')
  }
  if (b.notes !== undefined) list(b.notes,x.length,x.length)
  const all = lines.flatMap(([,ys]) => ys)
  const low = Math.min(0,...all)
  const high = Math.max(0,...all) || (low === 0 ? 1 : 0)
  assert(Number.isFinite(high-low))
  const px = i => (100*i/(x.length-1)).toFixed(3)
  const py = y => (100*((high-y)/(high-low))).toFixed(3)
  const paths = lines.map(([,ys],j) =>
    `<polyline stroke="${color(j)}" ${j%2 ? 'stroke-dasharray="6 4"' : ''} points="${ys.map((y,i)=>px(i)+','+py(y)).join(' ')}"/>`).join('')
  const legend = lines.map(([name,ys],j) =>
    `<div style="--ink:${color(j)}"><span><i></i>${escape(name)}</span><strong data-values="${ys.join(',')}">${ys[at]}${unit}</strong></div>`).join('')
  return `<section class="plot">
    <div class="metrics">${legend}</div>
    <div class="graph" aria-hidden="true">
      <div class="axis"><small>${high}</small><small>${low}</small></div>
      <div class="canvas">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0H100 M0 50H100 M0 100H100 M0 ${py(0)}H100"/>${paths}</svg>
        <div class="cursor" style="left:${px(at)}%">${lines.map(([,ys],j)=>`<i style="--ink:${color(j)};top:${py(ys[at])}%" data-y="${ys.map(py).join(',')}"></i>`).join('')}</div>
      </div>
    </div>
    ${range(b.plot,x,at)}
    <div aria-live="polite">${panels(labels,at,(name,i)=>`<span hidden>${name}</span>${b.notes ? '<p>'+escape(b.notes[i])+'</p>' : ''}`)}</div>
    <span hidden class="unit">${unit}</span>
  </section>`
}
function blocks(items, depth = 0) {
  assert(depth <= 8, 'Nesting too deep')
  return list(items).map(b => {
    if (typeof b === 'string') return '<p>'+escape(b)+'</p>'
    if (b.plot !== undefined) return plot(b)
    if (b.metrics !== undefined) {
      fields(b,['metrics'])
      return '<div class="metrics">'+entries(b.metrics,1,6).map(([name,value]) =>
        `<div><span>${escape(name)}</span><strong>${escape(value)}</strong></div>`).join('')+'</div>'
    }
    if (b.bars !== undefined) {
      fields(b,['bars','unit'])
      const pairs = entries(b.bars,1,25)
      assert(pairs.every(([,v])=>Number.isFinite(v) && v>=0),'Use nonnegative bar values')
      const max = Math.max(...pairs.map(([,v])=>v)) || 1
      return '<div class="bars">'+pairs.map(([name,v],i) =>
        `<div><span>${escape(name)}</span><b>${v}${unitOf(b.unit)}</b><div><i style="width:${100*(v/max)}%;background:${color(i%5)}"></i></div></div>`).join('')+'</div>'
    }
    if (b.fold !== undefined) {
      fields(b,['fold','body'])
      return `<details><summary>${escape(b.fold)}</summary>${blocks(b.body,depth+1)}</details>`
    }
    if (b.quiz !== undefined) {
      fields(b,['quiz','options','answer','why'])
      const options = list(b.options,2,8)
      return `<section class="quiz" data-answer="${indexOf(b.answer,options.length)}"><b>${escape(b.quiz)}</b><nav>${options.map(x=>button(x,false)).join('')}</nav>
        <div aria-live="polite"><p hidden><b></b> ${escape(b.why)}</p></div></section>`
    }
    fields(b,['tabs','slider','at'])
    const options = entries(b.tabs,2,b.slider === undefined ? 8 : 100)
    const at = indexOf(b.at ?? 0,options.length)
    const control = b.slider === undefined
      ? '<nav>'+options.map(([name],i)=>button(name,at===i)).join('')+'</nav>'
      : range(b.slider,options.map(([name])=>name),at)
    return `<section>${control}${panels(options,at,([name,body])=>
      '<span hidden>'+escape(name)+'</span>'+blocks(body,depth+1))}</section>`
  }).join('')
}

const {values:trackerPreferences,error:trackerPreferencesError}=(await import('./orca-preferences.mjs')).readPreferences()
if (trackerPreferencesError)console.error(trackerPreferencesError)
const cliArgs=[]
let langOverride=null
for(let i=2;i<process.argv.length;i++){
  if(process.argv[i]==='--lang'){
    const next=process.argv[++i]
    assert(next==='en'||next==='zh','Expected --lang en or zh')
    langOverride=next==='en'
    continue
  }
  cliArgs.push(process.argv[i])
}
if (cliArgs[0]==='--list' || cliArgs[0]==='--save') {
  const {list,save}=await import('../engine/library.mjs')
  if (cliArgs[0]==='--list') console.log(JSON.stringify(list(cliArgs[1],undefined,cliArgs[2],trackerPreferences)))
  else {
    assert(cliArgs[1] && cliArgs.length<=3,'Use --save id [generic.jsx]')
    console.log(JSON.stringify(save(cliArgs[1],readFileSync(cliArgs[2]??0,'utf8'),trackerPreferences)))
  }
} else await generate()

// Orca rejects quoted attributes with backslashes, control characters or titles over 120 UTF-16 units.
function visualTitle(title) {
  const text=title.replace(/[\s\x00-\x1f\x7f]+/g,' ').trim().replaceAll('"','＂').replaceAll('\\','＼')
  if(!text)return 'Intelligent UI'
  return text.length<=120?text:text.slice(0,119).replace(/[\ud800-\udbff]$/,'')+'…'
}

async function generate() {
  const standalone = cliArgs[0] === '--standalone'
  const reply = cliArgs[0] === '--reply'
  const compact = reply && cliArgs[1] === '--compact'
  const scratch = process.env.ORCA_CHAT_SCRATCH_DIR
  if (!standalone) assert(scratch && isAbsolute(scratch), 'No Orca chat scratch directory. Reply in plain text.')
  const raw = readFileSync(cliArgs[compact ? 2 : standalone || reply ? 1 : 0] ?? 0,'utf8')
  assert(Buffer.byteLength(raw) < 512*1024, 'Input too large')
  function legacy(spec) {
    fields(spec,['title','body','source'])
    const title = escape(spec.title)
    const body = blocks(spec.body) + (spec.source === undefined ? '' : '<footer>'+escape(spec.source)+'</footer>')
    const template = readFileSync(new URL('./page.html',import.meta.url),'utf8')
    return template.replace('<script>',()=>'<script>\n'+exportTools+'\nexportTools(document.querySelector("main"),false)\n').replace(/@@(title|body)@@/g,(_,key)=>key==='title'?title:body)
  }
  async function compilePage(input) {
    const spec=input.startsWith('<')?null:JSON.parse(input)
    let html,title
    if(spec && !Object.hasOwn(spec,'use')){
      html=legacy(spec)
      title=spec.title
    }else{
      if(spec)fields(spec,['use','params'])
      const source=spec?(await import('../engine/library.mjs')).load(spec.use):input
      const {compile,renderCompiled}=await import('../engine/compiler.mjs')
      const page=compile(source,spec?.params,false,undefined,undefined,trackerPreferences)
      title=page.ui.p.title
      html=renderCompiled(page)
      if(langOverride!==null){
        html=html
          .replace(/^<!doctype html><html lang="(?:en|zh-CN)">/,`<!doctype html><html lang="${langOverride?'en':'zh-CN'}">`)
          .replace(/,undefined,false,undefined,(?:true|false)\)\n<\/script><\/html>$/,`,undefined,false,undefined,${langOverride})\n</script></html>`)
      }
    }
    const inline=!standalone ? `
      main:not(.download)>.iui-export{position:static;justify-self:end;opacity:.65}
      main:not(.download)>.iui-export:is(:hover,:focus-within){opacity:1}
      main:not(.download)>h2{padding:0;position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
      main,main section,main .panel,main .show{gap:9px}
      main>figure{width:min(100%,520px);margin-inline:auto}
    ` : ''
    return {title,html:html.replace('</style>',`main{padding:clamp(10px,2.4vw,16px)}${inline}</style>`)}
  }

  const input=raw.trim()
  const parts=reply ? splitReply(input) : ['',input,'']
  if (reply && !compact) {
    const prose=parts.filter((_,i)=>i%2===0).join('\n')
    const diagrams=/^[ \t]*(?:[┌┬├└│─╭╰]{2,}|[↓↑][ \t]*$)|[─━]{2,}[┐┬→]|(?:→|->)[^\r\n→>]*(?:→|->)/m.test(prose)
    const tables=prose.match(/^\|[ :|-]+\|[ \t]*\r?$/gm)
    if (diagrams || tables?.length>=2)
      console.error('Review visual coverage: replace text diagrams with Flow. Keep lookup tables, use Band for comparisons. Preserve requested code.')
  }
  const pages=[]
  for (let i=1;i<parts.length;i+=2) {
    let page
    try{page=await compilePage(parts[i])}
    catch(error){
      if(reply && error.code==='TRACKER_PREFERENCE')throw Error('Figure '+((i+1)/2)+': '+error.message)
      throw error
    }
    const {html,title}=page
    assert(Buffer.byteLength(html) < 512000, 'Visual too large. Use fewer points.')
    const file='ui-'+randomUUID()+'.html'
    pages.push({file,html})
    parts[i]=standalone ? file : `::orca-visual{file="${file}" title="${visualTitle(title)}"}`
  }
  const dir = standalone ? mkdtempSync(join(tmpdir(),'intelligent-ui-')) : scratch
  if(!standalone && process.env.ORCA_USER_DATA_PATH && dirname(dir)===join(process.env.ORCA_USER_DATA_PATH,'chat-scratch')){
    const {endpoint,withDownloads}=await import('./chat-download.mjs')
    const target=await endpoint(dir).catch(err=>console.error('Chat downloads unavailable:',err.message))
    for(const page of pages){
      const linked=target && withDownloads(page.html,page.file,target)
      if(linked && Buffer.byteLength(linked)<512000)page.html=linked
      else page.html=page.html.replace('</style>','.iui-export{display:none!important}main>h2{padding-inline-end:0}</style>')
    }
  }
  for (const {file,html} of pages) writeFileSync(join(dir,file),html,{flag:'wx'})
  console.log(standalone ? join(dir,parts[1]) : compact ? parts.filter((_,i)=>i%2).join('\n') : parts.join(''))
}
