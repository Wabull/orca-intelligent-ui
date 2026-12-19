# V3 · 在一条回答里组合交互组件

生成单个 UTF-8 文件，根元素为 UI，不加 Markdown 围栏、import 或额外 JS。脚本自动识别首字符 `<`。标题与轴标签要说清含义和单位。页面自包含，可在桌面和窄屏显示。页面状态只在本次浏览中存在。

```jsx
<UI title="改变 a，抛物线如何变化？" source="实线为当前函数，虚线为基准。">
  <State name="a" initial={1.5}/>
  <State name="t" initial={2}/>
  <Let name="y" value={a*t**2}/>
  <Plot xMin={-3} xMax={3} yMin={-10} yMax={10} bind="t" xLabel="x" yLabel="y">
    <Curve label="当前函数" y={a*x**2}/>
    <Curve label="基准" y={x*x}/>
  </Plot>
  <Slider label="系数" bind="a" min={-3} max={3} step={0.01}/>
  <Slider label="取点" bind="t" min={-3} max={3} step={0.05}/>
  <Math>y = {a} × <Sup><Term>({t})</Term><Term>2</Term></Sup> = {y}</Math>
  <Show when={abs(y)>10}><Text>取点超出图中纵轴范围。</Text></Show>
  <Reset/>
</UI>
```

## 自定义与复用

可以直接为问题设计新图。例如需要观察两个量同时改变的结果，就让用户拖动平面上的点。下面是把两个比例相乘的面积示意。

```jsx
<UI title="矩形面积随两边如何改变">
  <Param name="start" value={60}/>
  <State name="a" initial={start}/>
  <State name="b" initial={40}/>
  <Diagram label="拖动角点改变宽高" width={320} height={140} bindX="a" bindY="b">
    <Rect x={0} y={140-b*1.4} width={3.2*a} height={1.4*b} color={2} opacity={0.25}/>
    <Line repeat={9} x1={32*(i+1)} x2={32*(i+1)} y1={0} y2={140} opacity={0.2}/>
    <Dot x={3.2*a} y={140-b*1.4} r={5} color={2}/>
  </Diagram>
  <Slider label="宽度占比" min={0} max={100} unit="%" bind="a"/>
  <Slider label="高度占比" min={0} max={100} unit="%" bind="b"/>
  <Metric label="面积占比" value={a*b/100} unit="%"/>
</UI>
```

- Diagram 中的图形可用 `repeat={n}`，n 为 1–128 的常量或数字参数。表达式内 i 从 0 到 n−1。展开后仍受复杂度限制。若要在交互中改变个数，用固定上限和 opacity 切换显示。Diagram 上的 bindX 和 bindY 各自可选，映射整个绘图区到两个不同状态的控件范围，向右、向上数值增大。保留可键盘操作的 Slider 或 Choice。
- Param 必须是 UI 的直接子节点，最多 24 个。value 是无敏感信息的演示值，使用有限数字或 1–512 字符的字符串。参数名避开 i、x、内置常数和函数名。数字参与常数计算或状态初始化，字符串可用于 `label={caption}`、`unit={unitName}`、`<Text>{caption}</Text>` 等。每次调用重新校验，未知参数、类型不符或非法范围会报错。图表数据、科研记录、个人信息、路径、链接、凭证、注释和对话原文勿写入模板。
- 在用户允许跨会话复用的 Orca 环境中，先检索已有实现。确认通用组件值得保留后，将**独立的通用 JSX** 通过 UTF-8 文件或标准输入交给保存命令。只收录自己编写和核验的声明式组件。重名冲突不覆盖，内容相同会返回已有 id。模板保存在 `~/.agents/intelligent-ui/components/` 下，普通渲染只读库。同一操作系统用户下的 Agent 可见。不能假定过滤器会识别所有敏感信息。

```powershell
$r = "$HOME/.agents/skills/intelligent-ui/scripts/render.mjs"
node $r --list 面积
node $r --save area-ratio $genericJsxFile
'{"use":"area-ratio","params":{"start":80}}' | node $r
```

使用实际返回的 use 名字。在 `--reply` 的 ui 围栏内也可直接写上述 JSON。替换需要改变的参数，未填的使用模板默认值，参数不回写。若某个模板缺失、超出适用范围或不符合问题，直接生成合适的新图。

## 结构与分配

