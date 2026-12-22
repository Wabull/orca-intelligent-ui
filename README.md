# Intelligent UI · Orca · DeepSeek Harness · Antigravity

[简体中文](README.zh-CN.md) · [Orca](#orca) · [DeepSeek Harness](#deepseek-harness) · [Antigravity](#antigravity) · [v4.8.1](https://github.com/lyh20073/orca-intelligent-ui/releases/tag/v4.8.1) · [JSX reference](intelligent-ui/references/jsx.en.md)

Put interactive diagrams next to the explanation in chat. Drag a slider to compare three outcomes at once, or follow a task as it branches across a network.

**Orca 4.8.1 · Task boards**　Open **Tasks → Overview** for local bots and projects. In **Scopes**, copy either the current workspace or current bot prompt into the relevant Orca chat to request a fresh scan. Local completion marks follow the same task across views and scans. Uncheck to restore the latest source status. In this pre-release source tree (`4.8.2-rc.1`, pending the next stable release), selected-bot and overview queries also read open native Orca bot items via read-only `orca bot item list --json` without requiring Todo Kanso.

**Library** holds built-in and personal components. **Help** contains demos and preview recovery. **Settings** controls theme, language, downloads, setup and updates. Thanks to [@Wabull for PR #3](https://github.com/lyh20073/orca-intelligent-ui/pull/3), which contributed the single-agent and team trackers.

**Local data**　A fresh shared skill installation enables `save`, `kanso`, and `orca` by default (snapshot saving, read-only Todo Kanso queries, and read-only Orca activity plus native bot item queries in `4.8.2-rc.1`). Subsequent manual or automatic skill upgrades, reinstalls, and ordinary panel use preserve any existing opt-outs, and incomplete settings files fail closed without enabling omitted keys. [Disable them from the installation guide](#turn-off-task-board-features). Opening the sidebar reads saved snapshots without scanning. A task query checks available local sources using `--environment local` and returns a summary to the current chat. In `4.8.2-rc.1`, selected-bot (`--bot`) and overview queries read open native Orca bot items (`orca bot item list --json`, paginated with `--cursor`, matched by authoritative bot ID), and selected-bot Kanso session matching calls `orca bot chats --all --json` (falling back when an older CLI rejects `--all` without crediting unverified closed chats) while discarding chat previews and keeping only chat IDs in memory during the scan. Workspace and project views stay strictly scoped. Kanso requires access to `todos.list`. If a source is unavailable, you can supply verified tasks. Retained snapshots under `~/.agents/intelligent-ui/boards` and rendered output are projected through a strict field allowlist: only item number/ref, title, status, owner, next step, brief evidence, and active worker count are retained or displayed — never private descriptions, raw chat text, attachments, notes, or credentials. You can archive or delete snapshots. Completion marks are stored separately and never written back to the source. Ask for a preview without saving to skip a single snapshot.

**Orca 4.8.1** puts diagrams in the final reply by default. Codex and Claude can generate 1–8 independent figures in one batch and place each beside the paragraph it explains.

- Upgrade the shared skill, enable **Inline visuals** and start a new chat. Orca keeps the title bar above each figure.
- Native MCP Apps cards are off by default. For testing, set `INTELLIGENT_UI_NATIVE_CARDS=1` in the MCP server environment and restart the server. A compatible client is required.
- **Antigravity inside Orca** uses that HTML path on Orca 1.4.316. The standalone [Antigravity App plugin](#antigravity) has its own card support.

[▶ Watch the demo on Bilibili](https://www.bilibili.com/video/BV1RMU9zjEjR/) · [See the full conversation](#deepseek-harness-chat-example)

| Summary card | Layered grids | Linked controls |
| --- | --- | --- |
| [![Card](docs/example-0.png)](examples/summary-card.jsx) | [![Matrix](docs/example-2.png)](examples/matrix-sum.jsx) | [![Controls](docs/example-5.png)](examples/linked-controls.jsx) |

Orca 4.8.1 includes [20 components](intelligent-ui/basic). The published DeepSeek Harness 4.5.0 and Antigravity 0.1.1 packages include 18. Orca and DeepSeek Harness also offer [10 demos](examples) and personal templates.

| Host | Current version | Download / Index | Host range |
| --- | --- | --- | --- |
| Orca | **4.8.1** | [Orca directory](https://orca.dev/plugins/lyh20073/orca-intelligent-ui) · [ZIP](https://github.com/lyh20073/orca-intelligent-ui/releases/download/v4.8.1/Intelligent-UI-4.8.1.zip) | Orca 1.4.314+ |
| DeepSeek Harness | **4.5.0** | [TGZ](https://github.com/lyh20073/orca-intelligent-ui/releases/download/v4.5.0/dsh-intelligent-ui-4.5.0.tgz) · [Index](#deepseek-harness) | DSH `>=0.2.2-rc.2 <0.4.0-0` |
| Antigravity | **0.1.1** | [Plugin ZIP](https://github.com/lyh20073/orca-intelligent-ui/releases/download/v4.6.1/intelligent-ui-antigravity-0.1.1.zip) · [Setup](#antigravity) | Antigravity App 2.34+ |

> Try “Use Intelligent UI to show two intervals of length 4. Let me slide the second one to see the overlap and gap.”

## DeepSeek Harness chat example

This example uses six inline diagrams to explain arithmetic tensor geometry, from tensor slices to the cost of matrix multiplication.

![An English DeepSeek Harness conversation illustrating tensor slices, rank, secant varieties, number fields and multiplication counts.](docs/deepseek-harness-chat-en.png)

## Choose a visual by the question

The [agent use-case guide](intelligent-ui/references/use-cases/README.md) covers comparisons, processes, changes, status, plans, diagnosis, scenarios and evidence. Each entry shows what information you need, when a visual helps and a small example.

Thanks to [Wabull](https://github.com/Wabull) for the optional guide in [PR #2](https://github.com/lyh20073/orca-intelligent-ui/pull/2). Orca and DeepSeek Harness can draw directly when the design is clear or a guide is missing.

Version 4.5 adds Checklist, Tabs and Comparison. See the [combined example](test/fixtures/components.jsx). In this source tree (pending the next release packages), the bundled `task-tracker` and `team-tracker` templates (backed by `<TaskTracker>`) add compact single-bot and whole-team task snapshots with status filters, distribution bars, expandable next steps/evidence, and team search, roster, and paging. Checking items or filtering is local to the figure, counts each task once, and cannot submit approvals or modify live tasks.

## Language

Use **Auto / 中文 / English** in Settings at the bottom of the Orca sidebar. Auto follows Orca. The selection updates the panel UI, help text, controls, available basic previews, and **10 bundled demos**.

Orca has separate **Single task tracker** and **Team task tracker** switches in Settings. Both start enabled. You get 20 basic components with both on, 19 with either off, and 18 with both off. The sidebar and newer shared Skill, CLI, and MCP tools running as the same local user apply these settings to new figures and recompilation. Existing self-contained figures keep their controls and the existing download rules. Check the live catalog before choosing a tracker, and use a plain list if the needed mode is off.

All three plugins include English instructions and an [English JSX guide](intelligent-ui/references/jsx.en.md). The longer Chinese reference, reply examples, DSH developer notes and raw bundled template labels remain in Chinese. For English chat labels, request custom JSX in English.

## Previews and image exports

- Plot snaps to nearby samples and reuses unchanged paths when the cursor moves. Try [Graph, Sequence, Bar, Area, Table, Toggle and linked Use inputs](test/fixtures/interactive.jsx). Dynamic numeric display inputs are read-only. Initial values and ranges remain static.
- In Orca, open Settings → Setup & maintenance. It checks Node and the installed skill, points you to the Inline visuals setting and lets you copy a test prompt. The Inline visuals setting must be checked manually.
- **PNG / SVG** exports the current view. Native cards show buttons when downloads are enabled and the host supports saving files. Orca HTML figures use a signed local link in your browser. Keep this link private. If buttons are missing or a link expires, open the Intelligent UI sidebar to start the download service and regenerate the figure.
- **Show PNG / SVG download buttons** is on by default. In Orca settings it controls the sidebar preview and new chat figures. Turning it off stops the download service. In DSH, use the switch in the installed plugin details.

## Updates

Intelligent UI's automatic checks are **off by default**. Manual checks are always available.

- **In the Orca panel** · Use **Settings → Version & updates** to check the stable GitHub release. If the API is rate-limited or unavailable, the panel can read GitHub's official release-page redirect; it will say that it did not verify the download with the API. With automatic checks on, the open panel checks daily after a normal check and retries after an hour if GitHub or the local CLI could not be verified. If you had this switch on before, it now checks for updates only. The panel does not install plugin code.
- **Install a catalog update** · Use [Orca Settings → Plugins → Updates](https://orca.dev/docs/plugins/overview#manage-installed-plugins) to review the version offered by the catalog, then choose **Update**. To let Orca apply eligible catalog updates, use **Settings → Plugins → ⋯ → Update plugins automatically**. That is Orca's catalog-wide option, separate from the Intelligent UI toggle. The catalog may lag GitHub. If Orca requests new access, keep the current version until you finish reviewing permissions there.
- **Review a version from Git or ZIP** · For a Git install, keep the existing reference or copy the release URL into Orca's **Add plugin → From a Git URL** and review the exact version, commit and permissions before installing. The panel cannot tell whether an existing Git source tracks a tag, branch, or pinned commit, and Orca's CLI update does not accept a target version. If you use a local copy, you can also download and extract the official release ZIP, then select the folder containing `orca-plugin.json` via **From a folder**. Never overwrite Orca's managed install directory. Keep the source and version shown by Orca if you did not intend to change them.
- **Shared skill** · After the plugin updates, reopen the panel. Under **Set up chat**, review the shared skill version and upgrade it if needed. Auto-upgrade shared skill is a separate opt-in. It upgrades recognized older copies and preserves board preferences. Copy diagnostics without paths or account details, or download the ZIP after the API confirms the asset. The [task board settings instructions](#turn-off-task-board-features) apply after any shared-skill upgrade.
- **DeepSeek Harness** · Open **Plugins → Installed → dsh-intelligent-ui**. In **Version** below the source information, check for updates and expand the release history to see compatibility. Enable Custom Plugin Index and add the index below if needed. Confirm a manual update in place. DSH handles installation for compatible stable releases pinned to commits in this repository. Automatic updates are local to the client. Local links and TGZ files need a one-time switch to the indexed Git source. Older DSH builds without detail sections or the update API can still use the TGZ.

## Antigravity

Check off items, switch categories and filter differences directly in [Antigravity App](https://antigravity.google/docs/mcp-apps/) replies. The CLI and IDE receive a text summary. The bundled MCP server runs locally without a public endpoint or Orca.

**Install** [Antigravity 0.1.1](https://github.com/lyh20073/orca-intelligent-ui/releases/download/v4.6.1/intelligent-ui-antigravity-0.1.1.zip). Extract the ZIP into `intelligent-ui-antigravity-0.1.1` with `plugin.json` at its root. From the parent directory, run these commands with the Antigravity CLI.

```sh
agy plugin validate ./intelligent-ui-antigravity-0.1.1 --strict
agy plugin install ./intelligent-ui-antigravity-0.1.1
```

Start a new chat and ask “Use Intelligent UI for a packing checklist. I have my ticket and still need my ID and charger.” Checking ID should move progress from 1/3 to 2/3.

When you use Antigravity inside Orca, Orca handles the figure. The Antigravity plugin hides its tools and rejects direct calls when it detects an Orca session. If an older server is still running after an update, restart `figures` in the plugin manager. [Build from source or uninstall](antigravity/README.md)

## DeepSeek Harness

Diagrams center within the message and resize with the available space. The declared range includes DSH 0.3.0-rc.4 and later 0.3.x builds, including prereleases. The bundle registers its own skill and renders completed `intelligent-ui` blocks in chat. The declaration stays in the message with no per-figure HTML file. Personal library commands require Node.js 22+.

Enable Custom Plugin Index under experimental plugins. In Discover, add the following index, search for `dsh-intelligent-ui` and review the source and version before installing.

```text
https://raw.githubusercontent.com/lyh20073/orca-intelligent-ui/main/dsh-index.json
```

Alternatively, download the [DSH package](https://github.com/lyh20073/orca-intelligent-ui/releases/download/v4.5.0/dsh-intelligent-ui-4.5.0.tgz), run the command in the download folder, then restart the desktop app and open a new chat.

```sh
dsh plugin --profile desktop add ./dsh-intelligent-ui-4.5.0.tgz
```

[DSH build notes](dsh/README.md) · [Index guide](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/plugin-market.md)

## Orca

Users whose earlier version cannot check for updates can install `lyh20073/orca-intelligent-ui@v4.8.1` from Git in Orca settings, then upgrade the shared skill.

[Orca directory](https://orca.dev/plugins/lyh20073/orca-intelligent-ui) · [Download Orca ZIP](https://github.com/lyh20073/orca-intelligent-ui/releases/download/v4.8.1/Intelligent-UI-4.8.1.zip)

> After installing or updating, choose **Settings → Set up chat → Install / upgrade skill** in the sidebar. Check for Skill 4.8.1. New chat figures have responsive padding on all sides. Existing HTML stays unchanged. Sidebar previews work without the skill.

1. Use Orca 1.4.314+ and Node.js 22+ on the same machine. Enable plugins. In Settings → Plugins, install a published version from Git, e.g. `lyh20073/orca-intelligent-ui@v4.8.1`. Review the publisher and full-access worker before approving. CLI alternative:

   ```sh
   orca plugin install lyh20073/orca-intelligent-ui@v4.8.1
   ```

2. Open **Intelligent UI** in the sidebar. Open Help for a guided walkthrough, then choose **Settings → Set up chat → Install / upgrade skill**. The shared skill is an explicit, separate install. Existing recognized versions are backed up. The plugin leaves global agent prompts alone. Pick the opening example in plugin settings.
3. Enable **Settings → Chat UI → Inline visuals**. Start a new native chat with a local agent that can read shared skills and run commands. Try “Use intelligent-ui to compare 30 per visit with a 180 monthly pass. Let me change prices and visits.” After setup you can ask directly without opening the sidebar. Automatic use depends on the agent. Use **Auto / 中文 / English** in the sidebar for UI, help, controls, 20 basic components, and 10 demo previews; the raw `.jsx` source files and detailed skill reference docs remain in Chinese (see [Language](#language)).
4. Optionally enable Intelligent UI in **Settings → Skills & MCP → From plugins**. Inline batch rendering works without MCP.

### Turn off task board features

A fresh installation of the shared skill enables local snapshot saving, Todo Kanso queries and Orca activity queries by default. Manual and automatic skill upgrades, reinstalls and ordinary panel use preserve existing opt-outs (and incomplete settings files keep omitted keys disabled). To turn all three off, run this in PowerShell or bash.

```sh
node "$HOME/.agents/skills/intelligent-ui/scripts/orca-boards.mjs" configure all off
```

Replace `all` with `save`, `kanso` or `orca` to disable one feature. Use `on` to enable it again. Upgrades and opening the panel keep your choices. Disabling features leaves existing snapshots intact without exposing disabled source rows as a fallback.

**Todo Kanso is optional.** Without its `todos.list` endpoint, live Kanso tasks are unavailable; in the `4.8.2-rc.1` pre-release source tree, **Overview** and **Current bot** queries still read open native Orca bot items when `orca` queries are enabled. Turning `orca` off disables Orca activity, bot chat ID matching, and native bot item queries, and stays off across upgrades. Workspace and project scopes without Kanso can still use supplied verified tasks (`--stdin`), and **Overview** can summarize saved scopes (`cached`). With no available source, the query reports missing data. Diagrams work independently.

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

Open the printed file in a browser. For a shared skill install with links for other detected agents, use `node install.mjs` with the local Orca CLI available. For an earlier supported release, run `node install.mjs --upgrade`. To restore a backed-up v4.4.0 skill, disable the MCP server and run `node install.mjs --restore-4.4.0`.

## Design a figure once

Choose **Import a template → Fill example → Save to Personal**, or run the commands below. Select the local template under **Export template** to copy or save JSX. Review defaults before sharing. Slider changes are temporary.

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
- Basic components ship offline from `intelligent-ui/basic/`. Personal contains personal templates shared across local agents. Examples have their own view and stay out of both catalogs.
- Installed files live under `~/.agents/skills/intelligent-ui`. Backups are in `~/.agents/.orca-skill-backups`. Local templates in `~/.agents/intelligent-ui/components` are shared across chats under your OS account. Archive keeps a .bak copy. Uninstalling the plugin leaves these files and any separately installed skill links in place. Remove only your own links and copies if desired.
- Import only reviewed, generic JSX with Param defaults. Never include personal data, chat history, keys or private examples. Validation cannot identify every sensitive string. The renderer only interprets supported expressions. Generated pages run locally and may travel with shared conversations. Interacting with them does not send messages or grant approval.

## Development

```sh
npm run build
npm test
npm run validate
```

Regenerate the committed panel after changing its template, CSS or runtime. With Orca running, `npm run test:browser` runs `test/browser-check.mjs` against narrow and wide layouts in a temporary browser tab. All tests live under `test/` (plus `dsh/test.mjs`), with zero runtime dependencies in the root `package.json`. GitHub Actions runs offline tests on Windows and Linux and packages the tracked tree.

Independent community project, unaffiliated with Orca, DeepSeek or OpenAI. [MIT](LICENSE). The offline parser includes Acorn 8.15.0 and acorn-jsx 5.3.2, with local CommonJS import paths. See [Acorn license](intelligent-ui/vendor/LICENSE-acorn) and [acorn-jsx license](intelligent-ui/vendor/LICENSE-jsx).

## Attribution

If you fork, integrate, or write about Intelligent UI, a link back to [lyh20073/orca-intelligent-ui](https://github.com/lyh20073/orca-intelligent-ui) and credit are appreciated. Code reuse remains governed by the [MIT License](LICENSE).

## Intelligent UI discussion group

Join the QQ group **425540944** to share examples, ask questions and discuss new features.
