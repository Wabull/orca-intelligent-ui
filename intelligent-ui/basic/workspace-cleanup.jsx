<UI title={heading}>
  <Param name="heading" value="工作区清理候选"/>
  <Param name="reclaimSuffix" value=" 唯一磁盘估算"/>
  <Param name="safetyBadge" value="仅盘点 · 不执行删除"/>
  <Param name="uniqueLabel" value="唯一磁盘估算"/>
  <Param name="uniqueDiskGb" value={18}/>
  <Param name="sharedLabel" value="共享缓存（计 1 次）"/>
  <Param name="sharedDiskGb" value={14}/>
  <Param name="ramLabel" value="闲置进程内存"/>
  <Param name="idleRamGb" value={3.4}/>
  <Param name="uncertainLabel" value="待核实项"/>
  <Param name="uncertainCount" value={2}/>
  <Param name="candidatesLabel" value="废弃分支、重复文件与闲置进程候选清单"/>
  <Param name="candidateColumns" value="候选项与大小|状态与活跃|清理前保留"/>
  <Param name="candidateRows" value="废弃分支(3) · 1.2 GB|[不确定] 47 天前|核对提交并打归档标签;重复构建 · 16.8 GB|已核实无引用 · 19 天前|先移入隔离区观察再删;共享缓存 · 14 GB(1x)|多仓共享 · 昨日活跃|保留活跃版，勿翻倍估;闲置索引 · 3.4 GB 内存|[不确定] 空闲 11 小时|查会话与排程再手动停"/>
  <Param name="cautionRow" value={4}/>
  <Param name="preserveFold" value="展开：清理前保留核对清单（仅本地）"/>
  <Param name="preserveLabel" value="安全保留检查"/>
  <Param name="preserveItems" value="核对废弃分支无未保存提交或待审内容|确认共享缓存未被其他活跃工作树依赖|记录闲置进程对应会话并导出必要日志"/>
  <Param name="preserveChecked" value="none"/>
  <Param name="takeaway" value="唯一磁盘可回收估算与共享缓存、进程内存分开列示，不混加不同单位也不重复计入共享项。本视图和清单均为只读，不会删除文件、分支或结束进程。"/>
  <Row>
    <Icon name="desktop" color={2}/>
    <Badge color={2}>{"~"+uniqueDiskGb+" GB"+reclaimSuffix}</Badge>
    <Badge color={4}>{safetyBadge}</Badge>
  </Row>
  <Grid>
    <Metric label={uniqueLabel} value={uniqueDiskGb} unit=" GB" color={1}/>
    <Metric label={sharedLabel} value={sharedDiskGb} unit=" GB" color={3}/>
    <Metric label={ramLabel} value={idleRamGb} unit=" GB" color={5}/>
    <Metric label={uncertainLabel} value={uncertainCount} color={4}/>
  </Grid>
  <Table label={candidatesLabel} columns={candidateColumns} rows={candidateRows} active={cautionRow} filter/>
  <Fold label={preserveFold}>
    <Checklist label={preserveLabel} items={preserveItems} checked={preserveChecked}/>
  </Fold>
  <Text>{takeaway}</Text>
</UI>