- Band 表示有上限的单行量。label 是行名，max 为固定正数，value 是当前值，unit 和 color 可选。不分段时显示数值，设 cells 为 1–96 之间的整数可画出相应格数，并显示数值与上限。不是按最大行自动归一化，比较时要用同一个 max。动态值超界时显示破折号。不要把左侧集中着色解读为实际列序。
- Flow 用 `from="来源" to="A|B|C"` 表示一对多，active 可绑定当前启用的前几条分支数量（从 0 开始计数，1 表示仅第一条）。用 `from="A|B|C" via="⊕" to="输出"` 表示汇合。每侧最多 4 个短标签。两侧数目相同且省略 via 表示顺序一一配对，给定 via 时所有路径会经过这个共同节点。不要编造节点或不存在的依赖。
- 过程用 `<Flow steps="输入|检查|反馈"/>`，支持 2–8 步，窄屏转为纵向。长名称在正文解释，节点内只放短标签。对照多组结构时可用 Grid 和 Box。

## 组合规则

- `UI title="…" source="…"` 仅 source 可省。State、Let 直接放在 UI 下，先声明再引用。用字母开头的变量名，保留 x、pi、e 和函数名。State 的 initial 是数字常量。Let 的 value 随依赖更新。图文联动时共用同一个状态。
- 支持数值、字符串、括号、算术 `+ - * / % **`、比较 `=== !== < > <= >=`、逻辑 `! && ||`、三元条件，函数 `abs sqrt sin cos tan tanh atanh exp log log10 round floor ceil min max pow atan2`。角度用弧度，log 为自然对数。幂用 **，不用 ^。min 和 max 接受两项。无效数值显示破折号。禁用对象、属性访问、函数定义、任意 JS 和字符串拼接。
- Grid 等宽自适应，Box 强调面板，Fold 用 label 作折叠标题，Show 用 when 控制显隐。Text 容纳普通文字和表达式，Metric 用 label、value 和可选 unit、color。Math 中可放文字、表达式、Sup 或 Frac，后二者各有两个 Term 子节点，分别表示底数与指数或分子与分母。使用 Unicode 数学符号，不解析 LaTeX。
- 每个 bind 指向已声明 State，配一个 Slider 或 Choice。Slider 必须有 label、min、max，step 默认 1，初值和终点须落在网格上。unit 可选，加裸属性 play 显示播放键。Choice 用 `label="视图" options="甲|乙"`，索引从零开始。Button 用 label、bind、value，点击更新并限制在控件范围内。Reset 还原所有初值。播放需用户点击启动。
- Plot 需要固定数值边界 xMin、xMax、yMin、yMax，xLabel、yLabel 可选。用裸属性 logY 时纵轴下界与数据必须为正。放 1 至 5 条 Curve 或 Series，各有 label。Curve 在 x 轴均匀取 241 点，避免跨越极点，复杂区间需拆开。Series 示例为 `<Series label="A" points={[[0,1],[1,0.8],[5,0.3]]}/>`，横坐标严格递增。缺测不要虚构，图中的连线仅作阅读辅助。绑定 Plot 时滑块值作横坐标，Series 仅在对应采样点显示数值。超出坐标范围的部分会裁切。
- Diagram 需要 label、width、height，使用 SVG 左上原点，纵轴向下。只放 Line(x1,y1,x2,y2)、Rect(x,y,width,height)、Dot(x,y,r)、Label(x,y,text,size) 和 Trace(x,y)。Trace 的局部变量 x 从 0 到 1，等距取 181 个点。Line、Trace 的 stroke 为线宽。图形可用 opacity 和 color，颜色 1 至 5 跟随 Orca 主题。控制图形尺寸和文字密度，窄屏上确保标签可读。
- 页面源码上限 128 KiB，嵌套深度 16，表达式节点总预算 4096，最终页面小于 512000 字节。报错先根据行号修正，超限应精简，不能伪造展示指令。

## 可播放示意图

```jsx
<UI title="观察圆周上的投影">
  <State name="angle" initial={45}/>
  <Let name="theta" value={angle*pi/180}/>
  <Diagram label="点在圆周上运动" width={320} height={168}>
    <Trace x={160+70*cos(2*pi*x)} y={84-70*sin(2*pi*x)} opacity={0.4}/>
    <Line x1={160} y1={84} x2={160+70*cos(theta)} y2={84-70*sin(theta)} color={2} stroke={2}/>
    <Dot x={160+70*cos(theta)} y={84-70*sin(theta)} r={5} color={1}/>
  </Diagram>
  <Slider label="角度" bind="angle" min={0} max={360} unit="°" play/>
  <Text>高度比例约为 {round(sin(theta)*100)/100}。</Text>
</UI>
```
