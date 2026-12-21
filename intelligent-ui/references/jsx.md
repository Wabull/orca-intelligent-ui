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
<UI title="比例乘积">
  <Param name="start" value={60}/>
  <State name="a" initial={start}/>
  <State name="b" initial={40}/>
  <Diagram label="色块表示已选面积，竖线每隔总宽的 10% 画一条。拖动圆点改变宽高。" width={320} height={140} bindX="a" bindY="b">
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
- 在用户允许跨会话复用的 Orca 环境中，先检索已有实现。确认通用组件值得保留后，将**独立的通用 JSX** 通过 UTF-8 文件或标准输入交给保存命令。只收录自己编写和核验的声明式组件。重名冲突不覆盖，内容相同会返回已有 id。基础组件随安装提供，只读。新模板存入进阶区，保存在 `~/.agents/intelligent-ui/components/` 下，普通渲染只读库。同一操作系统用户下的 Agent 可见。不能假定过滤器会识别所有敏感信息。

```powershell
$r = "$HOME/.agents/skills/intelligent-ui/scripts/render.mjs"
node $r --list 面积
node $r --save my-component $genericJsxFile
'{"use":"ratio-product","params":{"start":80}}' | node $r
```

使用实际返回的 use 名字。在 `--reply` 的 ui 围栏内也可直接写上述 JSON。替换需要改变的参数，未填的使用模板默认值，参数不回写。若某个模板缺失、超出适用范围或不符合问题，直接生成合适的新图。

## 组合基础组件

一个 UI 里按顺序放多个元素，Box 包卡片，Grid 并列等宽分栏，Row 横排并允许换行，Stack 纵排紧凑内容。用 Heading、Note、Badge、Divider 组合标题、附注、状态标记和分隔线。前三种和 Text 一样可写文字与表达式。Badge 的 color 可选 1–5。图标旁必须有可见文字。Icon 的 name 可选 desktop、terminal、server、cloud、phone、message、memory、check、clock、layers。Image 的 label 为替代文本，src 仅接受已提供的 PNG/JPEG 内嵌 data URL，base64 最多 65536 个字符。不编造图片，不加载网址或文件路径，不把图片存入个人组件。

用自闭合 Use 直接引用基础区的 id，将参数写成同名属性。参数可用常量或外层 Param。数值显示参数还能读取先前的 State / Let 表达式，例如 `<Use id="metric" caption="合计" amount={n*2}/>`。组件不能反写父级。初值、边界、文本参数仍需静态值，内部状态独立。最多 16 个引用，禁止递归引用、引用进阶区或示例。需要共用交互状态时在同一 UI 内直接写原生元素并绑定同一个 State，可用 Let 派生数值。不要把多张完整的 UI 嵌套。组件标题只用于独立预览，组合时用 Heading 自行安排标题。

```jsx
<UI title="资料审核">
  <State name="count" initial={3}/>
  <Box>
    <Row><Use id="heading" caption="审核进度"/><Use id="badge" caption="进行中"/></Row>
    <Slider label="已完成" bind="count" min={0} max={5} ticks/>
    <Metric label="剩余" value={5-count} unit=" 件"/>
    <Band label="已完成" value={count} max={5} cells={5} fraction percent/>
    <Note>每格代表一件，实色为已完成，灰色为待审核。</Note>
  </Box>
</UI>
```

- Band 的 max 是参照值。inline 把数值放在条形右侧，slim 使用细条，cells 分格，fraction 显示分母，percent 显示百分比，rating 可提供固定等级文字。start 是从左起的偏移量，value 是长度。用 bind 代替 start 可拖动固定长度的区间，配套 Slider 的范围应在 0 到 max−value。两个等长区间相距 d 时，交集长度为 max(0,length-d)，间隙为 max(0,d-length)。不同起点与长度时，用 max(0,min(endA,endB)-max(startA,startB))。
- Plane 的 bindX、bindY 绑定两个不同的滑块，横向和纵向映射各自滑块的最小值到最大值。label 解释两轴和色块。乘积、比例或其他关系用 Metric 与 Let 表达。Slider 的 ticks 自动选取最多 8 个等距刻度，所有档位仍可选。
- Stars 的 label 和 value 给出名称与 0–5 的评分。Steps 的每个直接子元素是一项，done 是已完成项数。用 Stack 组合标题与说明。
- Network 必须给 label 解释连线。layout="hub" 时直接放 2–9 个 Node，第一个为中心，虚线表示关联。layout="layers" 时放 2–9 个 Layer，每层 1–4 个 Node。相邻层至少有一层为单节点，按自上而下的顺序进行分发或汇集。Node 必填 label，可加 detail、note、color。
- Matrix 的 pattern 每行用 | 分隔，1–12 行、1–12 列等长。0 为空，1–5 为调色板编号。layers 为 1–6，重叠展示相同图案的层数。不要把重复图层当成不同的实测数据。用 label 和 Legend 说明取值含义。Row 内可用 Heading 加运算符串接多个点阵。

