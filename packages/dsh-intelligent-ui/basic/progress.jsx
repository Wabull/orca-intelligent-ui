<UI title="比例条">
  <Param name="caption" value="完成量"/>
  <Param name="amount" value={65}/>
  <Param name="total" value={100}/>
  <Param name="segments" value={1}/>
  <Param name="tone" value={1}/>
  <Band label={caption} value={amount} max={total} cells={segments} color={tone} fraction slim/>
</UI>
