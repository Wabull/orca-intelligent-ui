<UI title="比例乘积">
  <Param name="start" value={60}/>
  <State name="a" initial={start}/>
  <State name="b" initial={40}/>
  <Plane label="拖动圆点调整两个比例，色块占比为两者乘积。竖线间隔为总宽的 10%。" bindX="a" bindY="b" color={2}/>
  <Slider label="横向比例" min={0} max={100} unit="%" bind="a"/>
  <Slider label="纵向比例" min={0} max={100} unit="%" bind="b"/>
  <Metric label="乘积占比" value={a*b/100} unit="%"/>
</UI>
