<UI title={heading}>
  <Param name="heading" value="协作层级与交接"/>
  <Param name="gapBadge" value="状态未知"/>
  <Param name="noLinksNote" value="未提供已核实的汇报或审批链接回执，因此不列出汇报与审批路径，也不按顺序、名称或邻接关系推断上下级。"/>
  <Param name="showTopology" value={0}/>
  <Param name="topologyLabel" value="已核实汇报、委派与审批路径（仅列有证据的有向链接）"/>
  <Param name="topologyColumns" value="发起方 → 接收方|关系与证据"/>
  <Param name="topologyRows" value="未提供角色 A → 未提供角色 B|未知"/>
  <Param name="showRoles" value={0}/>
  <Param name="rolesLabel" value="已观测角色与关系证据（无核实链接时不推断组织层级）"/>
  <Param name="roleColumns" value="角色|职责范围|关系证据"/>
  <Param name="roleRows" value="未提供角色|未知|未提供关系回执"/>
  <Param name="showLanes" value={0}/>
  <Param name="lanesLabel" value="三重视角步骤对照"/>
  <Param name="laneColumns" value="视角|起草与检查|审批与发布"/>
  <Param name="laneRows" value="负责人意图|未知|未知;Agent 理解|未知|未知;执行记录|未知|未知"/>
  <Param name="showDiff" value={0}/>
  <Param name="diffLabel" value="意图与实际偏差对照"/>
  <Param name="diffColumns" value="环节|负责人意图|实际或理解"/>
  <Param name="diffRows" value="审批与交付|未知|未知"/>
  <Param name="showSequence" value={0}/>
  <Param name="handoffFold" value="展开：查看交接与审批时序"/>
  <Param name="handoffNodes" value="未提供角色 A|未提供角色 B"/>
  <Param name="handoffEdges" value="1>2:未知"/>
  <Param name="takeaway" value="仅依据授权工作区记录呈现角色与已核实关系；审批权与协调职责分开，缺少审批、汇报或交接回执时保持未知且不臆断组织层级。"/>
  <Let name="hasEvidence" value={showRoles>0||showLanes>0||showDiff>0||showSequence>0?1:0}/>
  <Let name="hasDetails" value={showLanes>0||showDiff>0||showSequence>0?1:0}/>
  <Row>
    <Icon name="layers" color={1}/>
    <Badge color={2}>{gapBadge}</Badge>
  </Row>
  <Show when={showTopology>0}>
    <Table label={topologyLabel} columns={topologyColumns} rows={topologyRows} filter/>
  </Show>
  <Show when={showRoles>0}>
    <Table label={rolesLabel} columns={roleColumns} rows={roleRows}/>
  </Show>
  <Show when={showTopology<=0&&hasEvidence>0}>
    <Note>{noLinksNote}</Note>
  </Show>
  <Show when={showTopology<=0&&hasEvidence===0}>
    <Box>
      <Text>{noLinksNote}</Text>
    </Box>
  </Show>
  <Show when={(showTopology>0||showRoles>0)&&hasDetails>0}>
    <Divider/>
  </Show>
  <Show when={showLanes>0}>
    <Table label={lanesLabel} columns={laneColumns} rows={laneRows}/>
  </Show>
  <Show when={showDiff>0}>
    <Comparison label={diffLabel} columns={diffColumns} rows={diffRows}/>
  </Show>
  <Show when={showSequence>0}>
    <Fold label={handoffFold}>
      <Sequence label={handoffFold} nodes={handoffNodes} edges={handoffEdges}/>
    </Fold>
  </Show>
  <Text>{takeaway}</Text>
</UI>
