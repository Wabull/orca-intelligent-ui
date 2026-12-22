<UI title={heading}>
  <Param name="heading" value="完成证据链"/>
  <Param name="gapBadge" value="存在未验证阶段"/>
  <Param name="completeBadge" value="4 项阶段均已证实"/>
  <Param name="verifiedSuffix" value=" 步已证实"/>
  <Param name="verifiedTag" value="✓ 已验证"/>
  <Param name="unverifiedTag" value="未验证"/>
  <Param name="missingText" value="未知"/>
  <Param name="progressLabel" value="已验证阶段"/>
  <Param name="stage1" value="构建阶段 · 尚未提供证据"/>
  <Param name="stage1Verified" value={-1}/>
  <Param name="stage2" value="测试阶段 · 尚未提供证据"/>
  <Param name="stage2Verified" value={-1}/>
  <Param name="stage3" value="部署阶段 · 尚未提供证据"/>
  <Param name="stage3Verified" value={-1}/>
  <Param name="stage4" value="真实用户确认 · 尚未提供证据"/>
  <Param name="stage4Verified" value={-1}/>
  <Param name="showEvidence" value={0}/>
  <Param name="evidenceLabel" value="各阶段承诺结果与现有证据"/>
  <Param name="evidenceColumns" value="阶段与承诺|当前证据|判定"/>
  <Param name="evidenceRows" value="构建|未知|未知;测试|未知|未知;部署|未知|未知;用户验收|未知|未知"/>
  <Param name="showChecklist" value={0}/>
  <Param name="remainingFold" value="展开：剩余验收项（仅本地核对）"/>
  <Param name="remainingItems" value="核对构建产物与校验和|确认自动化测试结果|在目标环境与真实设备上验收"/>
  <Param name="takeaway" value="构建、测试与部署均不等于真实用户验收；未提供回执的阶段保持未知。"/>
  <Let name="k1" value={stage1Verified===0||stage1Verified===1?1:0}/>
  <Let name="k2" value={stage2Verified===0||stage2Verified===1?1:0}/>
  <Let name="k3" value={stage3Verified===0||stage3Verified===1?1:0}/>
  <Let name="k4" value={stage4Verified===0||stage4Verified===1?1:0}/>
  <Let name="s1" value={stage1Verified===1?1:0}/>
  <Let name="s2" value={stage2Verified===1?1:0}/>
  <Let name="s3" value={stage3Verified===1?1:0}/>
  <Let name="s4" value={stage4Verified===1?1:0}/>
  <Let name="knownStages" value={k1+k2+k3+k4}/>
  <Let name="verifiedSteps" value={s1+s2+s3+s4}/>
  <Row>
    <Icon name="check" color={knownStages===4&&verifiedSteps===4?1:4}/>
    <Badge color={knownStages===4?(verifiedSteps<4?4:1):4}>{knownStages===4?(verifiedSteps<4?gapBadge:completeBadge):missingText}</Badge>
    <Show when={knownStages===4}>
      <Badge color={1}>{verifiedSteps+" / 4"+verifiedSuffix}</Badge>
    </Show>
    <Show when={knownStages>0&&knownStages<4}>
      <Badge color={4}>{verifiedSteps+" / 4"+verifiedSuffix+" · "+(4-knownStages)+" "+missingText}</Badge>
    </Show>
  </Row>
  <Show when={knownStages===4}>
    <Band label={progressLabel} value={verifiedSteps} max={4} cells={4} color={1} inline percent/>
  </Show>
  <Steps>
    <Row>
      <Badge color={s1?1:(k1?4:5)}>{s1?verifiedTag:(k1?unverifiedTag:missingText)}</Badge>
      <Text>{stage1}</Text>
    </Row>
    <Row>
      <Badge color={s2?1:(k2?4:5)}>{s2?verifiedTag:(k2?unverifiedTag:missingText)}</Badge>
      <Text>{stage2}</Text>
    </Row>
    <Row>
      <Badge color={s3?1:(k3?4:5)}>{s3?verifiedTag:(k3?unverifiedTag:missingText)}</Badge>
      <Text>{stage3}</Text>
    </Row>
    <Row>
      <Badge color={s4?1:(k4?4:5)}>{s4?verifiedTag:(k4?unverifiedTag:missingText)}</Badge>
      <Text>{stage4}</Text>
    </Row>
  </Steps>
  <Show when={showEvidence>0}>
    <Table label={evidenceLabel} columns={evidenceColumns} rows={evidenceRows}/>
  </Show>
  <Show when={showChecklist>0}>
    <Fold label={remainingFold}>
      <Checklist label={remainingFold} items={remainingItems} checked="none"/>
    </Fold>
  </Show>
  <Text>{takeaway}</Text>
</UI>
