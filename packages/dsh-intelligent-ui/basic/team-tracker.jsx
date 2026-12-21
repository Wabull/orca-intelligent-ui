<UI title={title}>
  <Param name="title" value="团队任务追踪"/>
  <Param name="scope" value="全部成员 · 进行中与今日完成"/>
  <Param name="updated" value="示例 · 09:00"/>
  <Param name="bots" value="工坊;活动;运营;发布;支持;归档|paused"/>
  <Param name="items" value="101|needs_you|确认活动海报终稿|两版配色待选|工坊||选择方案 A 或方案 B|已上传两版预览|0;102|in_progress|预订排练场地|场馆正在核对档期|活动|Issue example/events#23|确认周五上午时段|已提交两处备选场地|3;103|in_progress|核对节目单印前样张|初稿版面已就绪|运营|PR #18|复核字号与页码|初版 PDF 已生成|0;104|waiting|确认物资配送时段|等待承运方回复|发布||收到时段后通知前台|已发预约单 #D4|0;105|waiting|复核舞台尺寸图|舞台组需最终尺寸|支持||补充灯光位净高|旧版尺寸图已归档|0;106|planned|整理嘉宾邀请名单|待日期确定后启动|工坊||导出往届联络清单|模板已备妥|0;107|done|归档场地定金收据|收据已入账|活动||无需后续操作|收据编号 R-204 已核对|0;108|done|发布公开日程表|日历已更新|运营|PR #19|保持变更同步|已核对 4 个时段|0;109|canceled|旧版座位排布方案|已由小厅方案替代|发布||已归档供参考|场地变更记录 #C2|0"/>
  <Param name="pageSize" value={7}/>
  <TaskTracker scope={scope} updated={updated} bots={bots} items={items} mode="team" pageSize={pageSize}/>
</UI>
