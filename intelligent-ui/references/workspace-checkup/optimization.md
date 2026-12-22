# Workspace optimization views

Seven reusable native report templates for answering what consumes PC resources, what runs overnight and overlaps, where agents spent time, where handoffs stalled, which work consumes model allowances, what decisions block downstream work, and which cleanup candidates deserve careful review.

All templates default to neutral **Unknown** values (`-1` for unmeasured numeric inputs) and keep optional detail tables, sequences, graphs, and checklists hidden (`show*: 0`). Every JSON block below is an **isolated labeled fictional example** (`Sample · ...`). For a real workspace report, supply only authorized read-only measurements, never double-count shared resources, keep disk and memory units separate, never infer sample identity from matching values, and never trigger automatic monitoring, provider API calls, or destructive cleanup. For English reports over CLI, MCP, DSH, or Antigravity (which compile without sidebar locale translation), pass English text for every visible string parameter.

---

## 7. Resource monitor (`workspace-resource-monitor`)

**Use when** The user asks which agents, repositories, and caches consume disk, memory, or CPU.

**Authorized read-only inputs**
- Read-only OS disk free-space and authorized directory size summaries (repositories vs shared build/package caches).
- Read-only memory and recent CPU utilization snapshots for authorized workspace processes.
- **Count shared caches once** and list **unassigned processes separately** (never guess ownership).
- Leave any unmeasured partition (such as `otherGb` when system disk usage was not read) at `-1` (`Unknown`). Never pass `0` for an unmeasured partition.

**Computed vs caller fields**: All numeric metrics default to `-1` (`Unknown`). `Total disk` and the stacked disk `<Diagram>` render **only** when all four disk partitions (`otherGb`, `reposGb`, `cacheGb`, `freeGb`) are `>= 0` (and the bar only when their raw sum is `> 0`), scaling every bar segment directly from the **unrounded** raw sum (displaying `<0.01 GB` if a positive sum rounds to zero) so tiny fractional categories never clip outside the chart. When any partition is missing, `Total disk` stays `Unknown`, `partialDiskNote` is shown, and each measured partition is displayed individually without presenting a partial sum as total capacity. Memory (`0 <= memUsedGb <= memTotalGb`, `memTotalGb > 0`) and CPU (`0 <= cpuPct <= 100`) render `<Band>` bars only when valid, otherwise `Unknown`. The breakdown table stays hidden until `showBreakdown: 1` is explicitly passed with authorized `breakdownRows`.

**Isolated labeled example (fictional data)**

```json
{
  "use": "workspace-resource-monitor",
  "params": {
    "heading": "Sample · Resource monitor",
    "freeSuffix": " free",
    "growthBadge": "Sample · +18 GB in 7d",
    "missingText": "Unknown",
    "otherGb": 290,
    "reposGb": 92,
    "cacheGb": 58,
    "freeGb": 60,
    "memUsedGb": 24,
    "memTotalGb": 32,
    "cpuPct": 37,
    "partialDiskNote": "One or more disk partitions are unmeasured, so total disk capacity and the stacked bar stay unknown; measured partitions are listed below without presenting a partial sum as total capacity.",
    "totalLabel": "Total disk",
    "kOther": "System & other",
    "kRepos": "Repositories",
    "kCache": "Shared cache (1x)",
    "kFree": "Free space",
    "memLabel": "Memory in use",
    "cpuLabel": "CPU average (last 15 min)",
    "showBreakdown": 1,
    "breakdownColumns": "Category|Usage & owner|Notes",
    "breakdownRows": "Repos|92 GB · Workspaces A/B|Includes build outputs & worktrees;Shared cache|58 GB · Shared (1x)|Reused across repos, count once;Agent procs|4.8 GB RAM · Local|2 indexing & build tasks active;Other procs|6.2 GB RAM · Unknown|Unassigned, verify separately",
    "dedupFold": "Expand: Deduplication and attribution notes",
    "dedupNote": "Find the growth source before cleanup. Count shared caches once and list unassigned processes separately; stacked bars scale from the raw sum of measured partitions, and unmeasured disk, memory or CPU stays unknown."
  }
}
```