## 图例与标注

先给每个编码明确的业务含义。用相邻的 Legend 和 Key 对应实际图形，或在图上直接写清。每组同义色块共用一个图例，颜色换了含义就另起图例。背景空白可能是未测、未选或其他状态，先核对。重复的小格若只表示占比，说明不对应实际排列。图例按宽度换行，Diagram 的 label 是可见图注。

```jsx
<UI title="当前席位分配">
  <Legend><Key color={1} label="已预订"/><Key mark="empty" label="可预订"/></Legend>
  <Band label="上午场" value={7} max={12} cells={12} unit=" 席" percent/>
  <Band label="下午场" value={4} max={12} cells={12} unit=" 席" percent/>
  <Text>每格代表一席，按数量汇总，不表示座位位置。</Text>
</UI>
```

Key 需要 label。mark 默认为 block，另有 dot、line、rule（竖线）、empty（自动匹配 Band 空格，勿加 color 或 opacity）。其他标记用与图形相同的常量 color（1–5，省略取前景色）和 opacity（大于 0 至 1）。颜色接近时用位置、文字或数量辅助辨认。图例不自动推断专业含义。

Label 按文字实际范围移回图内，超大文字会缩放。仍需给行名、弧顶和刻度留白，避免与图形或相邻文字重叠。长句优先放进图注或 Text。说明参考线代表的条件、数值、单位及是否为估计。

## 结构与分配

- Band 表示有上限的单行量。label 是行名，max 为固定正数，value 是当前值，unit 和 color 可选。设 cells 为 1–96 之间的整数时自动显示数值和分母。unit 只写单位，裸属性 percent 按 value/max 算占比，最多一位小数。比较时共用上限，动态值超界时显示破折号。
- Flow 用 `from="来源" to="A|B|C"` 表示一对多，active 可绑定当前启用的前几条分支数量（从 0 开始计数，1 表示仅第一条）。用 `from="A|B|C" via="⊕" to="输出"` 表示汇合。每侧最多 4 个短标签。两侧数目相同且省略 via 表示顺序一一配对，给定 via 时所有路径会经过这个共同节点。不要编造节点或不存在的依赖。
- 过程用 `<Flow steps="输入|检查|反馈"/>`，支持 2–8 步，窄屏转为纵向。长名称在正文解释，节点内只放短标签。对照多组结构时可用 Grid 和 Box。

## 节点连线

同排节点之间用 Arc。给 Dot 或 Rect 一个在本图内唯一的 anchor，可用短字符串或整数常量（含 repeat 的 i）。from、to 引用两个不同的锚点，可先画线再画节点。圆点取圆心，矩形取上边中点。节点移动时弧线跟随。rise 是弧线中点相对直线中点向上的距离，负值向下，0 为直线。为弧顶留白，较长的边用较大的 rise，共享端点的边避免使用相同的高度与跨度之比。

```jsx
<UI title="三个来源分别连接右侧的目标">
  <Legend><Key mark="line" color={1} label="来源 1"/><Key mark="line" color={2} label="来源 2"/><Key mark="line" color={3} label="来源 3"/></Legend>
  <Diagram width={300} height={96} label="每条线表示左侧来源向右侧目标发送一份副本。线色区分来源，交叉处不转发。">
    <Arc repeat={3} from={i} to={i+3} rise={60} stroke={2} color={i+1}/>
    <Arc repeat={2} from={i+1} to={i+3} rise={26} stroke={2} color={i+2}/>
    <Arc from={2} to={3} rise={9} stroke={2} color={3}/>
    <Dot repeat={6} anchor={i} x={25+50*i} y={68} r={3} color={i<3?i+1:5}/>
    <Label repeat={6} x={25+50*i} y={84} size={12} text={i<3?"来源"+(i+1):"目标"+(i-2)}/>
  </Diagram>
</UI>
```

