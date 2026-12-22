# Workspace optimization views

Seven reusable native templates for answering what consumes PC resources, what runs overnight and overlaps, where agents spent time, where handoffs stalled, which work consumes model allowances, what decisions block downstream work, and which cleanup candidates deserve careful review.

All examples below use **fictional sample data**. Replace parameters with authorized read-only workspace measurements, never double-count shared resources, keep disk and memory units separate, and never trigger automatic monitoring, provider API calls, or destructive cleanup.

---

## 7. Resource monitor (`workspace-resource-monitor`)

**Use when** The user asks which agents, repositories, and caches consume disk, memory, or CPU.

**Authorized read-only inputs**
- Read-only OS disk free-space and authorized directory size summaries (repositories vs shared build/package caches).
- Read-only memory and recent CPU utilization snapshots for authorized workspace processes.
- **Count shared caches once** and list **unassigned processes separately** (never guess ownership).

**Computed vs caller fields**: Total disk (`otherGb + reposGb + cacheGb + freeGb`), stacked disk bar widths, free-space badge, and memory percentage update automatically from numeric inputs. Callers supply `otherGb`, `reposGb`, `cacheGb`, `freeGb`, `memUsedGb`, `memTotalGb` (> 0), `cpuPct`, `growthBadge`, and `breakdownRows`.

**Fictional sample call**

```json
{
  "use": "workspace-resource-monitor",
  "params": {
    "heading": "Resource monitor",
    "freeSuffix": " free",
    "growthBadge": "+18 GB in 7d",
    "otherGb": 290,
    "reposGb": 92,
    "cacheGb": 58,
    "freeGb": 60,
    "memUsedGb": 24,
    "memTotalGb": 32,
    "cpuPct": 37,
    "diskMeterLabel": "Disk allocation (shared caches counted once; measured total)",
    "totalLabel": "Total disk",
    "kOther": "System & other",
    "kRepos": "Repositories",
    "kCache": "Shared cache (1x)",
    "kFree": "Free space",
    "memLabel": "Memory in use",
    "cpuLabel": "CPU average (last 15 min)",
    "breakdownLabel": "Measured usage separated from attribution guesses",
    "breakdownColumns": "Category|Usage & owner|Notes",
    "breakdownRows": "Repos|92 GB · Workspaces A/B|Includes build outputs & worktrees;Shared cache|58 GB · Shared (1x)|Reused across repos, count once;Agent procs|4.8 GB RAM · Local|2 indexing & build tasks active;Other procs|6.2 GB RAM · Unknown|Unassigned, verify separately",
    "dedupFold": "Expand: Deduplication and attribution notes",
    "dedupNote": "Find the growth source before cleanup. Count shared caches once and list unassigned processes separately."
  }
}
```

---

## 8. Automation timeline (`workspace-automation-timeline`)

**Use when** The user asks what runs overnight, where scheduled jobs overlap, or how last run compares with next schedule across time zones.

**Authorized read-only inputs**
- Authorized cron/scheduler definitions with explicit time zone labels (e.g. UTC vs local).
- Convert every bar (`jobAStart`/`jobADur`, etc.) into one shared 24-hour base time zone before checking overlaps.
- Read-only last-run logs and next scheduled timestamps; mark missing logs as **Unknown**.

**Computed vs caller fields**: All three jobs normalize onto a circular 24-hour clock so overnight windows (such as `23:00` for `2h`) wrap across midnight and draw both halves on the same lane (`[23:00, 24:00]` and `[00:00, 01:00]`). The overlap badge computes **deduplicated overlapped clock hours** (`ovAB + ovAC + ovBC - 2 * ovABC`, never double-counting 3-way simultaneous overlap) and flips to `"No overlap"` when 0.

**Fictional sample call**

```json
{
  "use": "workspace-automation-timeline",
  "params": {
    "heading": "Automation timeline",
    "tzBadge": "Base TZ UTC+08:00",
    "overlapSuffix": " overlap",
    "noOverlapText": "No overlap",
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
    "timelineLabel": "24h schedule lanes (overnight jobs wrap past 00:00; overlap counts unique clock hours)",
    "scheduleLabel": "Overnight and scheduled jobs (time zones, overlaps, last run vs next)",
    "scheduleColumns": "Job|Window & overlap|Last vs next",
    "scheduleRows": "Repo index|01:00-03:00 UTC+8 · 1h overlap|OK (42m) · Next 01:00;Dep scan|02:00-04:00 UTC+8 · 1h overlap|OK (14m wait) · Next 02:00;Snap sync|21:00 UTC (05:00+8) · None|Unknown · Next 05:00",
    "overlapRow": 2,
    "tzFold": "Expand: Overnight wrap, deduplicated overlap & sleep notes",
    "tzNote": "All lanes share one 24-hour base time zone; overnight jobs draw both pre- and post-midnight halves. Overlap reports unique clock hours where 2+ jobs run simultaneously (no 3-way double count); missing logs stay unknown."
  }
}
```

