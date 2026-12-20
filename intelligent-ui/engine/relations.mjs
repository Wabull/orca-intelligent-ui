// Keep labels in normal HTML so they wrap and remain legible on a narrow screen.
export function drawRelation(parent,tag,p,{element,updates,read,format,color,children,cleanup,drag,set,state,controls,en}) {
  if(tag==='Matrix'){
    const figure=element(parent,'figure')
    figure.className='matrix'
    const stack=element(figure,'div')
    stack.setAttribute('role','img')
    stack.setAttribute('aria-label',p.label+' · '+p.layers+(en?(p.layers===1?' layer':' layers'):' 层')+' · '+p.pattern.join(' / '))
    for(let i=0;i<p.layers;i++){
      const plane=element(stack,'div')
      const shift=p.layers===1?0:22*i/(p.layers-1)
      plane.style.inset=(p.layers===1?'0':shift+'% '+shift+'% '+(22-shift)+'% '+(22-shift)+'%')
      plane.style.gridTemplateColumns='repeat('+p.pattern[0].length+',1fr)'
      for(const row of p.pattern) for(const n of row){
        const cell=element(plane,'i')
        cell.style.background=n==='0'?'var(--empty)':color(+n)
        if(p.layers>1)cell.style.opacity='.29'
      }
    }
    element(figure,'figcaption',p.label)
    return
  }
  if(tag==='Network'){
    const figure=element(parent,'figure')
    const hub=p.layout==='hub'
    const net=element(figure,'div')
    net.className='network '+p.layout
    const svg=element(net,'svg',undefined,'svg')
    svg.setAttribute('aria-hidden','true')
    const node=(row,{p:n})=>{
      const el=element(row,'div')
      el.className='vertex'
      element(el,'b',n.label)
      if(n.detail)element(el,'span',n.detail)
      if(n.note)element(el,'small',n.note)
      updates.push(()=>el.style.setProperty('--ink',color(read(n.color??5))))
      return el
    }
    const links=[]
    function link(a,b){
      const path=element(svg,'path',undefined,'svg')
      links.push([a,b,path])
    }
    if(hub){
      const left=element(net,'div'), center=node(net,children[0]),right=element(net,'div')
      children.slice(1).forEach((child,i)=>link(center,node(i%2?right:left,child)))
    }else{
      let last=[]
      for(const layer of children){
        const row=element(net,'div')
        const nodes=layer.children.map(child=>node(row,child))
        for(const a of last)for(const b of nodes)link(a,b)
        last=nodes
      }
    }
    const connect=()=>{
      const rect=net.getBoundingClientRect()
      if(!rect.width)return
      const pos=el=>{
        const r=el.getBoundingClientRect()
        return [r.left-rect.left+r.width/2,r.top-rect.top+r.height/2,r.height/2,r.width/2]
      }
      for(const [a,b,path] of links){
        const [x,y,h,w]=pos(a),[u,v,k,q]=pos(b)
        if(hub){
          const dx=u-x,dy=v-y
          const s=1/Math.max(Math.abs(dx)/w,Math.abs(dy)/h)
          const t=1/Math.max(Math.abs(dx)/q,Math.abs(dy)/k)
          path.setAttribute('d','M'+(x+dx*s)+' '+(y+dy*s)+' L'+(u-dx*t)+' '+(v-dy*t))
        }else{
          const mid=(y+h+v-k)/2
          path.setAttribute('d','M'+x+' '+(y+h)+' V'+mid+' H'+u+' V'+(v-k))
        }
      }
    }
    const observer=new ResizeObserver(connect)
    observer.observe(net)
    for(const el of net.querySelectorAll('.vertex'))observer.observe(el)
    cleanup.push(()=>observer.disconnect())
    element(figure,'figcaption',p.label)
    connect()
    return
  }
  if(tag==='Band' && p.cells>1 && !p.slim && !parent.lastElementChild?.matches('.band,.keys'))
    element(parent,'small',en?'Color shows the amount in each row. Gray shows the remainder.':'实色表示本行标出的数量，灰色表示剩余部分。')
  const root=element(parent,'div')
  root.className=tag.toLowerCase()
  updates.push(()=>root.style.setProperty('--ink',color(read(p.color??1))))
  if(tag==='Band') {
    if(p.inline)root.classList.add('inline')
    if(p.slim)root.classList.add('slim')
    const title=element(root,'div')
    element(title,'span',p.label)
    const value=element(title,'b')
    const track=element(root,'div')
    track.className='track'
    track.setAttribute('aria-hidden','true')
    const cells=Array.from({length:p.cells??1},()=>element(track,'i'))
    if(p.bind)drag(track,x=>{
      const {min,max}=controls[p.bind]
      set(p.bind,min+x*(max-min))
    })
    const unit=p.unit??''
    const prefix=unit.match(/^\s*[/／]\s*(\d+(?:\.\d+)?)/)
    const total=p.cells>1||p.fraction
    const suffix=(total?' / '+format(p.max):'')+(total && Number(prefix?.[1])===p.max ? unit.slice(prefix[0].length) : unit)
    updates.push(()=>{
      const n=read(p.value)
      const start=p.bind?state[p.bind]:read(p.start??0)
      const valid=Number.isFinite(n) && n>=0 && Number.isFinite(start) && start>=0 && start+n<=p.max
      const share=p.percent?' ('+format(Math.round(n/p.max*1000)/10)+'%)':''
      value.textContent=valid ? p.rating??(format(n)+suffix+share) : '—'
      const percent=(v,i)=>100*Math.min(1,Math.max(0,v/p.max*cells.length-i))+'%'
      cells.forEach((cell,i)=>{
        cell.style.setProperty('--start',percent(valid?start:0,i))
        cell.style.setProperty('--fill',percent(valid?start+n:0,i))
      })
    })
    return
  }
  if(p.steps) {
    const list=element(root,'ol')
    for(const step of p.steps) element(list,'li',step)
    return
  }
  function row(labels) {
    const group=element(root,'div')
    group.className='nodes'
    return labels.map(label=>element(group,'span',label))
  }
  const center=(i,n)=>(i+0.5)*360/n
  const paths=[]
  function connectors(n,m,arrow) {
    const svg=element(root,'svg',undefined,'svg')
    svg.setAttribute('aria-hidden','true')
    svg.setAttribute('viewBox','0 0 360 40')
    svg.setAttribute('preserveAspectRatio','none')
    for(let i=0;i<Math.max(n,m);i++) {
      const a=center(i%n,n), b=center(i%m,m)
      const path=element(svg,'path',undefined,'svg')
      const tip=arrow ? ' M'+(b-4)+' 34 L'+b+' 39 L'+(b+4)+' 34' : ''
      path.setAttribute('d','M'+a+' 0 C'+a+' 21 '+b+' 14 '+b+' 32 V39'+tip)
      if(arrow) paths.push(path)
    }
  }
  row(p.from)
  if(p.via) {
    connectors(p.from.length,1,false)
    element(root,'div',p.via).className='junction'
  }
  connectors(p.via?1:p.from.length,p.to.length,true)
  const targets=row(p.to)
  if(p.active!==undefined) {
    updates.push(()=>{
      const n=read(p.active)
      const valid=Number.isInteger(n) && n>=0 && n<=targets.length
      targets.forEach((target,i)=>{
        const off=!valid || i>=n
        paths[i].style.display=off?'none':''
        target.classList.toggle('off',off)
        target.setAttribute('aria-hidden',String(off))
      })
    })
  }
}
