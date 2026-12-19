<UI title="改变系数，抛物线会怎么变？" source="实线随 a 变化 · 虚线是 y = x²。点按图中任意位置可读数。">
  <State name="a" initial={1.5}/>
  <State name="t" initial={2}/>
  <Let name="y" value={a*t*t}/>
  <Grid>
    <Metric label="当前位置 x" value={t}/>
    <Metric label="函数值 y" value={y}/>
    <Metric label="切线斜率" value={2*a*t}/>
  </Grid>
  <Plot xMin={-3} xMax={3} yMin={-10} yMax={10} xLabel="x" yLabel="y" bind="t">
    <Curve label="当前曲线" y={a*x**2}/>
    <Curve label="基准" y={x*x}/>
  </Plot>
  <Slider label="系数 a" bind="a" min={-3} max={3} step={0.01}/>
  <Slider label="取点 x" bind="t" min={-3} max={3} step={0.05}/>
  <Box>
    <Math>y = {a} × <Sup><Term>({t})</Term><Term>2</Term></Sup> = {y}</Math>
    <Text>{a===0 ? '此时整条曲线落在 x 轴上。' : a>0 ? '开口向上。' : '开口向下。'}{abs(y)>10 ? '当前取点超出纵轴范围，读数仍有效。' : ''}</Text>
  </Box>
  <Grid><Button label="翻转开口" bind="a" value={-a}/><Reset/></Grid>
</UI>
