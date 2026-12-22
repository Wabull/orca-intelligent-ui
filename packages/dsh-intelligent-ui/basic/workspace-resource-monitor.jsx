<UI title={heading}>
  <Param name="heading" value="资源占用监控"/>
  <Param name="freeSuffix" value=" 剩余"/>
  <Param name="growthBadge" value="近 7 天 +18 GB"/>
  <Param name="otherGb" value={290}/>
  <Param name="reposGb" value={92}/>
  <Param name="cacheGb" value={58}/>
  <Param name="freeGb" value={60}/>
  <Param name="memUsedGb" value={24}/>
  <Param name="memTotalGb" value={32}/>
  <Param name="cpuPct" value={37}/>
  <Param name="diskMeterLabel" value="磁盘空间分配（共享缓存仅计一次，总容量按实测相加）"/>
  <Param name="totalLabel" value="磁盘总计"/>
  <Param name="kOther" value="系统与其他"/>
  <Param name="kRepos" value="代码仓库"/>
  <Param name="kCache" value="共享缓存（计 1 次）"/>
  <Param name="kFree" value="剩余空间"/>
  <Param name="memLabel" value="内存占用"/>
  <Param name="cpuLabel" value="CPU 均值（近 15 分钟）"/>
  <Param name="breakdownLabel" value="按来源区分实测占用与归属边界"/>
  <Param name="breakdownColumns" value="类别|实测与归属|说明"/>
  <Param name="breakdownRows" value="代码仓库|92 GB · 工作区 A/B|含构建输出与工作树;共享缓存|58 GB · 共享(1x)|多仓复用，不重复累加;Agent 进程|4.8 GB 内存 · 本会话|两项索引与编译活跃;未归属进程|6.2 GB 内存 · 未知|未绑定工作区，单列确认"/>
  <Param name="dedupFold" value="展开：去重与归属核查说明"/>
  <Param name="dedupNote" value="先查增长原因再决定清理。共享缓存只计一次，未归属进程单列展示；清理前先确认具体增长目录以及是否有运行中任务依赖它。"/>
  <Let name="rawTotal" value={otherGb+reposGb+cacheGb+freeGb}/>
  <Let name="diskTotal" value={max(1,rawTotal)}/>
  <Row>
    <Icon name="desktop" color={1}/>
    <Badge color={2}>{freeGb+" GB"+freeSuffix}</Badge>
    <Badge color={5}>{growthBadge}</Badge>
  </Row>
  <Legend>
    <Key color={3} label={kOther}/>
    <Key color={5} label={kRepos}/>
    <Key color={2} label={kCache}/>
    <Key color={1} label={kFree}/>
  </Legend>
  <Diagram width={360} height={24} label={diskMeterLabel}>
    <Rect x={0} y={2} width={360*otherGb/diskTotal} height={20} color={3}/>
    <Rect x={360*otherGb/diskTotal} y={2} width={360*reposGb/diskTotal} height={20} color={5}/>
    <Rect x={360*(otherGb+reposGb)/diskTotal} y={2} width={360*cacheGb/diskTotal} height={20} color={2}/>
    <Rect x={360*(otherGb+reposGb+cacheGb)/diskTotal} y={2} width={360*freeGb/diskTotal} height={20} color={1}/>
  </Diagram>
  <Grid>
    <Metric label={totalLabel} value={rawTotal} unit=" GB" color={3}/>
    <Metric label={kRepos} value={reposGb} unit=" GB" color={5}/>
    <Metric label={kCache} value={cacheGb} unit=" GB" color={2}/>
    <Metric label={kFree} value={freeGb} unit=" GB" color={1}/>
  </Grid>
  <Band label={memLabel} value={memUsedGb} max={memTotalGb} unit=" GB" color={5} inline slim percent/>
  <Band label={cpuLabel} value={cpuPct} max={100} unit="%" color={2} inline slim/>
  <Table label={breakdownLabel} columns={breakdownColumns} rows={breakdownRows} filter/>
  <Fold label={dedupFold}>
    <Text>{dedupNote}</Text>
  </Fold>
</UI>
