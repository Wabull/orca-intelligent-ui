**平均等候时间一样，也可能有更多人马上出发。** 假设四个人等车，每个点代表一个人。乙把中间的两人分开，一个提前，一个推迟。

```ui
<UI title="四人的出发时间">
  <Diagram width={460} height={135} label="每点代表一人。沿箭头从甲读到乙，两人分别提前和推迟一分钟，灰点表示等待时间不变。">
    <Label x={110} y={14} size={17} text="立即"/>
    <Label x={253} y={14} size={17} text="等 1 分钟"/>
    <Label x={396} y={14} size={17} text="等 2 分钟"/>
    <Label x={33} y={46} size={18} text="甲"/>
    <Label x={33} y={113} size={18} text="乙"/>
    <Line x1={70} y1={46} x2={438} y2={46} opacity={0.18}/>
    <Line x1={70} y1={113} x2={438} y2={113} opacity={0.18}/>
    <Dot x={97} y={46} r={10} opacity={0.5}/>
    <Dot x={240} y={46} r={10} color={1}/>
    <Dot x={266} y={46} r={10} color={2}/>
    <Dot x={409} y={46} r={10} opacity={0.5}/>
    <Line x1={231} y1={57} x2={132} y2={101} stroke={2.5} color={1}/>
    <Line x1={132} y1={101} x2={140} y2={90} stroke={2.5} color={1}/>
    <Line x1={132} y1={101} x2={146} y2={102} stroke={2.5} color={1}/>
    <Line x1={275} y1={57} x2={374} y2={101} stroke={2.5} color={2}/>
    <Line x1={374} y1={101} x2={366} y2={90} stroke={2.5} color={2}/>
    <Line x1={374} y1={101} x2={360} y2={102} stroke={2.5} color={2}/>
    <Dot x={97} y={113} r={10} opacity={0.5}/>
    <Dot x={123} y={113} r={10} color={1}/>
    <Dot x={383} y={113} r={10} color={2}/>
    <Dot x={409} y={113} r={10} opacity={0.5}/>
  </Diagram>
</UI>
```

一个人省下的那一分钟，恰好是另一个人多等的那一分钟。两组人均都等 1 分钟。

**如果有截止时间，哪组能送走更多人？**

```ui
<UI title="截止时已出发的比例">
  <State name="t" initial={1}/>
  <Let name="a" value={t===0?25:t===1?75:100}/>
  <Let name="b" value={t===2?100:50}/>
  <Choice label="截止时间" bind="t" options="现在|1 分钟后|2 分钟后"/>
  <Legend><Key color={1} label="已出发"/><Key opacity={0.09} label="仍在等待"/></Legend>
  <Diagram width={460} height={86} label="截止时间内已出发的比例，甲和乙使用相同刻度">
    <Label x={33} y={22} size={18} text="甲"/>
    <Label x={33} y={63} size={18} text="乙"/>
    <Rect x={70} y={14} width={309} height={16} opacity={0.09}/>
    <Rect x={70} y={55} width={309} height={16} opacity={0.09}/>
    <Rect x={70} y={14} width={3.09*a} height={16} color={1}/>
    <Rect x={70} y={55} width={3.09*b} height={16} color={1}/>
    <Label x={414} y={22} size={18} text={a}/>
    <Label x={414} y={63} size={18} text={b}/>
    <Label x={442} y={22} size={16} text="%"/>
    <Label x={442} y={63} size={16} text="%"/>
  </Diagram>
</UI>
```

只看能立刻出发的人，乙占优。允许再等一分钟，甲反而领先。所以有截止时间时，应该比较**按时出发的比例**。
