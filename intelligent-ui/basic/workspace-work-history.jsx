<UI title={heading}>
  <Param name="heading" value="工作历史分布"/>
  <Param name="periodBadge" value="统计周期：未知"/>
  <Param name="reworkSuffix" value=" 返工"/>
  <Param name="missingText" value="未知"/>
  <Param name="buildHours" value={-1}/>
  <Param name="verifyHours" value={-1}/>
  <Param name="reviewHours" value={-1}/>
  <Param name="reworkHours" value={-1}/>
  <Param name="coveragePct" value={-1}/>
  <Param name="totalLabel" value="已记录工时"/>
  <Param name="coverageLabel" value="一次通过覆盖"/>
  <Param name="reworkMetricLabel" value="返工耗时"/>
  <Param name="reworkShareLabel" value="返工占比"/>
  <Param name="buildLabel" value="功能实现与修改"/>
  <Param name="verifyLabel" value="测试与回归验证"/>
  <Param name="reviewLabel" value="评审与协作对齐"/>
  <Param name="reworkLabel" value="返工与重试"/>
  <Param name="showHistory" value={0}/>
  <Param name="historyColumns" value="时段与耗时|活动与说明"/>
  <Param name="historyRows" value="时段 · 未知|未提供活动明细"/>
  <Param name="reworkRow" value={0}/>
  <Param name="methodFold" value="展开：覆盖与返工统计口径"/>
  <Param name="methodNote" value="各占比按未舍入的四类实测工时总和计算，仅在展示总工时时保留两位小数；无时间戳的离线排查保持未知，不并入总计。"/>
  <Let name="hasBuild" value={buildHours>=0?1:0}/>
  <Let name="hasVerify" value={verifyHours>=0?1:0}/>
  <Let name="hasReview" value={reviewHours>=0?1:0}/>
  <Let name="hasRework" value={reworkHours>=0?1:0}/>
  <Let name="allHours" value={hasBuild&&hasVerify&&hasReview&&hasRework?1:0}/>
  <Let name="rawSum" value={allHours?buildHours+verifyHours+reviewHours+reworkHours:0}/>
  <Let name="displaySum" value={round(100*rawSum)/100}/>
  <Let name="safeDenom" value={rawSum>0?rawSum:1}/>
  <Let name="buildPct" value={allHours&&rawSum>0?round(1000*buildHours/safeDenom)/10:0}/>
  <Let name="verifyPct" value={allHours&&rawSum>0?round(1000*verifyHours/safeDenom)/10:0}/>
  <Let name="reviewPct" value={allHours&&rawSum>0?round(1000*reviewHours/safeDenom)/10:0}/>
  <Let name="reworkBarPct" value={allHours&&rawSum>0?round(1000*reworkHours/safeDenom)/10:0}/>
  <Let name="reworkPct" value={allHours&&rawSum>0?round(100*reworkHours/safeDenom):0}/>
  <Let name="hasCoverage" value={coveragePct>=0&&coveragePct<=100?1:0}/>
  <Row>
    <Icon name="clock" color={1}/>
    <Badge color={1}>{periodBadge}</Badge>
    <Badge color={allHours?2:4}>{allHours?reworkPct+"%"+reworkSuffix:reworkShareLabel+": "+missingText}</Badge>
  </Row>
  <Grid>
    <Metric label={totalLabel} value={allHours?displaySum+" h":missingText} color={allHours?1:4}/>
    <Metric label={coverageLabel} value={hasCoverage?coveragePct+"%":missingText} color={hasCoverage?5:4}/>
    <Metric label={reworkMetricLabel} value={hasRework?(round(100*reworkHours)/100)+" h":missingText} color={hasRework?2:4}/>
    <Metric label={reworkShareLabel} value={allHours?reworkPct+"%":missingText} color={4}/>
  </Grid>
  <Show when={allHours>0}>
    <Band label={buildLabel} value={buildPct} max={100} unit="%" color={1} inline slim/>
    <Band label={verifyLabel} value={verifyPct} max={100} unit="%" color={5} inline slim/>
    <Band label={reviewLabel} value={reviewPct} max={100} unit="%" color={3} inline slim/>
    <Band label={reworkLabel} value={reworkBarPct} max={100} unit="%" color={2} inline slim/>
  </Show>
  <Show when={allHours===0}>
    <Box>
      <Text>{methodNote}</Text>
    </Box>
  </Show>
  <Show when={showHistory>0}>
    <Table label={heading} columns={historyColumns} rows={historyRows} active={reworkRow} filter/>
  </Show>
  <Fold label={methodFold}>
    <Text>{methodNote}</Text>
  </Fold>
</UI>