按实际边集选择 repeat 次数，不能从目标数推断边数。优先让默认画面显示全部连接。多条边交叉时，可配合 Choice 调淡其他来源。只有几何辅助线才需要用 Line 手填两端坐标。

## 组合规则

- `UI title="…" source="…"` 仅 source 可省。State、Let 直接放在 UI 下，先声明再引用。用字母开头的变量名，保留 x、pi、e 和函数名。State 的 initial 是数字常量。Let 的 value 随依赖更新。图文联动时共用同一个状态。
- 支持数值、字符串、括号、算术 `+ - * / % **`、比较 `=== !== < > <= >=`、逻辑 `! && ||`、三元条件，函数 `abs sqrt sin cos tan tanh atanh exp log log10 round floor ceil min max pow atan2`。角度用弧度，log 为自然对数。幂用 **，不用 ^。min 和 max 接受两项。禁用对象、属性访问、函数定义和任意 JS。
- Label 的 text、Text、Metric 的 value 和公式正文中，`+` 可拼接字符串和有限数值。数字相加仍做加法。先用括号计算编号，如 `text={"t+"+(i+1)}`。单次拼接超过 512 字符或数值无效时显示破折号。Let、坐标和控件等计算表达式不做字符串拼接。
- Grid 等宽自适应，Box 强调面板，Fold 用 label 作折叠标题，Show 用 when 控制显隐。Text 容纳普通文字和表达式，Metric 用 label、value 和可选 unit、color。Math 中可放文字、表达式、Sup 或 Frac，后二者各有两个 Term 子节点，分别表示底数与指数或分子与分母。使用 Unicode 数学符号，不解析 LaTeX。
- 每个 bind 指向已声明 State，配一个 Slider 或 Choice。Slider 必须有 label、min、max，step 默认 1，初值和终点须落在网格上。unit 可选，加裸属性 play 显示播放键。Choice 用 `label="视图" options="甲|乙"`，索引从零开始。Button 用 label、bind、value，点击更新并限制在控件范围内。Reset 还原所有初值。播放需用户点击启动。
- Plot 需要固定数值边界 xMin、xMax、yMin、yMax，xLabel、yLabel 可选。用裸属性 logY 时纵轴下界与数据必须为正。放 1 至 5 条 Curve、Series、Bar 或 Area，各有 label。Curve 在 x 轴均匀取 241 点，避免跨越极点，复杂区间需拆开。Series 示例为 `<Series label="A" points={[[0,1],[1,0.8],[5,0.3]]}/>`，横坐标严格递增。缺测不要虚构，图中的连线仅作阅读辅助。绑定 Plot 时滑块值作横坐标，Series 吸附最近采样点，等距取左点。不同采样网格分别显示真实横坐标，不对离散值插值。超出坐标范围的部分会裁切。
- Diagram 需要 label、width、height，使用 SVG 左上原点，纵轴向下。只放 Line(x1,y1,x2,y2)、Arc(from,to,rise)、Rect(x,y,width,height)、Dot(x,y,r)、Label(x,y,text,size) 和 Trace(x,y)。Trace 的局部变量 x 从 0 到 1，等距取 181 个点。Line、Arc、Trace 的 stroke 为线宽。图形可用 opacity 和 color，颜色 1 至 5 跟随 Orca 主题。控制图形尺寸和文字密度，窄屏上确保标签可读。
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

## 图、时序、表格和新图层

Graph 以 `|` 分隔节点，边为从 1 开始的 `起点>终点:说明`，用分号分隔，说明可省略。前向分层，遇到环时环形排布，支持自环。Sequence 用相同语法按书写顺序从上到下连线。限制为 2–12 个节点、1–32 条边，尽量用短标签。active 分别高亮第几个节点或第几条消息。Table 各行用分号分隔，单元格用竖线分隔，最多 80 行、10 列。filter 开启本地过滤，active 为原行号，从 1 开始。

Plot 中 Bar 使用严格递增的采样点，多组横坐标需对齐，默认并列。全部加 stack 可正负分别堆叠。使用包含零点的线性纵轴，左右为首尾柱留空间。Area 用 y 表达式或 points 二选一。图层 when 接受条件，Toggle 绑定初值为 0 或 1 的 State。图右上角 PNG / SVG 导出当前状态。示例使用虚构数据。

