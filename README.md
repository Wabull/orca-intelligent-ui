# Intelligent UI for Orca

[简体中文](README.zh-CN.md) · [Releases](https://github.com/lyh20073/orca-intelligent-ui/releases) · [Orca directory](https://orca.dev/plugins/lyh20073/orca-intelligent-ui)

Interactive diagrams between paragraphs in Orca native chat. The sidebar offers two demos and a local library of reusable templates. Move the sun to explore shadows, or tap the cost chart to compare pay-per-visit pricing with a monthly pass.

Sidebar previews using sample settings

<img src="docs/panel.png" alt="Sun and shadow" width="320"> <img src="docs/pass.png" alt="Cost comparison" width="320">

## Quick start

1. Use Orca 1.4.314+ and Node.js 22+ on the same machine. Enable plugins. In Settings → Plugins, install from Git using `lyh20073/orca-intelligent-ui@v4.0.1`. Review the publisher and full-access worker before approving. CLI alternative:

   ```sh
   orca plugin install lyh20073/orca-intelligent-ui@v4.0.1
   ```

2. Open **Intelligent UI** in the sidebar. Try a demo, then choose **Set up chat → Install / upgrade skill**. The shared skill is an explicit, separate install. Existing recognized versions are backed up. The plugin leaves global agent prompts alone. Pick the opening example in plugin settings.
3. Enable **Settings → Chat UI → Inline visuals**. Start a new native chat with a local agent that can read shared skills and run commands. Try “Use intelligent-ui to show how two four-page reading windows can overlap or leave a gap. Let me change the step.” Automatic use depends on the agent. The sidebar follows English or Chinese UI language, and the bundled demo labels and detailed skill reference are in Chinese.
4. **Optional MCP.** After installing the v4 skill, enable intelligent-ui in Settings → MCP servers → From plugins for the desired agent and workspace. The local stdio server requires Node on PATH. It exposes `visual_list` and `visual_render`. Rendering needs a per-chat process with the current chat's inherited `ORCA_CHAT_SCRATCH_DIR`. For clients that filter environment variables or share a server across chats, use the skill's renderer in the current shell instead. Never supply another chat's directory.

## Standalone and skill-only use

Download and extract the release ZIP. From its root, try a preview with no Orca connection or npm install:

```sh
node intelligent-ui/scripts/render.mjs --standalone examples/wave.jsx
```

Open the printed file in a browser. For a shared skill install with links for other detected agents, use `node install.mjs` with the local Orca CLI available. For an earlier supported release, run `node install.mjs --upgrade`. To restore a backed-up v3.0 skill, disable the MCP server and run `node install.mjs --restore-3.0`.

## Design a figure once

Save a reviewed generic template from the sidebar or run:

```sh
node intelligent-ui/scripts/render.mjs --save window-overlap examples/window-overlap.jsx
node intelligent-ui/scripts/render.mjs --list window
```

Use the following JSON inside a top-level `ui` fence in a draft. The sample has 12 positions. Use an integer width from 1 to 11 and a step from 0 to 12 minus the width.

```json
{"use":"window-overlap","params":{"width":3,"step":5,"unit":" pages"}}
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
