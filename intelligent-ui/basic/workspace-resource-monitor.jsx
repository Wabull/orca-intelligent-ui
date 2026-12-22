<UI title={heading}>
  <Param name="heading" value="资源占用监控"/>
  <Param name="freeSuffix" value=" 剩余"/>
  <Param name="growthBadge" value="趋势未知"/>
  <Param name="missingText" value="未知"/>
  <Param name="otherGb" value={-1}/>
  <Param name="reposGb" value={-1}/>
  <Param name="cacheGb" value={-1}/>
  <Param name="freeGb" value={-1}/>
  <Param name="memUsedGb" value={-1}/>
  <Param name="memTotalGb" value={-1}/>
  <Param name="cpuPct" value={-1}/>
  <Param name="partialDiskNote" value="部分或全部磁盘分区未实测，磁盘总容量与堆叠条保持未知；已测单项如下列示，不以局部之和冒充总容量。"/>
  <Param name="totalLabel" value="磁盘总计"/>
  <Param name="kOther" value="系统与其他"/>
  <Param name="kRepos" value="代码仓库"/>
  <Param name="kCache" value="共享缓存（计 1 次）"/>
  <Param name="kFree" value="剩余空间"/>
  <Param name="memLabel" value="内存占用"/>
  <Param name="cpuLabel" value="CPU 均值（近 15 分钟）"/>
  <Param name="showBreakdown" value={0}/>
  <Param name="breakdownColumns" value="类别|实测与归属|说明"/>
  <Param name="breakdownRows" value="磁盘与进程|未知|未提供授权明细"/>
  <Param name="dedupFold" value="展开：去重与归属核查说明"/>
  <Param name="dedupNote" value="先查增长原因再决定清理。共享缓存只计一次，未归属进程单列展示；堆叠条按原始实测总和缩放，未实测的磁盘、内存或 CPU 保持未知。"/>
  <Let name="hasOther" value={otherGb>=0?1:0}/>
  <Let name="hasRepos" value={reposGb>=0?1:0}/>
  <Let name="hasCache" value={cacheGb>=0?1:0}/>
  <Let name="hasFree" value={freeGb>=0?1:0}/>
  <Let name="allDisk" value={hasOther&&hasRepos&&hasCache&&hasFree?1:0}/>
  <Let name="rawDisk" value={allDisk?otherGb+reposGb+cacheGb+freeGb:0}/>
  <Let name="roundedDisk" value={round(100*rawDisk)/100}/>
  <Let name="diskScale" value={rawDisk>0?rawDisk:1}/>
  <Let name="hasMem" value={memUsedGb>=0&&memTotalGb>0&&memUsedGb<=memTotalGb?1:0}/>
  <Let name="memDenom" value={memTotalGb>0?memTotalGb:1}/>
  <Let name="memPct" value={hasMem?round(1000*memUsedGb/memDenom)/10:0}/>
  <Let name="hasCpu" value={cpuPct>=0&&cpuPct<=100?1:0}/>
  <Let name="safeCpu" value={hasCpu?cpuPct:0}/>
  <Row>
    <Icon name="desktop" color={1}/>
    <Badge color={hasFree?2:4}>{hasFree?freeGb+" GB"+freeSuffix:kFree+": "+missingText}</Badge>
    <Badge color={5}>{growthBadge}</Badge>
  </Row>
  <Show when={allDisk>0&&rawDisk>0}>
    <Legend>
      <Key color={3} label={kOther}/>
      <Key color={5} label={kRepos}/>
      <Key color={2} label={kCache}/>
      <Key color={1} label={kFree}/>
    </Legend>
    <Diagram width={360} height={24} label={totalLabel}>
      <Rect x={0} y={2} width={360*(allDisk?otherGb:0)/diskScale} height={20} color={3}/>
      <Rect x={360*(allDisk?otherGb:0)/diskScale} y={2} width={360*(allDisk?reposGb:0)/diskScale} height={20} color={5}/>
      <Rect x={360*(allDisk?otherGb+reposGb:0)/diskScale} y={2} width={360*(allDisk?cacheGb:0)/diskScale} height={20} color={2}/>
      <Rect x={360*(allDisk?otherGb+reposGb+cacheGb:0)/diskScale} y={2} width={360*(allDisk?freeGb:0)/diskScale} height={20} color={1}/>
    </Diagram>
  </Show>
  <Show when={allDisk===0}>
    <Box>
      <Text>{partialDiskNote}</Text>
    </Box>
  </Show>
  <Grid>
    <Metric label={totalLabel} value={allDisk?(rawDisk>0&&roundedDisk===0?"<0.01 GB":roundedDisk+" GB"):missingText} color={allDisk?3:4}/>
    <Metric label={kRepos} value={hasRepos?reposGb+" GB":missingText} color={hasRepos?5:4}/>
    <Metric label={kCache} value={hasCache?cacheGb+" GB":missingText} color={hasCache?2:4}/>
    <Metric label={kFree} value={hasFree?freeGb+" GB":missingText} color={hasFree?1:4}/>
  </Grid>
  <Note>{kOther+": "+(hasOther?otherGb+" GB":missingText)}</Note>
  <Show when={hasMem>0}>
    <Band label={memLabel} value={memPct} max={100} unit="%" color={5} inline slim/>
    <Note>{memLabel+": "+memUsedGb+" / "+memTotalGb+" GB ("+memPct+"%)"}</Note>
  </Show>
  <Show when={hasMem===0}>
    <Note>{memLabel+": "+missingText}</Note>
  </Show>
  <Show when={hasCpu>0}>
    <Band label={cpuLabel} value={safeCpu} max={100} unit="%" color={2} inline slim/>
  </Show>
  <Show when={hasCpu===0}>
    <Note>{cpuLabel+": "+missingText}</Note>
  </Show>
  <Show when={showBreakdown>0}>
    <Table label={heading} columns={breakdownColumns} rows={breakdownRows} filter/>
  </Show>
  <Fold label={dedupFold}>
    <Text>{dedupNote}</Text>
  </Fold>
</UI>
