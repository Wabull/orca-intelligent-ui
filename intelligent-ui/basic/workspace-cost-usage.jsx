<UI title={heading}>
  <Param name="heading" value="模型与额度消耗"/>
  <Param name="poolBadgePrefix" value="高阶额度池 "/>
  <Param name="unpricedBadge" value="1 类任务未计价"/>
  <Param name="chargeLabel" value="已出账费用"/>
  <Param name="chargeValue" value="18.40 USD"/>
  <Param name="estimateLabel" value="估算费用（未出账）"/>
  <Param name="estimateValue" value="~6.20 USD"/>
  <Param name="poolLabel" value="高阶包含额度已用"/>
  <Param name="poolPct" value={74}/>
  <Param name="unpricedLabel" value="未计价或未知"/>
  <Param name="unpricedValue" value="2 次外部会话"/>
  <Param name="allowanceLabel" value="高阶模型包含额度使用率"/>
  <Param name="usageLabel" value="按工作类型与额度池拆分：明确区分实付、估算、限额与未知"/>
  <Param name="usageColumns" value="任务与额度池|金额或占比|口径与备注"/>
  <Param name="usageRows" value="设计评审 · 高阶池|占池 42%|套餐限额 · 3 次长审;多文件重构 · 高阶池|占池 32%|套餐限额 · 含 2 轮返工;日志摘要 · 标准池|18.40 USD|已出账 · 周期已核对;夜间调试 · 标准池|~6.20 USD|估算 · 按令牌未出账;外部会话 · 未知池|未知|未知 · 缺导出计量"/>
  <Param name="topRow" value={1}/>
  <Param name="caveatFold" value="展开：账单口径与只读限制"/>
  <Param name="caveatBody" value="已出账费用、未出账估算、套餐包含额度与未知项分列展示，不混加为单一总额。本视图不主动请求任何模型服务商计费接口。"/>
  <Row>
    <Icon name="memory" color={3}/>
    <Badge color={3}>{poolBadgePrefix+poolPct+"%"}</Badge>
    <Badge color={2}>{unpricedBadge}</Badge>
  </Row>
  <Grid>
    <Metric label={chargeLabel} value={chargeValue} color={1}/>
    <Metric label={estimateLabel} value={estimateValue} color={2}/>
    <Metric label={poolLabel} value={poolPct} unit="%" color={3}/>
    <Metric label={unpricedLabel} value={unpricedValue} color={4}/>
  </Grid>
  <Band label={allowanceLabel} value={poolPct} max={100} unit="%" color={3}/>
  <Table label={usageLabel} columns={usageColumns} rows={usageRows} active={topRow} filter/>
  <Fold label={caveatFold}>
    <Text>{caveatBody}</Text>
  </Fold>
</UI>
