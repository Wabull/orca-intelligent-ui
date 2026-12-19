// Keep labels in normal HTML so they wrap and remain legible on a narrow screen.
export function drawRelation(parent,tag,p,{element,updates,read,format,color}) {
  const root=element(parent,'div')
  root.className=tag.toLowerCase()
  updates.push(()=>root.style.setProperty('--ink',color(read(p.color??1))))
  if(tag==='Band') {
    const title=element(root,'div')
    element(title,'span',p.label)
    const value=element(title,'b')
    const track=element(root,'div')
    track.className='track'
    track.setAttribute('aria-hidden','true')
    const cells=Array.from({length:p.cells??1},()=>element(track,'i'))
    updates.push(()=>{
      const n=read(p.value)
      const valid=Number.isFinite(n) && n>=0 && n<=p.max
      value.textContent=valid ? format(n)+(p.cells?' / '+format(p.max):'')+(p.unit??'') : '—'
      const filled=valid?n/p.max*cells.length:0
      cells.forEach((cell,i)=>cell.style.setProperty('--fill',100*Math.min(1,Math.max(0,filled-i))+'%'))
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
