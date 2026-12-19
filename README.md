# Intelligent UI for Orca

[简体中文](README.zh-CN.md) · [Releases](https://github.com/lyh20073/orca-intelligent-ui/releases) · [Orca directory](https://orca.dev/plugins/lyh20073/orca-intelligent-ui)

Place a small interactive diagram next to the paragraph it explains in Orca native chat. Change a price and see when the recommendation flips.

> [!IMPORTANT]
> **After installing the plugin, install the shared skill from Intelligent UI → Set up chat → Install / upgrade skill to use it in chat.** Sidebar demos work immediately. Upgrading? Check that the sidebar shows Skill 4.1.0. MCP is optional.

**New in 4.1** · Render 1–8 figures in one call and return only the inline directives to the agent. If a reply shows raw JSX, [paste it into the sidebar](#recovery) to preview it without another model call.

## Highlights and examples

| Explain motion · [Sun and shadow](examples/sun-shadow.jsx) | Compare options · [Monthly pass](examples/break-even.jsx) | Reuse a template · [Progress](examples/project-progress.jsx) |
| --- | --- | --- |
| Move the sun or press play. At 45°, the shadow of a 2 m pole is 2 m long. | Adjust prices and visits. At 30 per visit vs 180 monthly, six visits tie and seven save 30. | Import once, then ask “Show 80% using project-progress.” Copy the JSX or save it as a file. |
| <img src="docs/panel.png" alt="Sun angle" width="250"> | <img src="docs/pass.png" alt="Break-even point" width="250"> | <img src="docs/export.png" alt="Export progress template" width="250"> |

<details><summary>Sidebar help (all screenshots use sample data)</summary>

<img src="docs/help.png" alt="Setup / 使用帮助" width="350">

</details>

## Quick start

1. Use Orca 1.4.314+ and Node.js 22+ on the same machine. Enable plugins. In Settings → Plugins, install a published version from Git, e.g. `lyh20073/orca-intelligent-ui@v4.1.0`. Review the publisher and full-access worker before approving. CLI alternative:

   ```sh
   orca plugin install lyh20073/orca-intelligent-ui@v4.1.0
   ```

2. Open **Intelligent UI** in the sidebar. Open Help for a guided walkthrough, then choose **Set up chat → Install / upgrade skill**. The shared skill is an explicit, separate install. Existing recognized versions are backed up. The plugin leaves global agent prompts alone. Pick the opening example in plugin settings.
3. Enable **Settings → Chat UI → Inline visuals**. Start a new native chat with a local agent that can read shared skills and run commands. Try “Use intelligent-ui to compare 30 per visit with a 180 monthly pass. Let me change prices and visits.” After setup you can ask directly without opening the sidebar. Automatic use depends on the agent. The sidebar follows English or Chinese UI language, and the bundled demo labels and detailed skill reference are in Chinese.
4. **Optional MCP.** After installing the v4 skill, enable intelligent-ui in Settings → MCP servers → From plugins for the desired agent and workspace. The local stdio server requires Node on PATH. It exposes `visual_list` and `visual_render`. Rendering needs a per-chat process with the current chat's inherited `ORCA_CHAT_SCRATCH_DIR`. For clients that filter environment variables or share a server across chats, use the skill's renderer in the current shell instead. Never supply another chat's directory.

<a id="recovery"></a>

## Seeing raw UI code on a follow-up?

Open **Seeing UI code? Preview it here** and paste one complete JSX figure or Markdown with 1–8 top-level ui fences containing JSX. Switch temporary previews in the dropdown. Clear them when done. This local preview neither saves templates nor changes chat history. JSON, scripts and HTML are unsupported here.

For visual replies, run `node intelligent-ui/scripts/render.mjs --reply --compact draft.md` once to get only the ordered directives. Omit `--compact` to keep prose. The local check processes the supplied draft without polling history or calling a model. It cannot intercept a final answer that bypasses the renderer.

<details><summary>See the multi-figure recovery preview</summary>

<img src="docs/recovery.png" alt="JSX preview / 恢复预览" width="350">

</details>

## Standalone and skill-only use

Download and extract the release ZIP. From its root, try a preview with no Orca connection or npm install:

```sh
node intelligent-ui/scripts/render.mjs --standalone examples/wave.jsx
```

Open the printed file in a browser. For a shared skill install with links for other detected agents, use `node install.mjs` with the local Orca CLI available. For an earlier supported release, run `node install.mjs --upgrade`. To restore a backed-up v3.0 skill, disable the MCP server and run `node install.mjs --restore-3.0`.

## Design a figure once

Choose **Import a template → Fill example → Save locally**, or run the commands below. Select the local template under **Export template** to copy or save JSX. Review defaults before sharing. Slider changes are temporary.

```sh
node intelligent-ui/scripts/render.mjs --save project-progress examples/project-progress.jsx
node intelligent-ui/scripts/render.mjs --list progress
```

Use the following JSON inside a top-level `ui` fence in a draft. Set done from 0 to 100.

```json
{"use":"project-progress","params":{"done":80}}
```

In a writable Orca chat, pass the draft to `node intelligent-ui/scripts/render.mjs --reply draft.md`. Return the resulting directives between the matching paragraphs. Up to eight independent pages per answer. See the [sample draft](intelligent-ui/references/reply.md), [JSX syntax](intelligent-ui/references/jsx.md) and [examples](examples). Native inline HTML is used after generation. No streaming interception.

## Local files and trust

- The plugin runs a trusted worker with your OS account's access. It reads the bundled samples, checks the installed skill version and reads local templates. It writes templates or installs the shared skill on request. The MCP launcher imports the installed script from your home directory. Only use trusted installations.
- Installed files live under `~/.agents/skills/intelligent-ui`. Backups are in `~/.agents/.orca-skill-backups`. Local templates in `~/.agents/intelligent-ui/components` are shared across chats under your OS account. Archive keeps a .bak copy. Uninstalling the plugin leaves these files and any separately installed skill links in place. Remove only your own links and copies if desired.
- Import only reviewed, generic JSX with Param defaults. Never include personal data, chat history, keys or private examples. Validation cannot identify every sensitive string. The renderer only interprets supported expressions. Generated pages run locally and may travel with shared conversations. Interacting with them does not send messages or grant approval.

## Development

```sh
node plugin/build.mjs
node --test test.mjs v2.test.mjs v3.test.mjs v4.test.mjs
orca plugin validate .
orca plugin check .
```

Regenerate the committed panel after changing its template, CSS or runtime. With Orca running, `node browser-check.mjs` tests narrow and wide layouts in a temporary browser tab. GitHub Actions runs offline tests on Windows and Linux and packages the tracked tree.

Independent community project, unaffiliated with Orca or OpenAI. [MIT](LICENSE). The offline parser includes Acorn 8.15.0 and acorn-jsx 5.3.2, with local CommonJS import paths. See [Acorn license](intelligent-ui/vendor/LICENSE-acorn) and [acorn-jsx license](intelligent-ui/vendor/LICENSE-jsx).
