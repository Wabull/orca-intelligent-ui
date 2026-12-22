# Intelligent UI · DeepSeek Harness 4.5.0

声明的 DSH 宿主范围为 `>=0.2.2-rc.2 <0.4.0-0`，包含 0.3.x 预发布版。下限取自 [DSH 首次声明聊天代码块插槽的版本](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.2/packages/client/ui-chat/src/client/apply.ts)。未来版本仍需保留该接口。与 Orca 共用受限 JSX 编译器、表达式、图例和绘图引擎。两个宿主的安装包各自独立。

[安装说明](../README.zh-CN.md#deepseek-harness) · [可安装的组合包](../packages/dsh-intelligent-ui)

## 试用

新建聊天，发送「用 Intelligent UI 解释宽度为 4、步长为 2 的滑窗，让我拖动步长比较重叠和漏掉的块」。模型应在正文中生成下列标记，聊天界面将它显示为交互图。

```intelligent-ui
{"use":"interval-relation","params":{"width":4,"step":2,"unit":"块"}}
```

保持普通代码示例可见时，请用 jsx 或 json 标记。每个 intelligent-ui 块可放一幅受限 JSX 图或一个内置模板调用。基础区随安装提供。支持 [在同一个 UI 里组合基础组件](../intelligent-ui/references/jsx.md#组合基础组件)，也能让多个元素绑定同一状态。进阶区与同一系统账户的 Orca 共用 ~/.agents/intelligent-ui/components，Agent 可用随包的 library.mjs 查询、存入或展开模板。展开后的声明随消息保存，客户端不读取个人目录。示例独立于两区。

## 对话图解

4.5.0 发布包新增独立清单、分类切换和前后对照（基础组件共 18 个）；当前源码树基础组件共 34 个（含单任务/团队追踪及 14 个工作区检查视图）。可在已安装插件的详情页切换「显示 PNG / SVG 下载按钮」。

图解支持 Graph、Sequence、Bar、Area、Table、Toggle 和 Use 的只读数值输入。可以直接在对话里要求「画一张任务分支与汇合图，下面用可筛选表格列出各节点状态」。图解右上角 PNG 和 SVG 可保存当前画面，详见[语法](../intelligent-ui/references/jsx.md)和[英文速查](../intelligent-ui/references/jsx.en.md)。组件库仍通过已有命令访问，未增加试玩页。

## 构建与验证

在项目根目录运行

```powershell
node dsh/build.mjs
npm test
```

生成的本地包位于 `dist/dsh-intelligent-ui`，包含宿主入口、客户端、技能、Cordis 补丁和许可证。开发源目录不包含构建后的客户端。对于依赖锁正常的桌面配置，可通过本地链接安装，保留链接目标目录。

```powershell
$path = (Resolve-Path ./dist/dsh-intelligent-ui).Path.Replace('\','/')
dsh plugin --profile desktop add "link:$path"
```

正常退出并重开桌面端。在「插件 → 已安装」检查 dsh-intelligent-ui 的开关和运行状态。移除时使用插件管理器或 `dsh plugin --profile desktop remove dsh-intelligent-ui`。

在「插件 → 已安装 → dsh-intelligent-ui」的「来源信息」下方打开「版本」区。启用自定义插件索引后，可检查正式版、查看历史版本及兼容性、确认更新。自动更新默认关闭，开启后每天最多检查一次。详见[更新说明](../README.zh-CN.md#版本与更新)。

## 边界

宿主注册提示和 dsh-intelligent-ui 技能。客户端只接管 conversation.chat.markdown.fence 中名为 intelligent-ui 的位置。回复完成后在独立 Shadow DOM 中渲染，切换消息时释放监听器和计时器。图形状态保留在当前视图，重新打开消息会回到初始值。图的声明随消息保存，不为每幅图另写独立 HTML。具体回复是否选用该标记仍取决于模型。
