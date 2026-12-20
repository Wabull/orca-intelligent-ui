<UI title="多个输入如何合成一个输出？" source="等可靠度的示例，所有其他输入的幅度相同。">
  <Flow from="输入 A|输入 B|输入 C" via="⊕" to="异或输出"/>
  <State name="level" initial={3}/>
  <Slider label="输入 LLR 绝对值" bind="level" min={0.5} max={6} step={0.1}/>
  <Let name="v" value={tanh(level/2)}/>
  <Text>各行实色长度表示输出 LLR 的绝对值，灰色补足到同一上限 6。</Text>
  <Band label="合并两项" max={6} value={round(2000*atanh(v**2))/1000}/>
  <Band label="合并三项" max={6} value={round(2000*atanh(v**3))/1000} color={2}/>
  <Band label="合并四项" max={6} value={round(2000*atanh(v**4))/1000} color={3}/>
  <Fold label="外信息的三个计算步骤"><Flow steps="tanh(L / 2)|逐项相乘|2 atanh(乘积)"/></Fold>
</UI>
