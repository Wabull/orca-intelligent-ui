import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {runInNewContext} from 'node:vm'
import {compile,render} from '../intelligent-ui/engine/compiler.mjs'
import {list,load} from '../intelligent-ui/engine/library.mjs'
import {deploy,files} from '../deploy.mjs'

const WORKSPACE_IDS = [
  'workspace-checkup',
  'workspace-workflow-hierarchy',
  'workspace-context-audit',
  'workspace-dependency-map',
  'workspace-permission-map',
  'workspace-completion-evidence',
  'workspace-run-diff',
  'workspace-resource-monitor',
  'workspace-automation-timeline',
  'workspace-work-history',
  'workspace-handoff-delays',
  'workspace-cost-usage',
  'workspace-decision-backlog',
  'workspace-cleanup'
]

const DOC_FILES = [
  'references/workspace-checkup/README.md',
  'references/workspace-checkup/understanding.md',
  'references/workspace-checkup/optimization.md'
]

const read = path => readFileSync(path,'utf8')
const renderer = 'intelligent-ui/scripts/render.mjs'

function mountHtml(html) {
  const makeElement = tag => ({
    tag,
    className: '',
    type: '',
    value: '',
    checked: false,
    hidden: false,
    open: false,
    children: [],
    attributes: {},
    style: {
      vars: {},
      setProperty(k, v){ this.vars[k] = String(v) }
    },
    classList: {
      add(c){ if(!this._set) this._set=new Set(); this._set.add(c) },
      toggle(c, on){ if(!this._set) this._set=new Set(); if(on) this._set.add(c); else this._set.delete(c) },
      has(c){ return !!this._set?.has(c) }
    },
    getBoundingClientRect: () => ({width: 0, height: 0, left: 0, top: 0}),
    querySelectorAll(selector){ return descendants(this).filter(n => n.matches(selector)) },
    append(...nodes){ for(const n of nodes) this.children.push(n) },
    setAttribute(k, v){ this.attributes[k] = String(v) },
    getAttribute(k){ return this.attributes[k] },
    removeAttribute(k){ delete this.attributes[k] },
    get lastElementChild(){ return this.children.at(-1) },
    matches(selector){
      return selector.split(',').some(part => {
        const p = part.trim()
        return p.startsWith('.') ? this.className.split(' ').includes(p.slice(1)) : this.tag === p
      })
    },
    click(){
      if(this.tag === 'input' && this.type === 'checkbox') {
        this.checked = !this.checked
        this.onchange?.()
      } else {
        this.onclick?.()
      }
    }
  })
  const main = makeElement('main')
  const script = html.match(/<script\b[^>]*>([\s\S]+)<\/script>/)?.[1]
  assert(script, 'Missing runtime script')
  runInNewContext(script,{
    document: {
      title: '',
      hidden: false,
      querySelector: () => main,
      createElement: makeElement,
      createElementNS: (_, tag) => makeElement(tag),
      addEventListener(){}
    },
    ResizeObserver: class { observe(){} disconnect(){} },
    window: { addEventListener(){} }
  },{timeout: 2000})
  return main
}

function descendants(node) {
  return node.children.flatMap(child => [child, ...descendants(child)])
}

function allText(node) {
  return [node.textContent ?? '', ...node.children.map(allText)].join(' ').trim().replace(/\s+/g,' ')
}

function visibleText(node) {
  if (node.hidden) return ''
  return [node.textContent ?? '', ...node.children.map(visibleText)].join(' ').trim().replace(/\s+/g,' ')
}

function loadDocumentedSamples() {
  const samples = {}
  for (const doc of DOC_FILES) {
    const text = read('intelligent-ui/' + doc)
    for (const [, block] of text.matchAll(/```json\r?\n([\s\S]*?)```/g)) {
      const parsed = JSON.parse(block)
      samples[parsed.use] = parsed
    }
  }
  return samples
}

test('all 14 workspace checkup templates and guide files ship offline and have no private data', t => {
  for (const id of WORKSPACE_IDS) {
    assert(files.includes('basic/' + id + '.jsx'), 'Missing in deploy files: ' + id)
    const src = load('basic:' + id)
    assert.doesNotMatch(src, /C:\\Users|\/Users\/|@[a-z0-9.-]+\.[a-z]{2,}|(?:api[_-]?key|password|token)\s*[:=]/i, id)
    const compiled = compile(src)
    assert(Object.keys(compiled.defaults).length > 0, id + ' needs reusable params')
    assert.doesNotThrow(() => compile('<UI title="Demo"><Use id="' + id + '"/></UI>'), id + ' failed <Use> embed')
  }
  for (const doc of DOC_FILES) {
    assert(files.includes(doc), 'Missing doc in deploy files: ' + doc)
    const text = read('intelligent-ui/' + doc)
    assert.doesNotMatch(text, /C:\\Users|\/Users\/|@[a-z0-9.-]+\.[a-z]{2,}|(?:api[_-]?key|password|token)\s*[:=]/i, doc)
  }
  assert.match(read('intelligent-ui/SKILL.md'), /references\/workspace-checkup\/README\.md/)
  assert.match(read('dsh/SKILL.md'), /references\/workspace-checkup\/README\.md/)
  assert.match(read('antigravity/skills/inline-figures/SKILL.md'), /workspace-checkup\/README\.md/)

  const profile = mkdtempSync(join(tmpdir(),'iui-ws-deploy-'))
  t.after(() => rmSync(profile, {recursive: true, force: true}))
  assert.equal(deploy(profile), 'Installed V4')
  const installed = join(profile, '.agents', 'skills', 'intelligent-ui')
  for (const id of WORKSPACE_IDS) {
    assert.equal(read(join(installed, 'basic', id + '.jsx')), read('intelligent-ui/basic/' + id + '.jsx'))
  }
  for (const doc of DOC_FILES) {
    assert.equal(read(join(installed, doc)), read('intelligent-ui/' + doc))
  }
})

test('every workspace view is discoverable by English and Chinese natural-question keywords', () => {
  const queries = [
    ['show me my workspace', 'workspace-checkup'],
    ['工作区', 'workspace-checkup'],
    ['hierarchy', 'workspace-workflow-hierarchy'],
    ['协作', 'workspace-workflow-hierarchy'],
    ['context audit', 'workspace-context-audit'],
    ['规则', 'workspace-context-audit'],
    ['dependency', 'workspace-dependency-map'],
    ['依赖', 'workspace-dependency-map'],
    ['permission', 'workspace-permission-map'],
    ['权限', 'workspace-permission-map'],
    ['completion', 'workspace-completion-evidence'],
    ['完成', 'workspace-completion-evidence'],
    ['last good', 'workspace-run-diff'],
    ['上次', 'workspace-run-diff'],
    ['resource', 'workspace-resource-monitor'],
    ['缓存', 'workspace-resource-monitor'],
    ['overnight', 'workspace-automation-timeline'],
    ['排程', 'workspace-automation-timeline'],
    ['work history', 'workspace-work-history'],
    ['返工', 'workspace-work-history'],
    ['handoff', 'workspace-handoff-delays'],
    ['队列', 'workspace-handoff-delays'],
    ['allowance', 'workspace-cost-usage'],
    ['额度', 'workspace-cost-usage'],
    ['backlog', 'workspace-decision-backlog'],
    ['积压', 'workspace-decision-backlog'],
    ['cleanup', 'workspace-cleanup'],
    ['清理', 'workspace-cleanup']
  ]
  for (const [query, expected] of queries) {
    const found = list(query, 64, 'basic')
    assert(found.some(item => item.example.use.replace(/^basic:/, '') === expected),
      `Query "${query}" did not return ${expected}`)
  }
})

