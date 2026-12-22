# Workspace checkup guide · Show me my workspace

Use this optional guide when the user asks **"Show me my workspace"**, **"给我看看我的工作区"**, or a focused question about how their agents, instructions, dependencies, permissions, resources, schedules, handoffs, costs, decisions, or cleanup candidates behave.

Every template below is a bundled, parameterized native Intelligent UI **report definition** with **no embedded demo data**: omitted or invalid numeric measurements default to `-1` and render as **Unknown**, and optional detail tables, sequences, graphs, comparisons, and checklists stay hidden until the caller explicitly sets `show*: 1` with authorized rows. Never infer sample identity from matching values, text, flags that default true, or missing fields. Use the **isolated labeled examples** below only when demonstrating a layout, and always keep key takeaways and caveats in prose alongside the figure.

## Entry point and progressive disclosure

Start with **`workspace-checkup`** when the user asks broadly for a workspace overview. Show two clear sections (**Understanding** and **Optimization**), short titles with plain questions, one-line outcomes tagged `[Issue]`, `[Unknown]`, or `[Clear]`, reconciled counts (`confirmedCount + unverifiedCount + clearCount = totalTopics`, with `waitingCount` kept distinct and any omitted count shown as `Unknown`), and an expandable **per-topic selector** inside each section (`1–3|4–6` for Understanding and `1–4|5–7` for Optimization, each choosing one topic tab at a time) displaying a stable topic ID (`[workflow-hierarchy]` .. `[cleanup]`), that topic's evidence gap, and a natural question the user can ask to open the corresponding detailed view. Do not show raw internal template IDs (`workspace-*`) as user-facing columns.

**Computed fields**: `totalTopics` is computed automatically as `confirmedCount + unverifiedCount + clearCount` only when all three counts are `>= 0` (otherwise `Unknown`), and the reconciliation line updates automatically from those numeric params. **Caller-supplied fields**: supply `scopeBadge`, bounded overview rows split across `uRowsA`/`uRowsB` (Understanding 1–3 and 4–6, up to 512 chars each = 1,024 chars total) and `oRowsA`/`oRowsB` (Optimization 1–4 and 5–7, up to 512 chars each = 1,024 chars total), and bounded per-topic selector tabs (`uNamesA`/`uDetailsA`, `uNamesB`/`uDetailsB`, `oNamesA`/`oDetailsA`, `oNamesB`/`oDetailsB`), keeping every field within the standard 512-character Param limit while preserving all 13 topics, stable topic IDs, and longer English and Chinese inputs in both sections simultaneously.

**Isolated labeled example (fictional data)**

