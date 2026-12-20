**多发几次，不一定让更多人收到通知。** 例如一组有 24 人，第一轮只选 6 人。

```ui
<UI title="初始覆盖">
  <Legend><Key color={1} label="收到通知"/><Key mark="empty" label="未收到"/></Legend>
  <Band label="收到通知的人" value={6} max={24} cells={24} unit=" 人"/>
</UI>
```

**如果一直选同一批人呢？** 每轮都会多发 6 条，但收到通知的始终是那 6 人。

```ui
<UI title="重复发送">
  <State name="m" initial={2}/>
  <Choice label="轮数" options="1 轮|2 轮|3 轮" bind="m"/>
  <Text>每条箭头对应一次发送，虚框表示还没发送的轮次。</Text>
  <Flow from="同一批 6 人" to="第 1 轮|第 2 轮|第 3 轮" active={m+1}/>
  <Grid><Metric label="发送次数" value={6*(m+1)}/><Metric label="覆盖人数" value={6}/></Grid>
</UI>
```

**同样发 18 条，能覆盖多少人？** 每人只发一次，就能把范围扩大到原来的三倍。

```ui
<UI title="固定 18 条通知">
  <Legend><Key color={1} label="收到通知"/><Key mark="empty" label="未收到"/></Legend>
  <Band label="每人 3 条" value={6} max={24} cells={24} unit=" 人"/>
  <Band label="每人 1 条" value={18} max={24} cells={24} unit=" 人"/>
</UI>
```

如果目的是提高每个收件人至少读到一次的概率，还要考虑漏读率和各次漏读是否相关。单靠覆盖人数无法决定哪种安排更好。