test('all 14 documented fictional sample JSON calls compile, render in English, reconcile math, and mount cleanly', t => {
  const scratch = mkdtempSync(join(tmpdir(),'iui-ws-samples-'))
  t.after(() => rmSync(scratch, {recursive: true, force: true}))
  const samples = loadDocumentedSamples()
  assert.deepEqual(Object.keys(samples).sort(), [...WORKSPACE_IDS].sort(),
    'Every workspace template must have a fictional JSON sample in the guide')

  for (const sample of Object.values(samples)) {
    const compiled = compile(load('basic:' + sample.use))
    assert.deepEqual(Object.keys(sample.params).sort(), Object.keys(compiled.defaults).sort(),
      sample.use + ' documented JSON sample keys must exactly match template Params')
    const html = render(load('basic:' + sample.use), sample.params)
    assert(html.includes('<html lang="en">'), sample.use + ' should render English lang')
    const main = mountHtml(html)
    const rendered = allText(main)
    assert.doesNotMatch(rendered, /[\u3400-\u9fff]/, sample.use + ' English sample leaked CJK: ' + rendered)
    assert(rendered.includes(sample.params.heading), sample.use + ' missing heading')

    if (sample.use === 'workspace-checkup') {
      assert.doesNotMatch(rendered, /\bworkspace-[a-z-]+\b/, 'Index must not expose raw internal workspace-* IDs')
      assert(rendered.includes('Confirmed issues: 7 + Unknowns: 6 + Clear: 0 = 13'), 'Checkup counts must reconcile')
    }
    if (sample.use === 'workspace-workflow-hierarchy') {
      assert(rendered.includes('Owner') && rendered.includes('Release lead'), 'Owner approval must be distinct from release lead')
    }
    if (sample.use === 'workspace-handoff-delays') {
      assert(rendered.includes('190 min (88%) queue wait'), 'Handoff wait share must reconcile')
      assert(rendered.includes('216 min end-to-end'), 'Handoff total must reconcile')
      assert(rendered.includes('Active review') && rendered.includes('Queue wait (to pickup)'), 'Review time vs pickup must be labeled distinctly')
      assert(rendered.includes('2x speed'), 'Handoff speedup assumption must be stated explicitly')
    }
    if (sample.use === 'workspace-permission-map') {
      assert(rendered.includes('Audited actions 7'), 'Permission total must reconcile 2+3+2=7')
    }
    if (sample.use === 'workspace-decision-backlog') {
      assert(rendered.includes('Unlocks unique tasks: 4'), 'Blocked downstream tasks must not double-count shared targets')
    }
    if (sample.use === 'workspace-cleanup') {
      assert(rendered.includes('~18 GB unique disk est.') && rendered.includes('3.4 GB'), 'Cleanup must separate disk GB from idle RAM GB')
    }

    const out = execFileSync(process.execPath, [renderer], {
      input: JSON.stringify(sample),
      encoding: 'utf8',
      env: {...process.env, ORCA_CHAT_SCRATCH_DIR: scratch}
    }).trim()
    assert.match(out, /^::orca-visual\{file="ui-[a-f0-9-]+\.html" title="[^"\\\r\n]{1,120}"\}$/)
  }
})

test('all 14 views stay internally consistent across tables, expanded details, badges, and chart marks on complete second inputs', () => {
  // 1. workspace-checkup: complete alternate checkup (2 confirmed + 3 unknown + 8 clear = 13, 1 waiting)
  {
    const m = mountHtml(render(load('basic:workspace-checkup'), {
      heading: 'Staging workspace checkup',
      scopeBadge: 'Staging read-only checkup · In-scope only, no actions',
      confirmedCount: 2,
      unverifiedCount: 3,
      clearCount: 8,
      waitingCount: 1,
      topicsLabel: 'Topics reviewed',
      confirmedLabel: 'Confirmed issues',
      unverifiedLabel: 'Unknowns',
      clearLabel: 'Clear',
      waitingLabel: 'Waiting on owner',
      sectionOptions: 'Understanding (6)|Optimization (7)',
      topicColumns: 'Topic & question|One-line outcome',
      detailColumns: 'Topic|Evidence gap & question to ask',
      expandLabel: 'Expand staging topic: gap & follow-up question',
      moreTopicsLabel: 'More topics',
      uRowsA: 'Hierarchy · Who owns steps?|[Clear] Owner signs off every staging release;Context · Rules loaded?|[Issue] 1 stale local override in staging;Dependencies · Shared tools?|[Clear] Dedicated staging tooling only',
      uRowsB: 'Permissions · Scopes?|[Unknown] Deploy token scope unverified;Completion · Proof?|[Clear] All 4 staging stages verified;Run diff · Changes?|[Clear] Identical to last green staging run',
      uDetailsA: 'Hierarchy|Clear: Owner approval receipt logged. Ask: "Who owns staging steps?";Context|Issue: 1 stale local override found. Ask: "Which staging rules loaded?";Dependencies|Clear: No shared runtime risk found. Ask: "What staging tools are shared?"',
      uDetailsB: 'Permissions|Unknown: Deploy token scope needs read-only check. Ask: "What can staging deployers do?";Completion|Clear: Phone check passed for staging. Ask: "What staging proof is recorded?";Run diff|Clear: Zero diffs since last green run. Ask: "Did anything change in staging?"',
      oRowsA: 'Resources · PC usage?|[Clear] 210 GB free, 0 unassigned procs;Automation · Overnight?|[Clear] 0h overlap across staging jobs;Work history · Time split?|[Clear] 10% rework across 10 h logged;Handoffs · Where stalled?|[Clear] 10m queue wait (20%), fast pickup',
      oRowsB: 'Cost & pools · Pool use?|[Unknown] 1 unbilled batch to confirm;Decisions · Waiting on me?|[Issue] 1 owner tag decision blocks 2 tasks;Cleanup · Worth review?|[Unknown] 1 archive branch to verify first',
      oDetailsA: 'Resources|Clear: 210 GB free, all procs assigned. Ask: "What uses staging resources?";Automation|Clear: 0h overlap across jobs. Ask: "Do staging jobs overlap?";Work history|Clear: 10% rework in 10h. Ask: "Where did staging time go?";Handoffs|Clear: 10m wait vs 35m work. Ask: "Where did handoffs wait?"',
      oDetailsB: 'Cost & pools|Unknown: 1 staging batch unbilled. Ask: "What used staging pools?";Decisions|Issue: Approve tag waits 3h, blocks 2 tasks. Ask: "What decision waits on me?";Cleanup|Unknown: 1 archive branch unverified. Ask: "What deserves cleanup?"'
    }))
    const txt = allText(m)
    assert(txt.includes('Confirmed issues: 2 + Unknowns: 3 + Clear: 8 = 13'))
    assert(txt.includes('Waiting on owner: 1'))
    assert(txt.includes('1 stale local override found') && txt.includes('Approve tag waits 3h'))
    assert(!txt.includes('190m') && !txt.includes('6.2 GB') && !txt.includes('22% rework'))
  }

  // 2. workspace-workflow-hierarchy: complete docs release hierarchy
  {
    const m = mountHtml(render(load('basic:workspace-workflow-hierarchy'), {
      heading: 'Docs release hierarchy',
      gapBadge: 'Pending sign-off receipt',
      scopeNote: 'Compare owner intent, docs coordinator plan and observed staging run',
      hierarchyLabel: 'Docs reporting, delegation and sign-off chain',
      ownerLabel: 'Product owner',
      ownerRole: 'Final sign-off',
      leadLabel: 'Docs coordinator',
      leadRole: 'Schedules build (no sign-off)',
      workerALabel: 'Writer bot',
      workerARole: 'Drafts & lints',
      workerBLabel: 'Site deployer',
      workerBRole: 'Stages preview',
      lanesLabel: 'Three-perspective docs workflow comparison',
      laneColumns: 'View|Draft & lint|Sign-off & stage',
      laneRows: 'Owner intent|Writer drafts & lints|Owner sign-off then stage;Agent plan|Writer drafts & lints|Request owner sign-off;Observed run|Drafted & lint passed|Waiting on owner receipt',
      gapRow: 3,
      diffLabel: 'Docs intent versus observed differences',
      diffColumns: 'Step|Owner intent|Observed record',
      diffRows: 'Draft|Writer bot|Writer bot;Checks|Lint pass|Lint pass;Approval|Owner sign-off|Pending receipt',
      handoffFold: 'Expand: Docs handoff sequence',
      handoffLabel: 'Docs handoff flow from scope to sign-off',
      handoffNodes: 'Product owner|Docs coordinator|Writer bot|Site deployer',
      handoffEdges: '1>2:Set scope;2>3:Assign docs;3>4:Hand off build;4>1:Request sign-off',
      takeaway: 'Only the final owner approval receipt is pending before staging promotion.'
    }))
    const txt = allText(m)
    assert(txt.includes('Product owner') && txt.includes('Docs coordinator') && txt.includes('Changed 1 / 3'))
    assert(!txt.includes('Publisher agent') && !txt.includes('Auto-send'))
  }

  // 3. workspace-context-audit: complete clean repo context audit (0 conflicts, 1 unknown)
  {
    const m = mountHtml(render(load('basic:workspace-context-audit'), {
      heading: 'Clean repo context audit',
      conflictCount: 0,
      conflictSuffix: ' conflicting rules',
      unverifiedCount: 1,
      unverifiedSuffix: ' unknown evidence',
      availableLabel: 'Available on disk',
      availableCount: 3,
      loadedLabel: 'Loaded',
      loadedCount: 2,
      readLabel: 'Read',
      readCount: 2,
      appliedLabel: 'Verified applied',
      appliedCount: '2 verified',
      ladderSteps: 'Available on disk|Loaded in session|Read in trace|Applied in output',
      sourcesLabel: 'Staging Markdown guides and evidence state',
      sourceColumns: 'Source & status|Finding',
      sourceRows: 'Root guide (Repo P1) · Applied|Owner sign-off followed in output;CI guide (Repo P2) · Applied|Lint check followed in output;Legacy guide (Dir P3) · Unknown|No load trace recorded',
      collisionRow: 3,
      collisionFold: 'Expand: Rule precedence check',
      collisionLabel: 'Precedence comparison (no conflict)',
      collisionColumns: 'Check|Root guide (P1)|CI guide (P2)',
      collisionRows: 'Approval rule|Owner sign-off required|Owner sign-off required;Evidence|Applied in output|Applied in output;Scope|Entire repo|CI checks',
      takeaway: 'Zero conflicts found across loaded guides; legacy guide load status remains unknown.'
    }))
    const txt = allText(m)
    assert(txt.includes('0 conflicting rules') && txt.includes('1 unknown evidence') && txt.includes('Changed 1 / 3'))
    assert(!txt.includes('Auto-send') && !txt.includes('Team guide'))
  }

  // 4. workspace-dependency-map: complete 4-node pipeline
  {
    const m = mountHtml(render(load('basic:workspace-dependency-map'), {
      heading: 'Minimal pipeline deps',
      sharedBadge: 'Shared deps counted 1x',
      impactBadge: 'Check before removal',
      focusLabel: 'Focus component',
      focusOptions: 'Linter|Signer|Builder|Deploy',
      graphLabel: 'Directed dependencies across minimal pipeline',
      nodes: 'Linter|Signer|Builder|Deploy',
      edges: '1>3:Lint;2>4:Sign;3>4:Artifact',
      uniqueLabel: 'Unique deps',
      uniqueCount: 3,
      sharedLabel: 'Shared (1x)',
      sharedCount: 0,
      dedicatedLabel: 'Dedicated',
      impactedLabel: 'Affected flows',
      impactedCount: 2,
      impactLabel: 'Removal impact per pipeline component',
      impactColumns: 'Item & kind|Uses|If removed',
      impactRows: 'Linter (Tool)|1 · Dedicated|Builder skips lint check;Signer (Tool)|1 · Dedicated|Deploy cannot sign artifact;Builder (Agent)|1 · Dedicated|Deploy lacks build artifact;Deploy (Flow)|0 · Leaf|Staging publish pauses',
      guardFold: 'Expand: Static pipeline scope note',
      dedupNote: 'Each tool is dedicated to one downstream stage; runtime plugins were not inspected.'
    }))
    const txt = allText(m)
    assert(txt.includes('Unique deps 3') && txt.includes('Shared (1x) 0') && txt.includes('Dedicated 3') && txt.includes('Affected flows 2'))
    assert(!txt.includes('Validator') && !txt.includes('Nightly report'))
  }

  // 5. workspace-permission-map: complete 6-action sandbox audit (5 granted + 1 denied + 0 unknown)
  {
    const m = mountHtml(render(load('basic:workspace-permission-map'), {
      heading: 'Locked-down sandbox permissions',
      riskBadge: 'No external publish',
      unverifiedSuffix: ' unknown',
      totalLabel: 'Audited actions',
      grantedLabel: 'Granted',
      grantedCount: 5,
      restrictedLabel: 'Restricted or denied',
      restrictedCount: 1,
      unverifiedLabel: 'Unknown state',
      unverifiedCount: 0,
      keyGranted: 'Granted',
      keyRequested: 'Denied',
      keyHighRisk: 'High-impact action',
      keyUnverified: 'Unknown',
      matrixLabel: 'Sandbox permission audit per agent and action',
      matrixColumns: 'Agent & action|Request vs grant|Status',
      matrixRows: 'Reader · Read|Docs -> Docs|Granted;Builder · Write|Branch -> Branch|Granted;Tester · Read|Fixtures -> Fixtures|Granted;Linter · Read|Src -> Src|Granted;Packager · Write|Dist -> Dist|Granted;Deployer · Publish|Prod -> None|Denied',
      highlightRow: 6,
      checkFold: 'Expand: Sandbox audit checklist',
      checkLabel: 'Sandbox checks',
      checkItems: 'Confirm prod publish stays denied|Verify branch write isolation',
      checkChecked: 'none',
      takeaway: 'All six sandbox actions have verified states and production publish stays denied.'
    }))
    const txt = allText(m)
    assert(txt.includes('Audited actions 6') && txt.includes('0 unknown'))
    assert(!txt.includes('Billing') && !txt.includes('2 unknown'))
  }

  // 6. workspace-completion-evidence: complete 4/4 verified mobile release
  {
    const m = mountHtml(render(load('basic:workspace-completion-evidence'), {
      heading: 'Verified mobile release',
      gapBadge: 'User proof missing',
      completeBadge: 'All 4 stages verified',
      verifiedSuffix: ' verified',
      verifiedTag: '✓ Verified',
      unverifiedTag: 'Unverified',
      progressLabel: 'Verified stages',
      stage1: 'Built · Release package checksum matched',
      stage1Verified: 1,
      stage2: 'Tests pass · Unit and layout checks green',
      stage2Verified: 1,
      stage3: 'Deployed · Production version matched',
      stage3Verified: 1,
      stage4: 'User confirmation · Opened on phone at 14:05',
      stage4Verified: 1,
      evidenceLabel: 'Recorded proof for every release stage',
      evidenceColumns: 'Stage|Evidence|Verdict',
      evidenceRows: 'Build|Package checksum OK|Verified;Tests|Suite passed|Verified;Deploy|Prod health OK|Verified;User|Phone check at 14:05|Verified',
      gapRow: 0,
      remainingFold: 'Expand: Post-release archive checks',
      remainingLabel: 'Archive checks',
      remainingItems: 'Save phone screenshot to release folder|Link checksum in changelog',
      remainingChecked: '11',
      takeaway: 'All four release stages including real phone verification have recorded proof.'
    }))
    const txt = allText(m)
    assert(txt.includes('All 4 stages verified') && txt.includes('4 / 4 verified') && txt.includes('100%'))
    assert(!txt.includes('not yet opened') && !txt.includes('Unverified'))
    const stepItems = descendants(m).filter(n => n.tag === 'li')
    assert.equal(stepItems.length, 4)
    for (const li of stepItems) {
      assert(allText(li).includes('✓ Verified'))
    }
  }

  // 7. workspace-run-diff: complete nightly diff with 1 changed, 3 unchanged, 2 missing -> 6 checked
  {
    const m = mountHtml(render(load('basic:workspace-run-diff'), {
      heading: 'Nightly build diff',
      diffSuffix: ' diffs · Cause uninferred',
      noBaselineBadge: 'No verified baseline · All unknown',
      missingSuffix: ' unknown snapshots',
      runPairNote: 'Compare nightly build #41 and #42; missing dimensions stay unknown',
      checkedLabel: 'Dimensions checked',
      changedLabel: 'Differences found',
      changedCount: 1,
      unchangedLabel: 'Unchanged',
      unchangedCount: 3,
      missingLabel: 'Missing snapshots',
      missingCount: 2,
      comparisonLabel: 'Verified dimensions (both snapshots recorded)',
      comparisonColumns: 'Dimension|Build #41|Build #42',
      comparisonRows: 'Model|Same model|Same model;Instructions|Same guide|Same guide;Tools|Packager v1.4|Packager v1.5;Input|Same fixture|Same fixture',
      noVerifiedNote: 'No dimension has both snapshots, so Same/Different comparison is omitted; dimensions missing snapshots are listed separately as unknown.',
      missingTableLabel: 'Missing snapshots (marked unknown; excluded from Same/Different)',
      missingColumns: 'Dimension & state|Evidence gap',
      missingRows: 'Permissions · Unknown|Build #41 lacked permission snapshot;Environment · Unknown|Runner image digest missing in build #42',
      nextFold: 'Expand: Nightly isolation order',
      nextBody: 'Re-run Packager v1.4 on the same fixture first and collect missing permission and environment snapshots.',
      takeaway: 'Only Tools changed among 4 verified dimensions; Permissions and Environment remain unknown.'
    }))
    const txt = visibleText(m)
    assert(txt.includes('1 diffs · Cause uninferred') && txt.includes('2 unknown snapshots'))
    assert(txt.includes('Dimensions checked 6') && txt.includes('Unchanged 3') && txt.includes('Missing snapshots 2'))
    assert(txt.includes('Changed 1 / 4') && txt.includes('Permissions · Unknown') && txt.includes('Environment · Unknown'))
    assert(!txt.includes('Calendar connector'))
  }

  // 8. workspace-resource-monitor: complete compact laptop telemetry (100+40+10+50=200 GB)
  {
    const m = mountHtml(render(load('basic:workspace-resource-monitor'), {
      heading: 'Compact laptop resources',
      freeSuffix: ' free',
      growthBadge: '+2 GB in 7d',
      otherGb: 100,
      reposGb: 40,
      cacheGb: 10,
      freeGb: 50,
      memUsedGb: 8,
      memTotalGb: 16,
      cpuPct: 12,
      diskMeterLabel: '200 GB SSD allocation (shared cache counted once)',
      totalLabel: 'Total disk',
      kOther: 'OS & apps',
      kRepos: 'Active repos',
      kCache: 'Package cache (1x)',
      kFree: 'Free space',
      memLabel: 'RAM used',
      cpuLabel: 'CPU 15m avg',
      breakdownLabel: 'Compact laptop measured usage',
      breakdownColumns: 'Category|Usage & owner|Notes',
      breakdownRows: 'Active repos|40 GB · Workspace A|Single checked-out repo;Package cache|10 GB · Shared (1x)|Reused across branches;Editor proc|1.4 GB RAM · Local|Idle language server',
      dedupFold: 'Expand: Laptop accounting notes',
      dedupNote: 'Total SSD capacity equals 200 GB with 50 GB free and zero unassigned processes.'
    }))
    const txt = allText(m)
    assert(txt.includes('50 GB free') && txt.includes('Total disk 200 GB') && txt.includes('50%') && txt.includes('40 GB'))
    assert(!txt.includes('92 GB') && !txt.includes('58 GB'))
    const rects = descendants(m).filter(n => n.tag === 'rect')
    assert.deepEqual(rects.map(r => Number(r.attributes.width)), [180, 72, 18, 90])
  }

  // 9. workspace-automation-timeline: complete staggered nightly schedule (0h overlap)
  {
    const m = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Staggered nightly schedule',
      tzBadge: 'Base TZ UTC',
      overlapSuffix: ' overlap',
      noOverlapText: 'No overlap',
      jobALabel: 'Backup',
      jobAStart: 0,
      jobADur: 2,
      jobBLabel: 'Index',
      jobBStart: 3,
      jobBDur: 2,
      jobCLabel: 'Digest',
      jobCStart: 6,
      jobCDur: 1,
      hourUnit: ' h',
      kIdle: 'Idle hours',
      timelineLabel: '24h staggered UTC lanes',
      scheduleLabel: 'Staggered UTC jobs',
      scheduleColumns: 'Job|Window & overlap|Last vs next',
      scheduleRows: 'Backup|00:00-02:00 UTC · None|OK (18m) · Next 00:00;Index|03:00-05:00 UTC · None|OK (22m) · Next 03:00;Digest|06:00-07:00 UTC · None|OK (5m) · Next 06:00',
      overlapRow: 1,
      tzFold: 'Expand: UTC schedule note',
      tzNote: 'All three jobs run in UTC with at least a 1-hour gap between windows.'
    }))
    const txt = allText(m)
    assert(txt.includes('No overlap') && txt.includes('Backup') && txt.includes('Digest'))
    assert(!txt.includes('Repo index') && !txt.includes('1 h overlap'))
  }

  // 10. workspace-work-history: complete 10h sprint (derived denominator, no totalHours param)
  {
    const m = mountHtml(render(load('basic:workspace-work-history'), {
      heading: 'Sprint 14 work history',
      periodBadge: 'Period: Sprint 14',
      reworkSuffix: ' rework',
      buildHours: 4,
      verifyHours: 3,
      reviewHours: 2,
      reworkHours: 1,
      coveragePct: 90,
      totalLabel: 'Logged time',
      coverageLabel: 'First-pass coverage',
      reworkMetricLabel: 'Rework time',
      reworkShareLabel: 'Rework share',
      buildLabel: 'Build',
      verifyLabel: 'Verify',
      reviewLabel: 'Review',
      reworkLabel: 'Rework',
      historyLabel: 'Sprint 14 activity log',
      historyColumns: 'Period & time|Activity & notes',
      historyRows: 'Mon-Tue · 4 h|Build · Feature implementation;Wed · 3 h|Verify · Regression suite;Thu · 2 h|Review · PR walkthrough;Fri · 1 h|Rework · 1 narrow-screen tweak',
      reworkRow: 4,
      methodFold: 'Expand: Sprint 14 accounting note',
      methodNote: 'All 10 hours were logged with timestamps; bar percentages derive strictly from the 4 activities.'
    }))
    const txt = allText(m)
    assert(txt.includes('10% rework') && txt.includes('Logged time 10 h') && txt.includes('40%') && txt.includes('30%') && txt.includes('20%'))
    assert(!txt.includes('22% rework') && !txt.includes('9.5 h'))
  }

  // 11. workspace-handoff-delays: complete 50 min handoff (20+10+15+5, 20% queue wait)
  {
    const m = mountHtml(render(load('basic:workspace-handoff-delays'), {
      heading: 'Fast review handoff',
      waitSuffix: ' queue wait',
      totalSuffix: ' end-to-end',
      pendingBadge: 'Handoff pending · Total unknown',
      missingText: 'Unknown',
      draftMin: 20,
      queueMin: 10,
      reviewMin: 15,
      confirmMin: 5,
      meterLabel: '50-minute fast review split',
      pendingNote: 'End-to-end total and queue share remain unknown while any phase is pending or missing a receipt; known and unknown phases are listed below.',
      kDraft: 'Drafting',
      kQueue: 'Queue wait (to pickup)',
      kReview: 'Active review',
      kConfirm: 'Confirmation',
      hasEventLog: 1,
      eventsLabel: 'Fast handoff timestamps',
      eventColumns: 'Time & stage|Event & actor',
      eventRows: '10:00 · Drafting|Draft started · Author;10:20 · Queued|Review requested · Author;10:30 · Active review|Picked up · Reviewer;10:45 · Review done|Approved · Reviewer;10:50 · Confirmed|Owner confirmed · Owner',
      stallRow: 3,
      seqLabel: 'Fast handoff flow',
      seqNodes: 'Author|Queue|Reviewer|Owner',
      seqEdges: '1>2:10:20 Submit;2>3:10:30 Pick up (10m);3>1:10:45 Feedback (15m);1>4:10:50 Confirm',
      takeaway: 'Active work (35 min) dominates queue wait (10 min); no pickup bottleneck.'
    }))
    const txt = visibleText(m)
    assert(txt.includes('10 min (20%) queue wait') && txt.includes('50 min end-to-end'))
    assert(txt.includes('10:30 · Active review') && txt.includes('Fast handoff flow'))
    assert(!txt.includes('190 min') && !txt.includes('12:18') && !txt.includes('Handoff pending'))
    const meter = descendants(m).find(n => n.tag === 'svg' && n.attributes.viewBox === '0 0 360 24')
    const rects = descendants(meter).filter(n => n.tag === 'rect')
    assert.deepEqual(rects.map(r => Number(r.attributes.width)), [144, 72, 108, 36])
  }

  // 12. workspace-cost-usage: complete light week model usage (28% pool, 0 unpriced)
  {
    const m = mountHtml(render(load('basic:workspace-cost-usage'), {
      heading: 'Light week model usage',
      poolBadgePrefix: 'Premium pool ',
      poolMissingBadge: 'Premium pool: Unknown',
      unpricedBadge: '0 unpriced categories',
      chargeLabel: 'Confirmed charges',
      chargeValue: '4.10 USD',
      estimateLabel: 'Unbilled estimate',
      estimateValue: '~0.90 USD',
      poolLabel: 'Premium allowance used',
      poolPct: 28,
      poolMissingText: 'Unknown',
      poolMissingNote: 'No premium pool export is available, so allowance utilization stays unknown; verified charges and estimates remain separate.',
      unpricedLabel: 'Unpriced or unknown',
      unpricedValue: '0 sessions',
      allowanceLabel: 'Light week premium allowance utilization',
      hasUsageTable: 1,
      usageLabel: 'Light week usage by work type',
      usageColumns: 'Work & pool|Amount|Basis & notes',
      usageRows: 'Bug triage · Premium|28% of pool|Plan limit · 2 short sessions;Unit tests · Standard|4.10 USD|Billed · Verified export;Doc check · Standard|~0.90 USD|Estimate · Current day',
      topRow: 1,
      caveatFold: 'Expand: Light week billing basis',
      caveatBody: 'All sessions were metered from local exports; billed charges, estimates and pool limits stay separate.'
    }))
    const txt = visibleText(m)
    assert(txt.includes('Premium pool 28%') && txt.includes('4.10 USD') && txt.includes('0 sessions') && txt.includes('Bug triage · Premium'))
    assert(!txt.includes('74%') && !txt.includes('18.40 USD') && !txt.includes('Premium pool: Unknown'))
  }

  // 13. workspace-decision-backlog: complete 1-decision queue with ZERO filler
  {
    const m = mountHtml(render(load('basic:workspace-decision-backlog'), {
      heading: 'Single release decision',
      waitingSuffix: ' waiting on owner',
      unlockPrefix: 'Unlocks unique tasks: ',
      clearBadge: 'No waiting decisions',
      waitingLabel: 'Waiting decisions',
      waitingCount: 1,
      blockedLabel: 'Unique blocked tasks',
      blockedCount: 2,
      oldestLabel: 'Oldest wait',
      oldestWait: '3h',
      focusLabel: 'Highlight waiting decision (or all)',
      focusOptions: 'All decisions|Approve tag',
      graphLabel: 'Single waiting decision and its 2 unlocked release tasks',
      nodes: 'Approve tag|Publish zip|Post changelog',
      edges: '1>2:Allows zip;1>3:Allows notes',
      emptyNote: 'No decisions waiting on owner.',
      backlogLabel: 'Single waiting release decision',
      backlogColumns: 'Decision|Wait & owner|Unlocks|Status',
      backlogRows: 'Approve tag|3h · Owner|Publish zip, changelog|Waiting',
      noteFold: 'Expand: Single-decision boundary',
      noteBody: 'Approving the release tag unlocks both zip publishing and changelog posting; local clicks never approve.'
    }))
    const txt = visibleText(m)
    assert(txt.includes('1 waiting on owner') && txt.includes('Unlocks unique tasks: 2') && txt.includes('Approve tag'))
    assert(!txt.includes('Approve scope') && !txt.includes('Verify notes'))
  }

  // 14. workspace-cleanup: complete monthly cleanup review (6.5 GB disk, 20 GB shared, 0.8 GB RAM, 1 uncertain)
  {
    const m = mountHtml(render(load('basic:workspace-cleanup'), {
      heading: 'Monthly cleanup review',
      reclaimSuffix: ' unique disk est.',
      safetyBadge: 'Inventory only · No deletes',
      uniqueLabel: 'Unique disk est.',
      uniqueDiskGb: 6.5,
      sharedLabel: 'Shared cache (1x)',
      sharedDiskGb: 20,
      ramLabel: 'Idle process RAM',
      idleRamGb: 0.8,
      uncertainLabel: 'Uncertain items',
      uncertainCount: 1,
      candidatesLabel: 'Monthly cleanup inventory',
      candidateColumns: 'Item & size|Status & age|Preserve first',
      candidateRows: 'Old dist zips · 6.5 GB|Unused · 30d ago|Archive checksum list first;Shared npm cache · 20 GB (1x)|Shared · Active|Count once, keep active;Idle watcher · 0.8 GB RAM|[Uncertain] Idle 4h|Check active terminal first',
      cautionRow: 3,
      preserveFold: 'Expand: Monthly preservation checks',
      preserveLabel: 'Preservation checks',
      preserveItems: 'Record checksums before removing old zips|Verify watcher has no open build',
      preserveChecked: 'none',
      takeaway: 'Unique disk (6.5 GB), shared cache (20 GB) and idle RAM (0.8 GB) stay separate; no deletes run here.'
    }))
    const txt = allText(m)
    assert(txt.includes('~6.5 GB unique disk est.') && txt.includes('20 GB') && txt.includes('0.8 GB') && txt.includes('Uncertain items 1'))
    assert(!txt.includes('~18 GB') && !txt.includes('Old branches'))
  }
})

