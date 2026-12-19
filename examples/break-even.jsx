<UI title="按次付费还是办月卡？" source="示例价格 · 月卡不限次，每月最多比较 12 次。">
  <State name="price" initial={30}/>
  <State name="pass" initial={180}/>
  <State name="visits" initial={7}/>
  <Let name="saving" value={price*visits-pass}/>
  <Grid>
    <Metric label="按次付费" value={price*visits} unit=" 元"/>
    <Metric label="月卡" value={pass} unit=" 元"/>
  </Grid>
  <Plot xMin={0} xMax={12} yMin={0} yMax={600} xLabel="每月到店次数" yLabel="总费用（元）" bind="visits">
    <Curve label="按次" y={price*x}/>
    <Curve label="包月" y={pass}/>
  </Plot>
  <Slider label="每月到店" bind="visits" min={0} max={12} unit=" 次"/>
  <Grid>
    <Slider label="单次" bind="price" min={10} max={50} unit=" 元"/>
    <Slider label="月卡" bind="pass" min={100} max={300} step={5} unit=" 元"/>
  </Grid>
  <Box>
    <Text>{saving===0?'两者持平。':saving>0?'月卡更划算。':'按次更划算。'}本月相差 {abs(saving)} 元。月卡从第 {floor(pass/price)+1} 次开始省钱。</Text>
    <Math>持平次数 = <Frac><Term>{pass}</Term><Term>{price}</Term></Frac> ≈ {round(100*pass/price)/100}</Math>
  </Box>
  <Reset/>
</UI>
