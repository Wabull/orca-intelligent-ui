<UI title="圆周运动为什么能画出正弦波？" source="示意图 · 半径为 1。拖动角度，或点播放观察一整圈。">
  <State name="angle" initial={45}/>
  <State name="mode" initial={0}/>
  <Let name="r" value={angle*pi/180}/>
  <Let name="v" value={mode===0?sin(r):cos(r)}/>
  <Let name="px" value={108+78*cos(r)}/>
  <Let name="py" value={106-78*sin(r)}/>
  <Let name="tx" value={238+330*angle/360}/>
  <Let name="ty" value={106-78*v}/>
  <Choice label="投影方式" bind="mode" options="看高度 · sin|看横坐标 · cos"/>
  <Legend><Key mark="dot" color={2} label="圆周上的点"/><Key mark="line" color={1} label="投影值与波形"/></Legend>
  <Diagram label="左侧粗线是坐标轴上的投影。右侧竖线标出当前角度，实色曲线表示已经走过的部分，浅色曲线补全一个周期。" width={600} height={228}>
    <Line x1={15} y1={106} x2={200} y2={106} opacity={0.3}/>
    <Line x1={108} y1={15} x2={108} y2={197} opacity={0.3}/>
    <Trace x={108+78*cos(2*pi*x)} y={106-78*sin(2*pi*x)} stroke={2} opacity={0.4}/>
    <Trace x={108+26*cos(r*x)} y={106-26*sin(r*x)} stroke={3} color={2}/>
    <Line x1={108} y1={106} x2={px} y2={py} stroke={3} color={2}/>
    <Line x1={px} y1={py} x2={mode===0?108:px} y2={mode===0?py:106} opacity={0.55} stroke={2}/>
    <Line x1={108} y1={106} x2={mode===0?108:px} y2={mode===0?py:106} color={1} stroke={5}/>
    <Dot x={108} y={106} r={4}/>
    <Line x1={238} y1={28} x2={568} y2={28} opacity={0.15}/>
    <Line x1={238} y1={184} x2={568} y2={184} opacity={0.15}/>
    <Line x1={238} y1={106} x2={568} y2={106} opacity={0.4}/>
    <Line x1={238} y1={28} x2={238} y2={184} opacity={0.4}/>
    <Line x1={tx} y1={28} x2={tx} y2={184} opacity={0.45}/>
    <Trace x={238+330*x} y={106-78*(mode===0?sin(x*2*pi):cos(x*2*pi))} stroke={3} color={1} opacity={0.25}/>
    <Trace x={238+(tx-238)*x} y={106-78*(mode===0?sin(x*r):cos(x*r))} stroke={4} color={1}/>
    <Line x1={px} y1={py} x2={tx} y2={ty} color={1} stroke={2} opacity={mode===0?0.55:0}/>
    <Dot x={px} y={py} color={2} r={7}/>
    <Dot x={tx} y={ty} color={1} r={7}/>
    <Label x={218} y={28} text="1" size={18}/>
    <Label x={218} y={184} text="−1" size={18}/>
    <Label x={108} y={212} text="单位圆" size={19}/>
    <Label x={238} y={212} text="0°" size={18}/>
    <Label x={403} y={212} text="180°" size={18}/>
    <Label x={568} y={212} text="360°" size={18}/>
  </Diagram>
  <Slider label="旋转角度" bind="angle" min={0} max={360} step={1} unit="°" play/>
  <Box>
    <Math>{mode===0?'sin':'cos'}({angle}°) ≈ {round(v*1000)/1000}</Math>
    <Text>{mode===0?'右图把圆上动点的高度按角度依次画出来。':'把横坐标当成右图的高度，就得到余弦波。'}{abs(v)<0.00001?'此处波形经过零点。':v>0?'此时波形在零线上方。':'此时波形在零线下方。'}</Text>
  </Box>
  <Grid><Button label="转过 90°" bind="angle" value={(angle+90)%360}/><Reset/></Grid>
</UI>