---

## 9. Work history (`workspace-work-history`)

**Use when** The user asks where agents spent their time this week, how much coverage they achieved, and how much went to rework.

**Authorized read-only inputs**
- Authorized session/task timestamps grouped by period and activity category.
- Verified scope coverage counts and explicit rework/retry entries.
- Exclude unlogged offline work from measured totals and list it as **Unknown**.

**Computed vs caller fields**: `sumHours` (`buildHours + verifyHours + reviewHours + reworkHours`), `reworkPct` (`round(100 * reworkHours / sumHours)`), the rework badge, and all four `<Band>` percentage shares are derived strictly from the four numeric activity hours (no separate total parameter required).

**Fictional sample call**

```json
{
  "use": "workspace-work-history",
  "params": {
    "heading": "Work history",
    "periodBadge": "Period: last 7 days",
    "reworkSuffix": " rework",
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
    "historyLabel": "Breakdown by period, activity, coverage and rework",
    "historyColumns": "Period & time|Activity & notes",
    "historyRows": "Mon-Tue · 9.5 h|Build · 3/3 modules, no rework;Wed · 5.5 h|Verify · Narrow & dark, 2 bugs;Thu · 3.8 h|Review · 2 reviews, wait excluded;Fri · 5.2 h|Rework · Retested 2 bugs, drift;Week · Unknown|Offline checks · Unlogged",
    "reworkRow": 4,
    "methodFold": "Expand: Coverage and rework accounting",
    "methodNote": "Total time and all bar shares derive strictly from the four logged activities; unlogged offline time stays unknown. Separate healthy verification iteration from avoidable rework."
  }
}
```

---

## 10. Handoff delays (`workspace-handoff-delays`)

**Use when** The user asks where work stalled between request, pickup, active review, and confirmation.

**Authorized read-only inputs**
- Authorized handoff timestamps: work start, handoff/request sent, recipient pickup, feedback returned, and owner confirmation.
- Separate active **Drafting effort**, **Queue wait (to pickup)**, **Active review**, and **Confirmation**; pass `-1` for any pending or missing-receipt phase so it renders explicitly as **Unknown** without implying a duration, queue share, or end-to-end total.

**Computed vs caller fields**: When all four durations (`draftMin`, `queueMin`, `reviewMin`, `confirmMin`) are `>= 0`, end-to-end total (`rawTotal`), queue-wait share (`waitPct`), top badges, stacked bar segment widths, and the summary ratio note update automatically. Whenever any phase is `-1` (pending or missing receipt), that phase renders as `missingText`, the stacked bar and ratio note are hidden in favor of `pendingBadge`, `{missingCount} / 4 {missingText}`, and `pendingNote`, and no elapsed total or queue share is implied. Set `hasEventLog: 1` whenever supplying real `eventRows`, `seqNodes`, and `seqEdges` for a custom or partial handoff; when `hasEventLog` is omitted (`-1`) and timings differ from the bundled demo, the sample events and sequence are omitted automatically and the default `takeaway` stays neutral so completed sample claims never leak.

**Fictional sample call**

