<UI title="区间关系">
  <Param name="width" value={4}/>
  <Param name="step" value={2}/>
  <Param name="unit" value="块"/>
  <State name="shift" initial={step}/>
  <Let name="shared" value={max(0,width-shift)}/>
  <Let name="gap" value={max(0,shift-width)}/>
  <Legend><Key color={1} label="首次覆盖"/><Key color={2} label="移动后覆盖"/><Key mark="empty" label="本行未覆盖"/></Legend>
  <Band label="第一次" value={width} cells={12} max={12} unit={unit}/>
  <Band label="第二次" value={width} cells={12} max={12} unit={unit} bind="shift" color={2}/>
  <Slider label="移动步长" bind="shift" min={0} max={12-width} unit={unit}/>
  <Text>每格代表 1 {unit}。{shift===width?"两次刚好衔接":shift<width?"重复覆盖 ":"中间漏掉 "}{shift===width?"":shared+gap}{shift===width?"":unit}。</Text>
</UI>