```jsx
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
```

## 独立清单、分类切换与前后对照

- Checklist 的 items 用 | 分隔 1–80 项。checked 每项对应一位 0 或 1，省略或填 "none" 时全部未勾选。筛选和重置清单只影响本清单。真实审批状态要有外部依据。
- Tabs 的 options 用 | 分隔 2–12 个分类，initial 从 0 开始。每类一个直接子元素，可用 Stack 组合多个元素。纯文字也可以用 panels 属性，以分号隔开各页。关键对照留在页外。
- Comparison 的 columns 为维度名、左列名、右列名，rows 最多 80 行。竖线分列，分号分行。按去掉首尾空格后的文字判断差异。delta 用于同单位十进制数字，单位写在行名，Δ 显示右值减左值的近似结果，精确读数以两列为准。基础模板 comparison 默认开启差值，比较编号时用不带 delta 的原生元素。
- 三者均需可见 label。可引用 checklist、tabs、comparison，按回答语言提供各项文字。以下为虚构示例。

```jsx
<UI title="发布演练">
  <Checklist label="本地自查" items="文案|布局|链接" checked="101"/>
  <Tabs label="帮助" options="布局|链接">
    <Text>检查窄屏。</Text>
    <Text>核对链接目标。</Text>
  </Tabs>
  <Comparison label="版本对照" columns="指标|旧版|新版" rows="耗时（秒）|7|5;检查项数|12|12" delta/>
</UI>
```

## 单机器人与团队任务追踪

- 省略 `mode` 时，提供 `bots` 即选团队模式。显式 `single` 仍校验 `bots` 并计入输入额度，界面隐藏成员名单。全队未指派数只统计筛选前实际列出的任务，即使声明的 `total` 更大。
- `TaskTracker` 展示静态只读的任务进度快照：单成员模式（`mode="single"`，基础模板 `task-tracker`）与多成员团队模式（`mode="team"`，基础模板 `team-tracker`）。组件只接收传入数据，不读取实时来源、不触发外部操作，也不渲染外部链接；原生链接应放在图外正文。
- 必填属性为 `scope`、`updated` 和 `items`（Orca 与 DeepSeek Harness 中最多 200 条分号分隔的任务、上限 36,864 字符，空状态写 `"none"`；Antigravity 的 `visual_render` 在编译前对整段 JSX `source` 限制为 32,768 字符）。每行以竖线分隔 3–9 个字段：`编号|状态|标题|一句话进展|负责人|关联编号|下一步|依据|活跃进程数`；末尾可选字段可省略，字面 `|` 写作 `\|`、`;` 写作 `\;`，字面 `\`（如分隔符前的尾斜杠或 UNC 路径开头的 `\\`）写作 `\\`；其余字符前的单个 `\` 原样保留。
- 状态仅限 `needs_you`、`in_progress`、`waiting`、`planned`、`done`、`canceled`。每条任务编号唯一且只计一次，即使 `workers`（0–99）大于 1 也不重复计入任务总数，活跃进程数单独汇总。超出上限会明确报错，不静默截断；仅传入子集时可用可选整数 `total`（不小于已列任务数）明示范围不完整。
- 团队模式支持 `bots`（最多 64 个分号分隔成员、上限 4,096 字符，如 `工坊;归档|paused` 或 `"none"`）和可选 `pageSize`（1–50，默认 7），提供成员下拉筛选、成员总览（含空成员与已暂停成员）、行内负责人、搜索与分页（超过 2 页时显示首页/末页跳转）。普通 `Param` 字符串仍保持 512 字符上限，仅专用于 `TaskTracker` 的 `items`/`bots` 参数使用上述有界额度。可选 `labels` 覆盖 6 个状态文案，`footnote` 覆盖底部说明，单成员模式可加裸属性 `search` 开启搜索。

```jsx
<UI title="工坊 · 任务追踪">
  <TaskTracker
    scope="工坊 · 进行中与今日完成"
    updated="示例 · 09:00"
    items="101|needs_you|确认活动海报终稿|两版配色待选|工坊||选择方案 A 或方案 B|已上传两版预览|0;102|in_progress|预订排练场地|场馆正在核对档期|工坊|Issue example/events#23|确认周五上午时段|已提交两处备选场地|2"
  />
</UI>
```
