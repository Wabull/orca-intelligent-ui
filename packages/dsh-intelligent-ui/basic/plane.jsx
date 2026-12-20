<UI title="二维选取">
  <Param name="horizontal" value={30}/>
  <Param name="vertical" value={70}/>
  <State name="a" initial={horizontal}/>
  <State name="b" initial={vertical}/>
  <Plane bindX="a" bindY="b" label="横轴向右、纵轴向上增加。拖动圆点选取坐标，色块标出从原点到该点的范围。"/>
  <Slider label="横坐标" bind="a" min={0} max={100}/>
  <Slider label="纵坐标" bind="b" min={0} max={100}/>
</UI>
