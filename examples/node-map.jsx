<UI title="中心与分支">
  <Network layout="hub" label="蓝底为中心。每条虚线表示一个模块与中心有关联，不区分方向。">
    <Node label="工作台" detail="统一入口"/>
    <Node label="文档" detail="共同编辑"/><Node label="版本" detail="变更记录"/>
    <Node label="计算" detail="批量任务"/><Node label="提醒" detail="到期通知"/>
    <Node label="移动端" detail="远程查看"/><Node label="分享" detail="按需授权"/>
  </Network>
  <Divider/>
  <Network layout="layers" label="从上到下沿实线传递任务。三条绿色分支可并行，结果汇集后分给两个出口。">
    <Layer><Node label="任务入口" detail="统一分配"/></Layer>
    <Layer><Node label="调度队列"/></Layer>
    <Layer><Node label="节点 A" detail="清理" note="2 个任务" color={1}/><Node label="节点 B" detail="分类" note="3 个任务" color={1}/><Node label="节点 C" detail="校验" note="1 个任务" color={1}/></Layer>
    <Layer><Node label="汇集结果" detail="按批次整理"/></Layer>
    <Layer><Node label="查看明细"/><Node label="生成报告"/></Layer>
  </Network>
</UI>
