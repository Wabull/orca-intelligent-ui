<UI title="层级关系">
  <Param name="top" value="上层"/>
  <Param name="left" value="分支一"/>
  <Param name="right" value="分支二"/>
  <Param name="caption" value="连线从上到下表示隶属关系。"/>
  <Network layout="layers" label={caption}>
    <Layer><Node label={top}/></Layer>
    <Layer><Node label={left}/><Node label={right}/></Layer>
  </Network>
</UI>