```json
{
  "use": "workspace-checkup",
  "params": {
    "heading": "Sample · Workspace checkup",
    "scopeBadge": "Sample data · Fictional example (read-only)",
    "confirmedCount": 7,
    "unverifiedCount": 6,
    "clearCount": 0,
    "waitingCount": 3,
    "confirmedLabel": "Confirmed issues",
    "unverifiedLabel": "Unknown",
    "clearLabel": "Clear",
    "waitingLabel": "Waiting on owner",
    "sectionOptions": "Understanding (6)|Optimization (7)",
    "topicColumns": "Topic & question|One-line outcome",
    "uRowsA": "Hierarchy · Who owns each step?|[Issue] Editor drafts, publisher sends, no owner OK;Context · Which rules reached it?|[Issue] 2 conflicts, 1 dup, release policy unknown;Dependencies · What breaks?|[Unknown] Validator shared by 3 flows, dynamic unverified",
    "uRowsB": "Permissions · Who can send/spend?|[Unknown] 2 granted, 3 restricted, 2 unknown;Completion · What does done mean?|[Issue] Built, tested, deployed, phone check missing;Run diff · What changed?|[Unknown] 3 setup diffs, cause not isolated",
    "uNamesA": "Hierarchy|Context|Dependencies",
    "uDetailsA": "[workflow-hierarchy] Issue: No owner approval receipt (separate from release lead). Ask: \"Who owns each step?\";[context-audit] Issue: 2 conflicts, release policy unverified. Ask: \"Which rules reached the agent?\";[dependency-map] Unknown: Dynamic runtime calls unverified. Ask: \"What breaks if I remove this tool?\"",
    "uNamesB": "Permissions|Completion|Run diff",
    "uDetailsB": "[permission-map] Unknown: Publish & spend unverified. Ask: \"Which agents can publish or spend?\";[completion-evidence] Issue: Export not tested on phone. Ask: \"What does done mean here?\";[run-diff] Unknown: 3 diffs, cause unisolated. Ask: \"What changed since it worked?\"",
    "oRowsA": "Resources · PC usage?|[Unknown] 58 GB cache (1x), 60 GB free, procs unassigned;Automation · Overnight?|[Issue] 2 nightly jobs overlap 1h, mixed TZ;Work history · Time split?|[Issue] 22% rework, offline unlogged;Handoffs · Where stalled?|[Issue] 190m queue wait (88%), check recipient",
    "oRowsB": "Cost & pools · Pool use?|[Unknown] Premium pool 74%, 2 sessions unpriced;Decisions · Waiting on me?|[Issue] 3 waits block 4 unique tasks;Cleanup · Worth review?|[Unknown] 18 GB disk est., old branches unclear",
    "oNamesA": "Resources|Automation|Work history|Handoffs",
    "oDetailsA": "[resource-monitor] Unknown: 6.2 GB RAM unassigned. Ask: \"What consumes my PC?\";[automation-timeline] Issue: 2 nightly jobs overlap 1h on charted lanes. Ask: \"What runs overnight?\";[work-history] Issue: 22% rework, offline unlogged. Ask: \"Where did agents spend time?\";[handoff-delays] Issue: 190m wait dominates drafting. Ask: \"Where did work stall?\"",
    "oNamesB": "Cost & pools|Decisions|Cleanup",
    "oDetailsB": "[cost-usage] Unknown: 2 external sessions unbilled. Ask: \"What uses my model pool?\";[decision-backlog] Issue: 3 waits block 4 unique tasks. Ask: \"What decisions wait on me?\";[cleanup] Unknown: Old branches & idle proc unclear. Ask: \"What deserves cleanup?\""
  }
}
```

## Two organized sections

### 1. Workspace understanding ([detailed guide & labeled examples](understanding.md))

| View | Template ID | Natural questions |
| --- | --- | --- |
| Workflow hierarchy | `workspace-workflow-hierarchy` | Who reports to whom? Who delegates, approves and delivers? Who owns each step? / 谁负责哪一步？谁委派、审批与交付？ |
| Context audit | `workspace-context-audit` | What instructions are duplicated, conflicting, missing or never loaded? Which rules reached the agent? / 哪些规则冲突、重复、缺失或未加载？ |
| Dependency map | `workspace-dependency-map` | If I remove this tool, instruction or agent, what breaks? / 删掉这个工具、规则或 Agent 会影响什么？ |
| Permission map | `workspace-permission-map` | Which agents can read, write, publish, spend or communicate externally? / 哪些 Agent 能读写、发布、消费或外发？ |
| Completion evidence | `workspace-completion-evidence` | What does "done" mean? Where is the last verified step? / 完成了哪些证据？还缺哪一步验收？ |
| Last good run diff | `workspace-run-diff` | What changed since it worked? / 和上次成功相比变了什么？ |

### 2. Workspace optimization ([detailed guide & labeled examples](optimization.md))

