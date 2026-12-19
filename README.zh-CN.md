# Intelligent UI for Orca

[English](README.md) · [发布包](https://github.com/lyh20073/orca-intelligent-ui/releases) · [语法](intelligent-ui/references/jsx.md)

让 Agent 在解释到关键处时插入一张可操作的小图。读到费用比较时，直接改价格就能看到结论何时改变。

> [!IMPORTANT]
> **安装插件后，还需在侧边栏「Intelligent UI → 聊天接入 → 安装或升级共享技能」安装 Skill，才能在聊天里使用。** 仅预览示例无需安装 Skill。从旧版升级时，请确认面板顶部显示 Skill 4.1.0。MCP 可选。

**4.1 新功能** · 追问时可一次渲染 1–8 张图，只向 Agent 返回内联指令。如果聊天里出现 JSX，[粘贴到侧边栏恢复预览](#recovery)，无需再次调用模型。

## 功能亮点与示例

| 动态讲解 · [太阳与影子](examples/sun-shadow.jsx) | 交互比较 · [单次与月卡](examples/break-even.jsx) | 模板复用 · [项目进度](examples/project-progress.jsx) |
| --- | --- | --- |
| 拖动太阳或播放动画。高度角到 45° 时，2 米杆的影子也长 2 米。 | 改价格和次数。单次 30 元、月卡 180 元时，6 次持平，第 7 次省 30 元。 | 导入一次，下次只需说「用 project-progress 显示 80% 的进度」。可复制 JSX 或另存文件。 |
| <img src="docs/panel.png" alt="太阳高度角" width="250"> | <img src="docs/pass.png" alt="月卡临界点" width="250"> | <img src="docs/export.png" alt="导出进度组件" width="250"> |

<details><summary>查看侧边栏使用帮助（以上截图均使用示例数据）</summary>

<img src="docs/help.png" alt="Setup / 使用帮助" width="350">

</details>

## 使用插件

1. 需要 Orca 1.4.314 或以上和本机 Node.js 22 或以上。打开设置中的插件功能，在插件中心查找 Intelligent UI，也可以通过 Git 安装已发布版本（例如 `lyh20073/orca-intelligent-ui@v4.1.0`）。确认作者、版本、代码和权限后再批准。
2. 打开右侧 Intelligent UI 面板。内置示例可直接试用。首次使用请展开顶部「使用帮助」，点击「前往聊天接入」安装共享 Skill。已有安装只升级可识别版本，先备份。面板不修改全局提示。插件设置可以选择首屏示例。
3. 打开 Settings → Chat UI → Inline visuals，新建支持本地工具和共享 Skill 的原生聊天。试问「用 intelligent-ui 比较单次 30 元和月卡 180 元，让我调整价格和次数。」以后直接提问即可，无需每次打开侧边栏。部分 Agent 需要额外的技能目录链接，见下文。Agent 是否自动选用仍取决于它和会话配置。
4. 可选。在设置的 MCP servers → From plugins 中为对应 Agent 和工作区启用 intelligent-ui。先安装 V4 Skill，确保 Node 在 PATH。服务器只从本机共享目录启动，提供 visual_list 和 visual_render。没有继承 ORCA_CHAT_SCRATCH_DIR 时改用当前会话的脚本。不要手填其他会话的路径。多图使用 --reply。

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

不依赖 npm 安装。在聊天外体验独立页面可以运行 `node intelligent-ui/scripts/render.mjs --standalone examples/wave.jsx`，打开返回的文件。若从 V3.0 升级且保留了备份，可用 `node install.mjs --restore-3.0` 回退，回退前停用 V4 MCP。

## 组件与权限

- 面板中可预览示例、导入已检查的通用 JSX、查看调用参数和移出本机模板。导入要求有 Param 和无敏感信息的示例值。仅使用小写字母开头的英文短名，可加数字和连字符。移出需再次确认，原文件保留为 .bak。
- 试用「导入组件 → 填入示例 → 存入本机库」。在 ui 围栏中使用 `{"use":"project-progress","params":{"done":80}}`。选中本机组件，展开「导出组件」复制或另存 JSX。导出保留模板默认值，不包含滑块调整。分享前检查内容。完整示例见[分段图文](intelligent-ui/references/reply.md)。
- 插件使用本机账户权限运行 Node 工作进程。共享 Skill 位于 `~/.agents/skills/intelligent-ui`，备份位于 `~/.agents/.orca-skill-backups`，本机模板位于 `~/.agents/intelligent-ui/components`，同一系统用户下跨会话可见。请勿导入对话原文、个人信息、脚本或私有数据。语法检查不能确保所有内容均已脱敏。
- 页面自包含，交互状态不回传。聊天图留在当前聊天目录，仍可能随聊天分享。停用或卸载插件不会移除用户选择安装的 Skill、链接、备份和模板。需要彻底移除时检查这些路径并仅清理自己安装的副本。
- 该社区项目独立于 Orca 和 OpenAI。当前使用 Orca 的内联 HTML 能力，不修改消息流。开发、测试和许可证见[英文说明](README.md)。
