<UI title={heading}>
  <Param name="heading" value="协作层级与交接"/>
  <Param name="gapBadge" value="审批缺口"/>
  <Param name="scopeNote" value="对照负责人意图、Agent 理解与执行记录；审批权归负责人，与发布协调人职责分开"/>
  <Param name="hierarchyLabel" value="汇报、委派与审批关系（自上而下：负责人审批、发布协调人统筹、执行 Agent 作业）"/>
  <Param name="ownerLabel" value="负责人"/>
  <Param name="ownerRole" value="最终审批权"/>
  <Param name="leadLabel" value="发布协调人"/>
  <Param name="leadRole" value="定范围与统筹（不代审）"/>
  <Param name="workerALabel" value="编辑 Agent"/>
  <Param name="workerARole" value="起草与自检"/>
  <Param name="workerBLabel" value="发布 Agent"/>
  <Param name="workerBRole" value="打包与发送"/>
  <Param name="lanesLabel" value="三重视角步骤对照"/>
  <Param name="laneColumns" value="视角|起草与检查|审批与发布"/>
  <Param name="laneRows" value="负责人意图|起草稿件、运行检查|负责人批准后发布;Agent 理解|起草稿件、运行检查|检查通过即自动发送;执行记录|已起草、已检查|无批准回执但已发送"/>
  <Param name="gapRow" value={3}/>
  <Param name="diffLabel" value="意图与实际偏差对照"/>
  <Param name="diffColumns" value="环节|负责人意图|实际或理解"/>
  <Param name="diffRows" value="起草交付|编辑 Agent 准备|编辑 Agent 准备;发布前检查|检查通过|检查通过;审批门禁|需负责人明确批准|Agent 视为自动放行且无回执;外部发送|批准后由发布 Agent 发送|已发送但缺少批准凭证"/>
  <Param name="handoffFold" value="展开：查看交接与审批时序"/>
  <Param name="handoffLabel" value="从定范围到发送的交接路径（按从上到下顺序）"/>
  <Param name="handoffNodes" value="负责人|发布协调人|编辑 Agent|发布 Agent"/>
  <Param name="handoffEdges" value="1>2:明确范围;2>3:委派起草;3>4:提交检查通过稿;4>1:缺少审批请求;4>4:直接执行发送"/>
  <Param name="takeaway" value="下次运行前先澄清审批条件。发布协调人负责统筹，不代替负责人审批；日志未见批准回执，仍可能存在线下口头确认。"/>
  <Row>
    <Icon name="layers" color={1}/>
    <Badge color={2}>{gapBadge}</Badge>
  </Row>
  <Note>{scopeNote}</Note>
  <Network layout="layers" label={hierarchyLabel}>
    <Layer><Node label={ownerLabel} detail={ownerRole} color={1}/></Layer>
    <Layer><Node label={leadLabel} detail={leadRole} color={3}/></Layer>
    <Layer><Node label={workerALabel} detail={workerARole} color={5}/><Node label={workerBLabel} detail={workerBRole} color={2}/></Layer>
  </Network>
  <Divider/>
  <Table label={lanesLabel} columns={laneColumns} rows={laneRows} active={gapRow}/>
  <Comparison label={diffLabel} columns={diffColumns} rows={diffRows}/>
  <Fold label={handoffFold}>
    <Sequence label={handoffLabel} nodes={handoffNodes} edges={handoffEdges}/>
  </Fold>
  <Text>{takeaway}</Text>
</UI>
