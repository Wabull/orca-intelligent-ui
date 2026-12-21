// Only clone the rendered figure. Never include the host page or assistant source.
export function exportTools(main,en){
  const bar=document.createElement('div')
  bar.className='iui-export'
  main.append(bar)
  const svgNS='http://www.w3.org/2000/svg'
  const snapshot=()=>{
    const width=Math.ceil(main.getBoundingClientRect().width)+Math.max(0,
      ...Array.from(main.querySelectorAll('.scroll'),el=>el.scrollWidth-el.clientWidth))
    const height=main.scrollHeight
    if(!width || !height || width*height>16000000 || Math.max(width,height)>16000)throw Error('size')
    const copy=main.cloneNode(true)
    copy.querySelector('.iui-export').remove()
    const keys=('display position top left right bottom width height padding margin box-sizing overflow opacity '+
      'border-top border-right border-bottom border-left border-radius color background-color background-image box-shadow font-family font-size font-weight '+
      'font-style line-height text-align white-space letter-spacing overflow-wrap vertical-align text-decoration '+
      'flex-direction flex-wrap align-items align-self justify-content justify-self gap grid-template-columns '+
      'grid-column grid-row list-style border-collapse text-anchor fill stroke stroke-width stroke-dasharray '+
      'vector-effect z-index accent-color').split(' ')
    const sources=[main,...main.querySelectorAll('*')]
    const targets=[copy,...copy.querySelectorAll('*')]
    for(const [i,el] of targets.entries()){
      const src=sources[i],style=getComputedStyle(src)
      if(src.localName==='input'){
        el.setAttribute('value',src.value)
        if(src.type==='checkbox')el.toggleAttribute('checked',src.checked)
      }
      if(src.localName==='select'){
        Array.from(el.options).forEach((opt,j)=>opt.toggleAttribute('selected',j===src.selectedIndex))
      }
      for(const key of keys){
        const value=style.getPropertyValue(key)
        if(!value || value.includes('url('))continue
        if(src.namespaceURI===svgNS && key!=='display' && /^(width|height|top|left|bottom|right|position|background.*|border.*)$/.test(key))continue
        el.style.setProperty(key,value)
      }
      if(src.namespaceURI===svgNS && src.localName==='svg' && !src.ownerSVGElement){
        el.setAttribute('width',src.clientWidth)
        el.setAttribute('height',src.clientHeight)
      }
      if(src.matches('button') && !src.closest('.categories,.t-list'))el.style.whiteSpace='nowrap'
      // Let tracker text size to the export renderer's font metrics.
      if(src.matches('.tracker :is(.t-meta,.t-info,.t-foot)'))el.style.height='auto'
      if(src.matches('.tracker :is(.t-meta,.t-info,.t-foot)>*')){
        el.style.width='auto'
        el.style.height='auto'
      }
      if(src.matches('.tracker .t-foot .t-readout'))el.style.marginInlineEnd='auto'
      if(src.matches('.tracker .t-foot button>span')){
        el.style.width='auto'
        el.style.whiteSpace='nowrap'
      }
      if(src.matches('.scroll')){
        el.style.overflow='visible'
        el.style.width=src.scrollWidth+'px'
      }
      if(src.closest('table') && src.localName!=='table'){
        el.style.width='auto'
        el.style.height='auto'
      }
      if(src.matches('table')){
        el.style.height='auto'
        el.style.borderSpacing='0'
      }
      if(src.matches('.flow li+li')) {
        const arrow=document.createElement('span')
        const vertical=getComputedStyle(src.parentElement).flexDirection==='column'
        arrow.textContent=vertical?'↓':'→'
        arrow.style.cssText='position:absolute;width:24px;text-align:center;'+(vertical?'bottom:100%;left:calc(50% - 12px)':'right:100%')
        el.prepend(arrow)
      }
    }
    copy.querySelectorAll('script,style,[hidden]').forEach(el=>el.remove())
    if(main.querySelector('h2')?.clientHeight===1)copy.querySelector('h2').remove()
    copy.style.margin='0'
    copy.style.width=width+'px'
    const svg=document.createElementNS(svgNS,'svg')
    const pad=12
    const w=width+2*pad,h=height+2*pad
    svg.setAttribute('width',w)
    svg.setAttribute('height',h)
    svg.setAttribute('viewBox','0 0 '+w+' '+h)
    const bg=document.createElementNS(svgNS,'rect')
    bg.setAttribute('width','100%');bg.setAttribute('height','100%')
    const [r,g,b]=getComputedStyle(main).color.match(/[\d.]+/g).map(Number)
    bg.setAttribute('fill',.3*r+.59*g+.11*b>140?'#191b20':'#fff')
    const content=document.createElementNS(svgNS,'foreignObject')
    for(const [k,v] of Object.entries({x:pad,y:pad,width,height}))content.setAttribute(k,v)
    content.append(copy)
    svg.append(bg,content)
    return {xml:new XMLSerializer().serializeToString(svg),w,h}
  }
  async function download(type){
    await new Promise(requestAnimationFrame)
    const {xml,w,h}=snapshot()
    let blob=new Blob([xml],{type:'image/svg+xml;charset=utf-8'})
    if(type==='PNG'){
      const image=new Image()
      image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml)
      await image.decode()
      const scale=Math.min(2,16000/Math.max(w,h),Math.sqrt(16000000/(w*h)))
      const canvas=document.createElement('canvas')
      canvas.width=Math.ceil(w*scale)
      canvas.height=Math.ceil(h*scale)
      canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
      blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
      if(!blob)throw Error('png')
    }
    const filename='intelligent-ui.'+type.toLowerCase()
    if(window.orca?.files?.saveAs){
      return window.orca.files.saveAs({suggestedName:filename,mimeType:blob.type.split(';')[0],data:await blob.arrayBuffer()})
    }
    const a=document.createElement('a')
    a.href=URL.createObjectURL(blob)
    a.download=filename
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  for(const type of ['PNG','SVG']){
    const button=document.createElement('button')
    button.type='button'
    button.textContent=type
    button.title=(en?'Export ':'导出 ')+type
    button.onclick=async()=>{
      button.disabled=true
      try{await download(type);button.textContent=type}
      catch{button.textContent=type+(en?' failed':' 失败')}
      finally{button.disabled=false}
    }
    bar.append(button)
  }
}
