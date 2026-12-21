// This function is embedded in the browser bundle. Only DSH can apply an update.
export function registerUpdates(ctx,React,version,downloads){
  const name='dsh-intelligent-ui'
  const url='https://raw.githubusercontent.com/lyh20073/orca-intelligent-ui/main/dsh-index.json'
  const prefix=name+':updates:'
  const snapshot={state:'idle',downloads:downloads.visible,auto:false,busy:false}
  const listeners=new Set()
  const publish=changes=>{
    Object.assign(snapshot,changes)
    for(const listener of listeners)listener({...snapshot})
  }
  let market,disposed=false
  function unwrap(answer){
    if(!answer.ok)throw Error('DSH remote request failed')
    return answer.value
  }
  async function addIndex(){
    if(!market || snapshot.busy)return
    publish({busy:true})
    try{
      const sources=unwrap(await market.listIndexes()).map(s=>s.url)
      if(!sources.includes(url))unwrap(await market.setIndexes([...sources,url]))
    }catch{publish({state:'failed'});return}
    finally{publish({busy:false})}
    await check()
  }
  function automatic(){
    if(!market || !snapshot.auto || snapshot.busy)return
    try{
      const last=Number(localStorage.getItem(prefix+'last'))
      if(last<=Date.now() && Date.now()-last<86400000)return
      localStorage.setItem(prefix+'last',String(Date.now()))
      void check(true)
    }catch{publish({state:'storage',auto:false})}
  }
  async function check(auto=false,confirmed){
    if(snapshot.busy)return
    if(!market)return publish({state:'index'})
    publish({busy:true,state:'checking',target:null,latest:null,migration:null,versions:null})
    try{
      const sources=unwrap(await market.listIndexes())
      if(!sources.some(s=>s.url===url))return publish({state:'index'})
      const result=unwrap(await market.search(url,{text:name,sort:{kind:'index'},refresh:true,offset:0,limit:10}))
      const entry=result.entries.find(e=>e.name===name)
      if(!entry)throw Error()
      const versions=entry.versions.filter(v=>/^\d+\.\d+\.\d+$/.test(v.version))
      publish({versions})
      const latest=versions.find(v=>v.compatibility.compatible)
      if(!latest)return publish({state:'incompatible'})
      const installed=entry.installation.installedVersion
      publish({latest:latest.version})
      if(installed!==version)return publish({state:'restart'})
      if(installed===latest.version)return publish({state:'current'})
      if(entry.installation.status==='different-version')return publish({state:'ahead'})
      const spec=latest.install.spec
      if(!/^git\+https:\/\/github\.com\/lyh20073\/orca-intelligent-ui\.git#[a-f0-9]{40}$/.test(spec))
        throw Error()
      if(!latest.update)return publish({state:'source',migration:'dsh plugin --profile desktop add "'+spec+'"'})
      if(!auto && (confirmed?.spec!==spec || confirmed.version!==latest.version))
        return publish({state:'available',target:{version:latest.version,spec}})
      if(disposed || (auto && (!snapshot.auto || localStorage.getItem(prefix+'auto')!=='on')))return
      publish({state:'updating'})
      const {result:change,restore}=unwrap(await ctx.remote.pluginManager.updateBundle(name,latest.version,{spec}))
      if(restore?.application==='failed')return publish({state:'restore'})
      publish({state:change.application==='applied'?'updated':change.application==='restart-required'?'restart':'failed'})
    }catch{publish({state:'failed'})}
    finally{publish({busy:false})}
  }
  const h=React.createElement
  function Updates(){
    const [status,setStatus]=React.useState(()=>({...snapshot}))
    React.useEffect(()=>{listeners.add(setStatus);setStatus({...snapshot});return ()=>listeners.delete(setStatus)},[])
    const t=(en,zh)=>(document.documentElement.lang||navigator.language).startsWith('zh')?zh:en
    const messages={
      idle:t('Check for a compatible release','检查兼容的正式版'),
      confirm:t('Update this plugin? DSH may need to restart.','确认更新此插件？更新后可能需要重启 DSH。'),
      checking:t('Checking…','正在检查…'),updating:t('Updating…','正在更新…'),
      index:t('Enable Custom Plugin Index and add this source to Discover.','请开启自定义插件索引，并将下列来源添加到「发现」。'),
      current:t('Up to date.','已是最新版本。'),available:t('Update available.','发现新版本。'),
      ahead:t('No newer compatible release.','没有更高的兼容版本。'),
      updated:t('Update applied.','更新已应用。'),restart:t('Restart DSH and check the installed version.','请重启 DSH 并核对已安装版本。'),
      incompatible:t('No compatible stable release.','没有兼容的正式版。'),
      source:t('DSH cannot update this source in place. For desktop links or TGZ, review the following command to switch to the indexed commit.','当前来源不支持原地更新。桌面端如使用本地链接或 TGZ，可核对下方命令后切换到索引指定的提交。'),
      failed:t('Check the index, permissions and installed version in Plugins.','请在插件页检查索引、权限和已安装版本。'),
      restore:t('Restore failed. Check Installed before reinstalling.','回退失败，请先在「已安装」中核实插件状态。'),
      storage:t('Cannot save this preference.','无法保存偏好。')
    }
    const toggle=e=>{
      const auto=e.target.checked
      try{localStorage.setItem(prefix+'auto',auto?'on':'off');publish({auto});automatic()}
      catch{publish({state:'storage',auto:false})}
    }
    const toggleDownloads=e=>{
      const visible=e.target.checked
      try{localStorage.setItem(name+':downloads',visible?'on':'off')}
      catch{return publish({state:'storage'})}
      downloads.visible=visible
      for(const bar of downloads.bars)bar.hidden=!visible
      publish({downloads:visible})
    }
    const row={display:'flex',alignItems:'center',flexWrap:'wrap',gap:10}
    const muted={fontSize:'0.9em',opacity:0.72}
    const border='1px solid color-mix(in srgb, currentColor 16%, transparent)'
    const button=(label,onClick,plain=false)=>h('button',{type:'button',onClick,disabled:status.busy,
      style:{border:plain?'none':border,background:'transparent',color:'inherit',borderRadius:8,padding:'6px 10px',cursor:'pointer'}},label)
    const {state,target,versions}=status
    return h('section',{style:{display:'grid',gap:12,overflowWrap:'anywhere',borderTop:border,paddingTop:24}},
      h('div',{style:{...row,justifyContent:'space-between'}},
        h('h4',{style:{margin:0,fontSize:'1.1em',fontWeight:500}},t('Version','版本')),
        button(state==='idle'?t('Check for updates','检查更新'):t('Check again','重新检查'),()=>check(),true)),
      h('div',{style:{...row,padding:'14px 16px',border,borderRadius:16,background:'color-mix(in srgb, currentColor 6%, transparent)'}},
        h('span',{'aria-hidden':true,style:{fontSize:18,color:state==='current'?'#22a46b':'inherit'}},state==='current'?'✓':'ⓘ'),
        h('div',{role:'status',style:{flex:'1 1 200px'}},
          h('strong',null,messages[state]),
          h('div',{style:muted},t('Current ','当前版本 ')+version+(status.latest?t(' · Latest compatible ',' · 最新兼容版 ')+status.latest:''))),
        state==='available'&&button(t('Update','更新'),()=>publish({state:'confirm'})),
        state==='confirm'&&button(t('Cancel','取消'),()=>publish({state:'available'})),
        state==='confirm'&&button(t('Confirm update','确认更新'),()=>check(false,target)),
        state==='index'&&market&&button(t('Add this index','添加此索引'),addIndex),
        ['source','index'].includes(state)&&h('code',{style:{userSelect:'all',width:'100%'}},status.migration??url)),
      versions?.length>0&&h('details',null,h('summary',{style:{cursor:'pointer'}},t('Release history','历史版本')+' ('+versions.length+')'),
        ...versions.map(v=>h('div',{key:v.version,style:{...row,justifyContent:'space-between',borderBottom:border,padding:'10px 0'}},
          h('span',null,v.version),h('span',{style:muted},v.version===version?t('Current','当前版本'):
            v.compatibility.compatible?t('Compatible','兼容'):t('Incompatible','不兼容'),v.engines?.dsh?' · DSH '+v.engines.dsh:'')))),
      h('label',{style:row},h('input',{type:'checkbox',role:'switch',checked:status.downloads,onChange:toggleDownloads}),
        t('Show PNG / SVG download buttons','显示 PNG / SVG 下载按钮')),
      h('label',{style:row},h('input',{type:'checkbox',checked:status.auto,onChange:toggle,disabled:status.busy}),
        t('Auto-update stable releases','自动更新正式版'),
        h('span',{style:muted},t('On this client, at most once per day','仅此客户端，每天最多检查一次'))))
  }
  try{snapshot.auto=localStorage.getItem(prefix+'auto')==='on'}catch{}
  const slot='plugins.detail.section'
  ctx.slots.inject(slot,()=>ctx.slots.register({name:slot,id:name},({subject})=>
    subject.kind==='bundle' && subject.pkg.name===name && subject.pkg.installed ? h(Updates) : null))
  ctx.inject(['remote.pluginMarket'],scope=>{
    market=scope.remote.pluginMarket
    automatic()
    scope.effect(()=>()=>{market=null})
  })
  ctx.effect(()=>{
    const timer=setInterval(automatic,86400000)
    return ()=>{disposed=true;clearInterval(timer);listeners.clear()}
  })
}
