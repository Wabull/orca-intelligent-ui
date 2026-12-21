import {exportTools} from './export.mjs'
export function mount({ui,initial,derived,controls},evaluate,drawPlot,drawRelation,container,embedded=false,previous,en=false) {
  const main = container ?? document.querySelector('main')
  const state = {...initial,...previous?.state}
  const read = tree=>evaluate(tree,state)
  const updates = []
  const players = [], cleanup = [], nested = []
  const ns = {math:'http://www.w3.org/1998/Math/MathML', svg:'http://www.w3.org/2000/svg'}
  const format = v=>typeof v==='string' ? v : Number.isFinite(v) ? String(+v.toPrecision(7)) : '—'
  const palette = ['#087a77','#c25a23','#565ccc','#a83672','#3073ab']
  const color = n=>Number.isInteger(n) && n>=1 && n<=5 ? 'var(--chart-'+n+','+palette[n-1]+')' : 'currentColor'
  function element(parent,tag,text,space) {
    const el = space ? document.createElementNS(ns[space],tag) : document.createElement(tag)
    if (text!==undefined) el.textContent = text
    parent.append(el)
    return el
  }
  function refresh() {
    for (const [key,tree] of derived) state[key]=read(tree)
    for (const update of updates) update()
  }
  function set(key,v) {
    if (!Number.isFinite(v)) return
    const {min,max,step}=controls[key]
    const value = min+Math.round((v-min)/step)*step
    state[key] = Math.min(max,Math.max(min,+value.toPrecision(14)))
    refresh()
  }
  function button(parent,label,click) {
    const btn = element(parent,'button',label)
    btn.type='button'
    btn.onclick=click
    return btn
  }
  function bindText(el,tree,suffix='') {
    updates.push(()=>{
      const value = format(evaluate(tree,state,true))+suffix
      if (el.textContent!==value) el.textContent=value
    })
  }
  function playback(parent,p) {
    let timer
    const stop=()=>{
      clearInterval(timer)
      timer=null
      btn.textContent=en?'Play':'播放'
      btn.setAttribute('aria-pressed','false')
    }
    const btn=button(parent,en?'Play':'播放',()=>{
      if (timer) return stop()
      players.forEach(fn=>fn())
      if (state[p.bind]>=p.max) set(p.bind,p.min)
      btn.textContent=en?'Pause':'暂停'
      btn.setAttribute('aria-pressed','true')
      timer=setInterval(()=>{
        set(p.bind,state[p.bind]+p.step)
        if (state[p.bind]>=p.max) stop()
      },Math.max(40,Math.min(850,5000*p.step/(p.max-p.min))))
    })
    players.push(stop)
  }
  function drag(svg,pick) {
    svg.classList.add('pick')
    const update=event=>{
      const rect=svg.getBoundingClientRect()
      pick((event.clientX-rect.left)/rect.width,1-(event.clientY-rect.top)/rect.height)
    }
    svg.onpointerdown=e=>{
      if (!e.isPrimary || e.button!==0) return
      players.forEach(stop=>stop())
      svg.setPointerCapture(e.pointerId)
      update(e)
    }
    svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId)) update(e)}
  }
  function diagram(parent,p,children) {
    const figure=element(parent,'figure')
    const svg=element(figure,'svg',undefined,'svg')
    element(figure,'figcaption',p.label)
    svg.setAttribute('viewBox','0 0 '+p.width+' '+p.height)
    svg.setAttribute('role','img')
    svg.setAttribute('aria-label',p.label)
    if (p.bindX || p.bindY) {
      if (p.bindY) svg.style.touchAction=p.bindX?'none':'pan-x'
      drag(svg,(x,y)=>{
        for (const [key,fraction] of [[p.bindX,x],[p.bindY,y]]) if (key) {
          const {min,max}=controls[key]
          set(key,min+fraction*(max-min))
        }
      })
    }
    const arcs=[], labels=[]
    for (const {tag,p:s} of children) {
      const shape=element(svg,({Dot:'circle',Line:'line',Rect:'rect',Label:'text',Trace:'path',Arc:'path'})[tag],undefined,'svg')
      const map={size:'font-size',stroke:'stroke-width'}
      if (tag==='Dot') Object.assign(map,{x:'cx',y:'cy'})
      if (tag==='Label') {
        labels.push(shape)
        shape.setAttribute('text-anchor','middle')
        shape.setAttribute('dominant-baseline','central')
        bindText(shape,s.text)
      }
      if (tag==='Trace' || tag==='Arc') {
        shape.setAttribute('fill','none')
        shape.setAttribute('stroke-linecap','round')
      }
      if (tag==='Arc') {
        const point=el=>el.localName==='circle' ? [el.cx.baseVal.value,el.cy.baseVal.value] :
          [el.x.baseVal.value+el.width.baseVal.value/2,el.y.baseVal.value]
        arcs.push(()=>{
          const a=svg.children[s.from], b=svg.children[s.to], rise=read(s.rise)
          if (!Number.isFinite(rise) || Math.abs(rise)>1e6 ||
              [a,b].some(el=>el.style.display==='none' || el.getAttribute('opacity')==='0'))
            return shape.removeAttribute('d')
          const [x1,y1]=point(a), [x2,y2]=point(b)
          shape.setAttribute('d',`M${x1} ${y1} Q${(x1+x2)/2} ${(y1+y2)/2-2*rise} ${x2} ${y2}`)
        })
      }
      if (tag==='Trace') {
        const scope={...state}
        updates.push(()=>{
          Object.assign(scope,state)
          let d='',move=true
          for(let i=0;i<=180;i++){
            scope.x=i/180
            const x=evaluate(s.x,scope), y=evaluate(s.y,scope)
            if (!Number.isFinite(x) || !Number.isFinite(y) || Math.max(Math.abs(x),Math.abs(y))>1e6) {move=true;continue}
            d+=(move?'M':'L')+x.toFixed(2)+' '+y.toFixed(2)
            move=false
          }
          shape.setAttribute('d',d)
        })
      }
      updates.push(()=>{
        let valid=true
        for (const [key,tree] of Object.entries(s)) {
          if (tag==='Arc' && ['from','to','rise'].includes(key)) continue
          if (key==='color'||key==='text'||(tag==='Trace' && (key==='x'||key==='y'))) continue
          const value=read(tree)
          if (!Number.isFinite(value) || Math.abs(value)>1e6 || (['r','width','height','size','stroke'].includes(key) && value<0)) { valid=false; break }
          shape.setAttribute(map[key]??key,value)
        }
        shape.setAttribute(tag==='Line'||tag==='Trace'||tag==='Arc'?'stroke':'fill',color(read(s.color)))
        shape.style.display=valid?'':'none'
      })
    }
    // Resolve both ends after all nodes have updated, regardless of SVG paint order.
    updates.push(...arcs)
    if (labels.length) {
      // Measure in viewBox units after text and positions update. getBBox excludes our transform.
      const fit=()=>{
        if (!svg.clientWidth) return
        const boxes=labels.map(el=>el.getBBox())
        const pad=Math.min(2,p.width/10,p.height/10)
        boxes.forEach(({x,y,width,height},i)=>{
          const k=Math.min(1,(p.width-2*pad)/width,(p.height-2*pad)/height)
          const dx=Math.max(pad-x*k,Math.min(0,p.width-pad-(x+width)*k))
          const dy=Math.max(pad-y*k,Math.min(0,p.height-pad-(y+height)*k))
          if (dx || dy || k<1) labels[i].setAttribute('transform',`translate(${dx} ${dy}) scale(${k})`)
          else labels[i].removeAttribute('transform')
        })
      }
      updates.push(fit)
      const observer=new ResizeObserver(fit)
      observer.observe(svg)
      cleanup.push(()=>observer.disconnect())
    }
  }
  function build(parent,item) {
    const {tag,p,children}=item
    if(tag==='Use'){
      const child=mount(item.page,evaluate,drawPlot,drawRelation,parent,true,previous?.nested[nested.length],en)
      const inputs=Object.entries(item.links??{})
      if(inputs.length)updates.push(()=>{
        for(const [name,tree] of inputs){
          const value=read(tree)
          child.state[name]=Number.isFinite(value)?value:NaN
        }
        child.refresh()
      })
      nested.push(child)
      cleanup.push(child)
      return
    }
    if(tag==='Plane'){
      const figure=element(parent,'figure')
      const pad=element(figure,'div')
      pad.className='plane'
      const fill=element(pad,'div')
      element(figure,'figcaption',p.label)
      drag(pad,(x,y)=>{
        for(const [key,n] of [[p.bindX,x],[p.bindY,y]]){
          const {min,max}=controls[key]
          set(key,min+n*(max-min))
        }
      })
      const extent=key=>100*(state[key]-controls[key].min)/(controls[key].max-controls[key].min)+'%'
      updates.push(()=>{
        pad.style.setProperty('--ink',color(read(p.color??1)))
        fill.style.width=extent(p.bindX)
        fill.style.height=extent(p.bindY)
      })
      return
    }
    if (['Band','Flow','Network','Matrix','Graph','Sequence'].includes(tag))
      return drawRelation(parent,tag,p,{element,updates,read,format,color,children,cleanup,drag,set,state,controls,en})
    if(tag==='Divider') return element(parent,'hr')
    if(tag==='Image'){
      const img=element(parent,'img')
      img.className='thumbnail'
      img.alt=p.label
      img.src=p.src
      return
    }
    if(tag==='Icon'){
      const path={
        desktop:'M2 4h20v13H2z M8 21h8 M12 17v4',terminal:'M2 4h20v16H2z M6 9l3 3-3 3 M12 15h5',
        server:'M3 3h18v7H3z M3 14h18v7H3z M6 6.5h1 M6 17.5h1',
        cloud:'M6 19a5 5 0 1 1 0-10 7 7 0 0 1 13 2 4 4 0 0 1 0 8z',
        phone:'M6 2h12v20H6z M11 18h2',message:'M3 4h18v13H9l-6 4z M7 9h10 M7 13h6',
        memory:'M5 5h14v14H5z M9 9h6v6H9z M9 2v3 M15 2v3 M9 19v3 M15 19v3 M2 9h3 M2 15h3 M19 9h3 M19 15h3',
        check:'M3 12l6 6L21 5',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6v6l4 2',
        layers:'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5'
      }
      const icon=element(parent,'svg',undefined,'svg')
      icon.setAttribute('class','symbol')
      icon.setAttribute('aria-hidden','true')
      icon.setAttribute('viewBox','0 0 24 24')
      element(icon,'path',undefined,'svg').setAttribute('d',path[p.name])
      updates.push(()=>icon.style.color=color(read(p.color)))
      return
    }
    if(tag==='Stars'){
      const rating=element(parent,'div')
      rating.className='stars'
      element(rating,'span',p.label)
      const marks=element(rating,'span','★★★★★')
      marks.setAttribute('aria-hidden','true')
      const value=element(rating,'span')
      updates.push(()=>{
        const n=read(p.value),ok=Number.isFinite(n)&&n>=0&&n<=5
        marks.style.setProperty('--ink',color(read(p.color??1)))
        marks.style.setProperty('--fill',(ok?n*20:0)+'%')
        value.textContent=ok?format(n)+'/5':'—'
      })
      return
    }
    if(tag==='Steps'){
      const list=element(parent,'ol')
      list.className='steps'
      children.forEach((child,i)=>{
        const row=element(list,'li')
        const mark=element(row,'span',i+1)
        if(p.done!==undefined)updates.push(()=>{
          const done=i<read(p.done)
          mark.classList.toggle('done',done)
          mark.textContent=(done?'✓ ':'')+(i+1)
        })
        build(row,child)
      })
      return
    }
    if (tag==='Legend') {
      const legend=element(parent,'div')
      legend.className='legend keys'
      for (const {p:key} of children) {
        const entry=element(legend,'span')
        const swatch=element(entry,'i')
        swatch.className=key.mark
        swatch.setAttribute('aria-hidden','true')
        element(entry,'span',key.label)
        if (key.mark!=='empty') swatch.style.background=color(key.color)
        if (key.opacity!==undefined) swatch.style.opacity=key.opacity
      }
      return
    }
    if(tag==='Checklist'){
      const box=element(parent,'div')
      box.className='stack checklist'
      box.setAttribute('role','group')
      box.setAttribute('aria-label',p.label)
      const header=element(box,'div')
      header.className='row'
      element(header,'b',p.label)
      const count=element(header,'span')
      count.setAttribute('role','status')
      const rows=p.items.map((text,i)=>{
        const row=element(box,'label')
        const check=element(row,'input')
        check.type='checkbox'
        element(row,'span',text)
        check.onchange=()=>{
          const bits=state[p.key]
          state[p.key]=bits.slice(0,i)+Number(check.checked)+bits.slice(i+1)
          refresh()
        }
        return {row,check}
      })
      const only=p.key+'pending'
      const tools=element(box,'div')
      tools.className='row'
      const filter=button(tools,en?'Pending only':'只看未完成',()=>{state[only]=!state[only];refresh()})
      button(tools,en?'Reset list':'重置清单',()=>{state[p.key]=initial[p.key];state[only]=false;refresh()})
      updates.push(()=>{
        const bits=state[p.key],done=bits.replaceAll('0','').length
        count.textContent=(en?'Done ':'已完成 ')+done+' / '+bits.length+' · '+Math.round(100*done/bits.length)+'%'
        filter.setAttribute('aria-pressed',String(!!state[only]))
        rows.forEach(({row,check},i)=>{
          check.checked=bits[i]==='1'
          row.hidden=state[only] && check.checked
        })
      })
      return
    }
    if(tag==='Comparison'){
      const box=element(parent,'div')
      box.className='stack pairs'
      const header=element(box,'div')
      header.className='row'
      element(header,'b',p.label)
      const changed=p.rows.filter(([,a,b])=>a!==b).length
      element(header,'small',(en?'Changed ':'差异 ')+changed+' / '+p.rows.length)
      if(changed && changed<p.rows.length){
        const filter=button(header,en?'Differences only':'只看差异',()=>{state[p.key]=!state[p.key];refresh()})
        updates.push(()=>filter.setAttribute('aria-pressed',String(!!state[p.key])))
      }
      for(const [label,a,b] of p.rows){
        const row=element(box,'div')
        row.className=a===b?'pair':'pair changed'
        const title=element(row,'div')
        title.className='row'
        element(title,'b',p.columns[0]+' · '+label)
        let note=a===b?(en?'Same':'相同'):(en?'Different':'不同')
        const decimal=/^[+-]?(?:0|[1-9]\d*)(?:\.\d+)?$/
        if(p.delta && a!==b && decimal.test(a) && decimal.test(b)){
          const diff=Number(b)-Number(a)
          if(diff && Math.max(Math.abs(a),Math.abs(b),Math.abs(diff))<=Number.MAX_SAFE_INTEGER)
            note='Δ '+(diff>0?'+':'')+format(diff)
        }
        element(title,'small',note)
        const cells=element(row,'div')
        cells.className='grid'
        for(const [i,value] of [a,b].entries()){
          const cell=element(cells,'div')
          element(cell,'small',p.columns[i+1])
          element(cell,'p',value)
        }
        if(a===b)updates.push(()=>row.hidden=!!state[p.key])
      }
      return
    }
    if(tag==='Table'){
      const box=element(parent,'div')
      box.className='comparison'
      const filter=p.filter && element(box,'input')
      const scroll=element(box,'div')
      scroll.className='scroll'
      const table=element(scroll,'table')
      element(table,'caption',p.label)
      const head=element(element(table,'thead'),'tr')
      for(const col of p.columns)element(head,'th',col).scope='col'
      const body=element(table,'tbody')
      const rows=p.rows.map(cells=>{
        const row=element(body,'tr')
        cells.forEach((v,i)=>element(row,i?'td':'th',v))
        return row
      })
      if(filter){
        filter.type='search'
        filter.placeholder=en?'Filter rows':'筛选行'
        filter.setAttribute('aria-label',filter.placeholder+' · '+p.label)
        filter.oninput=()=>rows.forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(filter.value.trim().toLowerCase()))
      }
      if(p.active!==undefined)updates.push(()=>{
        const active=read(p.active)
        rows.forEach((row,i)=>row.classList.toggle('selected',i+1===active))
      })
      return
    }
    if(tag==='Toggle'){
      const el=button(parent,p.label,()=>set(p.bind,1-state[p.bind]))
      el.setAttribute('role','switch')
      updates.push(()=>{
        el.setAttribute('aria-checked',String(!!state[p.bind]))
        el.textContent=p.label+' · '+(state[p.bind]?(en?'On':'开'):(en?'Off':'关'))
      })
      return
    }
    if (tag==='Slider') {
      const row=element(parent,'div')
      row.className='control'
      const label=element(row,'label')
      element(label,'span',p.label)
      const output=element(label,'output')
      const input=element(label,'input')
      Object.assign(input,{type:'range',min:p.min,max:p.max,step:p.step})
      if(p.ticks){
        const ticks=element(label,'span')
        ticks.className='ticks'
        ticks.setAttribute('aria-hidden','true')
        // Use evenly spaced, selectable ticks without changing the slider's precision.
        const steps=Math.round((p.max-p.min)/p.step)
        let intervals=Math.min(steps,7)
        while(steps%intervals)intervals--
        for(let i=0;i<=intervals;i++) element(ticks,'span',format(p.min+i*(steps/intervals)*p.step))
      }
      input.setAttribute('aria-label',p.label)
      input.oninput=()=>{
        players.forEach(stop=>stop())
        set(p.bind,input.valueAsNumber)
      }
      updates.push(()=>{
        input.value=state[p.bind]
        output.value=format(state[p.bind])+(p.unit??'')
        input.setAttribute('aria-valuetext',output.value)
      })
      if (p.play) playback(row,p)
      return
    }
    if (tag==='Choice' || tag==='Tabs') {
      const tabs=tag==='Tabs'
      const key=tabs?p.key:p.bind
      if(tabs)element(parent,'b',p.label)
      const nav=element(parent,'div')
      nav.className=tabs?'grid categories':'options'
      nav.setAttribute('role','group')
      nav.setAttribute('aria-label',p.label)
      p.options.forEach((label,i)=>{
        const btn=button(nav,label,()=>{
          if(!tabs)return set(key,i)
          state[key]=i
          refresh()
        })
        updates.push(()=>btn.setAttribute('aria-pressed',String(state[key]===i)))
        if(tabs){
          const panel=element(parent,'div')
          panel.className='show'
          panel.setAttribute('role','group')
          panel.setAttribute('aria-label',label)
          build(panel,children[i])
          updates.push(()=>panel.hidden=state[key]!==i)
        }
      })
      return
    }
    if (tag==='Button') {
      const btn=button(parent,p.label,()=>set(p.bind,read(p.value)))
      updates.push(()=>btn.disabled=!Number.isFinite(read(p.value)))
      return
    }
    if (tag==='Reset') {
      button(parent,p.label??(en?'Reset':'重置'),()=>{
        players.forEach(stop=>stop())
        Object.assign(state,initial)
        refresh()
      })
      return
    }
    if (tag==='Metric') {
      const box=element(parent,'div')
      box.className='metric'
      element(box,'small',p.label)
      const strong=element(box,'strong')
      bindText(strong,p.value,p.unit)
      if (p.color!==undefined) updates.push(()=>strong.style.color=color(read(p.color)))
      return
    }
    if (tag==='Plot') return drawPlot(parent,p,children,{element,updates,read,state,set,format,color,evaluate,drag,cleanup})
    if (tag==='Diagram') return diagram(parent,p,children)
    if (['Text','Heading','Note','Badge'].includes(tag)) {
      const text=element(parent,({Text:'p',Heading:'h3',Note:'small',Badge:'span'})[tag])
      if(tag==='Badge'){
        text.className='badge'
        updates.push(()=>text.style.setProperty('--ink',color(read(p.color??1))))
      }
      for (const tree of children) bindText(element(text,'span'),tree)
      return
    }
    const math={Math:'math',Sup:'msup',Term:'mrow',Frac:'mfrac'}
    if (Object.hasOwn(math,tag)) {
      if (tag==='Math') {
        parent=element(parent,'div')
        parent.className='formula'
      }
      const block=element(parent,math[tag],undefined,'math')
      for (const child of children) {
        if (child?.tag) build(block,child)
        else bindText(element(block,'mtext',undefined,'math'),child)
      }
      return
    }
    const box=element(parent,tag==='Fold'?'details':'div')
    box.className=tag.toLowerCase()
    if (tag==='Show') updates.push(()=>box.hidden=!read(p.when))
    if (tag==='Fold') element(box,'summary',p.label)
    for (const child of children) build(box,child)
  }
  if (!container) document.title=ui.p.title
  if(!embedded) element(main,'h2',ui.p.title)
  for (const item of ui.children) build(main,item)
  if (ui.p.source) element(main,'footer',ui.p.source)
  const stop=()=>players.forEach(fn=>fn())
  const hide=()=>{if(document.hidden) stop()}
  document.addEventListener('visibilitychange',hide)
  window.addEventListener('pagehide',stop)
  refresh()
  if(!embedded && main.querySelectorAll)exportTools(main,en)
  const dispose=()=>{
    stop()
    cleanup.forEach(fn=>fn())
    document.removeEventListener('visibilitychange',hide)
    window.removeEventListener('pagehide',stop)
  }
  return Object.assign(dispose,{state,nested,refresh})
}
