export function mount({ui,initial,derived,controls},evaluate,drawPlot,drawRelation) {
  const main = document.querySelector('main')
  const state = {...initial}
  const read = tree=>evaluate(tree,state)
  const updates = []
  const players = [], cleanup = []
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
      const value = format(read(tree))+suffix
      if (el.textContent!==value) el.textContent=value
    })
  }
  function playback(parent,p) {
    let timer
    const stop=()=>{
      clearInterval(timer)
      timer=null
      btn.textContent='播放'
      btn.setAttribute('aria-pressed','false')
    }
    const btn=button(parent,'播放',()=>{
      if (timer) return stop()
      players.forEach(fn=>fn())
      if (state[p.bind]>=p.max) set(p.bind,p.min)
      btn.textContent='暂停'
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
    const svg=element(parent,'svg',undefined,'svg')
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
    for (const {tag,p:s} of children) {
      const shape=element(svg,({Dot:'circle',Line:'line',Rect:'rect',Label:'text',Trace:'path'})[tag],undefined,'svg')
      const map={size:'font-size',stroke:'stroke-width'}
      if (tag==='Dot') Object.assign(map,{x:'cx',y:'cy'})
      if (tag==='Label') {
        shape.setAttribute('text-anchor','middle')
        shape.setAttribute('dominant-baseline','central')
        bindText(shape,s.text)
      }
      if (tag==='Trace') {
        shape.setAttribute('fill','none')
        shape.setAttribute('stroke-linecap','round')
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
          if (key==='color'||key==='text'||(tag==='Trace' && (key==='x'||key==='y'))) continue
          const value=read(tree)
          if (!Number.isFinite(value) || Math.abs(value)>1e6 || (['r','width','height','size','stroke'].includes(key) && value<0)) { valid=false; break }
          shape.setAttribute(map[key]??key,value)
        }
        shape.setAttribute(tag==='Line'||tag==='Trace'?'stroke':'fill',color(read(s.color)))
        shape.style.display=valid?'':'none'
      })
    }
  }
  function build(parent,item) {
    const {tag,p,children}=item
    if (tag==='Band' || tag==='Flow') return drawRelation(parent,tag,p,{element,updates,read,format,color})
    if (tag==='Slider') {
      const row=element(parent,'div')
      row.className='control'
      const label=element(row,'label')
      element(label,'span',p.label)
      const output=element(label,'output')
      const input=element(label,'input')
      Object.assign(input,{type:'range',min:p.min,max:p.max,step:p.step})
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
    if (tag==='Choice') {
      const nav=element(parent,'div')
      nav.className='options'
      nav.setAttribute('role','group')
      nav.setAttribute('aria-label',p.label)
      p.options.forEach((label,i)=>{
        const btn=button(nav,label,()=>set(p.bind,i))
        updates.push(()=>btn.setAttribute('aria-pressed',String(state[p.bind]===i)))
      })
      return
    }
    if (tag==='Button') {
      const btn=button(parent,p.label,()=>set(p.bind,read(p.value)))
      updates.push(()=>btn.disabled=!Number.isFinite(read(p.value)))
      return
    }
    if (tag==='Reset') {
      button(parent,p.label??'重置',()=>{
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
    if (tag==='Text') {
      const text=element(parent,'p')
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
  document.title=ui.p.title
  element(main,'h2',ui.p.title)
  for (const item of ui.children) build(main,item)
  if (ui.p.source) element(main,'footer',ui.p.source)
  const stop=()=>players.forEach(fn=>fn())
  const hide=()=>{if(document.hidden) stop()}
  document.addEventListener('visibilitychange',hide)
  window.addEventListener('pagehide',stop)
  refresh()
  return ()=>{
    stop()
    cleanup.forEach(fn=>fn())
    document.removeEventListener('visibilitychange',hide)
    window.removeEventListener('pagehide',stop)
  }
}
