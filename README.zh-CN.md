# Intelligent UI for Orca

[English](README.md) · [发布包](https://github.com/lyh20073/orca-intelligent-ui/releases) · [语法](intelligent-ui/references/jsx.md)

在 Orca 原生聊天里，Agent 可以把可操作的小图放在对应段落。试试问「为什么傍晚的影子更长？」或「单次 30 元，包月 180 元，去几次才值得办卡？」

侧边栏预览（示例环境）。拖动太阳看影子变化，或切换到月卡示例，点按曲线比较费用。

<img src="docs/panel.png" alt="太阳与影子" width="320"> <img src="docs/pass.png" alt="单次与月卡" width="320">

## 使用插件

1. 需要 Orca 1.4.314 或以上和本机 Node.js 22 或以上。打开设置中的插件功能，在插件中心查找 Intelligent UI，也可以通过 Git 安装 `lyh20073/orca-intelligent-ui@v4.0.1`。确认作者、版本、代码和权限后再批准。
2. 打开右侧 Intelligent UI 面板。内置示例可直接试用。在「聊天接入」中按需安装或升级共享 Skill。已有安装只升级可识别版本，先备份。面板不修改全局提示。插件设置可以选择首屏示例。
3. 打开 Settings → Chat UI → Inline visuals，新建支持本地工具和共享 Skill 的原生聊天。部分 Agent 需要额外的技能目录链接，见下文。Agent 是否自动选用仍取决于它和会话配置。
4. 可选。在设置的 MCP servers → From plugins 中为对应 Agent 和工作区启用 intelligent-ui。先安装 V4 Skill，确保 Node 在 PATH。服务器只从本机共享目录启动，提供 visual_list 和 visual_render。没有继承 ORCA_CHAT_SCRATCH_DIR 时改用当前会话的脚本。不要手填其他会话的路径。多图使用 --reply。

## 单独安装 Skill

下载并解压发布包，在项目根目录运行以下命令。需要同一台机器上的 Orca CLI 可用。独立安装器会为检测到的其他技能入口建立链接。已知旧版用第二条命令升级。

```sh
node install.mjs
node install.mjs --upgrade
```

不依赖 npm 安装。在聊天外体验独立页面可以运行 `node intelligent-ui/scripts/render.mjs --standalone examples/wave.jsx`，打开返回的文件。若从 V3.0 升级且保留了备份，可用 `node install.mjs --restore-3.0` 回退，回退前停用 V4 MCP。

## 组件与权限

- 面板中可预览示例、导入已检查的通用 JSX、查看调用参数和移出本机模板。导入要求有 Param 和无敏感信息的示例值。仅使用小写字母开头的英文短名，可加数字和连字符。移出需再次确认，原文件保留为 .bak。
- 例如在项目目录运行 `node intelligent-ui/scripts/render.mjs --save window-overlap examples/window-overlap.jsx` 后，Agent 可以在 ui 围栏中使用 `{"use":"window-overlap","params":{"width":3,"step":5,"unit":"页"}}`。完整示例见[分段图文](intelligent-ui/references/reply.md)。
- 插件使用本机账户权限运行 Node 工作进程。共享 Skill 位于 `~/.agents/skills/intelligent-ui`，备份位于 `~/.agents/.orca-skill-backups`，本机模板位于 `~/.agents/intelligent-ui/components`，同一系统用户下跨会话可见。请勿导入对话原文、个人信息、脚本或私有数据。语法检查不能确保所有内容均已脱敏。
- 页面自包含，交互状态不回传。聊天图留在当前聊天目录，仍可能随聊天分享。停用或卸载插件不会移除用户选择安装的 Skill、链接、备份和模板。需要彻底移除时检查这些路径并仅清理自己安装的副本。
- 该社区项目独立于 Orca 和 OpenAI。当前使用 Orca 的内联 HTML 能力，不修改消息流。开发、测试和许可证见[英文说明](README.md)。