test('regression: overnight automation timeline wraps across midnight and deduplicates 3-way overlaps', () => {
  // 1. Overnight wrap: 23:00 for 2h overlaps 00:00 for 1h -> 1 h overlap AND both wrapped segments drawn
  {
    const m = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Overnight wrap check',
      overlapSuffix: ' overlap',
      noOverlapText: 'No overlap',
      hourUnit: ' h',
      jobALabel: 'Nightly archive',
      jobAStart: 23,
      jobADur: 2,
      jobBLabel: 'Midnight indexer',
      jobBStart: 0,
      jobBDur: 1,
      jobCLabel: 'Morning digest',
      jobCStart: 5,
      jobCDur: 1
    }))
    const txt = allText(m)
    assert(txt.includes('1 h overlap'), 'Expected 1 h overlap across midnight, got: ' + txt)
    assert(!txt.includes('No overlap'))
    const rects = descendants(m).filter(n => n.tag === 'rect')
    // Lane A rects are indices 3 (same-day [23,24]) and 4 (wrapped [0,1]); Lane B is 5 ([0,1]) and 6 (width 0)
    assert.equal(Number(rects[3].attributes.x), 12 + 23 * 14)
    assert.equal(Number(rects[3].attributes.width), 14)
    assert.equal(Number(rects[4].attributes.x), 12)
    assert.equal(Number(rects[4].attributes.width), 14)
    assert.equal(Number(rects[5].attributes.x), 12)
    assert.equal(Number(rects[5].attributes.width), 14)
    assert.equal(Number(rects[6].attributes.width), 0)
  }

  // 2. Midnight boundary touching without overlap: 22:00 for 2h + 00:00 for 2h -> No overlap
  {
    const m = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Midnight touch check',
      overlapSuffix: ' overlap',
      noOverlapText: 'No overlap',
      hourUnit: ' h',
      jobAStart: 22,
      jobADur: 2,
      jobBStart: 0,
      jobBDur: 2,
      jobCStart: 6,
      jobCDur: 1
    }))
    assert(allText(m).includes('No overlap'))
  }

  // 3. 3-way simultaneous overlap: 1..3, 1..3, 1..3 -> 2 h unique overlapped clock hours (NOT 6 h)
  {
    const m = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Three-way overlap check',
      overlapSuffix: ' overlap',
      noOverlapText: 'No overlap',
      hourUnit: ' h',
      jobAStart: 1,
      jobADur: 2,
      jobBStart: 1,
      jobBDur: 2,
      jobCStart: 1,
      jobCDur: 2
    }))
    const txt = allText(m)
    assert(txt.includes('2 h overlap'), 'Expected 2 h unique overlap, got: ' + txt)
    assert(!txt.includes('6 h overlap'))
  }

  // 4. Staggered concurrent pairs: 1..4, 2..5, 3..6 -> unique overlapped clock hours [2,5] = 3 h (NOT 5 h)
  {
    const m = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Staggered overlap check',
      overlapSuffix: ' overlap',
      noOverlapText: 'No overlap',
      hourUnit: ' h',
      jobAStart: 1,
      jobADur: 3,
      jobBStart: 2,
      jobBDur: 3,
      jobCStart: 3,
      jobCDur: 3
    }))
    const txt = allText(m)
    assert(txt.includes('3 h overlap'), 'Expected 3 h unique overlap, got: ' + txt)
    assert(!txt.includes('5 h overlap'))
  }

  // 5. 3-way overnight wrap: 23:00 for 3h x 3 -> 3 h unique overlap
  {
    const m = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Three-way overnight check',
      overlapSuffix: ' overlap',
      noOverlapText: 'No overlap',
      hourUnit: ' h',
      jobAStart: 23,
      jobADur: 3,
      jobBStart: 23,
      jobBDur: 3,
      jobCStart: 23,
      jobCDur: 3
    }))
    assert(allText(m).includes('3 h overlap'))
  }
})

