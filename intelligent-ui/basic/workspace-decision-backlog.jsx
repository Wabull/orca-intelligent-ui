<UI title={heading}>
  <Param name="heading" value="待决策积压"/>
  <Param name="waitingSuffix" value=" 项等待负责人"/>
  <Param name="unlockPrefix" value="去重解锁 "/>
  <Param name="clearBadge" value="当前无待决事项"/>
  <Param name="missingText" value="未知"/>
  <Param name="waitingLabel" value="待决事项"/>
  <Param name="waitingCount" value={-1}/>
  <Param name="blockedLabel" value="唯一受阻任务"/>
  <Param name="blockedCount" value={-1}/>
  <Param name="oldestLabel" value="最长等待"/>
  <Param name="oldestWait" value="未知"/>
  <Param name="showLinks" value={0}/>
  <Param name="linksLabel" value="已核实解锁路径（待决事项 → 下游任务，共享任务仅计 1 次）"/>
  <Param name="linkColumns" value="待决事项 → 下游任务|解锁条件"/>
  <Param name="linkRows" value="待决项 A → 下游任务 A|未知"/>
  <Param name="showDetails" value={0}/>
  <Param name="backlogLabel" value="等待决策清单与下游影响"/>
  <Param name="backlogColumns" value="待决事项|等待与状态|解锁下游"/>
  <Param name="backlogRows" value="待决项 A|未知|未知"/>
  <Param name="emptyNote" value="当前没有等待负责人拍板的事项。新增待决项后，将在此显示待决清单与已核实解锁路径。"/>
  <Param name="noteFold" value="展开：去重口径与审批边界说明"/>
  <Param name="noteBody" value="受阻任务按唯一任务去重计数（同一任务被多项决策阻塞只计 1 次）；仅在提供已核实下游链接时列出解锁路径。筛选表格仅在本地按名称检索，不按行号跨表耦合，也不会提交审批或变更状态。"/>
  <Let name="hasWaiting" value={waitingCount>=0?1:0}/>
  <Let name="hasBlocked" value={blockedCount>=0?1:0}/>
  <Let name="notEmpty" value={hasWaiting&&waitingCount===0?0:1}/>
  <Row>
    <Icon name="check" color={2}/>
    <Badge color={hasWaiting?(waitingCount>0?2:5):4}>{hasWaiting?waitingCount+waitingSuffix:waitingLabel+": "+missingText}</Badge>
    <Badge color={hasWaiting&&waitingCount===0?5:(hasBlocked?1:4)}>{hasWaiting&&waitingCount===0?clearBadge:(hasBlocked?unlockPrefix+blockedCount:blockedLabel+": "+missingText)}</Badge>
  </Row>
  <Grid>
    <Metric label={waitingLabel} value={hasWaiting?waitingCount:missingText} color={hasWaiting?2:4}/>
    <Metric label={blockedLabel} value={hasBlocked?blockedCount:missingText} color={4}/>
    <Metric label={oldestLabel} value={oldestWait} color={5}/>
  </Grid>
  <Show when={notEmpty>0&&showLinks>0}>
    <Table label={linksLabel} columns={linkColumns} rows={linkRows} filter/>
  </Show>
  <Show when={notEmpty>0&&showDetails>0}>
    <Table label={backlogLabel} columns={backlogColumns} rows={backlogRows} filter/>
  </Show>
  <Show when={hasWaiting>0&&waitingCount===0}>
    <Box>
      <Text>{emptyNote}</Text>
    </Box>
  </Show>
  <Fold label={noteFold}>
    <Text>{noteBody}</Text>
  </Fold>
</UI>
