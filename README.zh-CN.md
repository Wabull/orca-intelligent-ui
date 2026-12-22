# Intelligent UI · Orca · DeepSeek Harness · Antigravity

[English](README.md) · [Orca](#orca) · [DeepSeek Harness](#deepseek-harness) · [Antigravity](#antigravity) · [v4.8.1](https://github.com/lyh20073/orca-intelligent-ui/releases/tag/v4.8.1) · [组件语法](intelligent-ui/references/jsx.md)

在聊天正文里插入可以操作的图解。拖动滑块，观察三种方案的结果同步变化，或沿着节点连线理解任务怎样分配。

**Orca 4.8.1 · 任务看板**　打开「任务 → 总览」查看本机 Bot 与项目，或在「分项」分别复制当前工作区、当前 Bot 的提问。将提问粘贴到对应的 Orca 聊天中即可请求更新。勾选只改变本机完成标记，总览、分项与下次查询共享。取消勾选恢复最近一次采集的状态。在当前预发布源码树（`4.8.2-rc.1`，待下个正式版发布）中，当前 Bot 与总览查询还可通过只读 `orca bot item list --json` 读取原生未关闭 Orca Bot 事项，无需安装 Todo Kanso。

「组件」收录基础和个人组件。「帮助」提供交互示例和代码预览。「设置」管理主题、语言、下载、接入与更新。感谢 [@Wabull 的 PR #3](https://github.com/lyh20073/orca-intelligent-ui/pull/3) 提供单任务和团队追踪组件。

**本机数据**　首次安装共享技能时默认开启 `save`、`kanso`、`orca`（快照保存、Todo Kanso 只读查询，以及 Orca 工作状态与 `4.8.2-rc.1` 新增的原生 Bot 事项只读读取）。后续手动或自动升级、重装与日常打开面板均会保留已有的关闭选项，不完整的配置文件默认按关闭处理，不会意外启用缺失项。[安装说明提供关闭命令](#关闭任务看板的数据读取与保存)。打开侧栏只读取已有快照，不自动扫描。发起任务查询时，工具强制通过 `--environment local` 检查本机可用来源，查询摘要会进入当前对话。在 `4.8.2-rc.1` 中，当前 Bot（`--bot`）与总览会通过 `orca bot item list --json`（按需携带 `--cursor` 翻页，并以权威 Bot ID 核验归属）读取未关闭的原生 Orca Bot 事项；单 Bot 匹配 Kanso 会话时调用 `orca bot chats --all --json`（旧版 CLI 不支持 `--all` 时回退但绝不将未核实的已关闭会话归属到当前 Bot），扫描过程中立即丢弃聊天预览文本、仅在内存中保留会话 ID。工作区与项目视图保持严格筛选，不混入无关 Bot 事项。Kanso 需要可用的 `todos.list` 接口，来源不可用时可提供已核实的任务。保存在 `~/.agents/intelligent-ui/boards` 的快照与展示输出均经过严格字段白名单投影，仅保留与展示编号/引用、标题、状态、负责人、下一步、简要依据与活跃进程数，绝不保留或展示私密描述、原始聊天文本、附件、备注或凭据。可归档或删除快照。本机勾选独立保存，不回写原任务。单次跳过快照保存请说「这次不保存」。

**Orca 4.8.1** 默认把图解放回最终答复。Codex 和 Claude 可按段落分别插图，一次批量生成 1–8 张独立图，不必把不同问题合进同一卡片。

- 升级共享技能，打开「内联可视化」并新建聊天。Orca 会保留每张图上方的标题栏。
- MCP Apps 原生卡片默认关闭。开发测试时可在 MCP 服务进程中设置 `INTELLIGENT_UI_NATIVE_CARDS=1` 并重启服务，仍需客户端支持。
- **Orca 内的 Antigravity** 在 Orca 1.4.316 上使用上述 HTML 方式。独立的 [Antigravity 桌面插件](#antigravity) 有自己的卡片入口。

[▶ 在 B 站观看演示](https://www.bilibili.com/video/BV1RMU9zjEjR/) · [查看长对话原文](#deepseek-harness-长对话示例)

| 信息卡 | 点阵组合 | 参数联动 |
| --- | --- | --- |
| [![Card](docs/example-0.png)](examples/summary-card.jsx) | [![Matrix](docs/example-2.png)](examples/matrix-sum.jsx) | [![Controls](docs/example-5.png)](examples/linked-controls.jsx) |

Orca 4.8.1 提供 [20 个基础组件](intelligent-ui/basic)。已发布的 DeepSeek Harness 4.5.0 和 Antigravity 0.1.1 包含 18 个。Orca 和 DeepSeek Harness 还提供 [10 个演示](examples) 和个人组件库。

| 宿主 | 当前版本 | 下载 / 索引 | 宿主范围 |
| --- | --- | --- | --- |
| Orca | **4.8.1** | [Orca 插件中心](https://orca.dev/plugins/lyh20073/orca-intelligent-ui) · [ZIP 包](https://github.com/lyh20073/orca-intelligent-ui/releases/download/v4.8.1/Intelligent-UI-4.8.1.zip) | Orca 1.4.314+ |
| DeepSeek Harness | **4.5.0** | [TGZ 包](https://github.com/lyh20073/orca-intelligent-ui/releases/download/v4.5.0/dsh-intelligent-ui-4.5.0.tgz) · [自定义索引](#deepseek-harness) | DSH `>=0.2.2-rc.2 <0.4.0-0` |
| Antigravity | **0.1.1** | [插件 ZIP](https://github.com/lyh20073/orca-intelligent-ui/releases/download/v4.6.1/intelligent-ui-antigravity-0.1.1.zip) · [安装说明](#antigravity) | Antigravity App 2.34+ |

> 试问「用 Intelligent UI 画两个长度为 4 的区间，让我拖动第二段，观察重叠和间隙。」

## DeepSeek Harness 长对话示例

以下是原对话的重新排版，保留了未经校订的模型回答。

![DeepSeek Harness 中关于算术张量几何的一问一答，正文穿插切片、张量秩、割簇、数域、乘法次数和总览六幅图。](docs/deepseek-harness-chat.png)

## 按问题选图

[Agent 用途索引](intelligent-ui/references/use-cases/README.md)涵盖比较、解释、变化、状态、计划、诊断、假设和核验。每个条目说明需要的数据、适用场景和一个简短示例。

感谢 [Wabull](https://github.com/Wabull) 在 [PR #2](https://github.com/lyh20073/orca-intelligent-ui/pull/2) 中贡献用途指南。两端均可按需查阅，画法明确时直接绘制，指南缺失时仍可自由组合。

4.5 新增独立清单、分类切换、前后对照。查看[组合示例](test/fixtures/components.jsx)。当前源码树（尚未打包进上述已发布版本）新增的 `task-tracker` 与 `team-tracker` 基础模板（基于 `<TaskTracker>`）提供单机器人与全团队任务进度快照，支持状态筛选、分布条、展开查看下一步与依据，以及团队成员筛选、总览、搜索与分页。图内操作只在当前页面生效，每项任务仅计一次，不能提交审批或修改外部任务。

## 切换语言

点击 Orca 侧边栏底部的「设置」，选择 **自动 / 中文 / English**。「自动」跟随 Orca，语言设置用于面板界面、使用帮助、控件、当前可用的基础预览和 **10 个内置示例**。

Orca在同一设置页里提供 **单范围任务追踪** 和 **团队任务追踪** 两项独立设置，默认都开启。两项都开时有 20 个基础组件，关闭一项时有 19 个，两项都关闭时有 18 个。同机同用户的新版共享 Skill、CLI、MCP 及侧栏在新建和重编译时读取该设置。历史自包含图解可继续交互，导出仍使用原下载规则。选用模板前先查当前目录，所需模式关闭时可用普通列表。

三个插件均提供英文指引和[英文语法速查](intelligent-ui/references/jsx.en.md)。中文详细参考、回复范例、DSH 开发说明和内置模板源文件仍保留中文。英文聊天可要求模型用英文标签现场绘制。

## 预览与图片导出

- 拖动 Plot 时吸附最近的采样点。游标变化时复用未改变的曲线路径。参见[有向图、时序图、柱状与堆叠图、面积图、筛选表格、开关和 Use 联动示例](test/fixtures/interactive.jsx)。动态数值输入只读，初值和范围仍需静态指定。
- Orca 侧边栏「设置 → 接入与维护」可展开接入自检，查看 Node、共享技能版本，复制试玩提示词。内联显示开关需按提示手动核对。
- **PNG / SVG** 可保存当前画面。原生卡片仅在宿主支持文件保存且下载开关开启时显示按钮。Orca 的 HTML 图解通过浏览器访问带签名的本机下载链接，请勿分享链接。如果按钮缺失或链接失效，打开 Intelligent UI 侧栏启动下载服务，再重新生成图解。
- 「显示 PNG / SVG 下载按钮」默认开启。Orca 设置中的开关控制侧栏预览和新生成的聊天图解，关闭后也会停止下载服务。DSH 在已安装插件详情页单独切换。

## 版本与更新

Intelligent UI 的自动检查**默认关闭**，手动检查不受限制。

- **在 Orca 侧栏检查** · 进「设置 → 版本与更新」查询 GitHub 正式版。API 限流或暂不可用时，可用 GitHub 官方发行页的跳转核对版本，面板会注明未通过 API 核实附件。开启自动检查后，面板打开期间正常每天查一次，GitHub 或本机 CLI 暂不能核实则一小时后再查。如果此前已打开此开关，现在仅自动检查，不会在面板里安装插件代码。
- **从目录安装更新** · 到 [Orca「设置 → 插件 → 更新」](https://orca.dev/docs/plugins/overview#manage-installed-plugins)核对目录提供的版本，再点「更新」。如需 Orca 原生自动安装符合条件的目录更新，可开启「设置 → 插件 → ⋯ → 自动更新插件」。这是 Orca 的全目录设置，不是侧栏里的 Intelligent UI 开关。目录同步可能晚于 GitHub；新增权限由 Orca 提示，审核前保留当前版本。
- **通过 Git 或 ZIP 审核安装** · Git 用户可保留现有引用，也可把发行链接粘贴到 Orca「添加插件 → 从 Git URL」，确认版本、提交和权限后安装。面板无法判断现有 Git 安装跟踪标签、分支还是固定提交，而 Orca CLI 的更新命令不能指定目标版本。本地安装也可从官方发行页下载解压 ZIP，用「从文件夹」选择含 `orca-plugin.json` 的目录。不要覆盖 Orca 管理的插件文件；不打算切换来源时，保留现有安装。
- **共享技能** · 更新插件后重新打开面板，在「聊天接入」核对和升级共享技能。可单独开启「自动升级共享技能」，默认关闭。开启后仅升级可识别的旧版，保留看板设置。版本检查提供不含路径和账户的诊断信息，API 核实附件后可直接下载 ZIP。技能升级后如需关闭看板功能，参照[下文说明](#关闭任务看板的数据读取与保存)。
- **DeepSeek Harness** · 打开「插件 → 已安装 → dsh-intelligent-ui」，在「来源信息」下方的「版本」区检查更新、展开历史版本查看兼容性、就地确认更新。开启自定义插件索引，按需添加下方来源。DSH 插件管理器负责安装，仅接受同仓库、固定提交且兼容的正式版。自动更新开关保存在当前客户端。本地链接和 TGZ 安装需先切换到索引指定的 Git 来源。缺少详情页扩展或更新接口的旧版 DSH 仍可通过 TGZ 安装。

## Antigravity

在 [Antigravity 桌面端](https://antigravity.google/docs/mcp-apps/) 中，清单、分类切换和前后对照可以直接在回复中操作。CLI 和 IDE 显示文字摘要。插件通过本机 MCP 服务渲染，无需公网地址或 Orca。

**安装**　[下载 Antigravity 0.1.1](https://github.com/lyh20073/orca-intelligent-ui/releases/download/v4.6.1/intelligent-ui-antigravity-0.1.1.zip)，解压到 `intelligent-ui-antigravity-0.1.1` 文件夹。确认该目录下有 `plugin.json`，在其上级目录运行以下命令。需要 Antigravity CLI。

```sh
agy plugin validate ./intelligent-ui-antigravity-0.1.1 --strict
agy plugin install ./intelligent-ui-antigravity-0.1.1
```

打开新对话，试问「用 Intelligent UI 做一张出行清单，车票已备好，证件和充电器还没装包。」勾选证件后，完成进度应从 1/3 变为 2/3。

在 Orca 内调用 Antigravity 时，图解由 Orca 处理。Antigravity 插件检测到 Orca 会话后会隐藏工具并拒绝直接调用。升级后如仍使用旧版，请在插件管理中重启 `figures` 服务。[源码构建与卸载](antigravity/README.md)

## DeepSeek Harness

图解默认在消息栏内居中，随可用宽度调整大小。声明范围包含 DSH 0.3.0-rc.4 和后续 0.3.x（含预发布版）。组合包包含 Skill 和聊天渲染器，回复完成后直接显示图解。声明随消息保存，浏览图解不会为每幅图另写 HTML。仅操作本机进阶库需要 Node.js 22+。

在「插件 → 实验性插件」开启「自定义插件索引」，进入「发现 → 添加索引源」，粘贴下列地址。搜索 `dsh-intelligent-ui` 并确认仓库、版本与权限。

```text
https://raw.githubusercontent.com/lyh20073/orca-intelligent-ui/main/dsh-index.json
```

也可下载 [DSH 安装包](https://github.com/lyh20073/orca-intelligent-ui/releases/download/v4.5.0/dsh-intelligent-ui-4.5.0.tgz)，在下载目录执行下列命令，然后正常重启桌面端并新建聊天。

```sh
dsh plugin --profile desktop add ./dsh-intelligent-ui-4.5.0.tgz
```

[DSH 构建与说明](dsh/README.md) · [索引使用说明](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/plugin-market.md)

## Orca

旧版检查更新失败时，可在 Orca 设置的插件管理中通过 Git 安装 `lyh20073/orca-intelligent-ui@v4.8.1`，再升级共享技能。

[Orca 插件中心](https://orca.dev/plugins/lyh20073/orca-intelligent-ui) · [下载 Orca 包](https://github.com/lyh20073/orca-intelligent-ui/releases/download/v4.8.1/Intelligent-UI-4.8.1.zip)

> 安装或更新插件后，打开侧边栏「设置 → 聊天接入 → 安装或升级共享技能」，确认显示 Skill 4.8.1。新生成的聊天图解会在四周留白，旧消息中的 HTML 保持原样。侧边栏演示无需此步骤。

1. 需要 Orca 1.4.314 或以上和本机 Node.js 22 或以上。打开设置中的插件功能，在插件中心查找 Intelligent UI，也可以通过 Git 安装已发布版本（例如 `lyh20073/orca-intelligent-ui@v4.8.1`）。确认作者、版本、代码和权限后再批准。
2. 打开右侧 Intelligent UI 面板。内置示例可直接试用。首次使用请打开「帮助 → 使用帮助」，点击「前往聊天接入」安装共享 Skill。已有安装只升级可识别版本，先备份。面板不修改全局提示。插件设置可以选择首屏示例。
3. 打开 Settings → Chat UI → Inline visuals，新建支持本地工具和共享 Skill 的原生聊天。试问「用 intelligent-ui 比较单次 30 元和月卡 180 元，让我调整价格和次数。」以后直接提问即可，无需每次打开侧边栏。部分 Agent 需要额外的技能目录链接，见下文。Agent 是否自动选用仍取决于它和会话配置。
4. 可选。在「设置 → 技能与 MCP → 来自插件」启用 Intelligent UI。正文批量插图无需 MCP 服务。

### 关闭任务看板的数据读取与保存

首次安装共享技能时默认开启本机快照保存、Todo Kanso 只读查询与 Orca 工作状态读取。后续手动或自动升级、重装以及日常打开面板均会保留已有关闭选项（不完整的配置文件中缺失项默认保持关闭）。如需一次关闭三项，可在 PowerShell 或 bash 中执行以下命令。

```sh
node "$HOME/.agents/skills/intelligent-ui/scripts/orca-boards.mjs" configure all off
```

将 `all` 换成 `save`、`kanso` 或 `orca` 即可单独关闭对应功能。将 `off` 换成 `on` 可重新开启。升级与打开面板都会保留你的选择，关闭不会删除已有快照，也不会把已关闭来源的数据作为兜底回传。

**Todo Kanso 为可选依赖。** 没有可用的 `todos.list` 接口时，不能读取实时 Kanso 任务；在 `4.8.2-rc.1` 预发布源码树中，只要开启 `orca` 读取，**总览**和**当前 Bot** 仍可读取本机未关闭的原生 Orca Bot 事项。关闭 `orca` 会同时停止 Orca 状态、Bot 会话 ID 匹配与原生 Bot 事项读取，且在升级后保持关闭。无 Kanso 时的工作区或项目分项仍可由 Agent 提供已核实的任务（`--stdin`），总览也可汇总已保存的分项（`cached`）。所有来源都不可用时会提示缺少数据。普通图解不受影响。

<a id="recovery"></a>

## 追问里显示代码怎么办？

在侧边栏展开「聊天显示了代码？粘贴恢复预览」，粘贴完整 JSX，或包含 1–8 个顶格 ui 围栏的 JSX 回复。用下拉框切换临时图。点「清除临时预览」移除。仅在本机预览，不保存模板、不修改历史消息。JSON、任意脚本及 HTML 不支持此入口。

每轮有图时，Agent 可一次调用 `node intelligent-ui/scripts/render.mjs --reply --compact draft.md`，只取回按顺序排列的内联指令。省略 `--compact` 可保留正文。检查限于传入的草稿，不轮询聊天、不调用模型。若 Agent 跳过工具，插件无法拦截最终回复。

<details><summary>查看多图恢复预览示例</summary>

<img src="docs/recovery.png" alt="JSX preview / 恢复预览" width="350">

</details>

## 单独安装 Skill

下载并解压发布包，在项目根目录运行以下命令。需要同一台机器上的 Orca CLI 可用。独立安装器会为检测到的其他技能入口建立链接。已知旧版用第二条命令升级。

```sh
node install.mjs
node install.mjs --upgrade
```

不依赖 npm 安装。在聊天外体验独立页面可以运行 `node intelligent-ui/scripts/render.mjs --standalone examples/wave.jsx`，打开返回的文件。若从 V4.4.0 升级且保留了备份，可用 `node install.mjs --restore-4.4.0` 回退，回退前停用 V4 MCP。

## 组件与权限

- **基础**随首次安装离线提供，包括标题、条目、数值、比例条、星级、区间、二维选取、节点和点阵等。[组合基础组件](intelligent-ui/references/jsx.md#组合基础组件)说明了如何复用同一组件、共享状态和组装信息卡。使用通用关系命名。新增通用组件放入 intelligent-ui/basic/，每个 JSX 提供可复用的 Param，构建时两端共用。
- **个人**仅存放本机用户和 Agent 保存的组件，升级不会覆盖。旧名称仍可调用，已修改的个人版本优先，按搜索结果的 use 字段可精确选取基础版。
- **示例**单独预览，不出现在组件检索或统计中。

- 面板中可预览示例、导入已检查的通用 JSX、查看调用参数和移出本机模板。导入要求有 Param 和无敏感信息的示例值。仅使用小写字母开头的英文短名，可加数字和连字符。移出需再次确认，原文件保留为 .bak。
- 试用「个人 → 导入个人组件 → 填入示例 → 存入个人区」。在 ui 围栏中使用 `{"use":"project-progress","params":{"done":80}}`。选中本机组件，展开「导出组件」复制或另存 JSX。导出保留模板默认值，不包含滑块调整。分享前检查内容。完整示例见[分段图文](intelligent-ui/references/reply.md)。
- 插件使用本机账户权限运行 Node 工作进程。共享 Skill 位于 `~/.agents/skills/intelligent-ui`，备份位于 `~/.agents/.orca-skill-backups`，本机模板位于 `~/.agents/intelligent-ui/components`，同一系统用户下跨会话可见。请勿导入对话原文、个人信息、脚本或私有数据。语法检查不能确保所有内容均已脱敏。
- 页面自包含，交互状态不回传。HTML 图解留在当前聊天目录，仍可能随聊天分享。停用或卸载插件不会移除用户选择安装的 Skill、链接、备份和模板。需要彻底移除时检查这些路径并仅清理自己安装的副本。
- 该社区项目独立于 Orca、DeepSeek 和 OpenAI。使用 Orca 的 MCP Apps 和内联 HTML 能力，不修改消息流。测试脚本位于 `test/`，可通过根目录 `package.json` 的 `npm run build`、`npm test`、`npm run test:browser`、`npm run validate` 统一运行；更多开发和许可证说明见[英文说明](README.md)。

## 引用与署名

如果你二开、集成或撰文介绍 Intelligent UI，欢迎附带本仓库链接 [lyh20073/orca-intelligent-ui](https://github.com/lyh20073/orca-intelligent-ui) 并注明来源。代码复用仍遵循 [MIT 协议](LICENSE)。

## Intelligent UI 讨论群

欢迎加入 QQ 群 **425540944**，分享组件示例、交流使用经验或提出功能建议。
