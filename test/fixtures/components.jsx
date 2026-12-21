<UI title="出行准备 · 交互示例">
  <Checklist label="行前核对" items="车票|证件|行李|充电器" checked="1010"/>
  <Tabs label="按主题查看提示" options="乘车|入住|返程">
    <Text>请提前核对出发车站和检票口。</Text>
    <Box><Heading>入住提醒</Heading><Text>确认最早入住时间，准备有效证件。</Text></Box>
    <Use id="entry" caption="返程提醒" body="核对返程日期和车次。" hint="留出换乘时间。"/>
  </Tabs>
  <Comparison label="两条路线 · 示例数据" columns="项目|原路线|新路线" rows="时间（分钟）|75|60;换乘（次）|1|1;费用（元）|35|42;交通工具|公交|地铁" delta/>
  <Note>Δ 为新路线减去原路线。勾选只在本图生效。</Note>
  <Reset label="恢复示例"/>
</UI>
