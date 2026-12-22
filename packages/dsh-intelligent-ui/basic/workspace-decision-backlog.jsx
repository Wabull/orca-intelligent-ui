<UI title={heading}>
  <Param name="heading" value="待决策积压"/>
  <Param name="waitingSuffix" value=" 项等待负责人"/>
  <Param name="unlockPrefix" value="可解锁唯一任务 "/>
  <Param name="clearBadge" value="当前无待决事项"/>
  <Param name="waitingLabel" value="待决事项"/>
  <Param name="waitingCount" value={3}/>
  <Param name="blockedLabel" value="唯一受阻任务"/>
  <Param name="blockedCount" value={4}/>
  <Param name="oldestLabel" value="最长等待"/>
  <Param name="oldestWait" value="2 天 4 小时"/>
  <Param name="focusLabel" value="按待决项筛选高亮"/>
  <Param name="focusOptions" value="全部待决|确认发布范围|审批外发通知|选定归档策略"/>
  <Param name="graphLabel" value="箭头从待决事项指向拍板后可解锁的下游任务（共享下游只计一次）"/>
  <Param name="nodes" value="确认发布范围|审批外发通知|选定归档策略|合并候选分支|更新文档|发送公告|清理旧快照"/>
  <Param name="edges" value="1>4:解锁合并;1>5:解锁文档;2>6:允许外发;3>7:解锁归档;1>6:先定范围再公告"/>
  <Param name="emptyNote" value="当前没有等待负责人拍板的事项。新增待决项后，将在此显示下游解锁关系图。"/>
  <Param name="backlogLabel" value="等待决策清单与下游影响"/>
  <Param name="backlogColumns" value="待决事项|等待与决策人|解锁下游|状态"/>
  <Param name="backlogRows" value="确认发布范围|2 天 4 小时 · 负责人|合并候选分支、更新文档、发送公告|等待中;审批外发通知|1 天 1 小时 · 负责人（发布协调人起草）|发送公告|依赖范围确认;选定归档策略|6 小时 · 负责人|清理旧快照|等待中（缺截止时间）"/>
  <Param name="noteFold" value="展开：去重口径与审批边界说明"/>
  <Param name="noteBody" value="受阻任务按唯一任务去重计数（「发送公告」同时依赖两项决策但只计 1 次）。切换选项仅用于高亮下游路径，不会提交审批或变更状态。"/>
  <State name="selected" initial={0}/>
  <Row>
    <Icon name="check" color={2}/>
    <Badge color={waitingCount>0?2:5}>{waitingCount+waitingSuffix}</Badge>
    <Badge color={waitingCount>0?1:5}>{waitingCount>0?unlockPrefix+blockedCount:clearBadge}</Badge>
  </Row>
  <Grid>
    <Metric label={waitingLabel} value={waitingCount} color={2}/>
    <Metric label={blockedLabel} value={blockedCount} color={4}/>
    <Metric label={oldestLabel} value={oldestWait} color={5}/>
  </Grid>
  <Show when={waitingCount>0}>
    <Choice bind="selected" label={focusLabel} options={focusOptions}/>
    <Graph label={graphLabel} nodes={nodes} edges={edges} active={selected}/>
    <Table label={backlogLabel} columns={backlogColumns} rows={backlogRows} active={selected} filter/>
  </Show>
  <Show when={waitingCount===0}>
    <Box>
      <Text>{emptyNote}</Text>
    </Box>
  </Show>
  <Fold label={noteFold}>
    <Text>{noteBody}</Text>
  </Fold>
</UI>
