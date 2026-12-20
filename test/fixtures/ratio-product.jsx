<UI title="矩形面积随两边如何改变">
  <Param name="start" value={60}/>
  <State name="a" initial={start}/>
  <State name="b" initial={40}/>
  <Diagram label="色块表示已选面积，竖线每隔总宽的 10% 画一条。拖动圆点改变宽高。" width={320} height={140} bindX="a" bindY="b">
    <Rect x={0} y={140-b*1.4} width={3.2*a} height={1.4*b} color={2} opacity={0.25}/>
    <Line repeat={9} x1={32*(i+1)} x2={32*(i+1)} y1={0} y2={140} opacity={0.2}/>
    <Dot x={3.2*a} y={140-b*1.4} r={5} color={2}/>
  </Diagram>
  <Slider label="宽度占比" min={0} max={100} unit="%" bind="a"/>
  <Slider label="高度占比" min={0} max={100} unit="%" bind="b"/>
  <Metric label="面积占比" value={a*b/100} unit="%"/>
</UI>
