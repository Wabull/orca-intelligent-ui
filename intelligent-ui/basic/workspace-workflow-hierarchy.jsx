<UI title={heading}>
  <Param name="heading" value="协作层级与交接"/>
  <Param name="gapBadge" value="状态未知"/>
  <Param name="scopeNote" value="对照负责人意图、Agent 理解与执行记录；审批权与协调职责分开，缺失记录保持未知"/>
  <Param name="hierarchyLabel" value="汇报、委派与审批关系（自上而下）"/>
  <Param name="ownerLabel" value="负责人"/>
  <Param name="ownerRole" value="未知"/>
  <Param name="leadLabel" value="协调角色"/>
  <Param name="leadRole" value="未知"/>
  <Param name="workerALabel" value="执行角色 A"/>
  <Param name="workerARole" value="未知"/>
  <Param name="workerBLabel" value="执行角色 B"/>
  <Param name="workerBRole" value="未知"/>
  <Param name="showDetails" value={0}/>
  <Param name="lanesLabel" value="三重视角步骤对照"/>
  <Param name="laneColumns" value="视角|起草与检查|审批与发布"/>
  <Param name="laneRows" value="负责人意图|未知|未知;Agent 理解|未知|未知;执行记录|未知|未知"/>
  <Param name="gapRow" value={0}/>
  <Param name="diffLabel" value="意图与实际偏差对照"/>
  <Param name="diffColumns" value="环节|负责人意图|实际或理解"/>
  <Param name="diffRows" value="审批与交付|未知|未知"/>
  <Param name="handoffFold" value="展开：查看交接与审批时序"/>
  <Param name="handoffNodes" value="负责人|协调角色|执行角色 A|执行角色 B"/>
  <Param name="handoffEdges" value="1>2:未知"/>
  <Param name="takeaway" value="仅依据授权工作区记录呈现角色与交接；缺少审批或执行回执时保持未知，不臆断责任或结果。"/>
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
  <Show when={showDetails>0}>
    <Divider/>
    <Table label={lanesLabel} columns={laneColumns} rows={laneRows} active={gapRow}/>
    <Comparison label={diffLabel} columns={diffColumns} rows={diffRows}/>
    <Fold label={handoffFold}>
      <Sequence label={handoffFold} nodes={handoffNodes} edges={handoffEdges}/>
    </Fold>
  </Show>
  <Text>{takeaway}</Text>
</UI>
