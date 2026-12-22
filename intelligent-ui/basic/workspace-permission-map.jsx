<UI title={heading}>
  <Param name="heading" value="权限边界图"/>
  <Param name="riskBadge" value="只读盘点 · 不改权限"/>
  <Param name="unverifiedSuffix" value=" 项权限未知"/>
  <Param name="missingText" value="未知"/>
  <Param name="totalLabel" value="已盘点操作"/>
  <Param name="grantedLabel" value="已授予"/>
  <Param name="grantedCount" value={-1}/>
  <Param name="restrictedLabel" value="受限或被拒"/>
  <Param name="restrictedCount" value={-1}/>
  <Param name="unverifiedLabel" value="状态未知"/>
  <Param name="unverifiedCount" value={-1}/>
  <Param name="keyGranted" value="已授予"/>
  <Param name="keyRequested" value="受限或需审批"/>
  <Param name="keyHighRisk" value="高风险操作"/>
  <Param name="keyUnverified" value="未知（缺证据）"/>
  <Param name="showMatrix" value={0}/>
  <Param name="matrixLabel" value="按 Agent 与操作区分请求权限、已授权限与未知权限"/>
  <Param name="matrixColumns" value="Agent 与操作|请求与已授范围|状态"/>
  <Param name="matrixRows" value="未提供清单|未知|未知"/>
  <Param name="showChecklist" value={0}/>
  <Param name="checkFold" value="展开：权限核对清单（仅本地记录）"/>
  <Param name="checkItems" value="确认外发沟通需要负责人批准|核实未知权限对应的实际配置|检查是否存在多余写入范围"/>
  <Param name="checkChecked" value="none"/>
  <Param name="takeaway" value="同时用文字标签和颜色区分已授予、受限、被拒与未知。本视图仅做只读盘点，勾选清单不会修改任何真实权限。"/>
  <Let name="hasG" value={grantedCount>=0?1:0}/>
  <Let name="hasR" value={restrictedCount>=0?1:0}/>
  <Let name="hasU" value={unverifiedCount>=0?1:0}/>
  <Let name="allCounts" value={hasG&&hasR&&hasU?1:0}/>
  <Let name="totalChecked" value={allCounts?grantedCount+restrictedCount+unverifiedCount:0}/>
  <Row>
    <Icon name="terminal" color={4}/>
    <Badge color={4}>{riskBadge}</Badge>
    <Show when={hasU>0}>
      <Badge color={unverifiedCount>0?2:5}>{unverifiedCount+unverifiedSuffix}</Badge>
    </Show>
  </Row>
  <Grid>
    <Metric label={totalLabel} value={allCounts?totalChecked:missingText} color={5}/>
    <Metric label={grantedLabel} value={hasG?grantedCount:missingText} color={1}/>
    <Metric label={restrictedLabel} value={hasR?restrictedCount:missingText} color={2}/>
    <Metric label={unverifiedLabel} value={hasU?unverifiedCount:missingText} color={4}/>
  </Grid>
  <Legend>
    <Key color={1} label={keyGranted}/>
    <Key color={2} label={keyRequested}/>
    <Key color={4} label={keyHighRisk}/>
    <Key mark="empty" label={keyUnverified}/>
  </Legend>
  <Show when={showMatrix>0}>
    <Table label={matrixLabel} columns={matrixColumns} rows={matrixRows} filter/>
  </Show>
  <Show when={showChecklist>0}>
    <Fold label={checkFold}>
      <Checklist label={checkFold} items={checkItems} checked={checkChecked}/>
    </Fold>
  </Show>
  <Text>{takeaway}</Text>
</UI>
