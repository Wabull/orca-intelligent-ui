<UI title={heading}>
  <Param name="heading" value="工作区总览"/>
  <Param name="subtitle" value="示例数据 · 只读检查，分理解与优化两区，不扫描范围外目录也不执行操作"/>
  <Param name="confirmedCount" value={7}/>
  <Param name="unverifiedCount" value={6}/>
  <Param name="clearCount" value={0}/>
  <Param name="waitingCount" value={3}/>
  <Param name="topicsLabel" value="检查主题"/>
  <Param name="confirmedLabel" value="已证实问题"/>
  <Param name="unverifiedLabel" value="待核实未知"/>
  <Param name="clearLabel" value="无异常"/>
  <Param name="waitingLabel" value="待负责人决定"/>
  <Param name="sectionsLabel" value="工作区检查分区"/>
  <Param name="sectionOptions" value="理解工作区（6）|优化工作区（7）"/>
  <Param name="topicColumns" value="主题与问题|一句话结论"/>
  <Param name="uTableLabel" value="理解工作区 · 角色、规则、依赖、权限、证据与变化"/>
  <Param name="uRows" value="协作层级 · 谁负责哪一步？|[问题] 编辑起草、发布者发送，缺负责人审批回执;指令审计 · 哪些规则生效？|[问题] 2 条规则冲突、1 条重复，发布规范未知;依赖影响 · 删掉会断什么？|[未知] 校验工具被 3 流程共用，动态调用未核实;权限边界 · 谁能写或外发？|[未知] 2 项已授、3 项受限，外发与消费未知;完成证据 · 算真正完成吗？|[问题] 已构建测试部署，尚未在手机端实测导出;上次对照 · 相比成功变了啥？|[未知] 3 处配置变化，尚未孤立根本原因"/>
  <Param name="expandLabel" value="展开单个主题：查看证据缺口与提问方式"/>
  <Param name="uTopicNames" value="协作层级|指令审计|依赖影响|权限边界|完成证据|上次对照"/>
  <Param name="uTopicDetails" value="缺口（已证实）：缺负责人批准回执（与发布协调人分开）。可问 Agent：「谁负责工作流的每一步？」;缺口（已证实）：2 条规则冲突且发布规范无加载回执。可问 Agent：「哪些规则真正到达了 Agent？」;缺口（未知）：静态配置看不到运行时动态调用。可问 Agent：「移除这个工具或规则会影响什么？」;缺口（未知）：发布与消费权限缺少实测记录。可问 Agent：「哪些 Agent 可以读写、发布或消费？」;缺口（已证实）：尚未在手机端打开导出文件。可问 Agent：「当前交付的完成证据到哪一步？」;缺口（未知）：发现 3 处差异但未验证直接原因。可问 Agent：「和上次成功相比到底变了什么？」"/>
  <Param name="oTableLabel" value="优化工作区 · 资源、排程、工时、交接、额度、决策与清理"/>
  <Param name="oRows" value="资源监控 · 什么占了电脑？|[未知] 共享缓存 58 GB、余 60 GB，未归属进程待查;排程时间轴 · 夜间重叠吗？|[问题] 夜间 2 任务重叠 1 小时，时区混排未核实;工作历史 · 时间花在哪了？|[问题] 返工占 22%，离线核对无时间戳未计入;交接等待 · 卡在哪个环节？|[问题] 队列等 190 分钟占 88%，需查接收人状态;模型额度 · 什么耗了高阶池？|[未知] 高阶池用 74%，2 次外部会话未计价;决策积压 · 等我拍板什么？|[问题] 3 项待决阻 4 个唯一任务，缺截止时间;清理候选 · 哪些值得处理？|[未知] 唯一磁盘可收 18 GB，旧分支待核实"/>
  <Param name="oTopicNames" value="资源监控|排程时间轴|工作历史|交接等待|模型额度|决策积压|清理候选"/>
  <Param name="oTopicDetails" value="缺口（未知）：6.2 GB 内存未归属到工作区。可问 Agent：「什么在消耗我的电脑资源？」;缺口（已证实）：2 项夜间任务重叠 1 小时。可问 Agent：「夜间有哪些定时任务会重叠？」;缺口（已证实）：规格漂移导致 22% 返工，离线工时未知。可问 Agent：「本周 Agent 时间花在哪里？」;缺口（已证实）：队列等待 190 分钟远高于起草。可问 Agent：「工作交接卡在哪个环节？」;缺口（未知）：2 次外部会话缺少计量。可问 Agent：「哪类任务消耗了高阶模型额度？」;缺口（已证实）：3 项待负责人拍板阻 4 任务。可问 Agent：「有哪些待决事项以及各解锁什么？」;缺口（未知）：旧分支与闲置进程需先保留核对。可问 Agent：「哪些分支、文件和进程值得清理？」"/>
  <Let name="totalTopics" value={confirmedCount+unverifiedCount+clearCount}/>
  <Row>
    <Icon name="layers" color={1}/>
    <Badge color={2}>{confirmedLabel+" "+confirmedCount}</Badge>
    <Badge color={5}>{unverifiedLabel+" "+unverifiedCount}</Badge>
  </Row>
  <Note>{subtitle}</Note>
  <Grid>
    <Metric label={topicsLabel} value={totalTopics} color={1}/>
    <Metric label={confirmedLabel} value={confirmedCount} color={2}/>
    <Metric label={unverifiedLabel} value={unverifiedCount} color={5}/>
    <Metric label={waitingLabel} value={waitingCount} color={4}/>
  </Grid>
  <Note>{confirmedLabel+": "+confirmedCount+" + "+unverifiedLabel+": "+unverifiedCount+" + "+clearLabel+": "+clearCount+" = "+totalTopics+" · "+waitingLabel+": "+waitingCount}</Note>
  <Tabs label={sectionsLabel} options={sectionOptions}>
    <Stack>
      <Table label={uTableLabel} columns={topicColumns} rows={uRows} filter/>
      <Fold label={expandLabel}>
        <Tabs label={uTableLabel} options={uTopicNames} panels={uTopicDetails}/>
      </Fold>
    </Stack>
    <Stack>
      <Table label={oTableLabel} columns={topicColumns} rows={oRows} filter/>
      <Fold label={expandLabel}>
        <Tabs label={oTableLabel} options={oTopicNames} panels={oTopicDetails}/>
      </Fold>
    </Stack>
  </Tabs>
</UI>
