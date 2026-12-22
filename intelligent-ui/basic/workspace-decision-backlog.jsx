<UI title={heading}>
  <Param name="heading" value="待决策积压"/>
  <Param name="waitingSuffix" value=" 项等待负责人"/>
  <Param name="unlockPrefix" value="可解锁唯一任务 "/>
  <Param name="clearBadge" value="当前无待决事项"/>
  <Param name="missingText" value="未知"/>
  <Param name="waitingLabel" value="待决事项"/>
  <Param name="waitingCount" value={-1}/>
  <Param name="blockedLabel" value="唯一受阻任务"/>
  <Param name="blockedCount" value={-1}/>
  <Param name="oldestLabel" value="最长等待"/>
  <Param name="oldestWait" value="未知"/>
  <Param name="showDetails" value={0}/>
  <Param name="showGraph" value={0}/>
  <Param name="focusLabel" value="按待决项高亮行与已绘节点"/>
  <Param name="focusOptions" value="全部待决|待决项 A"/>
  <Param name="graphLabel" value="箭头从待决事项指向可解锁的下游任务（共享任务只计一次）"/>
  <Param name="nodes" value="待决项 A|下游任务 A"/>
  <Param name="edges" value="1>2:未知"/>
  <Param name="emptyNote" value="当前没有等待负责人拍板的事项。新增待决项后，将在此显示待决清单与下游关系图。"/>
  <Param name="backlogLabel" value="等待决策清单与下游影响"/>
  <Param name="backlogColumns" value="待决事项|等待与决策人|解锁下游|状态"/>
  <Param name="backlogRows" value="待决项 A|未知|未知|未知"/>
  <Param name="noteFold" value="展开：去重口径与审批边界说明"/>
  <Param name="noteBody" value="受阻任务按唯一任务去重计数（同一任务被多项决策阻塞只计 1 次）；仅在提供已核实下游链接时绘制关系图。切换选项仅本地高亮对应行与已绘节点，不会提交审批或变更状态。"/>
  <State name="selected" initial={0}/>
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
  <Show when={notEmpty>0&&(showDetails>0||showGraph>0)}>
    <Choice bind="selected" label={focusLabel} options={focusOptions}/>
  </Show>
  <Show when={notEmpty>0&&showGraph>0}>
    <Graph label={graphLabel} nodes={nodes} edges={edges} active={selected}/>
  </Show>
  <Show when={notEmpty>0&&showDetails>0}>
    <Table label={backlogLabel} columns={backlogColumns} rows={backlogRows} active={selected} filter/>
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
