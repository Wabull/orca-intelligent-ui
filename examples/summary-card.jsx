<UI title="信息卡片">
  <Box>
    <Row><Use id="heading" caption="资料整理"/><Use id="badge" caption="已更新"/><Note>本周</Note></Row>
    <Grid>
      <Use id="metric" caption="收录条目" amount={128}/>
      <Metric label="校对完成" value={94} unit="%" color={1}/>
    </Grid>
    <Divider/>
    <Row><Use id="icon" symbol="desktop"/><Use id="entry" caption="本地浏览" body="在当前设备查看资料和备注。" hint="支持离线查看"/></Row>
    <Divider/>
    <Row><Icon name="cloud" color={5}/><Stack><Heading>共享目录</Heading><Note>团队工具 · 示例评分</Note><Stars label="便捷度" value={4.5}/><Text>将审核过的内容提供给其他成员。</Text></Stack></Row>
  </Box>
</UI>
