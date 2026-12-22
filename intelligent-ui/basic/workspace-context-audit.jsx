<UI title={heading}>
  <Param name="heading" value="指令上下文审计"/>
  <Param name="conflictCount" value={2}/>
  <Param name="conflictSuffix" value=" 条规则冲突"/>
  <Param name="unverifiedCount" value={1}/>
  <Param name="unverifiedSuffix" value=" 项证据未知"/>
  <Param name="availableLabel" value="磁盘可用"/>
  <Param name="availableCount" value={4}/>
  <Param name="loadedLabel" value="已加载"/>
  <Param name="loadedCount" value={3}/>
  <Param name="readLabel" value="已读取"/>
  <Param name="readCount" value={1}/>
  <Param name="appliedLabel" value="已验证生效"/>
  <Param name="appliedCount" value="0（未知）"/>
  <Param name="ladderSteps" value="磁盘可用|会话已加载|轨迹已读取|结果已生效"/>
  <Param name="sourcesLabel" value="Markdown 指令来源、作用域、优先级与证据状态"/>
  <Param name="sourceColumns" value="来源与状态|发现"/>
  <Param name="sourceRows" value="团队手册（全局 P1） · 已加载|发布前必须由负责人批准;项目说明（仓库 P2） · 已读取|检查通过即自动发送（冲突）;目录指南（目录 P3） · 重复|重复团队审批规则，易漂移;发布规范（任务 P1） · 未知|预期参与但无加载回执;归档说明（仓库 P4） · 仅可用|在磁盘存在但本次未加载"/>
  <Param name="collisionRow" value={2}/>
  <Param name="collisionFold" value="展开：冲突规则并排对照"/>
  <Param name="collisionLabel" value="冲突条款对照"/>
  <Param name="collisionColumns" value="检查项|团队手册（P1）|项目说明（P2）"/>
  <Param name="collisionRows" value="审批要求|发布前需负责人明确批准|检查通过即自动发送;证据级别|已加载，未证实生效|已读取，未证实生效;适用范围|全局仓库与任务|当前仓库"/>
  <Param name="takeaway" value="先确认哪条规则在当前作用域优先生效。文件存在仅代表可用，读取回执也不能证明规则已被执行，缺失记录应标为未知。"/>
  <Row>
    <Icon name="layers" color={3}/>
    <Badge color={4}>{conflictCount+conflictSuffix}</Badge>
    <Badge color={2}>{unverifiedCount+unverifiedSuffix}</Badge>
  </Row>
  <Grid>
    <Metric label={availableLabel} value={availableCount} color={5}/>
    <Metric label={loadedLabel} value={loadedCount} color={1}/>
    <Metric label={readLabel} value={readCount} color={3}/>
    <Metric label={appliedLabel} value={appliedCount} color={2}/>
  </Grid>
  <Flow steps={ladderSteps} color={3}/>
  <Table label={sourcesLabel} columns={sourceColumns} rows={sourceRows} active={collisionRow} filter/>
  <Fold label={collisionFold}>
    <Comparison label={collisionLabel} columns={collisionColumns} rows={collisionRows}/>
  </Fold>
  <Text>{takeaway}</Text>
</UI>
