<UI title={heading}>
  <Param name="heading" value="完成证据链"/>
  <Param name="gapBadge" value="缺少真实用户验证"/>
  <Param name="completeBadge" value="4 项阶段均已证实"/>
  <Param name="verifiedSuffix" value=" 步已证实"/>
  <Param name="verifiedSteps" value={3}/>
  <Param name="progressLabel" value="已验证阶段"/>
  <Param name="stage1" value="已构建 · 产物摘要已核对"/>
  <Param name="stage2" value="测试通过 · 单元测试与回归检查为绿"/>
  <Param name="stage3" value="已部署 · 目标环境版本已更新"/>
  <Param name="stage4" value="真实用户确认 · 尚未在手机端打开导出文件"/>
  <Param name="evidenceLabel" value="各阶段承诺结果与现有证据"/>
  <Param name="evidenceColumns" value="阶段与承诺|当前证据|判定"/>
  <Param name="evidenceRows" value="构建 · 候选包|构建日志与校验和一致|已验证;测试 · 无回归|自动化套件全部通过|已验证;部署 · 可访问|版本回读与健康检查通过|已验证;用户验收 · 手机打开|尚无实测记录|缺失"/>
  <Param name="gapRow" value={4}/>
  <Param name="remainingFold" value="展开：剩余验收项（仅本地核对）"/>
  <Param name="remainingLabel" value="待补齐证据"/>
  <Param name="remainingItems" value="在目标设备打开导出文件|核对排版与关键数字无截断|记录实测时间与结论"/>
  <Param name="remainingChecked" value="none"/>
  <Param name="takeaway" value="先核对承诺的最终体验。发布包已经上线，但尚未有人在手机上打开导出的文件，这是唯一剩余的验证缺口。"/>
  <Row>
    <Icon name="check" color={4}/>
    <Badge color={4}>{verifiedSteps<4?gapBadge:completeBadge}</Badge>
    <Badge color={1}>{verifiedSteps+" / 4"+verifiedSuffix}</Badge>
  </Row>
  <Band label={progressLabel} value={verifiedSteps} max={4} cells={4} color={1} percent/>
  <Steps done={verifiedSteps}>
    <Text>{stage1}</Text>
    <Text>{stage2}</Text>
    <Text>{stage3}</Text>
    <Text>{stage4}</Text>
  </Steps>
  <Table label={evidenceLabel} columns={evidenceColumns} rows={evidenceRows} active={gapRow}/>
  <Fold label={remainingFold}>
    <Checklist label={remainingLabel} items={remainingItems} checked={remainingChecked}/>
  </Fold>
  <Text>{takeaway}</Text>
</UI>
