# Workspace understanding views

Six reusable native report templates for answering who owns each step, which rules reached an agent, what breaks if a component is removed, what each agent is allowed to do, what completion evidence exists, and what changed since the last good run.

All templates default to neutral **Unknown** values and keep optional detail tables, comparisons, graphs, sequences, and checklists hidden (`show*: 0`). Every JSON block below is an **isolated labeled fictional example** (`Sample · ...`); for a real workspace report, supply only authorized read-only observations, leave unmeasured metrics at `-1` (`Unknown`), and set each independent `show*: 1` gate only for sections backed by real evidence. For English reports over CLI, MCP, DSH, or Antigravity (which compile without sidebar locale translation), pass English text for every visible string parameter.

---

## 1. Workflow hierarchy (`workspace-workflow-hierarchy`)

**Use when** The user asks who reports to whom, who delegates, approves and delivers, or compares their intended workflow against how an agent interpreted and ran it.

**Authorized read-only inputs**
- Role/ownership definitions and verified reporting/delegation/approval links from authorized workspace docs or workflow configs (owner intent). Keep **Owner** approval authority explicitly distinct from coordination scope.
- Agent prompt/plan summaries or handoff specs from the authorized session (agent interpretation).
- Run logs, approval receipts, and delivery timestamps from the authorized task record (observed run).
- Never infer reporting lines from list order, names, or adjacency. If no verified links exist (or links are missing, single-role, or inconsistent), keep `showTopology: 0` and pass `showRoles: 1` with `roleRows` as an evidence list naming each observed role and its link state (`Unknown`, `Unlinked`, or `Conflicting`). If an approval receipt is absent, record `No receipt` and note that offline approval may still exist.

**Computed vs caller fields**: All five optional sections have completely independent gates defaulting to `0` (`showTopology`, `showRoles`, `showLanes`, `showDiff`, `showSequence`) so an empty report lists **no** reporting paths and enabling an evidence table or comparison never fabricates a placeholder sequence. Set `showTopology: 1` only with explicit verified directed paths in `topologyRows` (`From → To|Relationship & evidence`, searchable via local text filter so every source-to-target endpoint stays unambiguous with zero visual edge occlusion); set `showRoles: 1` for observed roles and link evidence; set `showLanes: 1` for the three-perspective table; set `showDiff: 1` for `<Comparison>` (`Changed X / Y` computed automatically from `diffRows`); set `showSequence: 1` only when supplying verified `handoffNodes`/`handoffEdges`.

**Isolated labeled example (fictional data)**

```json
{
  "use": "workspace-workflow-hierarchy",
  "params": {
    "heading": "Sample · Workflow hierarchy",
    "gapBadge": "Sample · Approval gap",
    "noLinksNote": "No verified reporting or approval links were supplied, so no directed paths are listed and no hierarchy is inferred from order, names or adjacency.",
    "showTopology": 1,
    "topologyLabel": "Verified delegation and separate owner approval paths",
    "topologyColumns": "From → To|Relationship & evidence",
    "topologyRows": "Owner → Release lead|Delegate coordination (policy doc);Owner → Approval gate|Hold owner approval (policy doc);Release lead → Editor agent|Assign draft (handoff spec);Release lead → Publisher agent|Coordinate package (handoff spec);Approval gate → Publisher agent|Owner approval required (missing receipt)",
    "showRoles": 1,
    "rolesLabel": "Observed roles and link evidence",
    "roleColumns": "Role|Scope|Link evidence",
    "roleRows": "Owner|Approval authority|Verified direct link to approval gate & release lead;Release lead|Coordinates scope (no approval)|Verified delegation to editor & publisher;Editor agent|Drafts & checks|Verified assignment from release lead;Publisher agent|Packages & sends|Verified separate owner approval gate (no receipt in run)",
    "showLanes": 1,
    "lanesLabel": "Three-perspective step comparison",
    "laneColumns": "View|Draft & check|Approval & send",
    "laneRows": "Owner intent|Draft, run checks|Owner OK then publish;Agent plan|Draft, run checks|Auto-send on pass;Observed run|Drafted, checked|No receipt, sent",
    "showDiff": 1,
    "diffLabel": "Intent versus observed differences",
    "diffColumns": "Step|Owner intent|Agent or run record",
    "diffRows": "Drafting|Editor prepares|Editor prepares;Checks|Checks passed|Checks passed;Approval gate|Explicit owner OK|Auto-send assumed, no receipt;Send|Send after approval|Sent without receipt",
    "showSequence": 1,
    "handoffFold": "Expand: Handoff and approval sequence",
    "handoffNodes": "Owner|Release lead|Editor agent|Publisher agent",
    "handoffEdges": "1>2:Set scope;2>3:Delegate draft;3>4:Pass checked draft;4>1:No approval request;4>4:Sent directly",
    "takeaway": "Sample data · Clarify approval rules before the next run. Release lead coordinates checks but does not approve on the owner's behalf; logs show no receipt, though offline confirmation remains possible."
  }
}
```

