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
  <Param name="timelineLabel" value="24 小时排程轨道（跨午夜任务自动折返到 00:00，重叠按去重时钟小时计）"/>
  <Param name="scheduleLabel" value="夜间与定时任务详情（含时区、重叠、上次运行与下次排程）"/>
  <Param name="scheduleColumns" value="任务|窗口与重叠|上次与下次"/>
  <Param name="scheduleRows" value="仓库索引刷新|01:00–03:00 UTC+8 · 重叠 1h|上次成功(42m) · 明 01:00;依赖漏洞扫描|02:00–04:00 UTC+8 · 重叠 1h|上次成功(等 14m) · 明 02:00;快照归档同步|21:00 UTC (05:00+8) · 无重叠|上次未知(无日志) · 明 05:00"/>
  <Param name="overlapRow" value={2}/>
  <Param name="tzFold" value="展开：跨午夜折返、去重重叠与休眠说明"/>
  <Param name="tzNote" value="所有任务统一换算到同一 24 小时基准时区，跨午夜任务在轨道右端与 00:00 左端同时绘制。顶部徽章统计至少两项任务同时运行的去重时钟小时，不重复累加三方重叠；缺少日志的任务记为未知。"/>
  <Let name="aS" value={((jobAStart%24)+24)%24}/>
  <Let name="aD" value={min(24,max(0,jobADur))}/>
  <Let name="a1" value={min(aD,24-aS)}/>
  <Let name="a2" value={max(0,aD-a1)}/>
  <Let name="bS" value={((jobBStart%24)+24)%24}/>
  <Let name="bD" value={min(24,max(0,jobBDur))}/>
  <Let name="b1" value={min(bD,24-bS)}/>
  <Let name="b2" value={max(0,bD-b1)}/>
  <Let name="cS" value={((jobCStart%24)+24)%24}/>
  <Let name="cD" value={min(24,max(0,jobCDur))}/>
  <Let name="c1" value={min(cD,24-cS)}/>
  <Let name="c2" value={max(0,cD-c1)}/>
  <Let name="ovAB" value={max(0,min(aS+a1,bS+b1)-max(aS,bS))+max(0,min(aS+a1,b2)-aS)+max(0,min(a2,bS+b1)-bS)+min(a2,b2)}/>
  <Let name="ovAC" value={max(0,min(aS+a1,cS+c1)-max(aS,cS))+max(0,min(aS+a1,c2)-aS)+max(0,min(a2,cS+c1)-cS)+min(a2,c2)}/>
  <Let name="ovBC" value={max(0,min(bS+b1,cS+c1)-max(bS,cS))+max(0,min(bS+b1,c2)-bS)+max(0,min(b2,cS+c1)-cS)+min(b2,c2)}/>
  <Let name="ovABC" value={max(0,min(aS+a1,min(bS+b1,cS+c1))-max(aS,max(bS,cS)))+max(0,min(aS+a1,min(bS+b1,c2))-max(aS,bS))+max(0,min(aS+a1,min(b2,cS+c1))-max(aS,cS))+max(0,min(aS+a1,min(b2,c2))-aS)+max(0,min(a2,min(bS+b1,cS+c1))-max(bS,cS))+max(0,min(a2,min(bS+b1,c2))-bS)+max(0,min(a2,min(b2,cS+c1))-cS)+min(a2,min(b2,c2))}/>
  <Let name="overlapHours" value={round(100*(ovAB+ovAC+ovBC-2*ovABC))/100}/>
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
  <Diagram width={360} height={106} label={timelineLabel}>
    <Line x1={12} y1={8} x2={12} y2={82} color={5} opacity={0.22} stroke={1}/>
    <Line x1={96} y1={8} x2={96} y2={82} color={5} opacity={0.22} stroke={1}/>
    <Line x1={180} y1={8} x2={180} y2={82} color={5} opacity={0.22} stroke={1}/>
    <Line x1={264} y1={8} x2={264} y2={82} color={5} opacity={0.22} stroke={1}/>
    <Line x1={348} y1={8} x2={348} y2={82} color={5} opacity={0.22} stroke={1}/>
    <Rect x={12} y={12} width={336} height={18} color={5} opacity={0.14}/>
    <Rect x={12} y={36} width={336} height={18} color={5} opacity={0.14}/>
    <Rect x={12} y={60} width={336} height={18} color={5} opacity={0.14}/>
    <Rect x={12+aS*14} y={12} width={a1*14} height={18} color={1}/>
    <Rect x={12} y={12} width={a2*14} height={18} color={1}/>
    <Rect x={12+bS*14} y={36} width={b1*14} height={18} color={2}/>
    <Rect x={12} y={36} width={b2*14} height={18} color={2}/>
    <Rect x={12+cS*14} y={60} width={c1*14} height={18} color={3}/>
    <Rect x={12} y={60} width={c2*14} height={18} color={3}/>
    <Label x={12} y={96} text="00:00" color={5} size={10}/>
    <Label x={96} y={96} text="06:00" color={5} size={10}/>
    <Label x={180} y={96} text="12:00" color={5} size={10}/>
    <Label x={264} y={96} text="18:00" color={5} size={10}/>
    <Label x={348} y={96} text="24:00" color={5} size={10}/>
  </Diagram>
  <Table label={scheduleLabel} columns={scheduleColumns} rows={scheduleRows} active={overlapRow} filter/>
  <Fold label={tzFold}>
    <Text>{tzNote}</Text>
  </Fold>
</UI>
