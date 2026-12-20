<UI title="参数联动与覆盖">
  <State name="level" initial={4}/><State name="size" initial={576}/>
  <Let name="copies" value={level+1}/>
  <Let name="total" value={copies*size}/>
  <Box>
    <Heading>重复次数</Heading>
    <Choice bind="level" label="重复次数" options="1|2|3|4|5"/>
    <Slider label="每次选取数量" bind="size" min={144} max={576} step={144} ticks/>
    <Metric label="选取总次数（含重复）" value={total}/>
    <Band label="完全重叠" value={size} max={6336} fraction percent/>
    <Band label="部分重叠（示例）" value={(size+total)/2} max={6336} fraction percent/>
    <Band label="互不重叠" value={total} max={6336} fraction percent/>
    <Note>实色表示不同位置的覆盖比例，灰色表示未覆盖。中间一行取两端的平均值，仅供演示。互不重叠要求可以自由选择位置。</Note>
  </Box>
</UI>
