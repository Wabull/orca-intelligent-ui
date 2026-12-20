<UI title="滑窗重叠与间隙">
  <Param name="width" value={4}/>
  <Param name="step" value={2}/>
  <Param name="unit" value="块"/>
  <State name="shift" initial={step}/>
  <Let name="shared" value={max(0,width-shift)}/>
  <Let name="gap" value={max(0,shift-width)}/>
  <Diagram label="实色格表示本次覆盖，浅色格表示未覆盖。↕ 为两次重叠，× 为中间漏掉的位置。横向拖动调整步长。" width={360} height={112} bindX="shift">
    <Label x={29} y={39} text="第一次" size={12}/>
    <Label x={29} y={81} text="第二次" size={12}/>
    <Label repeat={12} x={71+25*i} y={10} text={i+1} size={11}/>
    <Rect repeat={12} x={60+25*i} y={26} width={22} height={26} color={1} opacity={0.1}/>
    <Rect repeat={12} x={60+25*i} y={68} width={22} height={26} color={2} opacity={0.1}/>
    <Rect repeat={width} x={60+25*i} y={26} width={22} height={26} color={1}/>
    <Rect repeat={width} x={60+25*(i+shift)} y={68} width={22} height={26} color={2}/>
    <Rect repeat={12} x={60+25*i} y={52} width={22} height={16} color={3} opacity={i>=shift && i<width?0.35:0}/>
    <Label repeat={12} x={71+25*i} y={60} text={i>=shift && i<width?"↕":i>=width && i<shift?"×":""} size={13}/>
  </Diagram>
  <Slider label="移动步长" bind="shift" min={0} max={12-width} unit={unit}/>
  <Text>每次选 {width} {unit}，{shift===width?"两次刚好衔接":shift<width?"重复覆盖 ":"中间漏掉 "}{shift===width?"":shared+gap}{shift===width?"":unit}。</Text>
</UI>