---

## 8. Automation timeline (`workspace-automation-timeline`)

**Use when** The user asks what runs overnight, where scheduled jobs overlap, or how last run compares with next schedule across time zones.

**Authorized read-only inputs**
- Authorized cron/scheduler definitions with explicit time zone labels (e.g. UTC vs local).
- Convert every charted bar (`jobAStart`/`jobADur`, `jobBStart`/`jobBDur`, `jobCStart`/`jobCDur`) into one shared 24-hour base time zone before checking overlaps.
- Read-only last-run logs and next scheduled timestamps; mark missing logs as **Unknown**.

**Computed vs caller fields**: All lane timings default to `-1` (`Unknown`). Each of the three lane slots supports three explicit states: **measured** (`0 <= start <= 24`, `0 <= dur <= 24`, including measured `dur: 0` idle), **known absent / empty slot** (`start: -2`, labeled `absentText`, never counted as `Unknown`), and **unknown / unmeasured** (`start: -1` or out-of-range, labeled `missingText`). Only measured lanes draw an idle background track and bars; every measured start and duration normalizes to **1-second integer precision** on a circular 24-hour clock (`86,400 s`) and compares as half-open `[start, end)` intervals with **exclusive ends**, using those exact normalized seconds for chart geometry, badge status, and explanation alike. The top badge names the actual measured lane count (`Measured lanes N: ...`) alongside `K / 3 Unknown` only when unknown lanes exist, so a 2-job schedule with an explicitly absent 3rd slot (`-2`) reports `Measured lanes 2: No overlap` with no unknown badge, while 2 colliding jobs + 1 unknown lane reports `Measured lanes 2: 1 h overlap` and `1 / 3 Unknown`. Adjacent schedules such as `6.1` for `0.2 h` beside `6.3` for `0.5 h` touch cleanly with `0` overlap, while genuine short overlaps `>= 1 s` (including `15 s` or `1 s` across midnight) stay distinct (`<0.01 h overlap`). If `scheduleRows` contains additional jobs beyond the three charted lanes, those extra rows are outside the charted overlap calculation. The schedule table stays hidden until `showSchedule: 1` is passed.

**Isolated labeled example (fictional data)**

```json
{
  "use": "workspace-automation-timeline",
  "params": {
    "heading": "Sample · Automation timeline",
    "tzBadge": "Sample · Base TZ UTC+08:00",
    "overlapPrefix": "Measured lanes ",
    "overlapSuffix": " overlap",
    "noOverlapText": "No overlap",
    "missingText": "Unknown",
    "absentText": "Absent",
    "jobALabel": "Repo index refresh",
    "jobAStart": 1,
    "jobADur": 2,
    "jobBLabel": "Dependency audit scan",
    "jobBStart": 2,
    "jobBDur": 2,
    "jobCLabel": "Snapshot archive sync",
    "jobCStart": 5,
    "jobCDur": 1,
    "hourUnit": " h",
    "kIdle": "Idle hours",
    "timelineLabel": "24h schedule lanes (1-second precision with exclusive ends; distinguishes measured, absent and unknown lanes; overnight jobs wrap)",
    "showSchedule": 1,
    "scheduleColumns": "Job|Window & overlap|Last vs next",
    "scheduleRows": "Repo index|01:00-03:00 UTC+8 · 1h overlap|OK (42m) · Next 01:00;Dep scan|02:00-04:00 UTC+8 · 1h overlap|OK (14m wait) · Next 02:00;Snap sync|21:00 UTC (05:00+8) · None|Unknown · Next 05:00",
    "tzFold": "Expand: Lane scope, 1-second boundary precision & overlap notes",
    "tzNote": "Timeline and overlap badge cover only the measured lanes above (additional rows in the schedule table are outside this overlap calculation); measured schedules normalize to 1-second precision as half-open [start, end) intervals (touching boundaries have zero overlap, deduplicated overlaps >= 1 s stay positive), absent slots (-2) stay distinct from unknown lanes (-1), unmeasured lanes never appear idle, and overnight jobs wrap past 00:00."
  }
}
```

