<UI title={heading}>
  <Param name="heading" value="工作区总览"/>
  <Param name="scopeBadge" value="只读报告 · 仅限授权范围，无操作"/>
  <Param name="confirmedCount" value={-1}/>
  <Param name="unverifiedCount" value={-1}/>
  <Param name="clearCount" value={-1}/>
  <Param name="waitingCount" value={-1}/>
  <Param name="confirmedLabel" value="已证实问题"/>
  <Param name="unverifiedLabel" value="未知"/>
  <Param name="clearLabel" value="无异常"/>
  <Param name="waitingLabel" value="待负责人决定"/>
  <Param name="sectionOptions" value="理解工作区（6）|优化工作区（7）"/>
  <Param name="topicColumns" value="主题与问题|一句话结论"/>
  <Param name="expandLabel" value="展开：按主题查看证据缺口与提问方式"/>
  <Param name="uRows" value="协作层级 · 谁负责哪一步？|[未知] 未提供授权读数;指令审计 · 哪些规则生效？|[未知] 未提供授权读数;依赖影响 · 删掉会断什么？|[未知] 未提供授权读数;权限边界 · 谁能写或外发？|[未知] 未提供授权读数;完成证据 · 算真正完成吗？|[未知] 未提供授权读数;上次对照 · 相比成功变了啥？|[未知] 未提供授权读数"/>
  <Param name="uNamesA" value="协作层级|指令审计|依赖影响"/>
  <Param name="uDetailsA" value="[workflow-hierarchy] 未知：尚未提供角色与审批回执。可问 Agent：「谁负责工作流的每一步？」;[context-audit] 未知：尚未提供规则加载与读取回执。可问 Agent：「哪些规则真正到达了 Agent？」;[dependency-map] 未知：尚未提供组件依赖清单。可问 Agent：「移除这个工具或规则会影响什么？」"/>
  <Param name="uNamesB" value="权限边界|完成证据|上次对照"/>
  <Param name="uDetailsB" value="[permission-map] 未知：尚未提供权限盘点记录。可问 Agent：「哪些 Agent 可以读写、发布或消费？」;[completion-evidence] 未知：尚未提供各阶段验收证据。可问 Agent：「当前交付的完成证据到哪一步？」;[run-diff] 未知：尚未提供上次成功与本次快照。可问 Agent：「和上次成功相比到底变了什么？」"/>
  <Param name="oRowsA" value="资源监控 · 什么占了电脑？|[未知] 未提供授权读数;排程时间轴 · 夜间重叠吗？|[未知] 未提供授权读数;工作历史 · 时间花在哪了？|[未知] 未提供授权读数;交接等待 · 卡在哪个环节？|[未知] 未提供授权读数"/>
  <Param name="oRowsB" value="模型额度 · 什么耗了高阶池？|[未知] 未提供授权读数;决策积压 · 等我拍板什么？|[未知] 未提供授权读数;清理候选 · 哪些值得处理？|[未知] 未提供授权读数"/>
  <Param name="oNamesA" value="资源监控|排程时间轴|工作历史|交接等待"/>
  <Param name="oDetailsA" value="[resource-monitor] 未知：尚未提供磁盘、内存与进程实测。可问 Agent：「什么在消耗我的电脑资源？」;[automation-timeline] 未知：尚未提供定时任务排程与时区。可问 Agent：「夜间有哪些定时任务会重叠？」;[work-history] 未知：尚未提供活动工时记录。可问 Agent：「本周 Agent 时间花在哪里？」;[handoff-delays] 未知：尚未提供交接阶段回执。可问 Agent：「工作交接卡在哪个环节？」"/>
  <Param name="oNamesB" value="模型额度|决策积压|清理候选"/>
  <Param name="oDetailsB" value="[cost-usage] 未知：尚未提供账单或高阶额度池导出。可问 Agent：「哪类任务消耗了高阶模型额度？」;[decision-backlog] 未知：尚未提供待决事项清单。可问 Agent：「有哪些待决事项以及各解锁什么？」;[cleanup] 未知：尚未提供分支、文件与进程盘点。可问 Agent：「哪些分支、文件和进程值得清理？」"/>
  <State name="uGroup" initial={0}/>
  <State name="oGroup" initial={0}/>
  <Let name="hasC" value={confirmedCount>=0?1:0}/>
  <Let name="hasU" value={unverifiedCount>=0?1:0}/>
  <Let name="hasK" value={clearCount>=0?1:0}/>
  <Let name="hasW" value={waitingCount>=0?1:0}/>
  <Let name="allCounts" value={hasC&&hasU&&hasK?1:0}/>
  <Let name="totalTopics" value={allCounts?confirmedCount+unverifiedCount+clearCount:0}/>
  <Row>
    <Icon name="layers" color={1}/>
    <Badge color={1}>{scopeBadge}</Badge>
  </Row>
  <Grid>
    <Metric label={confirmedLabel} value={hasC?confirmedCount:unverifiedLabel} color={2}/>
    <Metric label={unverifiedLabel} value={hasU?unverifiedCount:unverifiedLabel} color={5}/>
    <Metric label={clearLabel} value={hasK?clearCount:unverifiedLabel} color={1}/>
    <Metric label={waitingLabel} value={hasW?waitingCount:unverifiedLabel} color={4}/>
  </Grid>
  <Note>{confirmedLabel+": "+(hasC?confirmedCount:unverifiedLabel)+" + "+unverifiedLabel+": "+(hasU?unverifiedCount:unverifiedLabel)+" + "+clearLabel+": "+(hasK?clearCount:unverifiedLabel)+" = "+(allCounts?totalTopics:unverifiedLabel)+" · "+waitingLabel+": "+(hasW?waitingCount:unverifiedLabel)}</Note>
  <Tabs label={heading} options={sectionOptions}>
    <Stack>
      <Table label={heading} columns={topicColumns} rows={uRows}/>
      <Fold label={expandLabel}>
        <Choice bind="uGroup" label={expandLabel} options="1–3|4–6"/>
        <Show when={uGroup===0}>
          <Tabs label={expandLabel} options={uNamesA} panels={uDetailsA}/>
        </Show>
        <Show when={uGroup===1}>
          <Tabs label={expandLabel} options={uNamesB} panels={uDetailsB}/>
        </Show>
      </Fold>
    </Stack>
    <Stack>
      <Table label={heading} columns={topicColumns} rows={oRowsA}/>
      <Table label={heading} columns={topicColumns} rows={oRowsB}/>
      <Fold label={expandLabel}>
        <Choice bind="oGroup" label={expandLabel} options="1–4|5–7"/>
        <Show when={oGroup===0}>
          <Tabs label={expandLabel} options={oNamesA} panels={oDetailsA}/>
        </Show>
        <Show when={oGroup===1}>
          <Tabs label={expandLabel} options={oNamesB} panels={oDetailsB}/>
        </Show>
      </Fold>
    </Stack>
  </Tabs>
</UI>
