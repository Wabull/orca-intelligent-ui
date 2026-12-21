// The DSH loader supplies React. The compiler only produces validated drawing instructions.
export function client(React,compile,templates,demos,aliases,css,mount,evaluate,drawPlot,drawRelation,registerUpdates,version) {
  function parse(code) {
    if (typeof code!=='string' || new TextEncoder().encode(code).length>131072) throw Error('Invalid figure size')
    const source=code.trim()
    if (source.startsWith('<')) return compile(source)
    const spec=JSON.parse(source)
    if (spec && typeof spec.jsx==='string' && Object.keys(spec).every(k=>k==='jsx'||k==='params'))
      return compile(spec.jsx,spec.params)
    if (!spec || typeof spec.use!=='string' || Object.keys(spec).some(k=>k!=='use' && k!=='params'))
      throw Error('Unknown template')
    const id=Object.hasOwn(aliases,spec.use)?aliases[spec.use]:spec.use
    const key=id.startsWith('basic:')?id.slice(6):id
    if(Object.hasOwn(templates,key)) return compile(templates[key],spec.params)
    // Preserve older messages without listing demos as reusable components.
    if(Object.hasOwn(demos,id)) return compile(demos[id],spec.params)
    throw Error('Unknown template')
  }
  const downloads={visible:true,bars:new Set()}
  try{downloads.visible=localStorage.getItem('dsh-intelligent-ui:downloads')!=='off'}catch{}
  function Figure({code,streaming}) {
    const en=!!document.documentElement?.lang && !document.documentElement.lang.startsWith('zh')
    const ref=React.useRef(null)
    React.useLayoutEffect(()=>{
      if (streaming) return
      const root=ref.current.shadowRoot??ref.current.attachShadow({mode:'open'})
      const style=document.createElement('style')
      style.textContent=css
      const content=document.createElement('section')
      root.replaceChildren(style,content)
      try {
        const dispose=mount(parse(code),evaluate,drawPlot,drawRelation,content,false,undefined,en)
        const bar=content.querySelector('.iui-export')
        bar.hidden=!downloads.visible
        downloads.bars.add(bar)
        return ()=>{downloads.bars.delete(bar);dispose();root.replaceChildren()}
      } catch(e) {
        content.setAttribute('role','status')
        content.textContent=(en?'Unable to display figure · ':'图解未能显示 · ')+String(e.message).slice(0,512)
      }
    },[code,streaming,en])
    return streaming ? React.createElement('span',{role:'status'},en?'Drawing…':'正在生成图解…') :
      React.createElement('div',{ref,'data-intelligent-ui':'',style:{minWidth:0}})
  }
  const name='conversation.chat.markdown.fence'
  return {inject:['slots'],apply(ctx){
    ctx.slots.inject(name,()=>ctx.slots.register({name,key:'intelligent-ui',id:'dsh-intelligent-ui/figure'},Figure))
    ctx.inject?.(['remote','remote.pluginManager'],scope=>registerUpdates(scope,React,version,downloads))
  }}
}
