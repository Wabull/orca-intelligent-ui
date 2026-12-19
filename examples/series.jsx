<UI title="两条曲线的差距在哪里？" source="虚构示例 · 只展示四个采样位置，连线仅辅助阅读。">
  <State name="scale" initial={1}/>
  <Choice label="纵轴刻度" options="线性尺度|对数尺度" bind="scale"/>
  <Show when={scale===1}>
    <Plot xMin={0} xMax={10} yMin={0.0001} yMax={1} logY xLabel="时间（秒）" yLabel="相对偏差">
      <Series label="方法 A" points={[[0,1],[1,0.25],[4,0.01],[10,0.001]]}/>
      <Series label="方法 B" points={[[0,1],[1,0.1],[4,0.001],[10,0.0001]]}/>
    </Plot>
  </Show>
  <Show when={scale===0}>
    <Plot xMin={0} xMax={10} yMin={0} yMax={1} xLabel="时间（秒）" yLabel="相对偏差">
      <Series label="方法 A" points={[[0,1],[1,0.25],[4,0.01],[10,0.001]]}/>
      <Series label="方法 B" points={[[0,1],[1,0.1],[4,0.001],[10,0.0001]]}/>
    </Plot>
  </Show>
  <Text>{scale===1?'对数轴上，相同的垂直距离表示相同的倍数。':'线性轴上，接近零的两条曲线很难分辨。'}</Text>
  <Fold label="查看最后一个采样点"><Grid><Metric label="方法 A" value={0.001}/><Metric label="方法 B" value={0.0001}/></Grid></Fold>
</UI>
