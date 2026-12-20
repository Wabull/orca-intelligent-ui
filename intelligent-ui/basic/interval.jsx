<UI title="区间">
  <Param name="caption" value="覆盖范围"/>
  <Param name="offset" value={2}/>
  <Param name="length" value={4}/>
  <Param name="total" value={12}/>
  <Band label={caption} value={length} start={offset} max={total} cells={total}/>
</UI>
