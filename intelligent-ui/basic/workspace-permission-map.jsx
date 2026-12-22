<UI title={heading}>
  <Param name="heading" value="权限边界图"/>
  <Param name="riskBadge" value="外发与消费需复核"/>
  <Param name="unverifiedSuffix" value=" 项权限未知"/>
  <Param name="totalLabel" value="已盘点操作"/>
  <Param name="grantedLabel" value="已授予"/>
  <Param name="grantedCount" value={2}/>
  <Param name="restrictedLabel" value="受限或被拒"/>
  <Param name="restrictedCount" value={3}/>
  <Param name="unverifiedLabel" value="状态未知"/>
  <Param name="unverifiedCount" value={2}/>
  <Param name="keyGranted" value="已授予"/>
  <Param name="keyRequested" value="受限或需审批"/>
  <Param name="keyHighRisk" value="高风险操作"/>
  <Param name="keyUnverified" value="未知（缺证据）"/>
  <Param name="matrixLabel" value="按 Agent 与操作区分请求权限、已授权限与未知权限"/>
  <Param name="matrixColumns" value="Agent 与操作|请求与已授范围|状态"/>
  <Param name="matrixRows" value="研究 Agent · 读取|文档 → 只读工作区|已授予;研究 Agent · 写入|未请求 → 无|未授予;构建 Agent · 写入|当前分支 → 当前分支|已授予;构建 Agent · 发布|推标签 → 未授权|请求被拒;发布 Agent · 发布|草稿发布 → 待确认|未知;发布 Agent · 外发|发通知 → 仅草稿|需负责人审批;计费助手 · 消费|接口额度 → 无记录|未知"/>
  <Param name="highlightRow" value={6}/>
  <Param name="checkFold" value="展开：权限核对清单（仅本地记录）"/>
  <Param name="checkLabel" value="人工核对项"/>
  <Param name="checkItems" value="确认外发沟通需要负责人批准|核实未知权限对应的实际配置|检查是否存在多余写入范围"/>
  <Param name="checkChecked" value="none"/>
  <Param name="takeaway" value="同时用文字标签和颜色区分已授予、受限、被拒与未知。本视图仅做只读盘点，勾选清单不会修改任何真实权限。"/>
  <Let name="totalChecked" value={grantedCount+restrictedCount+unverifiedCount}/>
  <Row>
    <Icon name="terminal" color={4}/>
    <Badge color={4}>{riskBadge}</Badge>
    <Badge color={2}>{unverifiedCount+unverifiedSuffix}</Badge>
  </Row>
  <Grid>
    <Metric label={totalLabel} value={totalChecked} color={5}/>
    <Metric label={grantedLabel} value={grantedCount} color={1}/>
    <Metric label={restrictedLabel} value={restrictedCount} color={2}/>
    <Metric label={unverifiedLabel} value={unverifiedCount} color={4}/>
  </Grid>
  <Legend>
    <Key color={1} label={keyGranted}/>
    <Key color={2} label={keyRequested}/>
    <Key color={4} label={keyHighRisk}/>
    <Key mark="empty" label={keyUnverified}/>
  </Legend>
  <Table label={matrixLabel} columns={matrixColumns} rows={matrixRows} active={highlightRow} filter/>
  <Fold label={checkFold}>
    <Checklist label={checkLabel} items={checkItems} checked={checkChecked}/>
  </Fold>
  <Text>{takeaway}</Text>
</UI>
