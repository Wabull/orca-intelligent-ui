export function drawPlot(parent,p,children,{element,updates,read,state,set,format,color,evaluate,drag,cleanup}) {
  const chart=element(parent,'div')
  chart.className='plot'
  const legend=element(chart,'div')
  legend.className='legend'
  const svg=element(chart,'svg',undefined,'svg')
  svg.setAttribute('role','img')
  svg.setAttribute('aria-label',[p.xLabel,p.yLabel,...children.map(line=>line.p.label)].filter(Boolean).join(' · '))
  const scale=p.logY?Math.log10:v=>v
  const bottom=scale(p.yMin), top=scale(p.yMax)
  const lines=children.map(({tag,p:line},i)=>{
    const label=element(legend,'span')
    const sample=element(label,'i')
    element(label,'span',line.label)
    const output=element(label,'b')
    return {tag,line,label,sample,output,index:i}
  })
  function add(tag,attrs,text,host=svg) {
    const el=element(host,tag,text,'svg')
    for (const [key,v] of Object.entries(attrs)) el.setAttribute(key,v)
    return el
  }
  const width=()=>Math.max(220,Math.floor(chart.clientWidth))
  const left=58, right=18, y0=22
  const compact=v=>v===0?'0':Math.abs(v)<0.001||Math.abs(v)>=10000?v.toExponential(1):String(+v.toPrecision(4))
  // Only expression dependencies invalidate the expensive sampled paths.
  const deps=new Set()
  function watch(tree){
    if(!Array.isArray(tree))return
    if(tree[0]==='get' && tree[1]!=='x')deps.add(tree[1])
    else tree.forEach(watch)
  }
  for(const {line} of lines)Object.values(line).forEach(watch)
  const keys=[...deps]
  const nearest=(xs,x)=>{
    let a=0,b=xs.length
    while(a<b){
      const mid=(a+b)>>1
      if(xs[mid]<x)a=mid+1
      else b=mid
    }
    return a && (a===xs.length || x-xs[a-1]<=xs[a]-x)?a-1:a
  }
  let last,markers,samples=[]
  function draw(){
    if(!chart.clientWidth)return
    const w=width(),next=[w,...keys.map(k=>state[k])]
    if(!last || next.some((v,i)=>!Object.is(v,last[i]))){
      last=next
      layout(w)
    }
    markers()
  }
  function layout(w) {
    const span=w-left-right
    const height=Math.max(157,Math.min(300,Math.round(span/2.4)))
    const baseline=y0+height
    const xpx=x=>left+span*((x-p.xMin)/(p.xMax-p.xMin))
    const ypx=y=>y0+height*(1-(scale(y)-bottom)/(top-bottom))
    const inside=(x,y)=>x>=p.xMin && x<=p.xMax && y>=p.yMin && y<=p.yMax
    const graphs=[]
    for(const item of lines){
      const {line,label,index,sample}=item
      label.hidden=line.when!==undefined && !read(line.when)
      if(label.hidden)continue
      const stroke=color(read(line.color??index+1))
      sample.style.background=stroke
      const y=x=>evaluate(line.y,{...state,x})
      const points=line.points??Array.from({length:241},(_,i)=>{
        const x=p.xMin+(p.xMax-p.xMin)*(i/240)
        return [x,y(x)]
      })
      const xs=line.points?.map(pair=>pair[0])
      graphs.push({...item,points,stroke,y,xs})
    }
    samples=graphs.length && graphs.every(g=>g.xs)?
      [...new Set(graphs.flatMap(g=>g.xs))].filter(x=>x>=p.xMin && x<=p.xMax).sort((a,b)=>a-b):[]
    svg.replaceChildren()
    svg.setAttribute('viewBox','0 0 '+w+' '+(baseline+45))
    const text=(x,y,value,anchor='middle')=>add('text',{x,y,'text-anchor':anchor},value)
    const grid=(x1,y1,x2,y2)=>add('line',{x1,y1,x2,y2,class:'guide'})
    text(left,11,(p.yLabel??'')+(p.logY?' · log₁₀':''),'start')
    text(left+span/2,baseline+40,p.xLabel??'')
    const ticks=w<450?2:4
    for(let i=0;i<=ticks;i++){
      const x=left+i*span/ticks
      grid(x,y0,x,baseline)
      text(x,baseline+18,compact(p.xMin+(p.xMax-p.xMin)*i/ticks),i===ticks?'end':i?'middle':'start')
    }
    for(let i=0;i<=4;i++){
      const y=y0+height*i/4, value=top-(top-bottom)*i/4
      grid(left,y,w-right,y)
      text(left-7,y+4,compact(p.logY?10**value:value),'end')
    }
    const layer=add('svg',{x:left,y:y0,width:span,height,viewBox:[left,y0,span,height].join(' '),overflow:'hidden'})
    const bars=graphs.filter(g=>g.tag==='Bar')
    const sums=new Map()
    for(const graph of graphs){
      const {tag,line,points,stroke,index}=graph
      if(tag==='Bar'){
        const slots=line.stack?1:bars.length
        const gap=Math.min(96,...points.slice(1).map(([x],i)=>xpx(x)-xpx(points[i][0])))
        const bw=gap*.78/slots
        graph.offset=line.stack?0:(bars.indexOf(graph)-(slots-1)/2)*bw
        graph.ends=points.map(([x,y])=>{
          const key=x+':'+(y<0)
          const start=line.stack?(sums.get(key)??0):0,end=start+y
          sums.set(key,end)
          const a=ypx(start),b=ypx(end)
          if(Number.isFinite(a+b+xpx(x)))add('rect',{x:xpx(x)+graph.offset-bw*.46,y:Math.min(a,b),
            width:bw*.92,height:Math.abs(a-b),fill:stroke,opacity:.85},null,layer)
          return end
        })
        continue
      }
      let d='',area='',start,end
      const close=()=>{
        if(start===undefined)return
        const base=ypx(Math.max(p.yMin,Math.min(0,p.yMax)))
        if(tag==='Area')add('path',{d:area+'L'+end+' '+base+'L'+start+' '+base+'Z',fill:stroke,opacity:.2},null,layer)
        area='';start=undefined
      }
      for(const [x,y] of points){
        const a=xpx(x),b=ypx(y)
        if(!Number.isFinite(a+b) || Math.max(Math.abs(a),Math.abs(b))>1e7){close();continue}
        const part=(start===undefined?'M':'L')+a.toFixed(2)+' '+b.toFixed(2)
        d+=part
        if(tag==='Area')area+=part
        start??=a;end=a
      }
      close()
      add('path',{d,fill:'none',stroke,'stroke-width':2.5,'stroke-dasharray':index%2?'6 4':'none'},null,layer)
      if(line.points && points.length<=100)
        for(const [x,y] of points)if(inside(x,y))add('circle',{cx:xpx(x),cy:ypx(y),r:3,fill:stroke})
    }
    if(!p.bind){markers=()=>{};return}
    const guide=add('line',{y1:y0,y2:baseline,stroke:'currentColor','stroke-dasharray':'3 3'},null,layer)
    for(const g of graphs)g.dot=add('circle',{r:5,fill:g.stroke,stroke:'var(--bg)','stroke-width':2})
    markers=()=>{
      const selected=state[p.bind]
      const picked=samples.length?samples[nearest(samples,selected)]:selected
      guide.setAttribute('x1',xpx(picked))
      guide.setAttribute('x2',xpx(picked))
      for(const {xs,y,points,dot,output,offset=0,ends} of graphs){
        const i=xs?nearest(xs,selected):0
        const x=xs?xs[i]:selected,value=xs?points[i][1]:y(x)
        const end=ends?ends[i]:value
        output.textContent=(xs && x!==selected?'x='+format(x)+' · ':'')+format(value)
        const visible=inside(x,end)
        dot.style.display=visible?'':'none'
        if(visible){
          dot.setAttribute('cx',xpx(x)+offset)
          dot.setAttribute('cy',ypx(end))
        }
      }
    }
  }
  if (p.bind) drag(svg,fraction=>{
    const frac=(fraction*width()-left)/(width()-left-right)
    const x=p.xMin+(p.xMax-p.xMin)*Math.min(1,Math.max(0,frac))
    set(p.bind,samples.length?samples[nearest(samples,x)]:x)
  })
  let frame
  updates.push(()=>{
    if(!last)draw()
    else frame??=requestAnimationFrame(()=>{frame=undefined;draw()})
  })
  cleanup.push(()=>{if(frame!==undefined)cancelAnimationFrame(frame)})
  const observer=new ResizeObserver(draw)
  observer.observe(chart)
  cleanup.push(()=>observer.disconnect())
}