---

## 9. Work history (`workspace-work-history`)

**Use when** The user asks where agents spent their time this week, how much coverage they achieved, and how much went to rework.

**Authorized read-only inputs**
- Authorized session/task timestamps grouped by period and activity category.
- Verified scope coverage counts (`0..100`, or `-1` when unknown) and explicit rework/retry entries.
- Exclude unlogged offline work from measured totals and list it as **Unknown**.

**Computed vs caller fields**: All four activity hours (`buildHours`, `verifyHours`, `reviewHours`, `reworkHours`) and `coveragePct` default to `-1` (`Unknown`). When all four activity hours are `>= 0` and their **unrounded** sum (`rawSum`) is `> 0`, every percentage divides by `rawSum` (displaying `<0.01 h` if a positive sum rounds to zero) so equal short intervals such as `1/60 h + 1/60 h` yield exact `50%` and `50%`. When all four hours are measured `0` (`rawSum === 0`), `Logged time` and `Rework time` retain `0 h` while undefined share bars and rework badge are omitted and `Rework share` displays `—`. If any activity hour is negative (`-1`), totals, rework share, and `<Band>` bars stay hidden/`Unknown`. The history table stays hidden until `showHistory: 1` is passed.

**Isolated labeled example (fictional data)**

```json
{
  "use": "workspace-work-history",
  "params": {
    "heading": "Sample · Work history",
    "periodBadge": "Sample · Period: last 7 days",
    "reworkSuffix": " rework",
    "missingText": "Unknown",
    "buildHours": 9.5,
    "verifyHours": 5.5,
    "reviewHours": 3.8,
    "reworkHours": 5.2,
    "coveragePct": 78,
    "totalLabel": "Logged time",
    "coverageLabel": "First-pass coverage",
    "reworkMetricLabel": "Rework time",
    "reworkShareLabel": "Rework share",
    "buildLabel": "Implementation",
    "verifyLabel": "Testing & verification",
    "reviewLabel": "Review & alignment",
    "reworkLabel": "Rework & retries",
    "showHistory": 1,
    "historyColumns": "Period & time|Activity & notes",
    "historyRows": "Mon-Tue · 9.5 h|Build · 3/3 modules, no rework;Wed · 5.5 h|Verify · Narrow & dark, 2 bugs;Thu · 3.8 h|Review · 2 reviews, wait excluded;Fri · 5.2 h|Rework · Retested 2 bugs, drift;Week · Unknown|Offline checks · Unlogged",
    "reworkRow": 4,
    "methodFold": "Expand: Coverage and rework accounting",
    "methodNote": "All percentages divide by the unrounded sum of the four logged activity hours (rounded only for display); when total time is 0 h, shares are undefined and bars are omitted; unlogged offline time stays unknown."
  }
}
```

---

## 10. Handoff delays (`workspace-handoff-delays`)

**Use when** The user asks where work stalled between request, pickup, active review, and confirmation.

**Authorized read-only inputs**
- Authorized handoff timestamps: work start, handoff/request sent, recipient pickup, feedback returned, and owner confirmation.
- Separate active **Drafting effort**, **Queue wait (to pickup)**, **Active review**, and **Confirmation**; leave any pending or missing-receipt phase at `-1` so it renders explicitly as **Unknown** without implying a duration, queue share, or end-to-end total.

