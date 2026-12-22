<UI title={heading}>
  <Param name="heading" value="自动化排程时间轴"/>
  <Param name="tzBadge" value="基准时区 UTC+08:00"/>
  <Param name="overlapSuffix" value=" 重叠"/>
  <Param name="noOverlapText" value="无重叠"/>
  <Param name="jobALabel" value="仓库索引刷新"/>
  <Param name="jobAStart" value={1}/>
  <Param name="jobADur" value={2}/>
  <Param name="jobBLabel" value="依赖漏洞扫描"/>
  <Param name="jobBStart" value={2}/>
  <Param name="jobBDur" value={2}/>
  <Param name="jobCLabel" value="快照归档同步"/>
  <Param name="jobCStart" value={5}/>
  <Param name="jobCDur" value={1}/>
  <Param name="hourUnit" value=" 小时"/>
  <Param name="kIdle" value="空闲时段"/>
  <Param name="scheduleLabel" value="夜间与定时任务详情（含时区、重叠、上次运行与下次排程）"/>
  <Param name="scheduleColumns" value="任务|窗口与重叠|上次与下次"/>
  <Param name="scheduleRows" value="仓库索引刷新|01:00–03:00 UTC+8 · 重叠 1h|上次成功(42m) · 明 01:00;依赖漏洞扫描|02:00–04:00 UTC+8 · 重叠 1h|上次成功(等 14m) · 明 02:00;快照归档同步|21:00 UTC (05:00+8) · 无重叠|上次未知(无日志) · 明 05:00"/>
  <Param name="overlapRow" value={2}/>
  <Param name="tzFold" value="展开：时区换算与休眠限制说明"/>
  <Param name="tzNote" value="所有条形统一换算到同一 24 小时基准时区。若任务使用 UTC 与本地时区混排，夏令时或设备休眠可能导致实际触发偏移；缺少日志的任务上次状态记为未知。"/>
  <Let name="ovAB" value={max(0,min(jobAStart+jobADur,jobBStart+jobBDur)-max(jobAStart,jobBStart))}/>
  <Let name="ovAC" value={max(0,min(jobAStart+jobADur,jobCStart+jobCDur)-max(jobAStart,jobCStart))}/>
  <Let name="ovBC" value={max(0,min(jobBStart+jobBDur,jobCStart+jobCDur)-max(jobBStart,jobCStart))}/>
  <Let name="overlapHours" value={ovAB+ovAC+ovBC}/>
  <Row>
    <Icon name="clock" color={3}/>
    <Badge color={1}>{tzBadge}</Badge>
    <Badge color={overlapHours>0?4:1}>{overlapHours>0?overlapHours+hourUnit+overlapSuffix:noOverlapText}</Badge>
  </Row>
  <Legend>
    <Key color={1} label={jobALabel}/>
    <Key color={2} label={jobBLabel}/>
    <Key color={3} label={jobCLabel}/>
    <Key mark="empty" label={kIdle}/>
  </Legend>
  <Band label={jobALabel} start={jobAStart} value={jobADur} max={24} cells={24} unit={hourUnit} color={1}/>
  <Band label={jobBLabel} start={jobBStart} value={jobBDur} max={24} cells={24} unit={hourUnit} color={2}/>
  <Band label={jobCLabel} start={jobCStart} value={jobCDur} max={24} cells={24} unit={hourUnit} color={3}/>
  <Table label={scheduleLabel} columns={scheduleColumns} rows={scheduleRows} active={overlapRow} filter/>
  <Fold label={tzFold}>
    <Text>{tzNote}</Text>
  </Fold>
</UI>
