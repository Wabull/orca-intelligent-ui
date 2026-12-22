<UI title={heading}>
  <Param name="heading" value="交接等待分析"/>
  <Param name="waitSuffix" value=" 队列等待"/>
  <Param name="totalSuffix" value=" 端到端"/>
  <Param name="pendingBadge" value="交接未完成 · 总耗时未知"/>
  <Param name="missingText" value="未知"/>
  <Param name="draftMin" value={8}/>
  <Param name="queueMin" value={190}/>
  <Param name="reviewMin" value={12}/>
  <Param name="confirmMin" value={6}/>
  <Param name="meterLabel" value="端到端耗时拆分：起草执行、队列等待（至接手）、实际评审与结果确认"/>
  <Param name="pendingNote" value="存在待完成或缺失回执的阶段，端到端总耗时与队列等待占比保持未知；下方逐项标出已知与未知阶段。"/>
  <Param name="kDraft" value="起草执行"/>
  <Param name="kQueue" value="队列等待（至接手）"/>
  <Param name="kReview" value="实际评审"/>
  <Param name="kConfirm" value="结果确认"/>
  <Param name="hasEventLog" value={-1}/>
  <Param name="eventsLabel" value="交接节点时间记录"/>
  <Param name="eventColumns" value="时间与阶段|事件与参与方"/>
  <Param name="eventRows" value="09:00 · 起草执行|开始准备草稿 · 作者 Agent;09:08 · 进入队列|发送评审请求 · 作者 Agent;12:18 · 接手完成（等待结束）|评审者接手任务 · 评审 Agent;12:30 · 实际评审完成|返回评审结论 · 评审 Agent;12:36 · 结果确认|负责人确认收口 · 负责人"/>
  <Param name="stallRow" value={3}/>
  <Param name="seqLabel" value="交接请求与回执流转顺序"/>
  <Param name="seqNodes" value="作者 Agent|任务队列|评审 Agent|负责人"/>
  <Param name="seqEdges" value="1>2:09:08 提交评审;2>3:12:18 接手（等 190m）;3>1:12:30 返回意见（评审 12m）;1>4:12:36 负责人确认"/>
  <Param name="takeaway" value="优先关注耗时最长的等待或阻塞环节；若存在待完成或缺失回执的阶段，端到端总耗时与队列等待占比保持未知。"/>
  <Let name="hasDraft" value={draftMin>=0?1:0}/>
  <Let name="hasQueue" value={queueMin>=0?1:0}/>
  <Let name="hasReview" value={reviewMin>=0?1:0}/>
  <Let name="hasConfirm" value={confirmMin>=0?1:0}/>
  <Let name="knownPhases" value={hasDraft+hasQueue+hasReview+hasConfirm}/>
  <Let name="allKnown" value={knownPhases===4?1:0}/>
  <Let name="isSampleTimings" value={draftMin===8&&queueMin===190&&reviewMin===12&&confirmMin===6?1:0}/>
  <Let name="showEventLog" value={hasEventLog>0||(hasEventLog<0&&isSampleTimings)?1:0}/>
  <Let name="dVal" value={hasDraft?draftMin:0}/>
  <Let name="qVal" value={hasQueue?queueMin:0}/>
  <Let name="rVal" value={hasReview?reviewMin:0}/>
  <Let name="cVal" value={hasConfirm?confirmMin:0}/>
  <Let name="rawTotal" value={dVal+qVal+rVal+cVal}/>
  <Let name="totalMin" value={max(1,rawTotal)}/>
  <Let name="waitPct" value={allKnown&&rawTotal>0?round(100*qVal/rawTotal):0}/>
  <Row>
    <Icon name="message" color={allKnown?2:4}/>
    <Badge color={allKnown?2:4}>{allKnown?qVal+" min ("+waitPct+"%)"+waitSuffix:pendingBadge}</Badge>
    <Badge color={allKnown?1:4}>{allKnown?rawTotal+" min"+totalSuffix:(4-knownPhases)+" / 4 "+missingText}</Badge>
  </Row>
  <Show when={allKnown>0}>
    <Legend>
      <Key color={5} label={kDraft}/>
      <Key color={2} label={kQueue}/>
      <Key color={1} label={kReview}/>
      <Key color={3} label={kConfirm}/>
    </Legend>
    <Diagram width={360} height={24} label={meterLabel}>
      <Rect x={0} y={2} width={360*dVal/totalMin} height={20} color={5}/>
      <Rect x={360*dVal/totalMin} y={2} width={360*qVal/totalMin} height={20} color={2}/>
      <Rect x={360*(dVal+qVal)/totalMin} y={2} width={360*rVal/totalMin} height={20} color={1}/>
      <Rect x={360*(dVal+qVal+rVal)/totalMin} y={2} width={360*cVal/totalMin} height={20} color={3}/>
    </Diagram>
  </Show>
  <Show when={allKnown===0}>
    <Box>
      <Text>{pendingNote}</Text>
    </Box>
  </Show>
  <Grid>
    <Metric label={kDraft} value={hasDraft?draftMin+" min":missingText} color={hasDraft?5:4}/>
    <Metric label={kQueue} value={hasQueue?queueMin+" min":missingText} color={hasQueue?2:4}/>
    <Metric label={kReview} value={hasReview?reviewMin+" min":missingText} color={hasReview?1:4}/>
    <Metric label={kConfirm} value={hasConfirm?confirmMin+" min":missingText} color={hasConfirm?3:4}/>
  </Grid>
  <Show when={allKnown>0}>
    <Note>{kQueue+": "+qVal+" / "+rawTotal+" min ("+waitPct+"%) · "+kDraft+": "+dVal+" min · "+kReview+": "+rVal+" min"}</Note>
  </Show>
  <Show when={showEventLog>0}>
    <Table label={eventsLabel} columns={eventColumns} rows={eventRows} active={stallRow}/>
    <Fold label={seqLabel}>
      <Sequence label={seqLabel} nodes={seqNodes} edges={seqEdges}/>
    </Fold>
  </Show>
  <Text>{takeaway}</Text>
</UI>
