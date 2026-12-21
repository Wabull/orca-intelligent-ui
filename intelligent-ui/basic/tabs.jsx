<UI title="分类切换">
  <Param name="caption" value="按主题浏览"/>
  <Param name="options" value="入门|进阶|实践"/>
  <Param name="panels" value="了解基本概念;比较常用方法;完成练习并复盘"/>
  <Param name="start" value={0}/>
  <Tabs label={caption} options={options} panels={panels} initial={start}/>
</UI>
