<UI title="阶段与说明">
  <State name="count" initial={2}/>
  <Slider bind="count" label="完成阶段数" min={0} max={4} ticks/>
  <Steps done={count}>
    <Use id="entry" caption="收集" body="明确范围，记录候选材料。" hint="先确认来源"/>
    <Use id="entry" caption="整理" body="合并重复项，保留差异。" hint="标出缺失项"/>
    <Use id="entry" caption="验证" body="检查数据和边界情况。" hint="保留复核记录"/>
    <Use id="entry" caption="交付" body="生成清单与摘要。" hint="注明适用范围"/>
  </Steps>
  <Note>勾号代表完成，竖线表示先后顺序。</Note>
</UI>
