<UI title={heading}>
  <Param name="heading" value="工作历史分布"/>
  <Param name="periodBadge" value="统计周期：近 7 天"/>
  <Param name="reworkSuffix" value=" 返工"/>
  <Param name="totalHours" value={24}/>
  <Param name="buildHours" value={9.5}/>
  <Param name="verifyHours" value={5.5}/>
  <Param name="reviewHours" value={3.8}/>
  <Param name="reworkHours" value={5.2}/>
  <Param name="coveragePct" value={78}/>
  <Param name="totalLabel" value="已记录工时"/>
  <Param name="coverageLabel" value="一次通过覆盖"/>
  <Param name="reworkMetricLabel" value="返工耗时"/>
  <Param name="reworkShareLabel" value="返工占比"/>
  <Param name="buildLabel" value="功能实现与修改"/>
  <Param name="verifyLabel" value="测试与回归验证"/>
  <Param name="reviewLabel" value="评审与协作对齐"/>
  <Param name="reworkLabel" value="返工与重试"/>
  <Param name="historyLabel" value="按时段、活动、覆盖率与返工明细"/>
  <Param name="historyColumns" value="时段与耗时|活动与说明"/>
  <Param name="historyRows" value="周一至周二 · 9.5 小时|开发 · 3/3 模块，首轮无返工;周三 · 5.5 小时|测试验证 · 窄屏与暗色，查出 2 缺陷;周四 · 3.8 小时|评审对齐 · 2 份方案，不含等待;周五 · 5.2 小时|返工重试 · 复测 2 缺陷，口径漂移;全周 · 未知|离线核对 · 无时间戳，不并入总计"/>
  <Param name="reworkRow" value={4}/>
  <Param name="methodFold" value="展开：覆盖与返工统计口径"/>
  <Param name="methodNote" value="总工时按四类实测活动相加，不把无时间戳的离线排查估算并入总计；区分正常验证迭代与因口径冲突导致的返工。"/>
  <Let name="sumHours" value={buildHours+verifyHours+reviewHours+reworkHours}/>
  <Let name="reworkPct" value={sumHours>0?round(100*reworkHours/sumHours):0}/>
  <Row>
    <Icon name="clock" color={1}/>
    <Badge color={1}>{periodBadge}</Badge>
    <Badge color={2}>{reworkPct+"%"+reworkSuffix}</Badge>
  </Row>
  <Grid>
    <Metric label={totalLabel} value={sumHours} unit=" h" color={1}/>
    <Metric label={coverageLabel} value={coveragePct} unit="%" color={5}/>
    <Metric label={reworkMetricLabel} value={reworkHours} unit=" h" color={2}/>
    <Metric label={reworkShareLabel} value={reworkPct} unit="%" color={4}/>
  </Grid>
  <Band label={buildLabel} value={buildHours} max={totalHours} unit=" h" color={1} inline slim percent/>
  <Band label={verifyLabel} value={verifyHours} max={totalHours} unit=" h" color={5} inline slim percent/>
  <Band label={reviewLabel} value={reviewHours} max={totalHours} unit=" h" color={3} inline slim percent/>
  <Band label={reworkLabel} value={reworkHours} max={totalHours} unit=" h" color={2} inline slim percent/>
  <Table label={historyLabel} columns={historyColumns} rows={historyRows} active={reworkRow} filter/>
  <Fold label={methodFold}>
    <Text>{methodNote}</Text>
  </Fold>
</UI>