test('regression: decision backlog supports 1 real decision without filler and 0 decisions empty queue', () => {
  // 1-decision queue: option 0 is All decisions (no single row highlighted), option 1 highlights row 1
  {
    const m = mountHtml(render(load('basic:workspace-decision-backlog'), {
      heading: 'One waiting decision',
      waitingSuffix: ' waiting on owner',
      unlockPrefix: 'Unlocks unique tasks: ',
      clearBadge: 'No waiting decisions',
      waitingCount: 1,
      blockedCount: 2,
      oldestWait: '3h',
      focusOptions: 'All decisions|Approve tag',
      nodes: 'Approve tag|Publish zip|Post changelog',
      edges: '1>2:Allows zip;1>3:Allows notes',
      backlogRows: 'Approve tag|3h · Owner|Publish zip, changelog|Waiting'
    }))
    const btns = descendants(m).filter(n => n.tag === 'button' && n.attributes['aria-pressed'] !== undefined)
    assert.equal(btns.length, 2)
    assert.equal(btns[0].textContent, 'All decisions')
    assert.equal(btns[1].textContent, 'Approve tag')
    const rows = descendants(m).filter(n => n.tag === 'tbody')[0].children
    assert.equal(rows.length, 1)
    assert.equal(rows[0].classList.has('selected'), false)
    btns[1].click()
    assert.equal(rows[0].classList.has('selected'), true)
  }

  // 0-decision empty queue: Choice, Graph and Table stay hidden, explicit empty state visible, zero placeholder rows needed
  {
    const m = mountHtml(render(load('basic:workspace-decision-backlog'), {
      heading: 'Empty decision queue',
      waitingSuffix: ' waiting on owner',
      unlockPrefix: 'Unlocks unique tasks: ',
      clearBadge: 'No waiting decisions',
      waitingLabel: 'Waiting decisions',
      waitingCount: 0,
      blockedLabel: 'Unique blocked tasks',
      blockedCount: 0,
      oldestLabel: 'Oldest wait',
      oldestWait: 'None',
      emptyNote: 'No decisions are waiting on the owner right now.'
    }))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows.length, 2)
    assert.equal(shows[0].hidden, true, 'Choice/Graph/Table wrapper must be hidden when waitingCount is 0')
    assert.equal(shows[1].hidden, false, 'Empty-queue notice must be visible when waitingCount is 0')
    const vis = visibleText(m)
    assert(vis.includes('0 waiting on owner'))
    assert(vis.includes('No waiting decisions'))
    assert(vis.includes('No decisions are waiting on the owner right now.'))
    assert(!vis.includes('确认发布范围') && !vis.includes('Approve scope'))
  }
})

