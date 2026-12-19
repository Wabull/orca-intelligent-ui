<UI title="太阳越低，影子为什么越长？">
  <State name="angle" initial={30}/>
  <Let name="a" value={angle*pi/180}/>
  <Let name="sx" value={137-103*cos(a)}/>
  <Let name="sy" value={117-103*sin(a)}/>
  <Let name="length" value={2*cos(a)/sin(a)}/>
  <Let name="tip" value={137+31*length}/>
  <Diagram label="上下拖动改变太阳高度，光线经过杆顶落到影子末端" width={340} height={208} bindY="angle">
    <Rect x={0} y={179} width={340} height={28} color={1} opacity={0.09}/>
    <Line x1={0} y1={179} x2={340} y2={179} opacity={0.35}/>
    <Trace x={137-103*cos((20+55*x)*pi/180)} y={117-103*sin((20+55*x)*pi/180)} color={2} opacity={0.3} stroke={1.5}/>
    <Line x1={sx} y1={sy} x2={tip} y2={179} color={2} stroke={2}/>
    <Dot x={sx} y={sy} r={20} opacity={0.12} color={2}/>
    <Line repeat={12} x1={sx+14*cos(i*pi/6)} y1={sy+14*sin(i*pi/6)} x2={sx+18*cos(i*pi/6)} y2={sy+18*sin(i*pi/6)} stroke={2} color={2}/>
    <Dot x={sx} y={sy} r={10} color={2}/>
    <Line x1={137} y1={179} x2={tip} y2={179} stroke={6} color={1}/>
    <Line x1={137} y1={117} x2={137} y2={179} stroke={5}/>
    <Dot x={137} y={117} r={4}/>
    <Dot x={tip} y={179} r={4} color={1}/>
    <Label x={102} y={149} text="杆高 2 m" size={12}/>
    <Label x={max(172,(137+tip)/2)} y={194} text="影子" size={12}/>
    <Label x={259} y={36} text="影长（米）" size={12} opacity={0.8}/>
    <Label x={259} y={62} text={round(100*length)/100} size={26} color={1}/>
  </Diagram>
  <Slider label="太阳高度角" bind="angle" min={20} max={75} unit="°" play/>
  <Text>阳光越斜，越过杆顶后就要走得越远才会碰到地面。</Text>
  <Grid><Button label="影长等于杆高" bind="angle" value={45}/><Reset/></Grid>
  <Fold label="影长怎么算？"><Math>影长 = 2 × cos({angle}°) / sin({angle}°)</Math><Text>假设地面水平、杆子直立，太阳光线平行。</Text></Fold>
</UI>