---

## 2. Context audit (`workspace-context-audit`)

**Use when** The user asks which Markdown instructions are duplicated, conflicting, missing, or never loaded, or which rules actually reached an agent.

**Authorized read-only inputs**
- Authorized Markdown instruction files (workspace/repo/folder guides, skill files) and their declared scope/precedence.
- Session startup or context-load metadata (what was **Loaded** vs merely **Available** on disk).
- Tool/read traces (what was **Read**).
- Output verification evidence (whether a rule was **Applied** — never assume read implies applied; mark missing proof **Unknown**).

**Computed vs caller fields**: All six counts (`conflictCount`, `unverifiedCount`, `availableCount`, `loadedCount`, `readCount`, `appliedCount`) are numeric and default to `-1` (`Unknown`). Badges appear only for supplied counts (`>= 0`). The inventory table (`showSources`) and conflict comparison fold (`showConflicts`) are gated independently and default to `0` (and the conflict fold stays hidden when `conflictCount === 0`), so showing observed sources never leaks placeholder conflict comparisons.

**Isolated labeled example (fictional data)**

```json
{
  "use": "workspace-context-audit",
  "params": {
    "heading": "Sample · Context audit",
    "conflictCount": 2,
    "conflictSuffix": " conflicting rules",
    "unverifiedCount": 1,
    "unverifiedSuffix": " unknown evidence",
    "missingText": "Unknown",
    "availableLabel": "Available on disk",
    "availableCount": 4,
    "loadedLabel": "Loaded",
    "loadedCount": 3,
    "readLabel": "Read",
    "readCount": 1,
    "appliedLabel": "Verified applied",
    "appliedCount": -1,
    "ladderSteps": "Available on disk|Loaded in session|Read in trace|Applied in output",
    "showSources": 1,
    "sourcesLabel": "Markdown sources, scope, precedence and evidence state",
    "sourceColumns": "Source & status|Finding",
    "sourceRows": "Team guide (P1) · Loaded|Owner OK before send;Repo notes (P2) · Read|Auto-send (conflicts);Local guide (P3) · Dup|Repeats approval rule;Release doc (P1) · Unknown|No load receipt;Archive doc (P4) · On disk|Available, not loaded",
    "showConflicts": 1,
    "collisionFold": "Expand: Conflicting rules side by side",
    "collisionColumns": "Check|Team guide (P1)|Project notes (P2)",
    "collisionRows": "Approval rule|Owner must approve before send|Auto-send when checks pass;Evidence|Loaded, application unverified|Read, application unverified;Scope|Global repos and tasks|Current repo",
    "takeaway": "Confirm which rule governs this scope first. Presence on disk is only available, and a read receipt does not prove the rule was applied."
  }
}
```

---

## 3. Dependency map (`workspace-dependency-map`)

**Use when** The user asks what breaks if a tool, instruction, or agent is removed or changed.

**Authorized read-only inputs**
- Read-only plugin manifests, MCP server declarations, skill references, workflow configs, and script imports inside the authorized workspace.
- Record each verified directional edge (`dependency > dependent:role`).
- Count each shared dependency **once** in summary metrics; note unverified runtime or dynamic calls as **Unknown**.

**Computed vs caller fields**: All counts default to `-1` (`Unknown`). `dedicatedCount` is computed as `uniqueCount - sharedCount` only when both counts are `>= 0` and `sharedCount <= uniqueCount` (otherwise `Unknown`). The verified directed paths table (`showLinks`) and removal impact table (`showImpact`) are gated independently and default to `0`. Every verified edge lists explicit `Source → Target|Dependency & evidence` rows so multi-hop and crossing dependencies never suffer visual line occlusion, and each table filters locally by text identity rather than unsafe positional index coupling across differing entity sets. A single observed tool with zero or unknown downstream callers sets `showImpact: 1` with `showLinks: 0` to display the real inventory row with zero placeholder links.

**Isolated labeled example (fictional data)**