test('regression: completion evidence drives each stage checkmark and aggregate from independent stage flags', () => {
  // Legacy prefix count param is rejected so aggregate can never diverge from per-stage status
  assert.throws(() => compile(load('basic:workspace-completion-evidence'), {verifiedSteps: 2}), /Unknown parameter verifiedSteps/)

  // Missing intermediate receipt: Build verified, Tests missing, Deploy verified, User pending
  {
    const m = mountHtml(render(load('basic:workspace-completion-evidence'), {
      heading: 'Gapped stage verification',
      gapBadge: 'Intermediate & user proof missing',
      completeBadge: 'All 4 stages verified',
      verifiedSuffix: ' verified',
      verifiedTag: '✓ Verified',
      unverifiedTag: 'Unverified',
      progressLabel: 'Verified stages',
      stage1: 'Built · Candidate checksum matched',
      stage1Verified: 1,
      stage2: 'Tests · Receipt missing from run log',
      stage2Verified: 0,
      stage3: 'Deployed · Target environment version confirmed',
      stage3Verified: 1,
      stage4: 'User confirmation · Pending device check',
      stage4Verified: 0,
      evidenceLabel: 'Stage evidence',
      evidenceColumns: 'Stage|Evidence|Verdict',
      evidenceRows: 'Build|Checksum matched|Verified;Tests|No test receipt|Missing;Deploy|Version readback OK|Verified;User|Not opened yet|Pending',
      gapRow: 2,
      takeaway: 'Build and Deploy have verified receipts, while Tests and User confirmation remain unverified.'
    }))
    const vis = visibleText(m)
    assert(vis.includes('Intermediate & user proof missing'))
    assert(vis.includes('2 / 4 verified') && vis.includes('50%'))
    // Steps must never apply prefix .done marks that falsely check off stage 2
    const donePrefixSpans = descendants(m).filter(n => n.tag === 'span' && n.classList.has('done'))
    assert.equal(donePrefixSpans.length, 0, 'Must not use prefix-only Steps done checkmarks')
    const items = descendants(m).filter(n => n.tag === 'li')
    assert.equal(items.length, 4)
    assert(allText(items[0]).includes('✓ Verified') && !allText(items[0]).includes('Unverified'))
    assert(allText(items[1]).includes('Unverified') && !allText(items[1]).includes('✓ Verified'))
    assert(allText(items[2]).includes('✓ Verified') && !allText(items[2]).includes('Unverified'))
    assert(allText(items[3]).includes('Unverified') && !allText(items[3]).includes('✓ Verified'))
  }

  // Alternating non-contiguous stages (Tests + User verified, Build + Deploy missing)
  {
    const m = mountHtml(render(load('basic:workspace-completion-evidence'), {
      heading: 'Alternating verified stages',
      verifiedTag: '✓ Verified',
      unverifiedTag: 'Unverified',
      verifiedSuffix: ' verified',
      stage1Verified: 0,
      stage2Verified: 1,
      stage3Verified: 0,
      stage4Verified: 1
    }))
    const items = descendants(m).filter(n => n.tag === 'li')
    assert(allText(items[0]).includes('Unverified'))
    assert(allText(items[1]).includes('✓ Verified'))
    assert(allText(items[2]).includes('Unverified'))
    assert(allText(items[3]).includes('✓ Verified'))
    assert(visibleText(m).includes('2 / 4 verified') && visibleText(m).includes('50%'))
  }
})

test('regression: run diff handles mixed missing rows, entirely unknown baseline, and zero verified rows without filler', () => {
  // Default (5 verified, 0 missing): Comparison visible, no-verified box and unknown table hidden
  {
    const m = mountHtml(render(load('basic:workspace-run-diff')))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows.length, 3)
    assert.equal(shows[0].hidden, false, 'Comparison should be visible when verified rows exist')
    assert.equal(shows[1].hidden, true, 'No-verified notice should be hidden when verified rows exist')
    assert.equal(shows[2].hidden, true, 'Unknown table should be hidden when missingCount is 0')
  }

  // Mixed missing snapshots (1 changed, 2 unchanged, 2 missing): Comparison checks only 3 verified rows, unknown table visible
  {
    const m = mountHtml(render(load('basic:workspace-run-diff'), {
      heading: 'Partial snapshot diff',
      diffSuffix: ' diffs · Cause uninferred',
      noBaselineBadge: 'No verified baseline · All unknown',
      missingSuffix: ' unknown snapshots',
      changedCount: 1,
      unchangedCount: 2,
      missingCount: 2,
      comparisonRows: 'Model|Same|Same;Tools|v1|v2;Input|Same|Same',
      missingTableLabel: 'Missing snapshots (unknown)',
      missingColumns: 'Dimension & state|Evidence gap',
      missingRows: 'Permissions · Unknown|No previous permission snapshot;Instructions · Unknown|Current load trace missing'
    }))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, false)
    assert.equal(shows[1].hidden, true)
    assert.equal(shows[2].hidden, false)
    const pairs = descendants(shows[0]).filter(n => n.className.split(' ').includes('pair'))
    assert.equal(pairs.length, 3, 'Comparison must only contain the 3 verified dimensions')
    const vis = visibleText(m)
    assert(vis.includes('Changed 1 / 3'))
    assert(vis.includes('Permissions · Unknown') && vis.includes('Instructions · Unknown'))
    assert(vis.includes('2 unknown snapshots'))
  }

  // Entirely unknown baseline (0 changed, 0 unchanged, 5 missing, comparisonRows omitted — zero filler!)
  {
    const m = mountHtml(render(load('basic:workspace-run-diff'), {
      heading: 'Unknown baseline diff',
      diffSuffix: ' diffs · Cause uninferred',
      noBaselineBadge: 'No verified baseline · All unknown',
      missingSuffix: ' unknown snapshots',
      runPairNote: 'Last successful run retained no snapshots; every dimension stays unknown',
      checkedLabel: 'Dimensions checked',
      changedLabel: 'Differences found',
      changedCount: 0,
      unchangedLabel: 'Unchanged',
      unchangedCount: 0,
      missingLabel: 'Missing snapshots',
      missingCount: 5,
      noVerifiedNote: 'No dimension has both snapshots, so Same/Different comparison is omitted; dimensions missing snapshots are listed separately as unknown.',
      missingTableLabel: 'Missing snapshots (marked unknown; excluded from Same/Different)',
      missingColumns: 'Dimension & state|Evidence gap',
      missingRows: 'Model · Unknown|No baseline model snapshot;Instructions · Unknown|No baseline instruction snapshot;Tools · Unknown|No baseline tool snapshot;Permissions · Unknown|No baseline permission snapshot;Input · Unknown|No baseline input snapshot',
      nextFold: 'Expand: Snapshot capture first',
      nextBody: 'Capture both baseline and current metadata snapshots before inferring changes.',
      takeaway: 'All five dimensions lack baseline snapshots and remain explicitly unknown.'
    }))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true, 'Comparison must be hidden when verifiedCount === 0')
    assert.equal(shows[1].hidden, false, 'No-verified box must be visible when verifiedCount === 0')
    assert.equal(shows[2].hidden, false, 'Unknown table must be visible when missingCount === 5')
    const vis = visibleText(m)
    assert(vis.includes('No verified baseline · All unknown'))
    assert(vis.includes('5 unknown snapshots'))
    assert(vis.includes('Dimensions checked 5') && vis.includes('Differences found 0') && vis.includes('Unchanged 0') && vis.includes('Missing snapshots 5'))
    assert(vis.includes('No dimension has both snapshots'))
    assert(vis.includes('Model · Unknown') && vis.includes('Input · Unknown'))
    assert(!vis.includes('Changed ') && !vis.includes('Calendar connector') && !vis.includes('Same model'))
  }

  // Zero known and zero missing dimensions (0, 0, 0)
  {
    const m = mountHtml(render(load('basic:workspace-run-diff'), {
      heading: 'No dimensions recorded',
      noBaselineBadge: 'No verified baseline · All unknown',
      missingSuffix: ' unknown snapshots',
      changedCount: 0,
      unchangedCount: 0,
      missingCount: 0,
      noVerifiedNote: 'No snapshots were recorded for either run.'
    }))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true)
    assert.equal(shows[1].hidden, false)
    assert.equal(shows[2].hidden, true)
    assert(visibleText(m).includes('No snapshots were recorded for either run.'))
  }
})

