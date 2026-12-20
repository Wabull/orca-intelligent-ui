<UI title="有序步骤">
  <Param name="first" value="准备"/>
  <Param name="second" value="执行"/>
  <Param name="third" value="复核"/>
  <Param name="done" value={1}/>
  <Steps done={done}><Text>{first}</Text><Text>{second}</Text><Text>{third}</Text></Steps>
  <Note>勾号表示已完成。</Note>
</UI>
