<UI title={heading}>
  <Param name="heading" value="依赖与影响图"/>
  <Param name="sharedBadge" value="共享依赖计 1 次"/>
  <Param name="impactBadge" value="移除前核实下游"/>
  <Param name="missingText" value="未知"/>
  <Param name="showFocus" value={0}/>
  <Param name="showGraph" value={0}/>
  <Param name="showImpact" value={0}/>
  <Param name="focusLabel" value="按组件高亮行与已绘节点"/>
  <Param name="focusOptions" value="全部组件|组件 A"/>
  <Param name="graphLabel" value="每条有向边从依赖项指向受其影响的流程或产物"/>
  <Param name="nodes" value="组件 A|组件 B"/>
  <Param name="edges" value="1>2:未知"/>
  <Param name="uniqueLabel" value="唯一依赖项"/>
  <Param name="uniqueCount" value={-1}/>
  <Param name="sharedLabel" value="被共享依赖"/>
  <Param name="sharedCount" value={-1}/>
  <Param name="dedicatedLabel" value="独立依赖"/>
  <Param name="impactedLabel" value="受影响流程"/>
  <Param name="impactedCount" value={-1}/>
  <Param name="impactLabel" value="移除各组件时的影响说明"/>
  <Param name="impactColumns" value="组件与使用数|移除后影响"/>
  <Param name="impactRows" value="组件 A · 未知|未提供授权清单"/>
  <Param name="guardFold" value="展开：去重口径与未知依赖提示"/>
  <Param name="dedupNote" value="共享依赖在汇总中只计数一次，不按被引用次数累加；仅在提供已核实依赖边时绘制关系图，仅凭静态配置无法发现运行时动态调用，未核实链路保持未知。"/>
  <State name="focus" initial={0}/>
  <Let name="hasUnique" value={uniqueCount>=0?1:0}/>
  <Let name="hasShared" value={sharedCount>=0?1:0}/>
  <Let name="hasImpacted" value={impactedCount>=0?1:0}/>
  <Let name="validDedicated" value={hasUnique&&hasShared&&sharedCount<=uniqueCount?1:0}/>
  <Let name="dedicatedCount" value={validDedicated?uniqueCount-sharedCount:0}/>
  <Row>
    <Icon name="server" color={1}/>
    <Badge color={1}>{sharedBadge}</Badge>
    <Badge color={2}>{impactBadge}</Badge>
  </Row>
  <Grid>
    <Metric label={uniqueLabel} value={hasUnique?uniqueCount:missingText} color={1}/>
    <Metric label={sharedLabel} value={hasShared?sharedCount:missingText} color={2}/>
    <Metric label={dedicatedLabel} value={validDedicated?dedicatedCount:missingText} color={5}/>
    <Metric label={impactedLabel} value={hasImpacted?impactedCount:missingText} color={4}/>
  </Grid>
  <Show when={showFocus>0}>
    <Choice bind="focus" label={focusLabel} options={focusOptions}/>
  </Show>
  <Show when={showGraph>0}>
    <Graph label={graphLabel} nodes={nodes} edges={edges} active={focus}/>
  </Show>
  <Show when={showImpact>0}>
    <Table label={impactLabel} columns={impactColumns} rows={impactRows} active={focus} filter/>
  </Show>
  <Fold label={guardFold}>
    <Text>{dedupNote}</Text>
  </Fold>
</UI>
