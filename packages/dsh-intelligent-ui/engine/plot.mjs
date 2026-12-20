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
  const lines=children.map(({p:line},i)=>{
    const label=element(legend,'span')
    const sample=element(label,'i')
    element(label,'span',line.label)
    const output=element(label,'b')
    return {line,sample,output,index:i}
  })
  function add(tag,attrs,text,host=svg) {
    const el=element(host,tag,text,'svg')
    for (const [key,v] of Object.entries(attrs)) el.setAttribute(key,v)
    return el
  }
  const width=()=>Math.max(220,Math.floor(chart.clientWidth))
  const left=58, right=18, y0=22
  const compact=v=>v===0?'0':Math.abs(v)<0.001||Math.abs(v)>=10000?v.toExponential(1):String(+v.toPrecision(4))
  let last
  function draw() {
    if (!chart.clientWidth) return
    const w=width(), span=w-left-right
    const height=Math.max(157,Math.min(300,Math.round(span/2.4)))
    const baseline=y0+height
    const xpx=x=>left+span*((x-p.xMin)/(p.xMax-p.xMin))
    const ypx=y=>y0+height*(1-(scale(y)-bottom)/(top-bottom))
    const inside=(x,y)=>x>=p.xMin && x<=p.xMax && y>=p.yMin && y<=p.yMax
    const graphs=lines.map(({line,index})=>{
      const stroke=color(read(line.color??index+1))
      const y=x=>evaluate(line.y,{...state,x})
      const points=line.points??Array.from({length:241},(_,i)=>{
        const x=p.xMin+(p.xMax-p.xMin)*(i/240)
        return [x,y(x)]
      })
      const picked=state[p.bind]
      const value=p.bind ? (line.points?points.find(([x])=>x===picked)?.[1]:y(picked)) : undefined
      return {points,stroke,value}
    })
    const key=JSON.stringify([w,graphs,state[p.bind]])
    if (key===last) return
    last=key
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
    const selected=state[p.bind]
    if (p.bind && selected>=p.xMin && selected<=p.xMax)
      add('line',{x1:xpx(selected),x2:xpx(selected),y1:y0,y2:baseline,stroke:'currentColor','stroke-dasharray':'3 3'},null,layer)
    graphs.forEach(({points,stroke,value},index)=>{
      const {line,sample,output}=lines[index]
      sample.style.background=stroke
      output.textContent=p.bind?format(value):''
      let d='', move=true
      for (const [x,y] of points) {
        const a=xpx(x),b=ypx(y)
        if (!Number.isFinite(y) || !Number.isFinite(a+b) || Math.max(Math.abs(a),Math.abs(b))>1e7) {move=true;continue}
        d+=(move?'M':'L')+a.toFixed(2)+' '+b.toFixed(2)
        move=false
      }
      add('path',{d,fill:'none',stroke,'stroke-width':2.5,'stroke-dasharray':index%2?'6 4':'none'},null,layer)
      if (line.points && points.length<=100) {
        for(const [x,y] of points) if (inside(x,y)) add('circle',{cx:xpx(x),cy:ypx(y),r:3,fill:stroke})
      }
      if (inside(selected,value)) add('circle',{cx:xpx(selected),cy:ypx(value),r:5,fill:stroke,stroke:'var(--bg)','stroke-width':2})
    })
  }
  if (p.bind) drag(svg,x=>{
    const frac=(x*width()-left)/(width()-left-right)
    set(p.bind,p.xMin+(p.xMax-p.xMin)*Math.min(1,Math.max(0,frac)))
  })
  updates.push(draw)
  const observer=new ResizeObserver(draw)
  observer.observe(chart)
  cleanup.push(()=>observer.disconnect())
}
