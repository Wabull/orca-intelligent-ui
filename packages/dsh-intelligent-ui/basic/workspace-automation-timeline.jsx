<UI title={heading}>
  <Param name="heading" value="自动化排程时间轴"/>
  <Param name="tzBadge" value="基准时区：未知"/>
  <Param name="overlapPrefix" value="实测轨道 "/>
  <Param name="overlapSuffix" value=" 重叠"/>
  <Param name="noOverlapText" value="无重叠"/>
  <Param name="missingText" value="未知"/>
  <Param name="absentText" value="无任务"/>
  <Param name="jobALabel" value="任务 A"/>
  <Param name="jobAStart" value={-1}/>
  <Param name="jobADur" value={-1}/>
  <Param name="jobBLabel" value="任务 B"/>
  <Param name="jobBStart" value={-1}/>
  <Param name="jobBDur" value={-1}/>
  <Param name="jobCLabel" value="任务 C"/>
  <Param name="jobCStart" value={-1}/>
  <Param name="jobCDur" value={-1}/>
  <Param name="hourUnit" value=" 小时"/>
  <Param name="kIdle" value="空闲时段"/>
  <Param name="timelineLabel" value="24 小时排程轨道（按 1 秒精度归一化并采用半开右边界；区分实测、无任务与未知轨道，跨午夜折返）"/>
  <Param name="showSchedule" value={0}/>
  <Param name="scheduleColumns" value="任务|窗口与重叠|上次与下次"/>
  <Param name="scheduleRows" value="未提供排程|未知|未知"/>
  <Param name="tzFold" value="展开：轨道口径、1 秒精度边界与重叠说明"/>
  <Param name="tzNote" value="时间轴与重叠徽章仅统计上方已实测轨道（表格中额外任务不计入此重叠）；实测排程按 1 秒精度归一化为 [起, 止) 半开区间（首尾相接不计重叠，≥1 秒正重叠保留并去重），显式空槽位（-2）标为无任务，未实测轨道（-1）标为未知且不显示为空闲，跨午夜任务自动折返。"/>
  <Let name="isAbsA" value={jobAStart===-2?1:0}/>
  <Let name="isAbsB" value={jobBStart===-2?1:0}/>
  <Let name="isAbsC" value={jobCStart===-2?1:0}/>
  <Let name="hasA" value={jobAStart>=0&&jobAStart<=24&&jobADur>=0&&jobADur<=24?1:0}/>
  <Let name="hasB" value={jobBStart>=0&&jobBStart<=24&&jobBDur>=0&&jobBDur<=24?1:0}/>
  <Let name="hasC" value={jobCStart>=0&&jobCStart<=24&&jobCDur>=0&&jobCDur<=24?1:0}/>
  <Let name="isUnkA" value={hasA===0&&isAbsA===0?1:0}/>
  <Let name="isUnkB" value={hasB===0&&isAbsB===0?1:0}/>
  <Let name="isUnkC" value={hasC===0&&isAbsC===0?1:0}/>
  <Let name="knownLanes" value={hasA+hasB+hasC}/>
  <Let name="unknownLanes" value={isUnkA+isUnkB+isUnkC}/>
  <Let name="allLanes" value={knownLanes===3?1:0}/>
  <Let name="noUnknowns" value={unknownLanes===0?1:0}/>
  <Let name="anyLane" value={knownLanes>0?1:0}/>
  <Let name="aS" value={hasA?round(jobAStart*3600)%86400:0}/>
  <Let name="aD" value={hasA?min(86400,max(0,round(jobADur*3600))):0}/>
  <Let name="a1" value={min(aD,86400-aS)}/>
  <Let name="a2" value={max(0,aD-a1)}/>
  <Let name="bS" value={hasB?round(jobBStart*3600)%86400:0}/>
  <Let name="bD" value={hasB?min(86400,max(0,round(jobBDur*3600))):0}/>
  <Let name="b1" value={min(bD,86400-bS)}/>
  <Let name="b2" value={max(0,bD-b1)}/>
  <Let name="cS" value={hasC?round(jobCStart*3600)%86400:0}/>
  <Let name="cD" value={hasC?min(86400,max(0,round(jobCDur*3600))):0}/>
  <Let name="c1" value={min(cD,86400-cS)}/>
  <Let name="c2" value={max(0,cD-c1)}/>
  <Let name="ovAB" value={hasA&&hasB?max(0,min(aS+a1,bS+b1)-max(aS,bS))+max(0,min(aS+a1,b2)-aS)+max(0,min(a2,bS+b1)-bS)+min(a2,b2):0}/>
  <Let name="ovAC" value={hasA&&hasC?max(0,min(aS+a1,cS+c1)-max(aS,cS))+max(0,min(aS+a1,c2)-aS)+max(0,min(a2,cS+c1)-cS)+min(a2,c2):0}/>
  <Let name="ovBC" value={hasB&&hasC?max(0,min(bS+b1,cS+c1)-max(bS,cS))+max(0,min(bS+b1,c2)-bS)+max(0,min(b2,cS+c1)-cS)+min(b2,c2):0}/>
  <Let name="ovABC" value={allLanes?max(0,min(aS+a1,min(bS+b1,cS+c1))-max(aS,max(bS,cS)))+max(0,min(aS+a1,min(bS+b1,c2))-max(aS,bS))+max(0,min(aS+a1,min(b2,cS+c1))-max(aS,cS))+max(0,min(aS+a1,min(b2,c2))-aS)+max(0,min(a2,min(bS+b1,cS+c1))-max(bS,cS))+max(0,min(a2,min(bS+b1,c2))-bS)+max(0,min(a2,min(b2,cS+c1))-cS)+min(a2,min(b2,c2)):0}/>
  <Let name="overlapSec" value={ovAB+ovAC+ovBC-2*ovABC}/>
  <Let name="roundedOverlap" value={round(100*overlapSec/3600)/100}/>
  <Let name="hasCollision" value={overlapSec>0?1:0}/>
  <Row>
    <Icon name="clock" color={3}/>
    <Badge color={1}>{tzBadge}</Badge>
    <Badge color={hasCollision?4:(noUnknowns?1:4)}>{hasCollision?overlapPrefix+knownLanes+": "+(roundedOverlap>0?roundedOverlap:"<0.01")+hourUnit+overlapSuffix:(noUnknowns?overlapPrefix+knownLanes+": "+noOverlapText:overlapPrefix+knownLanes+": "+missingText)}</Badge>
    <Show when={unknownLanes>0}>
      <Badge color={4}>{unknownLanes+" / 3 "+missingText}</Badge>
    </Show>
  </Row>
  <Show when={allLanes>0}>
    <Legend>
      <Key color={1} label={jobALabel}/>
      <Key color={2} label={jobBLabel}/>
      <Key color={3} label={jobCLabel}/>
      <Key mark="empty" label={kIdle}/>
    </Legend>
  </Show>
  <Show when={anyLane>0&&allLanes===0}>
    <Row>
      <Badge color={hasA?1:(isAbsA?5:4)}>{hasA?jobALabel:(isAbsA?jobALabel+": "+absentText:jobALabel+": "+missingText)}</Badge>
      <Badge color={hasB?2:(isAbsB?5:4)}>{hasB?jobBLabel:(isAbsB?jobBLabel+": "+absentText:jobBLabel+": "+missingText)}</Badge>
      <Badge color={hasC?3:(isAbsC?5:4)}>{hasC?jobCLabel:(isAbsC?jobCLabel+": "+absentText:jobCLabel+": "+missingText)}</Badge>
    </Row>
    <Legend>
      <Key mark="empty" label={kIdle}/>
    </Legend>
  </Show>
  <Show when={anyLane>0}>
    <Diagram width={360} height={106} label={timelineLabel}>
      <Line x1={12} y1={8} x2={12} y2={82} color={5} opacity={0.22} stroke={1}/>
      <Line x1={96} y1={8} x2={96} y2={82} color={5} opacity={0.22} stroke={1}/>
      <Line x1={180} y1={8} x2={180} y2={82} color={5} opacity={0.22} stroke={1}/>
      <Line x1={264} y1={8} x2={264} y2={82} color={5} opacity={0.22} stroke={1}/>
      <Line x1={348} y1={8} x2={348} y2={82} color={5} opacity={0.22} stroke={1}/>
      <Rect x={12} y={12} width={hasA?336:0} height={18} color={5} opacity={0.14}/>
      <Rect x={12} y={36} width={hasB?336:0} height={18} color={5} opacity={0.14}/>
      <Rect x={12} y={60} width={hasC?336:0} height={18} color={5} opacity={0.14}/>
      <Rect x={12+aS*336/86400} y={12} width={a1*336/86400} height={18} color={1}/>
      <Rect x={12} y={12} width={a2*336/86400} height={18} color={1}/>
      <Rect x={12+bS*336/86400} y={36} width={b1*336/86400} height={18} color={2}/>
      <Rect x={12} y={36} width={b2*336/86400} height={18} color={2}/>
      <Rect x={12+cS*336/86400} y={60} width={c1*336/86400} height={18} color={3}/>
      <Rect x={12} y={60} width={c2*336/86400} height={18} color={3}/>
      <Label x={180} y={24} text={hasA?"":(isAbsA?jobALabel+": "+absentText:jobALabel+": "+missingText)} color={isAbsA?5:4} size={10}/>
      <Label x={180} y={48} text={hasB?"":(isAbsB?jobBLabel+": "+absentText:jobBLabel+": "+missingText)} color={isAbsB?5:4} size={10}/>
      <Label x={180} y={72} text={hasC?"":(isAbsC?jobCLabel+": "+absentText:jobCLabel+": "+missingText)} color={isAbsC?5:4} size={10}/>
      <Label x={12} y={96} text="00:00" color={5} size={10}/>
      <Label x={96} y={96} text="06:00" color={5} size={10}/>
      <Label x={180} y={96} text="12:00" color={5} size={10}/>
      <Label x={264} y={96} text="18:00" color={5} size={10}/>
      <Label x={348} y={96} text="24:00" color={5} size={10}/>
    </Diagram>
  </Show>
  <Show when={anyLane===0}>
    <Box>
      <Text>{tzNote}</Text>
    </Box>
  </Show>
  <Show when={showSchedule>0}>
    <Table label={heading} columns={scheduleColumns} rows={scheduleRows} filter/>
  </Show>
  <Fold label={tzFold}>
    <Text>{tzNote}</Text>
  </Fold>
</UI>
