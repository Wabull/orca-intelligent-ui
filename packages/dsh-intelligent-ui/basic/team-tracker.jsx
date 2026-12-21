<UI title={title}>
  <Param name="title" value="团队任务追踪"/>
  <Param name="scope" value="全部成员 · 进行中与今日完成"/>
  <Param name="updated" value="示例 · 09:00"/>
  <Param name="bots" value="工坊;活动;运营;归档|paused"/>
  <Param name="items" value="101|needs_you|确认活动海报终稿|两版配色待选|工坊||选择方案 A 或方案 B|已上传两版预览|0;102|in_progress|预订排练场地|场馆正在核对档期|活动|Issue example/events#23|确认周五上午时段|已提交两处备选场地|3;104|waiting|确认物资配送时段|等待承运方回复|||收到时段后通知前台|已发预约单 #D4|0;107|done|归档场地定金收据|收据已入账|活动||无需后续操作|收据编号 R-204 已核对|0;108|done|发布公开日程表|日历已更新|工坊|PR #19|保持变更同步|已核对 4 个时段|0"/>
  <Param name="pageSize" value={4}/>
  <TaskTracker scope={scope} updated={updated} bots={bots} items={items} mode="team" pageSize={pageSize}/>
</UI>