```json
{
  "use": "workspace-dependency-map",
  "params": {
    "heading": "Sample · Dependency map",
    "sharedBadge": "Sample · Shared deps counted 1x",
    "impactBadge": "Verify impact before removal",
    "missingText": "Unknown",
    "uniqueLabel": "Unique deps",
    "uniqueCount": 3,
    "sharedLabel": "Shared (1x)",
    "sharedCount": 2,
    "dedicatedLabel": "Dedicated",
    "impactedLabel": "Affected flows",
    "impactedCount": 3,
    "showLinks": 1,
    "linksLabel": "Verified dependency paths (Source → Target)",
    "linkColumns": "Source → Target|Dependency & evidence",
    "linkRows": "Validator → Build agent|Validate input (build config);Validator → Release flow|Pre-release check (release gate);Validator → Nightly report|Format check (cron manifest);Team rules → Build agent|Scope guard (workspace guide);Team rules → Release flow|Approval gate (workspace guide);Build agent → Release flow|Build artifact (pipeline spec)",
    "showImpact": 1,
    "impactLabel": "Removal impact per component",
    "impactColumns": "Component & uses|If removed",
    "impactRows": "Validator (Tool) · 3 uses (Shared 1x)|Build, release and nightly checks fail;Team rules (Guide) · 2 uses (Shared 1x)|Build and release lose approval guard;Build agent (Agent) · 1 use (Dedicated)|Release lacks build artifact;Release flow (Flow) · 0 uses (Leaf)|Delivery pauses, nightly safe;Nightly report (Flow) · 0 uses (Leaf)|Daily digest stops, release safe",
    "guardFold": "Expand: Deduplication and unknown dependency note",
    "dedupNote": "Shared dependencies are counted once rather than multiplied by reference count; verified directed paths appear only when backed by evidence, and both tables filter independently by text without positional coupling. Dynamic runtime lookups stay unknown."
  }
}
```

---

## 4. Permission map (`workspace-permission-map`)

**Use when** The user asks which agents can read, write, publish, spend, or communicate externally.

**Authorized read-only inputs**
- Authorized agent profiles, tool allowlists, plugin capability manifests, and approval policies.
- Record **Requested**, **Granted**, and **Status** per agent and action category (Read, Write, Publish, Spend, External comms).
- Never assume an undocumented capability is denied or granted; label it **Unknown**. Never display secrets or credentials.

**Computed vs caller fields**: All counts default to `-1` (`Unknown`). `totalChecked` is computed as `grantedCount + restrictedCount + unverifiedCount` only when all three counts are `>= 0` (otherwise `Unknown`). The permission table (`showMatrix`) and local audit checklist (`showChecklist`) are gated independently and default to `0`.

**Isolated labeled example (fictional data)**

```json
{
  "use": "workspace-permission-map",
  "params": {
    "heading": "Sample · Permission map",
    "riskBadge": "Sample · Review external & spend",
    "unverifiedSuffix": " unknown",
    "missingText": "Unknown",
    "totalLabel": "Audited actions",
    "grantedLabel": "Granted",
    "grantedCount": 2,
    "restrictedLabel": "Restricted or denied",
    "restrictedCount": 3,
    "unverifiedLabel": "Unknown state",
    "unverifiedCount": 2,
    "keyGranted": "Granted",
    "keyRequested": "Restricted or approval needed",
    "keyHighRisk": "High-impact action",
    "keyUnverified": "Unknown (no proof)",
    "showMatrix": 1,
    "matrixLabel": "Requested, granted and unknown permissions per agent and action",
    "matrixColumns": "Agent & action|Request vs grant|Status",
    "matrixRows": "Research · Read|Docs -> Read-only|Granted;Research · Write|None -> None|Not granted;Build · Write|Branch -> Branch|Granted;Build · Publish|Push tag -> None|Denied;Publisher · Publish|Draft -> Pending|Unknown;Publisher · External|Notice -> Draft only|Owner OK;Billing · Spend|Quota -> No record|Unknown",
    "showChecklist": 1,
    "checkFold": "Expand: Permission audit checklist (local only)",
    "checkItems": "Confirm external comms require owner approval|Verify actual config for unknown permissions|Check for unused write scopes",
    "checkChecked": "none",
    "takeaway": "Text labels and color both mark granted, restricted, denied and unknown states. Checking items here is local and never alters real permissions."
  }
}
```

---

## 5. Completion evidence (`workspace-completion-evidence`)

**Use when** The user asks what "done" actually means for a deliverable and where verified proof stops.

**Authorized read-only inputs**
- Build checksums/logs, automated test results, deployment/version readbacks, and real user/device confirmation records inside the authorized task scope.
- Never treat build, merge, or deploy alone as real user confirmation.

**Computed vs caller fields**: Supply each stage's status independently with `stage1Verified`–`stage4Verified`: `1` = verified, `0` = verified missing/unverified, `-1` (or any other value) = `Unknown` (default). The progress `<Band>` and full completion badge appear only when all four stages have known status (`0` or `1`); partial or missing telemetry stays explicitly `Unknown`. The evidence table (`showEvidence`) and remaining-checks checklist (`showChecklist`) are gated independently and default to `0`.

**Isolated labeled example (fictional data)**