**Computed vs caller fields**: All four phase durations (`draftMin`, `queueMin`, `reviewMin`, `confirmMin`) default to `-1` (`Unknown`), and both `showEvents` and `showSequence` default independently to `0` (hidden). Measured timings **never** trigger a demo event log — even if real timings happen to equal `8 / 190 / 12 / 6`, the event table stays hidden until `showEvents: 1` is explicitly supplied with real `eventRows`, and the handoff `<Sequence>` stays hidden until `showSequence: 1` is independently supplied with verified `seqNodes` and `seqEdges` (so an event table renders without inventing a placeholder sequence). When all four durations are `>= 0` and their sum `rawTotal > 0`, end-to-end total, queue-wait share (`waitPct`), top badges, stacked bar, and ratio note update automatically. When all four durations are measured `0` (`rawTotal === 0`), measured `0 min` totals and metrics are preserved while the undefined `0 / 0` share, ratio note, and stacked bar are omitted. Whenever any phase is `< 0`, that phase renders as `missingText` and the stacked bar and ratio note are replaced by `pendingBadge`, `{missingCount} / 4 {missingText}`, and `pendingNote`.

**Isolated labeled example (fictional data)**

```json
{
  "use": "workspace-handoff-delays",
  "params": {
    "heading": "Sample · Handoff delays",
    "waitSuffix": " queue wait",
    "totalSuffix": " end-to-end",
    "pendingBadge": "Handoff pending · Total unknown",
    "missingText": "Unknown",
    "draftMin": 8,
    "queueMin": 190,
    "reviewMin": 12,
    "confirmMin": 6,
    "meterLabel": "End-to-end split: drafting effort, queue wait (to pickup), active review and confirmation",
    "pendingNote": "End-to-end total and queue share remain unknown while any phase is pending or missing a receipt; known and unknown phases are listed below.",
    "kDraft": "Drafting effort",
    "kQueue": "Queue wait (to pickup)",
    "kReview": "Active review",
    "kConfirm": "Confirmation",
    "showEvents": 1,
    "eventsLabel": "Handoff timestamps",
    "eventColumns": "Time & stage|Event & actor",
    "eventRows": "09:00 · Drafting|Draft started · Author agent;09:08 · Queued|Review requested · Author agent;12:18 · Picked up (wait ended)|Reviewer took ownership · Reviewer agent;12:30 · Active review done|Feedback returned · Reviewer agent;12:36 · Confirmed|Owner confirmed · Owner",
    "showSequence": 1,
    "seqLabel": "Handoff request and receipt flow",
    "seqNodes": "Author agent|Queue|Reviewer agent|Owner",
    "seqEdges": "1>2:09:08 Submit review;2>3:12:18 Pick up (190m wait);3>1:12:30 Return feedback (12m review);1>4:12:36 Owner confirms",
    "takeaway": "Sample note · Fix the wait first. Even cutting drafting to zero saves at most 8 min, while queue wait until pickup took 190 min. Check recipient availability first."
  }
}
```

---

## 11. Cost and model usage (`workspace-cost-usage`)

**Use when** The user asks which kinds of work consume premium model allowances or metered spend.

**Authorized read-only inputs**
- Local usage exports, billing statements, or session logs already provided by the user.
- **Never** make provider API calls from the view.
- Keep **Confirmed charges**, **Unbilled estimates**, **Included pool limits**, and **Unknowns** separate on both metrics and table rows.
- Leave `poolPct` at `-1` when no premium-pool export is available so the top badge and metric show **Unknown** and the utilization `<Band>` stays hidden while preserving valid billed charges and estimates; pass `poolPct: 0` only for measured 0% utilization. Out-of-range values (`< 0` or `> 100`) also render as **Unknown**.

**Computed vs caller fields**: All cost strings default to `Unknown`, `poolPct` defaults to `-1`, and `showUsage` defaults to `0` (hidden). Both the top unpriced badge (`{unpricedLabel}: {unpricedValue}`) and the unpriced `<Metric>` derive from the single `unpricedValue` input so one reading can never produce conflicting badge and metric states. Measured `poolPct` **never** triggers a demo usage breakdown — even when a real report passes `poolPct: 74` and a confirmed charge without `usageRows`, the usage table stays hidden until the caller explicitly passes `showUsage: 1` with authorized `usageRows`.

