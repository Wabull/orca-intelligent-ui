// This function is embedded in the browser bundle. Only DSH can apply an update.
export function registerUpdates(ctx,React,version){
  const name='dsh-intelligent-ui'
  const url='https://raw.githubusercontent.com/lyh20073/orca-intelligent-ui/main/dsh-index.json'
  const prefix=name+':updates:'
  const snapshot={state:'idle',auto:false,busy:false}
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
  async function check(auto=false){
    if(snapshot.busy)return
    if(!market)return publish({state:'index'})
    publish({busy:true,state:'checking',target:null,latest:null,migration:null})
    try{
      const sources=unwrap(await market.listIndexes())
      if(!sources.some(s=>s.url===url))return publish({state:'index'})
      const result=unwrap(await market.search(url,{text:name,sort:{kind:'index'},refresh:true,offset:0,limit:10}))
      const entry=result.entries.find(e=>e.name===name)
      if(!entry)throw Error()
      const latest=entry.versions.find(v=>/^\d+\.\d+\.\d+$/.test(v.version) && v.compatibility.compatible)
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
      if(!auto)return publish({state:'available',target:{packageName:name,version:latest.version,spec}})
      if(disposed || !snapshot.auto || localStorage.getItem(prefix+'auto')!=='on')return
      publish({state:'updating'})
      const {result:change,restore}=unwrap(await ctx.remote.pluginManager.updateBundle(name,latest.version,{spec}))
      if(restore?.application==='failed')return publish({state:'restore'})
      publish({state:change.application==='applied'?'updated':change.application==='restart-required'?'restart':'failed'})
    }catch{publish({state:'failed'})}
    finally{publish({busy:false})}
  }
  const h=React.createElement
  function Updates({update}){
    const [status,setStatus]=React.useState(()=>({...snapshot}))
    React.useEffect(()=>{listeners.add(setStatus);setStatus({...snapshot});return ()=>listeners.delete(setStatus)},[])
    const t=(en,zh)=>(document.documentElement.lang||navigator.language).startsWith('zh')?zh:en
    const messages={
      idle:t('Check the configured DSH index for stable releases.','通过已配置的 DSH 索引检查正式版。'),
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
    const style={border:'1px solid currentColor',borderRadius:8,padding:'6px 12px',cursor:'pointer'}
    return h('section',{style:{display:'grid',gap:14,maxWidth:640,padding:20,overflowWrap:'anywhere'}},
      h('strong',null,'Intelligent UI · '+version+(status.latest?t('  /  Latest ','  /  最新兼容版 ')+status.latest:'')),
      h('div',{role:'status'},messages[status.state]),
      ['source','index'].includes(status.state)&&h('code',{style:{userSelect:'all'}},status.migration??url),
      h('div',{style:{display:'flex',gap:10,flexWrap:'wrap'}},
        h('button',{style,disabled:status.busy,onClick:()=>check()},t('Check for updates','检查更新')),
        status.target&&h('button',{style,onClick:()=>update(status.target)},t('Update in DSH','在 DSH 中更新')),
        status.state==='index'&&market&&h('button',{style,disabled:status.busy,onClick:addIndex},t('Add this index','添加此索引'))),
      h('label',null,h('input',{type:'checkbox',checked:status.auto,onChange:toggle,disabled:status.busy}),' ',
        t('Auto-update stable releases on this client','在此客户端自动更新正式版')),
      h('small',null,t('On plugin load, at most once a day. Uses the official index and DSH permissions. A restart may be needed.',
        '插件加载时每天最多检查一次。仅通过官方索引和 DSH 自身权限更新，可能需要重启。')))
  }
  try{snapshot.auto=localStorage.getItem(prefix+'auto')==='on'}catch{}
  ctx.slots.inject('plugins.tab',()=>ctx.slots.register({name:'plugins.tab',id:name,label:()=>'Intelligent UI'},Updates))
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
