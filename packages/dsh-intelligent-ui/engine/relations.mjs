// Keep labels in normal HTML so they wrap and remain legible on a narrow screen.
export function drawRelation(parent,tag,p,{element,updates,read,format,color,children,cleanup,drag,set,state,controls,en}) {
  if(tag==='Graph' || tag==='Sequence'){
    const figure=element(parent,'figure')
    const scroll=element(figure,'div')
    scroll.className='scroll'
    const svg=element(scroll,'svg',undefined,'svg')
    svg.setAttribute('role','img')
    svg.setAttribute('aria-label',p.label)
    const add=(tag,attrs,text)=>{
      const el=element(svg,tag,text,'svg')
      for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
      return el
    }
    const text=(x,y,label,cap)=>{
      const el=add('text',{x,y,'text-anchor':'middle',fill:'currentColor','font-size':13},label)
      if(label.replace(/[^\x00-\x7f]/g,'xx').length*7>cap){
        el.setAttribute('lengthAdjust','spacingAndGlyphs')
        el.setAttribute('textLength',cap)
      }
    }
    const seq=tag==='Sequence',n=p.nodes.length
    const ranks=p.nodes.map(()=>0)
    if(!seq){
      // Longest path through the acyclic part. Arrange remaining cycles on a ring.
      const degree=p.nodes.map(()=>0)
      for(const [a,b] of p.edges)if(a!==b)degree[b]++
      const queue=degree.flatMap((d,i)=>d?[]:[i])
      for(const a of queue)for(const [u,v] of p.edges)if(u===a && u!==v){
        ranks[v]=Math.max(ranks[v],ranks[u]+1)
        if(!--degree[v])queue.push(v)
      }
      if(queue.length<n)ranks.fill(-1)
    }
    const ring=ranks[0]<0
    const rows=Array.from({length:Math.max(...ranks)+1},(_,i)=>ranks.flatMap((r,j)=>r===i?[j]:[]))
    const w=seq?n*128:ring?Math.max(340,n*72):Math.max(300,...rows.map(r=>r.length*130))
    const h=seq?70+p.edges.length*56:ring?w*.78:rows.length*101+24
    svg.setAttribute('viewBox','0 0 '+w+' '+h)
    svg.style.cssText='display:block;width:100%;min-width:'+Math.round(w*.86)+'px;max-width:'+Math.round(w*1.35)+'px;margin:auto'
    const coords=p.nodes.map((_,i)=>{
      if(seq)return [64+i*128,26]
      const a=i*2*Math.PI/n
      if(ring)return [w/2+(w/2-64)*Math.sin(a),h/2-(h/2-54)*Math.cos(a)]
      const row=rows[ranks[i]]
      return [(row.indexOf(i)+.5)*w/row.length,57+ranks[i]*101]
    })
    if(seq)for(const [x] of coords)add('line',{x1:x,x2:x,y1:45,y2:h-8,stroke:'var(--sub)','stroke-dasharray':'4 5'})
    const highlights=[],list=!seq && p.edges.some(e=>e[2])?element(figure,'ol'):null
    p.edges.forEach(([a,b,label],i)=>{
      let [x,y]=coords[a],[u,v]=coords[b]
      if(seq)y=v=84+i*56
      const ink=color(1),self=a===b
      let d,angle,mx,my
      if(self){
        const side=seq && a===n-1?-1:1
        if(seq){
          d='M'+x+' '+y+'h'+48*side+'v16H'+x
          u=x;v=y+16;angle=side===1?Math.PI:0;mx=x+side*25;my=y-7
        }else{
          d='M'+(x-14)+' '+(y-18)+'v-24h28v24'
          u=x+14;v=y-18;angle=Math.PI/2;mx=x;my=y-45
        }
      }else{
        const dx=u-x,dy=v-y
        angle=Math.atan2(dy,dx)
        const t=seq?0:Math.min(54/Math.abs(dx),18/Math.abs(dy))
        const offset=!seq && p.edges.some(([c,d])=>c===b && d===a)?7:0
        x+=t*dx-offset*Math.sin(angle);y+=t*dy+offset*Math.cos(angle)
        u-=t*dx+offset*Math.sin(angle);v-=t*dy-offset*Math.cos(angle)
        d='M'+x+' '+y+'L'+u+' '+v
        mx=(x+u)/2;my=(y+v)/2-7
      }
      const path=add('path',{d,fill:'none',stroke:ink,'stroke-width':1.8})
      add('path',{d:'M0 0L-9 -4L-9 4Z',fill:ink,transform:'translate('+u+' '+v+') rotate('+angle*180/Math.PI+')'})
      if(seq){
        text(mx,my,label||String(i+1),Math.max(84,Math.abs(u-x)-6))
        highlights.push(path)
      }else if(list)element(list,'li',p.nodes[a]+' → '+p.nodes[b]+(label?' · '+label:''))
    })
    p.nodes.forEach((label,i)=>{
      const [x,y]=coords[i]
      const box=add('rect',{x:x-54,y:y-18,width:108,height:36,rx:9,fill:'var(--surface)',stroke:color(1)})
      text(x,y+4,label,96)
      if(!seq)highlights.push(box)
    })
    if(p.active!==undefined)updates.push(()=>{
      const active=read(p.active)
      highlights.forEach((el,i)=>{
        el.setAttribute('stroke',color(active===i+1?2:1))
        el.setAttribute('stroke-width',active===i+1?3.5:1.5)
      })
    })
    element(figure,'figcaption',p.label)
    return
  }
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