**Isolated labeled example (fictional data)**

```json
{
  "use": "workspace-cost-usage",
  "params": {
    "heading": "Sample · Cost and model usage",
    "poolBadgePrefix": "Premium pool ",
    "poolMissingBadge": "Premium pool: Unknown",
    "chargeLabel": "Confirmed charges",
    "chargeValue": "18.40 USD",
    "estimateLabel": "Unbilled estimate",
    "estimateValue": "~6.20 USD",
    "poolLabel": "Premium allowance used",
    "poolPct": 74,
    "poolMissingText": "Unknown",
    "poolMissingNote": "No valid premium pool export is available, so allowance utilization stays unknown; verified charges and estimates remain separate.",
    "unpricedLabel": "Unpriced",
    "unpricedValue": "2 external sessions",
    "allowanceLabel": "Premium model allowance utilization",
    "showUsage": 1,
    "usageLabel": "Usage by work type and pool: charges, estimates, limits and unknowns separated",
    "usageColumns": "Work & pool|Amount|Basis & notes",
    "usageRows": "Design review · Premium|42% of pool|Plan limit · 3 long reviews;Refactor · Premium|32% of pool|Plan limit · 2 rework passes;Log digest · Standard|18.40 USD|Billed · Verified cycle;Nightly fix · Standard|~6.20 USD|Estimate · Unbilled tokens;External · Unknown|Unknown|Unknown · No metering export",
    "topRow": 1,
    "caveatFold": "Expand: Billing basis and read-only boundary",
    "caveatBody": "Confirmed charges, estimates, included allowances and unknowns are kept separate rather than blended into one total. Views never call provider billing APIs."
  }
}
```

---

## 12. Decision backlog (`workspace-decision-backlog`)

**Use when** The user asks how much work is waiting on them and what each decision would unlock.

**Authorized read-only inputs**
- Authorized waiting-on-owner items, wait ages, decision owners (distinct from drafting leads), and verified **unique** downstream dependent tasks (do not double-count a task blocked by two decisions).
- Local selection highlights the chosen decision's **node and table row** only; it never grants approval or mutates tasks.

**Computed vs caller fields**: `waitingCount` and `blockedCount` default to `-1` (`Unknown`), `oldestWait` defaults to `Unknown`, and `showDetails` (backlog table) and `showGraph` (verified unlock graph) default independently to `0` (hidden). Include an `"All decisions"` option first in `focusOptions` (index `0`, no single row highlighted) so 1-decision queues need only `"All decisions|<Decision>"` with zero filler decisions — and when a decision has zero or unknown verified downstream links, set `showDetails: 1` with `showGraph: 0` so the real decision row and selector work cleanly with no placeholder graph. When `waitingCount: 0`, `<Choice>`, `<Graph>`, and `<Table>` stay hidden and `emptyNote` and `clearBadge` render with zero placeholder rows; when `showDetails: 1` (and optionally `showGraph: 1`) with `waitingCount !== 0`, selecting a decision highlights its table row (and graph node when shown) locally.

**Isolated labeled example (fictional data)**

