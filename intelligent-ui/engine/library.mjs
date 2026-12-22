import {createHash} from 'node:crypto'
import {linkSync,unlinkSync,lstatSync,mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {compile,render} from './compiler.mjs'

// Keep local components outside both chat scratch and the versioned installation.
const base=join(homedir(),'.agents','intelligent-ui')
const dir=join(base,'components')
const basic=fileURLToPath(new URL('../basic/',import.meta.url))
const normalize=s=>s.trim().replaceAll('\r\n','\n')
export const aliases={'window-overlap':'interval-relation','area-ratio':'ratio-product'}
const originals={'area-ratio':'7ef547cd8df1968623a4fd6f7153d3d6a13832101672664ee540d87d58fb23db','window-overlap':'20560679866125851b267d77e454e49b325cfcd095ea2041c5f48e19e858f87f'}
export const keywords={
  'task-tracker':'任务 追踪 进度 机器人 代理 状态 待办 task tracker agent bot status update',
  'team-tracker':'团队 多机器人 协作 任务 汇总 成员 team tracker fleet bots status summary',
  checklist:'清单 勾选 待办 核对 进度 tasks',tabs:'分类 标签页 切换 browse categories',comparison:'对照 对比 比较 差异 变化 差值 compare diff',
  progress:'进度 评分 量表 条形图 分段 连续 占比',entry:'列表 详情 说明 卡片',hub:'节点 关系图 中心 辐射',layers:'拓扑 层级 分支 汇集 树形',
  stars:'推荐 评分 星级',steps:'阶段 时间线 顺序 流程',matrix:'矩阵 叠层 张量 网格',plane:'坐标 拖动 二维 选取',interval:'位置 偏移 单段',
  'interval-relation':'滑窗 重叠 步长 间隙 覆盖 window overlap','ratio-product':'面积 占比 矩形 area',
  'workspace-checkup':'工作区 总览 检查 体检 理解 优化 show me my workspace checkup overview',
  'workspace-workflow-hierarchy':'协作 层级 汇报 委派 审批 交接 workflow hierarchy owner intent delegation approval',
  'workspace-context-audit':'指令 上下文 审计 规则 冲突 重复 加载 生效 context audit markdown rules precedence collision',
  'workspace-dependency-map':'依赖 影响 移除 共享 下游 dependency map impact shared breaks',
  'workspace-permission-map':'权限 边界 读取 写入 发布 消费 外发 permission map read write publish spend external',
  'workspace-completion-evidence':'完成 证据 验收 测试 部署 确认 completion evidence done verified user proof',
  'workspace-run-diff':'上次 成功 对照 差异 变化 排查 run diff last good changed comparison',
  'workspace-resource-monitor':'资源 监控 磁盘 内存 缓存 进程 resource monitor disk memory cpu cache',
  'workspace-automation-timeline':'自动化 排程 时间轴 夜间 重叠 时区 automation timeline schedule overnight overlap timezone',
  'workspace-work-history':'工作 历史 工时 活动 覆盖 返工 work history time week activity coverage rework',
  'workspace-handoff-delays':'交接 等待 队列 瓶颈 卡顿 耗时 handoff delays stall queue pickup confirmation',
  'workspace-cost-usage':'模型 额度 成本 费用 估算 限额 cost model usage allowance pool charges estimates',
  'workspace-decision-backlog':'决策 积压 等待 阻塞 解锁 审批 decision backlog waiting unblock downstream',
  'workspace-cleanup':'清理 候选 分支 重复 闲置 保留 workspace cleanup abandoned branches duplicate idle preserve'}
function original(id,source) {
  return Object.hasOwn(aliases,id) &&
    createHash('sha256').update(normalize(source)).digest('hex')===originals[id]
}
function checkDir() {
  for (const path of [base,dir]) {
    const info=lstatSync(path,{throwIfNoEntry:false})
    if (!info) return false
    assert(info.isDirectory(),'Expected a real component directory')
  }
  return true
}
function pathFor(id,root=dir) {
  assert(typeof id==='string' && /^[a-z][a-z0-9-]{0,47}$/.test(id) &&
    !/^(con|prn|aux|nul|com\d|lpt\d)$/.test(id),'Use a short lowercase component id')
  return join(root,id+'.jsx')
}
function entries(root=dir) {
  if(root===dir && !checkDir()) return []
  return readdirSync(root).filter(f=>f.endsWith('.jsx')).sort().map(f=>f.slice(0,-4))
}
function read(id,root) {
  const file=pathFor(id,root)
  const info=lstatSync(file,{throwIfNoEntry:false})
  assert(info && info.isFile() && info.size<=128*1024,'Missing or invalid component: '+id)
  return readFileSync(file,'utf8')
}
export function load(id) {
  if(typeof id==='string' && id.startsWith('basic:')) return read(id.slice(6),basic)
  // Old calls keep their local meaning when a new bundled name collides.
  const local=checkDir() && lstatSync(pathFor(id),{throwIfNoEntry:false})
  if(local) {
    const source=read(id,dir)
    if(!original(id,source)) return source
  }
  return read(Object.hasOwn(aliases,id)?aliases[id]:id,basic)
}
export function reuse(id,params,trackerPreferences) {
  return render(load(id),params,trackerPreferences)
}
export function list(query='',limit=64,tier,trackerPreferences) {
  assert(!tier || tier==='basic' || tier==='advanced','Unknown tier')
  const matches=[]
  const personal=new Set(entries())
  for(const root of [basic,dir]) for(const id of root===basic?entries(basic):personal) {
    try {
      const source=read(id,root)
      if(root===dir && original(id,source)) continue
      let use=id
      if(root===basic && personal.has(id)) {
        use='basic:'+id
        try {
          if(normalize(source)===normalize(read(id,dir))) {
            personal.delete(id)
            use=id
          }
        } catch { /* Invalid local files must not hide the bundled version. */ }
      }
      const group=root===basic?'basic':'advanced'
      if(tier && group!==tier) continue
      const {ui,defaults}=compile(source,{},false,undefined,undefined,trackerPreferences)
      const title=ui.p.title
      if ([id,title,...Object.keys(defaults),...(root===basic?[keywords[id]??'']:[])].some(s=>s.toLowerCase().includes(query.toLowerCase())))
        matches.push({tier:group,title,example:{use,params:defaults}})
    } catch(error) {
      if(error.code!=='TRACKER_PREFERENCE')console.error('Skipped invalid component',JSON.stringify(id))
    }
  }
  if (matches.length>limit) console.error('Showing '+limit+' of '+matches.length+'. Narrow the search with --list keyword.')
  return matches.slice(0,limit)
}
export function save(id,source,trackerPreferences) {
  const file=pathFor(id)
  source=normalize(source)
  const {ui,defaults}=compile(source,{},false,undefined,undefined,trackerPreferences)
  assert(Object.keys(defaults).length,'Define reusable Param values first')
  // The caller must supply a generic template. Never capture a reply or its arguments.
  assert(!ui.p.source && !/<(?:Series|Image|Bar|Table)\b|\bpoints\s*=|[a-z]:[\\/]|\/\/|\/\*|@|(?:api[_-]?key|password|token)\s*[:=]/i.test(source),
    'Remove data series, references, paths, comments and private values before saving')
  assert(Buffer.byteLength(render(source,undefined,trackerPreferences))<512000,'Template preview too large')
  for (const other of entries(basic)) {
    if (normalize(read(other,basic))===source)
      return {status:'kept',use:checkDir() && lstatSync(pathFor(other),{throwIfNoEntry:false})?'basic:'+other:other,params:defaults,tier:'basic'}
  }
  for (const other of entries()) {
    let existing
    try { existing=load(other) } catch { continue }
    if (normalize(existing)===source) return {status:'kept',use:other,params:defaults,tier:'advanced'}
  }
  assert(!Object.hasOwn(aliases,id) && !entries(basic).includes(id),'Built-in component. Choose a different component id.')
  assert(!lstatSync(file,{throwIfNoEntry:false}),'Name in use. Choose a different component id.')
  mkdirSync(dir,{recursive:true,mode:0o700})
  checkDir()
  writeFileSync(file,source,{flag:'wx',mode:0o600})
  return {status:'saved',use:id,params:defaults,tier:'advanced'}
}

export function archive(id,expected) {
  const file=pathFor(id)
  assert(checkDir() && read(id,dir)===expected,'Template changed. Refresh first.')
  assert(!original(id,expected) && (!entries(basic).includes(id) || normalize(read(id,basic))!==normalize(expected)),'Built-in component')
  const backup=file+'.'+Date.now()+'.bak'
  linkSync(file,backup)
  unlinkSync(file)
}
