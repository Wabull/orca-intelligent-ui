<UI title={heading}>
  <Param name="heading" value="上次成功对照"/>
  <Param name="diffSuffix" value=" 处差异 · 未推定因果"/>
  <Param name="noBaselineBadge" value="无已核实基线 · 均未知"/>
  <Param name="missingSuffix" value=" 项缺失快照（未知）"/>
  <Param name="missingText" value="未知"/>
  <Param name="checkedLabel" value="核对维度"/>
  <Param name="changedLabel" value="发现变化"/>
  <Param name="changedCount" value={-1}/>
  <Param name="unchangedLabel" value="保持一致"/>
  <Param name="unchangedCount" value={-1}/>
  <Param name="missingLabel" value="缺失记录"/>
  <Param name="missingCount" value={-1}/>
  <Param name="showComparison" value={0}/>
  <Param name="comparisonLabel" value="已核实维度对照（仅列双侧均有快照的维度）"/>
  <Param name="comparisonColumns" value="维度|上次成功运行|本次运行"/>
  <Param name="comparisonRows" value="核对项|未知|未知"/>
  <Param name="noVerifiedNote" value="尚无双侧快照均完整的维度，已省略一致/变化对照；缺失快照的维度单独标为未知。"/>
  <Param name="showMissing" value={0}/>
  <Param name="missingTableLabel" value="缺少快照的维度（标为未知，不归为一致或变化）"/>
  <Param name="missingColumns" value="维度与状态|证据缺口"/>
  <Param name="missingRows" value="缺失维度 · 未知|未提供双侧快照"/>
  <Param name="nextFold" value="展开：排查顺序建议（不推定直接原因）"/>
  <Param name="nextBody" value="变化列表只记录观测差异，不能直接断定根因。先在保持其余配置不变的前提下复现问题，再逐项隔离验证。"/>
  <Param name="takeaway" value="对照上次成功运行与本次运行；先做最小隔离验证，再改指令或权限。任何缺少快照的维度都单独标为未知，不计入一致或变化。"/>
  <Let name="hasChanged" value={changedCount>=0?1:0}/>
  <Let name="hasUnchanged" value={unchangedCount>=0?1:0}/>
  <Let name="hasMissing" value={missingCount>=0?1:0}/>
  <Let name="allCounts" value={hasChanged&&hasUnchanged&&hasMissing?1:0}/>
  <Let name="vChanged" value={hasChanged?changedCount:0}/>
  <Let name="vUnchanged" value={hasUnchanged?unchangedCount:0}/>
  <Let name="vMissing" value={hasMissing?missingCount:0}/>
  <Let name="knownVerified" value={vChanged+vUnchanged}/>
  <Let name="bothVerifiedKnown" value={hasChanged&&hasUnchanged?1:0}/>
  <Let name="confirmedNoBaseline" value={bothVerifiedKnown&&knownVerified===0?1:0}/>
  <Let name="allUnknown" value={hasChanged===0&&hasUnchanged===0&&hasMissing===0?1:0}/>
  <Let name="noBaseline" value={(allUnknown>0&&showComparison<=0)||confirmedNoBaseline>0?1:0}/>
  <Let name="checkedCount" value={allCounts?knownVerified+vMissing:0}/>
  <Row>
    <Icon name="clock" color={knownVerified>0||showComparison>0?1:4}/>
    <Show when={noBaseline>0}>
      <Badge color={4}>{noBaselineBadge}</Badge>
    </Show>
    <Show when={hasChanged>0&&confirmedNoBaseline===0}>
      <Badge color={vChanged>0?2:1}>{vChanged+diffSuffix}</Badge>
    </Show>
    <Show when={hasChanged===0&&hasUnchanged>0}>
      <Badge color={vUnchanged>0?5:4}>{unchangedLabel+": "+vUnchanged}</Badge>
    </Show>
    <Show when={hasChanged===0&&noBaseline===0}>
      <Badge color={4}>{changedLabel+": "+missingText}</Badge>
    </Show>
    <Show when={hasUnchanged===0&&hasChanged>0}>
      <Badge color={4}>{unchangedLabel+": "+missingText}</Badge>
    </Show>
    <Show when={hasMissing>0}>
      <Badge color={vMissing>0?4:5}>{vMissing+missingSuffix}</Badge>
    </Show>
  </Row>
  <Grid>
    <Metric label={checkedLabel} value={allCounts?checkedCount:missingText} color={1}/>
    <Metric label={changedLabel} value={hasChanged?vChanged:missingText} color={2}/>
    <Metric label={unchangedLabel} value={hasUnchanged?vUnchanged:missingText} color={5}/>
    <Metric label={missingLabel} value={hasMissing?vMissing:missingText} color={4}/>
  </Grid>
  <Show when={showComparison>0&&confirmedNoBaseline===0}>
    <Comparison label={comparisonLabel} columns={comparisonColumns} rows={comparisonRows}/>
  </Show>
  <Show when={noBaseline>0}>
    <Box>
      <Text>{noVerifiedNote}</Text>
    </Box>
  </Show>
  <Show when={showMissing>0&&(hasMissing===0||vMissing>0)}>
    <Table label={missingTableLabel} columns={missingColumns} rows={missingRows}/>
  </Show>
  <Fold label={nextFold}>
    <Text>{nextBody}</Text>
  </Fold>
  <Text>{takeaway}</Text>
</UI>