```json
{
  "use": "workspace-decision-backlog",
  "params": {
    "heading": "Sample · Decision backlog",
    "waitingSuffix": " waiting on owner",
    "unlockPrefix": "Unlocks unique tasks: ",
    "clearBadge": "No waiting decisions",
    "missingText": "Unknown",
    "waitingLabel": "Waiting decisions",
    "waitingCount": 3,
    "blockedLabel": "Unique blocked tasks",
    "blockedCount": 4,
    "oldestLabel": "Oldest wait",
    "oldestWait": "2d 4h",
    "showDetails": 1,
    "showGraph": 1,
    "focusLabel": "Highlight decision row and graph (if shown)",
    "focusOptions": "All decisions|Approve scope|Approve notice|Pick archive policy",
    "graphLabel": "Arrows run from each waiting decision to downstream tasks (shared tasks counted once)",
    "nodes": "Approve scope|Approve notice|Pick archive policy|Merge candidate|Update docs|Send notice|Prune snapshots",
    "edges": "1>4:Unlocks merge;1>5:Unlocks docs;2>6:Allows send;3>7:Unlocks archive;1>6:Scope before notice",
    "emptyNote": "No decisions are currently waiting on the owner. When waiting items exist, their backlog and unlock graph appear here.",
    "backlogLabel": "Waiting decisions and downstream impact",
    "backlogColumns": "Decision|Wait & owner|Unlocks|Status",
    "backlogRows": "Approve scope|2d 4h · Owner|Merge, docs, notice|Waiting;Approve notice|1d 1h · Owner (drafted by lead)|Send notice|Blocked on scope;Pick archive policy|6h · Owner|Prune snapshots|Waiting (no due date)",
    "noteFold": "Expand: Deduplication and approval boundary",
    "noteBody": "Blocked tasks are deduplicated (a task blocked by multiple decisions is counted once); the unlock graph appears only when verified links exist. Selecting an option only highlights its row and drawn node locally and never approves or updates tasks."
  }
}
```

---

## 13. Workspace cleanup (`workspace-cleanup`)

**Use when** The user asks which abandoned branches, duplicate files, or inactive processes deserve review.

**Authorized read-only inputs**
- Read-only `git branch` / last-commit metadata, directory size summaries, and process idle times inside the authorized workspace.
- **Do not double-count shared caches** and **do not mix disk GB with process RAM GB** in reclaimable totals; keep unique disk, shared caches (1x), idle process RAM, and uncertain item count in separate metrics.
- Always list **uncertainty** and concrete **preservation steps** (archive tags, quarantine, log export) before any human cleanup. Views perform **zero** deletions or process kills.

**Computed vs caller fields**: All four numeric metrics (`uniqueDiskGb`, `sharedDiskGb`, `idleRamGb`, `uncertainCount`) default to `-1` (`Unknown`), and the candidate table and preservation checklist stay hidden until `showCandidates: 1` is passed with authorized `candidateRows`.

**Isolated labeled example (fictional data)**

```json
{
  "use": "workspace-cleanup",
  "params": {
    "heading": "Sample · Workspace cleanup",
    "reclaimSuffix": " unique disk est.",
    "safetyBadge": "Sample · Inventory only · No deletes",
    "missingText": "Unknown",
    "uniqueLabel": "Unique disk est.",
    "uniqueDiskGb": 18,
    "sharedLabel": "Shared cache (1x)",
    "sharedDiskGb": 14,
    "ramLabel": "Idle process RAM",
    "idleRamGb": 3.4,
    "uncertainLabel": "Uncertain items",
    "uncertainCount": 2,
    "showCandidates": 1,
    "candidatesLabel": "Abandoned branches, duplicate files and inactive processes",
    "candidateColumns": "Item & size|Status & age|Preserve first",
    "candidateRows": "Old branches (3) · 1.2 GB|[Uncertain] 47d ago|Check log & tag archive;Dup builds · 16.8 GB|Unused · 19d ago|Move to temp hold first;Shared cache · 14 GB (1x)|Shared · Yesterday|Count once, keep active;Idle index · 3.4 GB RAM|[Uncertain] Idle 11h|Check job & session first",
    "cautionRow": 4,
    "preserveFold": "Expand: Pre-cleanup preservation checklist (local only)",
    "preserveLabel": "Preservation checks",
    "preserveItems": "Verify branches have no unmerged commits|Confirm shared cache is unused by active worktrees|Log idle process session before stopping",
    "preserveChecked": "none",
    "takeaway": "Unique disk estimates, shared caches (1x) and process RAM are kept separate without double-counting or mixing units. This view is read-only and performs no deletes or kills."
  }
}
```
