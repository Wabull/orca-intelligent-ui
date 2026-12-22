<UI title={heading}>
  <Param name="heading" value="上次成功对照"/>
  <Param name="diffSuffix" value=" 处差异 · 未推定因果"/>
  <Param name="runPairNote" value="对照同一任务的上次成功运行与本次运行"/>
  <Param name="checkedLabel" value="核对维度"/>
  <Param name="checkedCount" value={5}/>
  <Param name="changedLabel" value="发现变化"/>
  <Param name="changedCount" value={3}/>
  <Param name="unchangedLabel" value="保持一致"/>
  <Param name="missingLabel" value="缺失记录"/>
  <Param name="missingCount" value={0}/>
  <Param name="comparisonLabel" value="模型、指令、工具、权限与输入对照"/>
  <Param name="comparisonColumns" value="维度|上次成功运行|本次运行"/>
  <Param name="comparisonRows" value="模型|同模型同推理档位|同模型同推理档位;指令|审批规则位于主指南|审批规则拆到独立指南;工具|日历连接器 v2.1|日历连接器 v2.2;权限|日历可读写|日历改为只读;输入|同一示例日程|同一示例日程"/>
  <Param name="nextFold" value="展开：排查顺序建议（不推定直接原因）"/>
  <Param name="nextBody" value="变化列表只记录观测差异，不能直接断定根因。遇到写入失败时，先在保持权限不变的前提下复现错误码，再决定是否调整指令或工具配置。"/>
  <Param name="takeaway" value="先做最小隔离验证，再改指令或权限。任何缺少快照的维度都应标为未知，而非假设未变。"/>
  <Let name="unchangedCount" value={max(0,checkedCount-changedCount-missingCount)}/>
  <Row>
    <Icon name="clock" color={1}/>
    <Badge color={2}>{changedCount+diffSuffix}</Badge>
  </Row>
  <Note>{runPairNote}</Note>
  <Grid>
    <Metric label={checkedLabel} value={checkedCount} color={1}/>
    <Metric label={changedLabel} value={changedCount} color={2}/>
    <Metric label={unchangedLabel} value={unchangedCount} color={5}/>
    <Metric label={missingLabel} value={missingCount} color={4}/>
  </Grid>
  <Comparison label={comparisonLabel} columns={comparisonColumns} rows={comparisonRows}/>
  <Fold label={nextFold}>
    <Text>{nextBody}</Text>
  </Fold>
  <Text>{takeaway}</Text>
</UI>
