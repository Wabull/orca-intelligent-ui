<UI title={heading}>
  <Param name="heading" value="指令上下文审计"/>
  <Param name="conflictCount" value={-1}/>
  <Param name="conflictSuffix" value=" 条规则冲突"/>
  <Param name="unverifiedCount" value={-1}/>
  <Param name="unverifiedSuffix" value=" 项证据未知"/>
  <Param name="missingText" value="未知"/>
  <Param name="availableLabel" value="磁盘可用"/>
  <Param name="availableCount" value={-1}/>
  <Param name="loadedLabel" value="已加载"/>
  <Param name="loadedCount" value={-1}/>
  <Param name="readLabel" value="已读取"/>
  <Param name="readCount" value={-1}/>
  <Param name="appliedLabel" value="已验证生效"/>
  <Param name="appliedCount" value={-1}/>
  <Param name="ladderSteps" value="磁盘可用|会话已加载|轨迹已读取|结果已生效"/>
  <Param name="showSources" value={0}/>
  <Param name="sourcesLabel" value="Markdown 指令来源、作用域、优先级与证据状态"/>
  <Param name="sourceColumns" value="来源与状态|发现"/>
  <Param name="sourceRows" value="指令来源 · 未知|未提供授权清单"/>
  <Param name="collisionRow" value={0}/>
  <Param name="collisionFold" value="展开：冲突规则并排对照"/>
  <Param name="collisionColumns" value="检查项|规则 A|规则 B"/>
  <Param name="collisionRows" value="规则状态|未知|未知"/>
  <Param name="takeaway" value="文件存在仅代表可用，读取回执也不能证明规则已被执行；缺失记录的维度应标为未知。"/>
  <Let name="hasConflict" value={conflictCount>=0?1:0}/>
  <Let name="hasUnverified" value={unverifiedCount>=0?1:0}/>
  <Let name="hasAvailable" value={availableCount>=0?1:0}/>
  <Let name="hasLoaded" value={loadedCount>=0?1:0}/>
  <Let name="hasRead" value={readCount>=0?1:0}/>
  <Let name="hasApplied" value={appliedCount>=0?1:0}/>
  <Row>
    <Icon name="layers" color={3}/>
    <Show when={hasConflict>0}>
      <Badge color={conflictCount>0?4:1}>{conflictCount+conflictSuffix}</Badge>
    </Show>
    <Show when={hasUnverified>0}>
      <Badge color={unverifiedCount>0?2:5}>{unverifiedCount+unverifiedSuffix}</Badge>
    </Show>
    <Show when={hasConflict===0&&hasUnverified===0}>
      <Badge color={4}>{missingText}</Badge>
    </Show>
  </Row>
  <Grid>
    <Metric label={availableLabel} value={hasAvailable?availableCount:missingText} color={5}/>
    <Metric label={loadedLabel} value={hasLoaded?loadedCount:missingText} color={1}/>
    <Metric label={readLabel} value={hasRead?readCount:missingText} color={3}/>
    <Metric label={appliedLabel} value={hasApplied?appliedCount:missingText} color={2}/>
  </Grid>
  <Flow steps={ladderSteps} color={3}/>
  <Show when={showSources>0}>
    <Table label={sourcesLabel} columns={sourceColumns} rows={sourceRows} active={collisionRow} filter/>
    <Show when={conflictCount>0}>
      <Fold label={collisionFold}>
        <Comparison label={collisionFold} columns={collisionColumns} rows={collisionRows}/>
      </Fold>
    </Show>
  </Show>
  <Text>{takeaway}</Text>
</UI>