| View | Template ID | Natural questions |
| --- | --- | --- |
| Resource monitor | `workspace-resource-monitor` | Which agents, repositories and caches consume my PC resources? / 什么占用了电脑磁盘、内存和缓存？ |
| Automation timeline | `workspace-automation-timeline` | What runs overnight? Where do scheduled tasks overlap? / 夜间跑什么？定时任务在哪重叠？ |
| Work history | `workspace-work-history` | Where did my agents spend their time this week? / 这周 Agent 的时间花在哪里？ |
| Handoff delays | `workspace-handoff-delays` | Where did work stall? How long did work wait in queue? / 交接卡在哪里？等待和执行各占多久？ |
| Cost and model usage | `workspace-cost-usage` | Which kinds of work consume my premium model allowances? / 哪类任务消耗了高阶模型额度？ |
| Decision backlog | `workspace-decision-backlog` | How much work is waiting on me, and what would each decision unlock? / 有多少工作在等我拍板，各解锁什么？ |
| Workspace cleanup | `workspace-cleanup` | Which abandoned branches, duplicate files and inactive processes deserve attention? / 哪些废弃分支、重复文件和闲置进程值得清理？ |

## Discovery examples

Agents can locate any view by keyword, Chinese or English topic, or template ID:

- **Orca CLI / script**: `node "$HOME/.agents/skills/intelligent-ui/scripts/render.mjs" --list workspace` (or `--list permission`, `--list cleanup`, `--list 交接`)
- **Orca / Antigravity MCP**: call `visual_list` with `{"query": "workspace"}` or a specific topic such as `"context"` or `"handoff"`, then pass `{"use": "<id>", "params": {...}}` (Orca) or `<UI title="..."><Use id="<id>" .../></UI>` (Antigravity) to `visual_render`.
- **DeepSeek Harness**: output an `intelligent-ui` fenced block containing `{"use": "<id>", "params": {...}}`.

### Language and caller parameter contract

Bundled report templates store Chinese default text strings. Orca's English sidebar preview translates those defaults automatically via `plugin/english.mjs`, whereas **CLI (`render.mjs`), MCP (`visual_render`), DSH (`intelligent-ui` fenced blocks), and Antigravity (`<Use id="..."/>`)** compile templates without a locale transform. When generating an **English** report through CLI, MCP, DSH, or Antigravity, callers must explicitly pass English text for every visible string parameter (heading, badges, labels, column headers, notes, fold labels, and takeaway — matching the complete English parameter maps in `understanding.md` and `optimization.md`). Chinese reports may rely on Chinese defaults for unchanged labels.

## Read-only gathering rules and safeguards

1. **Authorized read-only scope only.** Inspect only directories, manifests, logs, schedules, and process or git metadata the user authorized for the current workspace. Never scan outside scope.
2. **No passive monitoring or real actions.** Views never poll in the background, call external provider billing/API endpoints, delete files or branches, kill processes, change permissions, or submit approvals. Local toggles, tabs, choices, filters, and checklists affect only the figure.
3. **Never leak private data or sample claims into reports.** Report templates contain zero embedded demo data. Unspecified or invalid measurements stay **Unknown**, optional tables/sequences/graphs/checklists stay hidden until `show*: 1` is explicitly supplied with authorized rows, and raw files, chat messages, credentials, tokens, emails, and real account names stay out of saved templates and upstream examples.
4. **Mark missing evidence as Unknown.** Do not infer "unchanged", "unused", "applied", or "granted" when no log or receipt exists. Distinguish **Available → Loaded → Read → Applied** for instruction files.
5. **Do not double-count shared resources or dependencies.** Count shared caches, toolchains, blocked tasks, and shared dependencies once; keep disk GB and process RAM separate, never present a partial disk sum as total capacity, and list unassigned processes and uncertain items separately.
6. **Separate cost bases.** Keep confirmed charges, unbilled estimates, included pool limits, and unknowns in distinct buckets; never blend them into one total.
7. **Do not infer root cause from diffs.** A run comparison lists observed differences across model, instructions, tools, permissions, and inputs; isolate hypotheses before changing setup.
8. **Use labels alongside color.** Every status, risk level, or state must be readable from text alone in both light and dark themes and at narrow widths.