test('regression: handoff delays represents pending phases and missing timing values without leaking completed sample events or 190m claims', () => {
  // Pending handoff with real event log: 8 min draft completed, pickup / review / confirmation pending (-1)
  {
    const m = mountHtml(render(load('basic:workspace-handoff-delays'), {
      heading: 'Pending pickup handoff',
      waitSuffix: ' queue wait',
      totalSuffix: ' end-to-end',
      pendingBadge: 'Handoff pending · Total unknown',
      missingText: 'Unknown',
      draftMin: 8,
      queueMin: -1,
      reviewMin: -1,
      confirmMin: -1,
      meterLabel: 'Pending handoff split',
      pendingNote: 'End-to-end total and queue share remain unknown while any phase is pending or missing a receipt; known and unknown phases are listed below.',
      kDraft: 'Drafting effort',
      kQueue: 'Queue wait (to pickup)',
      kReview: 'Active review',
      kConfirm: 'Confirmation',
      hasEventLog: 1,
      eventsLabel: 'Handoff timestamps',
      eventColumns: 'Time & stage|Event & actor',
      eventRows: '09:00 · Drafting|Draft started · Author agent;09:08 · Awaiting pickup|Review requested · Author agent;Unknown · Pending|Pickup receipt · Reviewer agent;Unknown · Pending|Feedback returned · Reviewer agent;Unknown · Pending|Owner confirmed · Owner',
      stallRow: 2,
      seqLabel: 'Pending handoff flow',
      seqNodes: 'Author agent|Queue|Reviewer agent|Owner',
      seqEdges: '1>2:09:08 Review requested;2>3:Awaiting pickup (unknown)',
      takeaway: 'Drafting took 8 min; pickup has not occurred yet so queue wait, queue share, and end-to-end duration remain unknown.'
    }))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows.length, 4)
    assert.equal(shows[0].hidden, true, 'Stacked end-to-end bar must be hidden when any phase is unknown')
    assert.equal(shows[1].hidden, false, 'Pending explanation box must be visible when any phase is unknown')
    assert.equal(shows[2].hidden, true, 'Ratio summary note must be hidden when any phase is unknown')
    assert.equal(shows[3].hidden, false, 'Caller-supplied pending event log must be visible when hasEventLog=1')
    const vis = visibleText(m)
    assert(vis.includes('Handoff pending · Total unknown'))
    assert(vis.includes('3 / 4 Unknown'))
    assert(vis.includes('Drafting effort 8 min'))
    assert(vis.includes('Queue wait (to pickup) Unknown'))
    assert(vis.includes('Active review Unknown'))
    assert(vis.includes('Confirmation Unknown'))
    assert(vis.includes('09:08 · Awaiting pickup'))
    assert(!vis.includes('min end-to-end') && !vis.includes('0% queue wait') && !vis.includes('216 min') && !vis.includes('0 min') && !vis.includes('190') && !vis.includes('12:18'))
    for (const rect of descendants(m).filter(n => n.tag === 'rect')) {
      assert(Number.isFinite(Number(rect.attributes.width)) && Number(rect.attributes.width) >= 0)
      assert(Number.isFinite(Number(rect.attributes.x)) && Number(rect.attributes.x) >= 0)
    }
  }

  // Partially completed (45m queue wait) WITHOUT supplying eventRows/seqEdges/takeaway — EN and ZH must never leak 190m or 12:18/12:30/12:36!
  for (const [label, params, mustHave] of [
    ['EN minimal partial', {
      heading: 'In-review handoff',
      pendingBadge: 'Handoff pending · Total unknown',
      missingText: 'Unknown',
      pendingNote: 'End-to-end total and queue share remain unknown while any phase is pending or missing a receipt.',
      draftMin: 8,
      queueMin: 45,
      reviewMin: -1,
      confirmMin: -1,
      kDraft: 'Drafting effort',
      kQueue: 'Queue wait (to pickup)',
      kReview: 'Active review',
      kConfirm: 'Confirmation',
      takeaway: 'Focus on the largest verified bottleneck first; keep end-to-end total and queue share unknown until every phase receipt is recorded.'
    }, ['2 / 4 Unknown', 'Drafting effort 8 min', 'Queue wait (to pickup) 45 min', 'Active review Unknown', 'Confirmation Unknown']],
    ['ZH minimal partial', {
      heading: '交接等待分析（评审中）',
      draftMin: 8,
      queueMin: 45,
      reviewMin: -1,
      confirmMin: -1
    }, ['交接未完成 · 总耗时未知', '2 / 4 未知', '起草执行 8 min', '队列等待（至接手） 45 min', '实际评审 未知', '结果确认 未知']]
  ]) {
    const m = mountHtml(render(load('basic:workspace-handoff-delays'), params))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true, label + ': stacked bar must be hidden')
    assert.equal(shows[1].hidden, false, label + ': pending note must be visible')
    assert.equal(shows[2].hidden, true, label + ': ratio note must be hidden')
    assert.equal(shows[3].hidden, true, label + ': sample completed event table and sequence must be hidden when not provided')
    const vis = visibleText(m)
    for (const s of mustHave) assert(vis.includes(s), label + ' missing: ' + s)
    for (const forbidden of ['190', '12:18', '12:30', '12:36', '216', '53 min', '85%']) {
      assert(!vis.includes(forbidden), label + ' leaked completed sample claim: ' + forbidden)
    }
  }

  // Partially completed (45m queue wait) WITH real caller-supplied events & takeaway in BOTH EN and ZH
  {
    const m = mountHtml(render(load('basic:workspace-handoff-delays'), {
      heading: '交接等待分析（评审中实测）',
      draftMin: 8,
      queueMin: 45,
      reviewMin: -1,
      confirmMin: -1,
      hasEventLog: 1,
      eventRows: '09:00 · 起草执行|开始准备草稿 · 作者 Agent;09:08 · 进入队列|发送评审请求 · 作者 Agent;09:53 · 已接手（等 45m）|评审者接手 · 评审 Agent;未知 · 进行中|返回意见 · 评审 Agent;未知 · 待确认|负责人确认 · 负责人',
      stallRow: 3,
      seqEdges: '1>2:09:08 提交评审;2>3:09:53 接手（等 45m）;3>1:评审进行中（未知）',
      takeaway: '起草耗时 8 分钟、等待接手 45 分钟；实际评审与结果确认尚无回执，总耗时与等待占比保持未知。'
    }))
    const vis = visibleText(m)
    assert(vis.includes('09:53 · 已接手（等 45m）') && vis.includes('等待接手 45 分钟'))
    for (const forbidden of ['190', '12:18', '12:30', '12:36', '216', '53 min', '85%']) {
      assert(!vis.includes(forbidden), 'ZH full partial leaked completed sample claim: ' + forbidden)
    }
  }

  // All four timestamps missing (-1, -1, -1, -1)
  {
    const m = mountHtml(render(load('basic:workspace-handoff-delays'), {
      heading: 'No handoff timestamps',
      pendingBadge: 'Handoff pending · Total unknown',
      missingText: 'Unknown',
      draftMin: -1,
      queueMin: -1,
      reviewMin: -1,
      confirmMin: -1,
      kDraft: 'Drafting effort',
      kQueue: 'Queue wait (to pickup)',
      kReview: 'Active review',
      kConfirm: 'Confirmation'
    }))
    const vis = visibleText(m)
    assert(vis.includes('4 / 4 Unknown'))
    assert(vis.includes('Drafting effort Unknown') && vis.includes('Queue wait (to pickup) Unknown'))
    assert(vis.includes('Active review Unknown') && vis.includes('Confirmation Unknown'))
    assert(!vis.includes('0 min') && !vis.includes('0%') && !vis.includes('190') && !vis.includes('12:18'))
  }
})

