<UI title="Delivery">
  <State name="step" initial={2}/>
  <State name="visible" initial={1}/>
  <Slider bind="step" label="Step" min={0} max={10} step={0.1}/>
  <Toggle bind="visible" label="Model"/>
  <Plot xMin={0} xMax={10} yMin={0} yMax={12} bind="step">
    <Series label="Data" points={[[1,3],[4,7],[9,2]]}/>
    <Area label="Estimate" y={x} when={visible}/>
  </Plot>
  <Use id="metric" caption="Double" amount={step*2}/>
  <Plot xMin={0} xMax={3} yMin={0} yMax={10}>
    <Bar label="Accepted" points={[[1,3],[2,4]]} stack/>
    <Bar label="Pending" points={[[1,2],[2,4]]} stack/>
  </Plot>
  <Graph nodes="Start|A|B|End" edges="1>2;1>3;2>4;3>4" label="Pipeline" active={round(step)}/>
  <Sequence nodes="Client|Queue|Server" edges="1>2:send;2>3:read;3>1:reply" label="Messages"/>
  <Table label="State" columns="Job|Status" rows="A|Done;B|Pending" active={2} filter/>
</UI>
