<UI title={heading}>
  <Param name="heading" value="依赖与影响图"/>
  <Param name="sharedBadge" value="共享依赖计 1 次"/>
  <Param name="impactBadge" value="移除前核实下游"/>
  <Param name="focusLabel" value="按组件聚焦影响范围"/>
  <Param name="focusOptions" value="检查工具|团队规则|构建代理|发布流程|夜间报表"/>
  <Param name="graphLabel" value="每条有向边从依赖项指向受其影响的流程或产物"/>
  <Param name="nodes" value="检查工具|团队规则|构建代理|发布流程|夜间报表"/>
  <Param name="edges" value="1>3:校验输入;1>4:发布前检查;1>5:格式校验;2>3:范围约束;2>4:审批门禁;3>4:产出构建包"/>
  <Param name="uniqueLabel" value="唯一依赖项"/>
  <Param name="uniqueCount" value={3}/>
  <Param name="sharedLabel" value="被共享依赖"/>
  <Param name="sharedCount" value={2}/>
  <Param name="dedicatedLabel" value="独立依赖"/>
  <Param name="impactedLabel" value="受影响流程"/>
  <Param name="impactedCount" value={3}/>
  <Param name="impactLabel" value="移除各组件时的影响说明"/>
  <Param name="impactColumns" value="组件与类型|直接下游|移除后影响"/>
  <Param name="impactRows" value="检查工具（工具）|3 项 · 共享(1x)|构建、发布与夜间报表均无法校验;团队规则（指令）|2 项 · 共享(1x)|构建代理与发布流程失去审批约束;构建代理（Agent）|1 项 · 独立|发布流程缺少构建产物;发布流程（工作流）|0 项 · 末端|对外交付暂停，不影响夜间报表;夜间报表（工作流）|0 项 · 末端|每日汇总停更，不影响发布"/>
  <Param name="guardFold" value="展开：去重口径与未知依赖提示"/>
  <Param name="dedupNote" value="共享依赖在汇总中只计数一次，不按被引用次数累加。仅凭静态配置无法发现运行时动态调用，未核实链路请标为未知。"/>
  <State name="focus" initial={0}/>
  <Let name="dedicatedCount" value={max(0,uniqueCount-sharedCount)}/>
  <Row>
    <Icon name="server" color={1}/>
    <Badge color={1}>{sharedBadge}</Badge>
    <Badge color={2}>{impactBadge}</Badge>
  </Row>
  <Grid>
    <Metric label={uniqueLabel} value={uniqueCount} color={1}/>
    <Metric label={sharedLabel} value={sharedCount} color={2}/>
    <Metric label={dedicatedLabel} value={dedicatedCount} color={5}/>
    <Metric label={impactedLabel} value={impactedCount} color={4}/>
  </Grid>
  <Choice bind="focus" label={focusLabel} options={focusOptions}/>
  <Graph label={graphLabel} nodes={nodes} edges={edges} active={focus+1}/>
  <Table label={impactLabel} columns={impactColumns} rows={impactRows} active={focus+1} filter/>
  <Fold label={guardFold}>
    <Text>{dedupNote}</Text>
  </Fold>
</UI>