test('regression: cost usage distinguishes missing premium pool (-1), measured 0%, and known nonzero independently of valid billed charges', () => {
  // 1. Missing premium pool (-1) with valid billed charges and no custom usageRows -> hides fictional 42%/32% rows and Band, keeps charges
  {
    const m = mountHtml(render(load('basic:workspace-cost-usage'), {
      heading: 'Billing only snapshot',
      poolBadgePrefix: 'Premium pool ',
      poolMissingBadge: 'Premium pool: Unknown',
      unpricedBadge: 'Premium pool unexported',
      chargeLabel: 'Confirmed charges',
      chargeValue: '24.80 USD',
      estimateLabel: 'Unbilled estimate',
      estimateValue: '~3.10 USD',
      poolLabel: 'Premium allowance used',
      poolPct: -1,
      poolMissingText: 'Unknown',
      poolMissingNote: 'No premium pool export is available, so allowance utilization stays unknown; verified charges and estimates remain separate.',
      unpricedLabel: 'Unpriced or unknown',
      unpricedValue: 'No pool export',
      allowanceLabel: 'Premium model allowance utilization'
    }))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows.length, 3)
    assert.equal(shows[0].hidden, true, 'Allowance Band must be hidden when poolPct < 0')
    assert.equal(shows[1].hidden, false, 'Missing-pool explanation box must be visible when poolPct < 0')
    assert.equal(shows[2].hidden, true, 'Sample usage table must be hidden when poolPct differs from demo without hasUsageTable=1')
    const vis = visibleText(m)
    assert(vis.includes('Premium pool: Unknown'))
    assert(vis.includes('Confirmed charges 24.80 USD') && vis.includes('Unbilled estimate ~3.10 USD'))
    assert(vis.includes('Premium allowance used Unknown'))
    assert(!vis.includes('74%') && !vis.includes('42%') && !vis.includes('32%') && !vis.includes('0%'))
  }

  // 2. Missing premium pool (-1) WITH real caller-supplied usage rows (ZH and EN)
  {
    const m = mountHtml(render(load('basic:workspace-cost-usage'), {
      heading: '仅账单导出（高阶池缺失）',
      chargeValue: '24.80 USD',
      estimateValue: '~3.10 USD',
      poolPct: -1,
      unpricedBadge: '高阶池未导出',
      unpricedValue: '无高阶池导出',
      hasUsageTable: 1,
      usageRows: '标准池账单|24.80 USD|已出账 · 周期已核对;当日估算|~3.10 USD|估算 · 按令牌未出账;高阶额度池|未知|未知 · 缺导出计量'
    }))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true)
    assert.equal(shows[1].hidden, false)
    assert.equal(shows[2].hidden, false)
    const vis = visibleText(m)
    assert(vis.includes('高阶额度池：未知') && vis.includes('24.80 USD') && vis.includes('高阶包含额度已用 未知'))
    assert(!vis.includes('74%') && !vis.includes('42%') && !vis.includes('32%') && !vis.includes('0%'))
  }

  // 3. Measured 0% premium pool with valid billed charges -> shows 0% badge, metric, and Band without Unknown or 74%
  {
    const m = mountHtml(render(load('basic:workspace-cost-usage'), {
      heading: 'Standard-only billing week',
      poolBadgePrefix: 'Premium pool ',
      poolMissingBadge: 'Premium pool: Unknown',
      unpricedBadge: '0 unpriced categories',
      chargeLabel: 'Confirmed charges',
      chargeValue: '12.40 USD',
      estimateLabel: 'Unbilled estimate',
      estimateValue: '0.00 USD',
      poolLabel: 'Premium allowance used',
      poolPct: 0,
      poolMissingText: 'Unknown',
      unpricedLabel: 'Unpriced or unknown',
      unpricedValue: '0 sessions',
      allowanceLabel: 'Premium model allowance utilization',
      hasUsageTable: 1,
      usageRows: 'Standard pool · Billed|12.40 USD|Verified export;Premium pool · Measured|0% of pool|Plan limit · 0 premium runs'
    }))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, false, 'Allowance Band must be visible for measured 0%')
    assert.equal(shows[1].hidden, true, 'Missing-pool explanation must stay hidden for measured 0%')
    assert.equal(shows[2].hidden, false)
    const vis = visibleText(m)
    assert(vis.includes('Premium pool 0%') && vis.includes('Confirmed charges 12.40 USD') && vis.includes('Premium allowance used 0%'))
    assert(!vis.includes('74%') && !vis.includes('Premium pool: Unknown'))
  }
})

test('regression: workspace checkup preserves all 13 topics and longer bilingual outcomes under the generic 512-char param limit', () => {
  // Generic 512-char Param guard stays intact on each bounded portion
  assert.throws(() => compile(load('basic:workspace-checkup'), {oRowsA: 'x'.repeat(513)}), /Invalid parameter oRowsA/)

  // Exact 523-char English Optimization outcome example (exceeded 512 when packed in one Param) + longer bilingual details
  const oRowsA = 'Resources · PC usage?|[Unknown] 58 GB cache (1x), 60 GB free, some processes remain unassigned to a workspace;Automation · Overnight?|[Issue] 2 nightly jobs overlap 1h, mixed TZ;Work history · Time split?|[Issue] 22% rework, offline unlogged;Handoffs · Where stalled?|[Issue] 190m queue wait (88%), check recipient'
  const oRowsB = 'Cost & pools · Pool use?|[Unknown] Premium pool 74%, 2 sessions unpriced;Decisions · Waiting on me?|[Issue] 3 waits block 4 unique tasks;Cleanup · Worth review?|[Unknown] 18 GB disk est., old branches unclear'
  assert.equal((oRowsA + ';' + oRowsB).length, 523, 'Combined Optimization rows must reproduce the exact 523-char case')
  assert(oRowsA.length <= 512 && oRowsB.length <= 512)

  // Realistic even longer English input (~630 chars combined across Optimization outcomes and ~620 chars across details)
  const longORowsA = 'Resources · Which apps use disk and RAM?|[Unknown] 58 GB shared cache (counted once), 60 GB free, and some background processes remain unassigned to a workspace;Automation · What runs overnight?|[Issue] Two nightly indexing and audit jobs overlap by 1 hour with mixed time zones;Work history · Where did agent hours go?|[Issue] 22% rework from spec drift while offline checks remain unlogged;Handoffs · Where did work wait?|[Issue] 45m queue wait before pickup, active review pending'
  const longORowsB = 'Cost & pools · What used my premium pool?|[Unknown] Confirmed 24.80 USD billed on standard pool while premium pool export is missing;Decisions · What waits on owner approval?|[Issue] Three pending owner decisions block four unique downstream tasks without due dates;Cleanup · What deserves safe review?|[Unknown] 18 GB unique duplicate builds estimated while three old branches need log checks'
  assert((longORowsA + ';' + longORowsB).length > 800, 'Long realistic English Optimization rows should exceed 800 chars combined')
  assert(longORowsA.length <= 512 && longORowsB.length <= 512)

  const m = mountHtml(render(load('basic:workspace-checkup'), {
    heading: 'Long English workspace checkup',
    scopeBadge: 'Read-only checkup · In-scope only, no actions',
    confirmedCount: 6,
    unverifiedCount: 5,
    clearCount: 2,
    waitingCount: 3,
    topicsLabel: 'Topics reviewed',
    confirmedLabel: 'Confirmed issues',
    unverifiedLabel: 'Unknowns',
    clearLabel: 'Clear',
    waitingLabel: 'Waiting on owner',
    sectionOptions: 'Understanding (6)|Optimization (7)',
    topicColumns: 'Topic & question|One-line outcome',
    detailColumns: 'Topic|Evidence gap & question to ask',
    expandLabel: 'Expand: Evidence gaps & questions to ask',
    moreTopicsLabel: 'More topics',
    uRowsA: 'Hierarchy · Who owns each step?|[Issue] Editor drafts and publisher sends without a recorded owner approval receipt;Context · Which rules actually reached the agent?|[Issue] Two conflicting approval policies and one duplicate local guide;Dependencies · What breaks if a tool is removed?|[Unknown] Shared validator feeds three flows while dynamic calls stay unverified',
    uRowsB: 'Permissions · Which agents can write, publish, or spend?|[Unknown] Two granted scopes, three restricted or denied, two unknown;Completion · Where does verified proof stop?|[Clear] All four release stages including device verification carry receipts;Run diff · What changed since the last green run?|[Clear] Five core dimensions matched the verified baseline snapshots',
    uDetailsA: 'Hierarchy|Issue: Separate release lead coordination from final owner approval. Ask: "Who owns each step?";Context|Issue: Confirm governing scope precedence before editing guides. Ask: "Which rules reached the agent?";Dependencies|Unknown: Static config cannot prove dynamic runtime calls. Ask: "What breaks if I remove this tool?"',
    uDetailsB: 'Permissions|Unknown: Verify actual publish and billing config directly. Ask: "Which agents can publish or spend?";Completion|Clear: Build, test, deploy and device checks all have recorded receipts. Ask: "What does done mean here?";Run diff|Clear: Baseline and current snapshots match across all five dimensions. Ask: "What changed since it worked?"',
    oRowsA: longORowsA,
    oRowsB: longORowsB,
    oDetailsA: 'Resources|Unknown: Confirm workspace ownership of unassigned memory before cleanup. Ask: "What consumes my PC?";Automation|Issue: Stagger overlapping overnight runs in one base time zone. Ask: "What runs overnight?";Work history|Issue: Track offline verification separately without inflating logged hours. Ask: "Where did agents spend time?";Handoffs|Issue: Keep end-to-end totals unknown until active review and confirmation complete. Ask: "Where did work stall?"',
    oDetailsB: 'Cost & pools|Unknown: Keep billed standard charges separate from unexported premium pool telemetry. Ask: "What uses my model pool?";Decisions|Issue: Resolve the oldest owner gate first to unblock unique downstream tasks. Ask: "What decisions wait on me?";Cleanup|Unknown: Verify git logs and active sessions before removing branches or stopping processes. Ask: "What deserves cleanup?"'
  }))
  const txt = allText(m)
  assert(txt.includes('Confirmed issues: 6 + Unknowns: 5 + Clear: 2 = 13 · Waiting on owner: 3'))
  // Verify all 13 topics appear in exact order
  const ordered = [
    'Hierarchy ·', 'Context ·', 'Dependencies ·', 'Permissions ·', 'Completion ·', 'Run diff ·',
    'Resources ·', 'Automation ·', 'Work history ·', 'Handoffs ·', 'Cost & pools ·', 'Decisions ·', 'Cleanup ·'
  ]
  let pos = -1
  for (const marker of ordered) {
    const next = txt.indexOf(marker, pos + 1)
    assert(next > pos, 'Topic out of order or missing: ' + marker)
    pos = next
  }
  assert(txt.includes('some background processes remain unassigned to a workspace'))
  assert(txt.includes('Confirmed 24.80 USD billed on standard pool while premium pool export is missing'))

  // Also verify exact 523-char sample renders cleanly
  const m523 = mountHtml(render(load('basic:workspace-checkup'), {
    heading: '523-char Optimization check',
    oRowsA,
    oRowsB
  }))
  assert(allText(m523).includes('some processes remain unassigned to a workspace'))

  // Realistic longer Chinese input renders cleanly with all 13 topics preserved
  const zhLong = mountHtml(render(load('basic:workspace-checkup'), {
    heading: '较长中文工作区体检总览',
    oRowsA: '资源监控 · 哪些进程与目录占用了本机磁盘与内存？|[未知] 共享缓存 58 GB 仅计一次、磁盘剩余 60 GB，另有部分后台进程尚未归属到明确工作区;排程时间轴 · 夜间定时任务是否存在跨午夜重叠？|[问题] 两项夜间索引与依赖扫描任务在同一基准时区重叠 1 小时;工作历史 · 本周 Agent 实测工时如何分布？|[问题] 返工占已记录工时的 22%，离线核对无时间戳不并入总计;交接等待 · 任务流转具体卡在哪个交接环节？|[问题] 评审接手前队列等待 45 分钟，当前仍在评审中',
    oRowsB: '模型额度 · 高阶额度池与已出账费用如何拆分？|[未知] 标准池已出账 24.80 USD，但缺少高阶额度池导出数据故保持未知;决策积压 · 目前有哪些事项在等待负责人拍板？|[问题] 3 项待决事项阻塞 4 个去重后的下游任务且缺少明确截止时间;清理候选 · 哪些旧分支、重复构建与闲置进程值得核查？|[未知] 唯一磁盘可回收估算 18 GB，旧分支需先核对提交记录后再决定'
  }))
  assert(allText(zhLong).includes('另有部分后台进程尚未归属到明确工作区'))
  assert(allText(zhLong).includes('缺少高阶额度池导出数据故保持未知'))
})

