<UI title={heading}>
  <Param name="heading" value="工作区清理候选"/>
  <Param name="reclaimSuffix" value=" 唯一磁盘估算"/>
  <Param name="safetyBadge" value="仅盘点 · 不执行删除"/>
  <Param name="missingText" value="未知"/>
  <Param name="uniqueLabel" value="唯一磁盘估算"/>
  <Param name="uniqueDiskGb" value={-1}/>
  <Param name="sharedLabel" value="共享缓存（计 1 次）"/>
  <Param name="sharedDiskGb" value={-1}/>
  <Param name="ramLabel" value="闲置进程内存"/>
  <Param name="idleRamGb" value={-1}/>
  <Param name="uncertainLabel" value="待核实项"/>
  <Param name="uncertainCount" value={-1}/>
  <Param name="showCandidates" value={0}/>
  <Param name="candidatesLabel" value="废弃分支、重复文件与闲置进程候选清单"/>
  <Param name="candidateColumns" value="候选项与大小|状态与活跃|清理前保留"/>
  <Param name="candidateRows" value="未提供候选|未知|先核对授权清单"/>
  <Param name="cautionRow" value={0}/>
  <Param name="showChecklist" value={0}/>
  <Param name="preserveFold" value="展开：清理前保留核对清单（仅本地）"/>
  <Param name="preserveLabel" value="安全保留检查"/>
  <Param name="preserveItems" value="核对废弃分支无未保存提交或待审内容|确认共享缓存未被其他活跃工作树依赖|记录闲置进程对应会话并导出必要日志"/>
  <Param name="preserveChecked" value="none"/>
  <Param name="takeaway" value="唯一磁盘可回收估算与共享缓存、进程内存分开列示，不混加不同单位也不重复计入共享项。本视图和清单均为只读，不会删除文件、分支或结束进程。"/>
  <Let name="hasUnique" value={uniqueDiskGb>=0?1:0}/>
  <Let name="hasShared" value={sharedDiskGb>=0?1:0}/>
  <Let name="hasRam" value={idleRamGb>=0?1:0}/>
  <Let name="hasUncertain" value={uncertainCount>=0?1:0}/>
  <Row>
    <Icon name="desktop" color={2}/>
    <Badge color={hasUnique?2:4}>{hasUnique?"~"+uniqueDiskGb+" GB"+reclaimSuffix:uniqueLabel+": "+missingText}</Badge>
    <Badge color={4}>{safetyBadge}</Badge>
  </Row>
  <Grid>
    <Metric label={uniqueLabel} value={hasUnique?uniqueDiskGb+" GB":missingText} color={hasUnique?1:4}/>
    <Metric label={sharedLabel} value={hasShared?sharedDiskGb+" GB":missingText} color={hasShared?3:4}/>
    <Metric label={ramLabel} value={hasRam?idleRamGb+" GB":missingText} color={hasRam?5:4}/>
    <Metric label={uncertainLabel} value={hasUncertain?uncertainCount:missingText} color={4}/>
  </Grid>
  <Show when={showCandidates>0}>
    <Table label={candidatesLabel} columns={candidateColumns} rows={candidateRows} active={cautionRow} filter/>
  </Show>
  <Show when={showChecklist>0}>
    <Fold label={preserveFold}>
      <Checklist label={preserveLabel} items={preserveItems} checked={preserveChecked}/>
    </Fold>
  </Show>
  <Text>{takeaway}</Text>
</UI>
