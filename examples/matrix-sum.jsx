<UI title="分层与组合">
  <Box>
    <Row>
      <Use id="matrix" caption="整体" pattern="1111|1111|1111|1111" depth={4}/>
      <Heading>=</Heading>
      <Matrix label="分量一" pattern="0230|1204|1034|0230"/>
      <Heading>+</Heading>
      <Matrix label="分量二" pattern="1204|1034|0230|1204"/>
    </Row>
    <Legend><Key color={1} label="第一列"/><Key color={2} label="第二列"/><Key color={3} label="第三列"/><Key color={4} label="第四列"/><Key mark="empty" label="未选中"/></Legend>
    <Note>左侧叠层表示多层结构，右侧按列标色。等号与加号仅示意分解形式，省略其他分量。</Note>
  </Box>
</UI>
