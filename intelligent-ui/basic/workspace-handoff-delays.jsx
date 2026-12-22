<UI title={heading}>
  <Param name="heading" value="交接等待分析"/>
  <Param name="waitSuffix" value=" 队列等待"/>
  <Param name="totalSuffix" value=" 端到端"/>
  <Param name="draftMin" value={8}/>
  <Param name="queueMin" value={190}/>
  <Param name="reviewMin" value={12}/>
  <Param name="confirmMin" value={6}/>
  <Param name="meterLabel" value="端到端耗时拆分：起草执行、队列等待（至接手）、实际评审与结果确认"/>
  <Param name="kDraft" value="起草执行"/>
  <Param name="kQueue" value="队列等待（至接手）"/>
  <Param name="kReview" value="实际评审"/>
  <Param name="kConfirm" value="结果确认"/>
  <Param name="eventsLabel" value="交接节点时间记录"/>
  <Param name="eventColumns" value="时间|事件|参与方|阶段"/>
  <Param name="eventRows" value="09:00|开始准备草稿|作者 Agent|起草执行;09:08|发送评审请求|作者 Agent|进入队列;12:18|评审者接手任务|评审 Agent|接手完成（等待结束）;12:30|返回评审结论|评审 Agent|实际评审完成;12:36|负责人确认收口|负责人|结果确认"/>
  <Param name="stallRow" value={3}/>
  <Param name="seqFold" value="展开：查看交接消息时序"/>
  <Param name="seqLabel" value="交接请求与回执流转顺序"/>
  <Param name="seqNodes" value="作者 Agent|任务队列|评审 Agent|负责人"/>
  <Param name="seqEdges" value="1>2:09:08 提交评审;2>3:12:18 接手（等 190m）;3>1:12:30 返回意见（评审 12m）;1>4:12:36 负责人确认"/>
  <Param name="takeaway" value="优先缩短队列等待。起草仅占 8 分钟（即便降到 0 也最多省 8 分钟，若提速 2 倍仅省 4 分钟），而等待评审接手耗去 190 分钟；先确认是否有在线接收人。"/>
  <Let name="rawTotal" value={draftMin+queueMin+reviewMin+confirmMin}/>
  <Let name="totalMin" value={max(1,rawTotal)}/>
  <Let name="waitPct" value={rawTotal>0?round(100*queueMin/rawTotal):0}/>
  <Row>
    <Icon name="message" color={2}/>
    <Badge color={2}>{queueMin+" min ("+waitPct+"%)"+waitSuffix}</Badge>
    <Badge color={1}>{rawTotal+" min"+totalSuffix}</Badge>
  </Row>
  <Legend>
    <Key color={5} label={kDraft}/>
    <Key color={2} label={kQueue}/>
    <Key color={1} label={kReview}/>
    <Key color={3} label={kConfirm}/>
  </Legend>
  <Diagram width={360} height={24} label={meterLabel}>
    <Rect x={0} y={2} width={360*draftMin/totalMin} height={20} color={5}/>
    <Rect x={360*draftMin/totalMin} y={2} width={360*queueMin/totalMin} height={20} color={2}/>
    <Rect x={360*(draftMin+queueMin)/totalMin} y={2} width={360*reviewMin/totalMin} height={20} color={1}/>
    <Rect x={360*(draftMin+queueMin+reviewMin)/totalMin} y={2} width={360*confirmMin/totalMin} height={20} color={3}/>
  </Diagram>
  <Grid>
    <Metric label={kDraft} value={draftMin} unit=" min" color={5}/>
    <Metric label={kQueue} value={queueMin} unit=" min" color={2}/>
    <Metric label={kReview} value={reviewMin} unit=" min" color={1}/>
    <Metric label={kConfirm} value={confirmMin} unit=" min" color={3}/>
  </Grid>
  <Note>{kQueue+": "+queueMin+" / "+rawTotal+" min ("+waitPct+"%) · "+kDraft+": "+draftMin+" min · "+kReview+": "+reviewMin+" min"}</Note>
  <Table label={eventsLabel} columns={eventColumns} rows={eventRows} active={stallRow}/>
  <Fold label={seqFold}>
    <Sequence label={seqLabel} nodes={seqNodes} edges={seqEdges}/>
  </Fold>
  <Text>{takeaway}</Text>
</UI>
