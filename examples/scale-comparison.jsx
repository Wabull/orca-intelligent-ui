<UI title="三种比较尺度">
  <Box>
    <Heading>数量对比</Heading>
    <Grid><Metric label="总计" value={126}/><Metric label="最大一组" value={72}/></Grid>
    <Band label="第一组" value={72} max={72} color={5} inline/>
    <Band label="第二组" value={42} max={72} color={5} inline/>
    <Band label="第三组" value={12} max={72} color={5} inline/>
    <Note>以最大一组为满条，条长表示数量。</Note>
  </Box>
  <Stack>
    <Heading>连续评分</Heading>
    <Use id="progress" caption="可读性" amount={4.5} total={5}/>
    <Note>实色长度代表评分，允许半分。</Note>
  </Stack>
  <Stack>
    <Heading>分段等级</Heading>
    <Band label="优先级" value={4} max={5} cells={5} rating="高" slim/>
    <Note>从左向右每段代表一级，当前为第四级。</Note>
  </Stack>
</UI>
