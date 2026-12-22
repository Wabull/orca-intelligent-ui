<UI title={heading}>
  <Param name="heading" value="上次成功对照"/>
  <Param name="diffSuffix" value=" 处差异 · 未推定因果"/>
  <Param name="noBaselineBadge" value="无已核实基线 · 均未知"/>
  <Param name="missingSuffix" value=" 项缺失快照（未知）"/>
  <Param name="runPairNote" value="对照同一任务的上次成功运行与本次运行；缺少快照的维度单独标为未知"/>
  <Param name="checkedLabel" value="核对维度"/>
  <Param name="changedLabel" value="发现变化"/>
  <Param name="changedCount" value={3}/>
  <Param name="unchangedLabel" value="保持一致"/>
  <Param name="unchangedCount" value={2}/>
  <Param name="missingLabel" value="缺失记录"/>
  <Param name="missingCount" value={0}/>
  <Param name="comparisonLabel" value="已核实维度对照（仅列双侧均有快照的维度）"/>
  <Param name="comparisonColumns" value="维度|上次成功运行|本次运行"/>
  <Param name="comparisonRows" value="模型|同模型同推理档位|同模型同推理档位;指令|审批规则位于主指南|审批规则拆到独立指南;工具|日历连接器 v2.1|日历连接器 v2.2;权限|日历可读写|日历改为只读;输入|同一示例日程|同一示例日程"/>
  <Param name="noVerifiedNote" value="尚无双侧快照均完整的维度，已省略一致/变化对照；缺失快照的维度单独标为未知。"/>
  <Param name="missingTableLabel" value="缺少快照的维度（标为未知，不归为一致或变化）"/>
  <Param name="missingColumns" value="维度与状态|证据缺口"/>
  <Param name="missingRows" value="无缺失维度 · 完整|五个核心维度均已核对双侧快照"/>
  <Param name="nextFold" value="展开：排查顺序建议（不推定直接原因）"/>
  <Param name="nextBody" value="变化列表只记录观测差异，不能直接断定根因。遇到写入失败时，先在保持权限不变的前提下复现错误码，再决定是否调整指令或工具配置。"/>
  <Param name="takeaway" value="先做最小隔离验证，再改指令或权限。任何缺少快照的维度都单独标为未知，不计入一致或变化。"/>
  <Let name="vChanged" value={max(0,changedCount)}/>
  <Let name="vUnchanged" value={max(0,unchangedCount)}/>
  <Let name="vMissing" value={max(0,missingCount)}/>
  <Let name="verifiedCount" value={vChanged+vUnchanged}/>
  <Let name="checkedCount" value={verifiedCount+vMissing}/>
  <Row>
    <Icon name="clock" color={verifiedCount>0?1:4}/>
    <Badge color={verifiedCount>0?2:4}>{verifiedCount>0?vChanged+diffSuffix:noBaselineBadge}</Badge>
    <Badge color={vMissing>0?4:5}>{vMissing+missingSuffix}</Badge>
  </Row>
  <Note>{runPairNote}</Note>
  <Grid>
    <Metric label={checkedLabel} value={checkedCount} color={1}/>
    <Metric label={changedLabel} value={vChanged} color={2}/>
    <Metric label={unchangedLabel} value={vUnchanged} color={5}/>
    <Metric label={missingLabel} value={vMissing} color={4}/>
  </Grid>
  <Show when={verifiedCount>0}>
    <Comparison label={comparisonLabel} columns={comparisonColumns} rows={comparisonRows}/>
  </Show>
  <Show when={verifiedCount===0}>
    <Box>
      <Text>{noVerifiedNote}</Text>
    </Box>
  </Show>
  <Show when={vMissing>0}>
    <Table label={missingTableLabel} columns={missingColumns} rows={missingRows}/>
  </Show>
  <Fold label={nextFold}>
    <Text>{nextBody}</Text>
  </Fold>
  <Text>{takeaway}</Text>
</UI>