```json
{
  "use": "workspace-completion-evidence",
  "params": {
    "heading": "Sample · Completion evidence",
    "gapBadge": "Sample · Live user proof missing",
    "completeBadge": "All 4 stages verified",
    "verifiedSuffix": " verified",
    "verifiedTag": "✓ Verified",
    "unverifiedTag": "Unverified",
    "missingText": "Unknown",
    "progressLabel": "Verified stages",
    "stage1": "Built · Candidate digest verified",
    "stage1Verified": 1,
    "stage2": "Tests pass · Automated unit and regression checks green",
    "stage2Verified": 1,
    "stage3": "Deployed · Target environment version confirmed",
    "stage3Verified": 1,
    "stage4": "User confirmation · Exported file not yet opened on phone",
    "stage4Verified": 0,
    "showEvidence": 1,
    "evidenceLabel": "Promised outcome and evidence per stage",
    "evidenceColumns": "Stage|Evidence|Verdict",
    "evidenceRows": "Build|Log & checksum OK|Verified;Tests|Suite passed|Verified;Deploy|Health & version OK|Verified;User|No phone test yet|Missing",
    "showChecklist": 1,
    "remainingFold": "Expand: Remaining checks (local only)",
    "remainingItems": "Open exported file on target device|Check layout and numbers for clipping|Record test time and result",
    "takeaway": "Check the promised end-user result. The release is deployed, but opening the exported file on a phone remains unverified."
  }
}
```

---

## 6. Last good run comparison (`workspace-run-diff`)

**Use when** The user asks what changed since a task last succeeded.

**Authorized read-only inputs**
- Metadata snapshots from the last verified good run and the current run across **Model**, **Instructions**, **Tools**, **Permissions**, and **Input**.
- Put **only verified dimensions** (both snapshots present) in `comparisonRows`; put any dimension missing a snapshot in `missingRows` with `missingCount > 0` so it renders in a dedicated **Unknown** table and is never classified as `Same` or `Different`.
- When **no dimension** has both snapshots (entirely unknown baseline), pass `changedCount: 0`, `unchangedCount: 0`, `missingCount` equal to the missing dimensions, `showDetails: 1`, and `missingRows` — `<Comparison>` stays hidden automatically while `noBaselineBadge`, `noVerifiedNote`, and the unknown-snapshot table render with zero filler rows.
- Present differences without inferring root cause; recommend the smallest read-only isolating check first.

**Computed vs caller fields**: All counts default to `-1` (`Unknown`). `checkedCount` is computed only when `changedCount`, `unchangedCount`, and `missingCount` are all `>= 0` (otherwise `Unknown`). Paired verified rows (`showComparison`) and missing-snapshot rows (`showMissing`) are gated independently and default to `0`, so supplying one never emits placeholder rows for the other. Partial verified tallies (for example, `unchangedCount: 1` with `changedCount: -1`, or `changedCount: 2` with `unchangedCount: -1`) keep the known tally and paired `<Comparison>` rows visible while leaving the omitted tally and total `Unknown` — `noBaselineBadge` and `noVerifiedNote` appear only when all counts are `-1` with `showComparison: 0` or when both `changedCount` and `unchangedCount` are confirmed `0`.

**Isolated labeled example (fictional data)**

```json
{
  "use": "workspace-run-diff",
  "params": {
    "heading": "Sample · Last good run diff",
    "diffSuffix": " diffs · Cause uninferred",
    "noBaselineBadge": "No verified baseline · All unknown",
    "missingSuffix": " unknown snapshots",
    "missingText": "Unknown",
    "checkedLabel": "Dimensions checked",
    "changedLabel": "Differences found",
    "changedCount": 3,
    "unchangedLabel": "Unchanged",
    "unchangedCount": 2,
    "missingLabel": "Missing snapshots",
    "missingCount": 0,
    "showComparison": 1,
    "comparisonLabel": "Verified dimensions (both snapshots present)",
    "comparisonColumns": "Dimension|Last good run|Current run",
    "comparisonRows": "Model|Same model and effort|Same model and effort;Instructions|Approval rule in main guide|Approval rule moved to separate guide;Tools|Calendar connector v2.1|Calendar connector v2.2;Permissions|Calendar read/write|Calendar read-only;Input|Same sample event|Same sample event",
    "noVerifiedNote": "No dimension has both snapshots, so Same/Different comparison is omitted; dimensions missing snapshots are listed separately as unknown.",
    "showMissing": 0,
    "missingTableLabel": "Missing snapshots (marked unknown; excluded from Same/Different)",
    "missingColumns": "Dimension & state|Evidence gap",
    "missingRows": "No missing dimensions · Complete|All five core dimensions have both snapshots",
    "nextFold": "Expand: Diagnostic order (without inferring cause)",
    "nextBody": "Differences record observations, not proven root cause. Inspect the exact write error with permissions unchanged before editing instructions or tools.",
    "takeaway": "Sample data · Compare the last good run and current run; run the smallest isolating test before changing setup. Missing snapshots stay explicitly unknown outside Same/Different."
  }
}
```
