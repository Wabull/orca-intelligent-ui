<UI title="三个窗内块读取了哪些窗外阶段？">
  <State name="focus" initial={0}/>
  <Choice label="按来源查看" bind="focus" options="全部 6 条|t+8|t+9|t+10"/>
  <Legend>
    <Key mark="line" color={1} label="t+8 读取 1 个阶段"/>
    <Key mark="line" color={2} label="t+9 读取 2 个阶段"/>
    <Key mark="line" color={3} label="t+10 读取 3 个阶段"/>
  </Legend>
  <Diagram label="从左往右读。每条弧线表示一次跨窗读取，线色对应左端的块。交叉处没有连接，选中来源后其余线变淡。" width={360} height={152}>
    <Arc repeat={3} from={8+i} to={11+i} rise={82} color={1+i} stroke={2.4} opacity={!focus || focus===i+1?1:0.08}/>
    <Arc repeat={2} from={9+i} to={11+i} rise={34} color={2+i} stroke={2.4} opacity={!focus || focus===i+2?1:0.08}/>
    <Arc from={10} to={11} rise={12} color={3} stroke={2.4} opacity={!focus || focus===3?1:0.08}/>
    <Rect repeat={6} x={5+60*i} y={92} width={50} height={30} color={i<3?i+1:5} opacity={0.12}/>
    <Dot repeat={6} anchor={8+i} x={30+60*i} y={92} r={3.5} color={i<3?i+1:5}/>
    <Label repeat={6} x={30+60*i} y={107} size={14} text={"t+"+(i+8)}/>
    <Label x={90} y={140} size={12} text="窗内分量块"/>
    <Label x={270} y={140} size={12} text="窗外接收阶段"/>
  </Diagram>
  <Text>{focus===0?"6 条边指向 3 个不同阶段。":focus===1?"t+8 读取 t+11。":focus===2?"t+9 读取 t+11、t+12。":"t+10 读取 t+11、t+12、t+13。"}</Text>
</UI>
