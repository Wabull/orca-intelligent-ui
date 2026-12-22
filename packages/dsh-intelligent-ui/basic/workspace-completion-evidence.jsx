<UI title={heading}>
  <Param name="heading" value="完成证据链"/>
  <Param name="gapBadge" value="缺少真实用户验证"/>
  <Param name="completeBadge" value="4 项阶段均已证实"/>
  <Param name="verifiedSuffix" value=" 步已证实"/>
  <Param name="verifiedTag" value="✓ 已验证"/>
  <Param name="unverifiedTag" value="未验证"/>
  <Param name="progressLabel" value="已验证阶段"/>
  <Param name="stage1" value="已构建 · 产物摘要已核对"/>
  <Param name="stage1Verified" value={1}/>
  <Param name="stage2" value="测试通过 · 单元测试与回归检查为绿"/>
  <Param name="stage2Verified" value={1}/>
  <Param name="stage3" value="已部署 · 目标环境版本已更新"/>
  <Param name="stage3Verified" value={1}/>
  <Param name="stage4" value="真实用户确认 · 尚未在手机端打开导出文件"/>
  <Param name="stage4Verified" value={0}/>
  <Param name="evidenceLabel" value="各阶段承诺结果与现有证据"/>
  <Param name="evidenceColumns" value="阶段与承诺|当前证据|判定"/>
  <Param name="evidenceRows" value="构建 · 候选包|构建日志与校验和一致|已验证;测试 · 无回归|自动化套件全部通过|已验证;部署 · 可访问|版本回读与健康检查通过|已验证;用户验收 · 手机打开|尚无实测记录|缺失"/>
  <Param name="gapRow" value={4}/>
  <Param name="remainingFold" value="展开：剩余验收项（仅本地核对）"/>
  <Param name="remainingLabel" value="待补齐证据"/>
  <Param name="remainingItems" value="在目标设备打开导出文件|核对排版与关键数字无截断|记录实测时间与结论"/>
  <Param name="remainingChecked" value="none"/>
  <Param name="takeaway" value="先核对承诺的最终体验。发布包已经上线，但尚未有人在手机上打开导出的文件，这是唯一剩余的验证缺口。"/>
  <Let name="s1" value={stage1Verified>0?1:0}/>
  <Let name="s2" value={stage2Verified>0?1:0}/>
  <Let name="s3" value={stage3Verified>0?1:0}/>
  <Let name="s4" value={stage4Verified>0?1:0}/>
  <Let name="verifiedSteps" value={s1+s2+s3+s4}/>
  <Row>
    <Icon name="check" color={verifiedSteps<4?4:1}/>
    <Badge color={verifiedSteps<4?4:1}>{verifiedSteps<4?gapBadge:completeBadge}</Badge>
    <Badge color={1}>{verifiedSteps+" / 4"+verifiedSuffix}</Badge>
  </Row>
  <Band label={progressLabel} value={verifiedSteps} max={4} cells={4} color={1} percent/>
  <Steps>
    <Row>
      <Badge color={s1?1:4}>{s1?verifiedTag:unverifiedTag}</Badge>
      <Text>{stage1}</Text>
    </Row>
    <Row>
      <Badge color={s2?1:4}>{s2?verifiedTag:unverifiedTag}</Badge>
      <Text>{stage2}</Text>
    </Row>
    <Row>
      <Badge color={s3?1:4}>{s3?verifiedTag:unverifiedTag}</Badge>
      <Text>{stage3}</Text>
    </Row>
    <Row>
      <Badge color={s4?1:4}>{s4?verifiedTag:unverifiedTag}</Badge>
      <Text>{stage4}</Text>
    </Row>
  </Steps>
  <Table label={evidenceLabel} columns={evidenceColumns} rows={evidenceRows} active={gapRow}/>
  <Fold label={remainingFold}>
    <Checklist label={remainingLabel} items={remainingItems} checked={remainingChecked}/>
  </Fold>
  <Text>{takeaway}</Text>
</UI>