test('regression: work history derives bar denominator strictly from the 4 logged activity hours', () => {
  assert.throws(() => compile(load('basic:workspace-work-history'), {totalHours: 24}), /Unknown parameter totalHours/)
  // Changing hours automatically updates both Logged time and Band percentages without any totalHours param
  const m = mountHtml(render(load('basic:workspace-work-history'), {
    heading: 'Derived denominator check',
    buildHours: 5,
    verifyHours: 2,
    reviewHours: 2,
    reworkHours: 1
  }))
  const txt = allText(m)
  assert(txt.includes('10 h') && txt.includes('50%') && txt.includes('20%') && txt.includes('10%'))
  assert(!txt.includes('—'))

  // Zero logged hours renders 0% cleanly with no NaN or dash
  const zero = mountHtml(render(load('basic:workspace-work-history'), {
    heading: 'Zero logged hours',
    buildHours: 0,
    verifyHours: 0,
    reviewHours: 0,
    reworkHours: 0
  }))
  const zTxt = allText(zero)
  assert(zTxt.includes('0 h') && zTxt.includes('0%'))
  assert(!zTxt.includes('NaN') && !zTxt.includes('—'))
})

test('interactive controls update state locally without mutating external state', () => {
  // 1. Entry point tabs switch between Understanding and Optimization, and nested topic tabs switch inside Fold
  const checkup = mountHtml(render(load('basic:workspace-checkup')))
  const tabBtns = descendants(checkup).filter(n => n.tag === 'button' && n.attributes['aria-pressed'] !== undefined)
  assert(tabBtns.length >= 2)
  assert.equal(tabBtns[0].attributes['aria-pressed'], 'true')
  tabBtns[1].click()
  assert.equal(tabBtns[1].attributes['aria-pressed'], 'true')
  assert.equal(tabBtns[0].attributes['aria-pressed'], 'false')

  // 2. Dependency map choice shifts focus across components
  const dep = mountHtml(render(load('basic:workspace-dependency-map')))
  const choiceBtns = descendants(dep).filter(n => n.tag === 'button' && n.attributes['aria-pressed'] !== undefined)
  assert.equal(choiceBtns.length, 5)
  choiceBtns[2].click()
  assert.equal(choiceBtns[2].attributes['aria-pressed'], 'true')

  // 3. Run diff comparison toggles Differences only
  const diff = mountHtml(render(load('basic:workspace-run-diff')))
  const diffBtn = descendants(diff).find(n => n.tag === 'button' && n.attributes['aria-pressed'] !== undefined)
  assert(diffBtn)
  diffBtn.click()
  assert.equal(diffBtn.attributes['aria-pressed'], 'true')
  const hiddenPairs = descendants(diff).filter(n => n.className === 'pair' && n.hidden)
  assert.equal(hiddenPairs.length, 2)

  // 4. Cleanup checklist tracks local checks and resets cleanly
  const cleanup = mountHtml(render(load('basic:workspace-cleanup')))
  const boxes = descendants(cleanup).filter(n => n.tag === 'input' && n.type === 'checkbox')
  assert.equal(boxes.length, 3)
  boxes[0].click()
  const status = descendants(cleanup).find(n => n.attributes.role === 'status')
  assert.match(status.textContent, /1 \/ 3/)
  const resetBtn = descendants(cleanup).find(n => n.tag === 'button' && n.textContent.includes('重置'))
  resetBtn.click()
  assert.match(status.textContent, /0 \/ 3/)
})

test('edge cases: escaping, missing data, zero denominators, long labels, duplicate actors, conflicting rules and ambiguous evidence', () => {
  // Escaping: malicious HTML/script payloads stay literal text, single script tag only
  const xss = '</Text><script>alert("xss")</script><img src=x onerror=1>&"'
  const escapedHtml = render(load('basic:workspace-run-diff'), {
    heading: 'Escaping check',
    diffSuffix: xss,
    comparisonRows: 'Model|Same|Same;Tools|' + xss + '|Changed'
  })
  assert.equal(escapedHtml.match(/<script\b/g).length, 1)
  assert(!escapedHtml.includes('<script>alert('))
  const escapedMain = mountHtml(escapedHtml)
  assert(allText(escapedMain).includes(xss))

  // Missing data / zero denominators: no NaN or invalid SVG widths
  const zeroRes = render(load('basic:workspace-resource-monitor'), {
    heading: 'Empty disk telemetry',
    otherGb: 0, reposGb: 0, cacheGb: 0, freeGb: 0, memUsedGb: 0, memTotalGb: 1, cpuPct: 0,
    breakdownRows: 'Disk|Unknown|No telemetry collected'
  })
  const zeroResMain = mountHtml(zeroRes)
  for (const rect of descendants(zeroResMain).filter(n => n.tag === 'rect')) {
    assert.equal(rect.attributes.width, '0')
    assert.notEqual(rect.attributes.x, 'NaN')
  }

  const zeroHandoff = render(load('basic:workspace-handoff-delays'), {
    heading: 'Zero-minute automated handoff',
    draftMin: 0, queueMin: 0, reviewMin: 0, confirmMin: 0,
    eventRows: '09:00 · Complete|Auto check passed · CI'
  })
  const zeroHandoffMain = mountHtml(zeroHandoff)
  const meterSvg = descendants(zeroHandoffMain).find(n => n.tag === 'svg' && n.attributes.viewBox === '0 0 360 24')
  assert(meterSvg, 'Missing handoff meter SVG')
  for (const rect of descendants(meterSvg).filter(n => n.tag === 'rect')) {
    assert.equal(rect.attributes.width, '0')
    assert.notEqual(rect.attributes.x, 'NaN')
  }

  // Zero verified stages on completion evidence
  const zeroDone = mountHtml(render(load('basic:workspace-completion-evidence'), {
    heading: 'Unverified deliverable',
    verifiedTag: '✓ Verified',
    unverifiedTag: 'Unverified',
    stage1Verified: 0, stage2Verified: 0, stage3Verified: 0, stage4Verified: 0,
    evidenceRows: 'Build · Package|Unknown|Unknown;Tests · Suite|Not run|Missing;Deploy · Env|Not deployed|Missing;User · Try|Not run|Missing'
  }))
  assert.match(allText(zeroDone), /0 \/ 4/)
  assert(!allText(zeroDone).includes('✓ Verified'))

  // Long labels (near 512-char param limit)
  const longRow = 'Long-Workspace-Actor-Identifier-Alpha-Beta-Gamma|Requested-With-Detailed-Notes -> Granted-Narrow-Branch-Only|Status-Requires-Manual-Review-Before-Proceeding'
  assert.doesNotThrow(() => mountHtml(render(load('basic:workspace-permission-map'), {
    heading: 'Long label permission audit',
    matrixRows: longRow + ';' + longRow
  })))
  assert.throws(() => compile(load('basic:workspace-permission-map'), {
    heading: 'x'.repeat(513)
  }), /Invalid parameter/)

  // Duplicate actors in workflow hierarchy
  const dupActors = mountHtml(render(load('basic:workspace-workflow-hierarchy'), {
    heading: 'Duplicate actor disambiguation',
    ownerLabel: 'Owner (Primary)',
    leadLabel: 'Release Lead (Coord)',
    workerALabel: 'Reviewer Agent',
    workerBLabel: 'Reviewer Agent',
    handoffNodes: 'Owner|Release Lead|Reviewer Agent (A)|Reviewer Agent (B)',
    handoffEdges: '1>2:Scope;2>3:Assign draft;3>4:Second review;4>1:No receipt'
  }))
  assert.match(allText(dupActors), /Reviewer Agent \(A\)/)
  assert.match(allText(dupActors), /Reviewer Agent \(B\)/)

  // Conflicting rules and ambiguous evidence in context audit
  const conflict = mountHtml(render(load('basic:workspace-context-audit'), {
    heading: 'Conflicting rules and unknown load state',
    sourceRows: 'Org Policy (Org P1) · Loaded|Block send;Repo Guide (Repo P1) · Read|Auto send (tie);Shadow Copy (Dir P2) · Duplicate|Old copy;Task Brief (Task P1) · Unknown|No receipt;Stale Doc (Repo P3) · Available|Never loaded'
  }))
  const conflictText = allText(conflict)
  for (const state of ['Loaded', 'Read', 'Duplicate', 'Unknown', 'Available']) {
    assert(conflictText.includes(state), 'Missing evidence state: ' + state)
  }
})
