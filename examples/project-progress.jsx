<UI title="项目进度">
  <Param name="done" value={65}/>
  <State name="progress" initial={done}/>
  <Band label="已完成" value={progress} max={100} unit="%"/>
  <Slider label="进度" bind="progress" min={0} max={100} unit="%"/>
</UI>