```json
{
  "use": "workspace-handoff-delays",
  "params": {
    "heading": "Handoff delays",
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
    "hasEventLog": 1,
    "eventsLabel": "Handoff timestamps",
    "eventColumns": "Time & stage|Event & actor",
    "eventRows": "09:00 · Drafting|Draft started · Author agent;09:08 · Queued|Review requested · Author agent;12:18 · Picked up (wait ended)|Reviewer took ownership · Reviewer agent;12:30 · Active review done|Feedback returned · Reviewer agent;12:36 · Confirmed|Owner confirmed · Owner",
    "stallRow": 3,
    "seqLabel": "Handoff request and receipt flow",
    "seqNodes": "Author agent|Queue|Reviewer agent|Owner",
    "seqEdges": "1>2:09:08 Submit review;2>3:12:18 Pick up (190m wait);3>1:12:30 Return feedback (12m review);1>4:12:36 Owner confirms",
    "takeaway": "Fix the wait first. Even cutting drafting to zero saves at most 8 min (or 4 min at 2x speed), while queue wait until pickup took 190 min. Check recipient availability first."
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
- Pass `poolPct: -1` when no premium-pool export is available so the top badge and metric show **Unknown** and the utilization `<Band>` is hidden while preserving valid billed charges and estimates; pass `poolPct: 0` only for measured 0% utilization.

**Computed vs caller fields**: When `poolPct >= 0` (including measured `0`), the top pool badge, allowance metric, and `<Band>` bar update automatically from `poolPct`. When `poolPct < 0` (`-1`), `poolMissingBadge`, `poolMissingText`, and `poolMissingNote` are shown and the `<Band>` bar is hidden so no 0% or sample percentage is implied. Set `hasUsageTable: 1` when supplying custom `usageRows`; when `hasUsageTable` is omitted (`-1`) and `poolPct` differs from the bundled demo (`74`), the sample usage table is hidden automatically so fictional pool rows never leak.

**Fictional sample call**

```json
{
  "use": "workspace-cost-usage",
  "params": {
    "heading": "Cost and model usage",
    "poolBadgePrefix": "Premium pool ",
    "poolMissingBadge": "Premium pool: Unknown",
    "unpricedBadge": "1 unpriced category",
    "chargeLabel": "Confirmed charges",
    "chargeValue": "18.40 USD",
    "estimateLabel": "Unbilled estimate",
    "estimateValue": "~6.20 USD",
    "poolLabel": "Premium allowance used",
    "poolPct": 74,
    "poolMissingText": "Unknown",
    "poolMissingNote": "No premium pool export is available, so allowance utilization stays unknown; verified charges and estimates remain separate.",
    "unpricedLabel": "Unpriced or unknown",
    "unpricedValue": "2 external sessions",
    "allowanceLabel": "Premium model allowance utilization",
    "hasUsageTable": 1,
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
- Local selection highlights a decision's downstream edges only; it never grants approval or mutates tasks.

**Computed vs caller fields**: Both top badges update dynamically from numeric `waitingCount` and `blockedCount`. Include an `"All decisions"` option first in `focusOptions` (index `0`, no single row highlighted) so 1-decision queues need only `"All decisions|<Decision>"` with zero filler decisions, and 0-decision queues (`waitingCount: 0`) hide `<Choice>`, `<Graph>`, and `<Table>` automatically while displaying `emptyNote` and `clearBadge` with zero placeholder rows.

**Fictional sample call**

```json
{
  "use": "workspace-decision-backlog",
  "params": {
    "heading": "Decision backlog",
    "waitingSuffix": " waiting on owner",
    "unlockPrefix": "Unlocks unique tasks: ",
    "clearBadge": "No waiting decisions",
    "waitingLabel": "Waiting decisions",
    "waitingCount": 3,
    "blockedLabel": "Unique blocked tasks",
    "blockedCount": 4,
    "oldestLabel": "Oldest wait",
    "oldestWait": "2d 4h",
    "focusLabel": "Highlight one waiting decision (or all)",
    "focusOptions": "All decisions|Approve scope|Approve notice|Pick archive policy",
    "graphLabel": "Arrows run from each waiting decision to downstream tasks (shared tasks counted once)",
    "nodes": "Approve scope|Approve notice|Pick archive policy|Merge candidate|Update docs|Send notice|Prune snapshots",
    "edges": "1>4:Unlocks merge;1>5:Unlocks docs;2>6:Allows send;3>7:Unlocks archive;1>6:Scope before notice",
    "emptyNote": "No decisions are currently waiting on the owner. When waiting items exist, their downstream unlock graph appears here.",
    "backlogLabel": "Waiting decisions and downstream impact",
    "backlogColumns": "Decision|Wait & owner|Unlocks|Status",
    "backlogRows": "Approve scope|2d 4h · Owner|Merge, docs, notice|Waiting;Approve notice|1d 1h · Owner (drafted by lead)|Send notice|Blocked on scope;Pick archive policy|6h · Owner|Prune snapshots|Waiting (no due date)",
    "noteFold": "Expand: Deduplication and approval boundary",
    "noteBody": "Blocked tasks are deduplicated (Send notice depends on two decisions but is counted once). Selecting an option only highlights its path locally and never approves or updates tasks."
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

**Computed vs caller fields**: The top reclaimable badge updates automatically from numeric `uniqueDiskGb`; all four metrics update from numeric `uniqueDiskGb`, `sharedDiskGb`, `idleRamGb`, and `uncertainCount`.

**Fictional sample call**

```json
{
  "use": "workspace-cleanup",
  "params": {
    "heading": "Workspace cleanup",
    "reclaimSuffix": " unique disk est.",
    "safetyBadge": "Inventory only · No deletes",
    "uniqueLabel": "Unique disk est.",
    "uniqueDiskGb": 18,
    "sharedLabel": "Shared cache (1x)",
    "sharedDiskGb": 14,
    "ramLabel": "Idle process RAM",
    "idleRamGb": 3.4,
    "uncertainLabel": "Uncertain items",
    "uncertainCount": 2,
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
