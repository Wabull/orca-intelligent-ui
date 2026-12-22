import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {runInNewContext} from 'node:vm'
import {compile,render,renderCompiled} from '../intelligent-ui/engine/compiler.mjs'
import {list,load} from '../intelligent-ui/engine/library.mjs'
import {deploy,files} from '../deploy.mjs'
import {english} from '../plugin/english.mjs'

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

const FORBIDDEN_DEMO_LEAKS = [
  '18.40 USD', '~6.20 USD', '74%', '42% of pool', '占池 42%', '32% of pool', '占池 32%',
  '190 min', '190m', '12:18', '12:30', '12:36',
  '290 GB', '92 GB', '58 GB', '60 GB', '6.2 GB', '22%', 'Calendar connector', '日历连接器',
  'Approve scope', '确认发布范围', 'Old branches', '废弃分支(3)', 'Publisher agent', '发布 Agent',
  'Repo index', '仓库索引刷新', '2 external sessions', '2 次外部会话', '216 min'
]

const read = path => readFileSync(path,'utf8')
const renderer = 'intelligent-ui/scripts/render.mjs'

function translateAst(node) {
  if ((node.type === 'Literal' || node.type === 'JSXText') && typeof node.value === 'string' && Object.hasOwn(english, node.value)) {
    node.value = english[node.value]
  }
  for (const child of Object.values(node)) if (child && typeof child === 'object') translateAst(child)
}

function mountHtml(html) {
  const makeElement = tag => ({
    tag,
    className: '',
    type: '',
    value: '',
    checked: false,
    hidden: false,
    open: false,
    _text: '',
    children: [],
    attributes: {},
    get textContent(){ return this.tag === 'tr' ? this.children.map(c => c._text || '').join(' ') : this._text },
    set textContent(v){ this._text = String(v ?? '') },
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

test('all 14 workspace checkup templates and guide files ship offline, localize cleanly, and have no private data', t => {
  for (const id of WORKSPACE_IDS) {
    assert(files.includes('basic/' + id + '.jsx'), 'Missing in deploy files: ' + id)
    const src = load('basic:' + id)
    assert.doesNotMatch(src, /C:\\Users|\/Users\/|@[a-z0-9.-]+\.[a-z]{2,}|(?:api[_-]?key|password|token)\s*[:=]/i, id)
    const compiled = compile(src)
    const keys = Object.keys(compiled.defaults)
    assert(keys.length > 0 && keys.length <= 24, id + ' param count out of range: ' + keys.length)
    for (const key of keys) {
      assert(!key.toLowerCase().includes('unknown'), id + ' param name must not match "unknown" search query: ' + key)
    }
    const enCompiled = compile(src, {}, false, translateAst)
    assert.doesNotMatch(JSON.stringify(enCompiled.ui), /[\u3400-\u9fff]/, id + ' English localization leaked CJK')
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

test('all 14 default report templates contain zero embedded fictional demo claims in both ZH and EN', () => {
  for (const id of WORKSPACE_IDS) {
    const src = load('basic:' + id)
    const zhHtml = render(src)
    const enHtml = renderCompiled(compile(src, {}, false, translateAst))
    for (const [lang, html] of [['ZH', zhHtml], ['EN', enHtml]]) {
      const payload = html.replace(/<style>[\s\S]*?<\/style>/, '')
      for (const forbidden of FORBIDDEN_DEMO_LEAKS) {
        assert(!payload.includes(forbidden), `${id} (${lang}) payload leaked fictional demo token: ${forbidden}`)
      }
      const m = mountHtml(html)
      const txt = allText(m)
      assert(!txt.includes('42%') && !txt.includes('32%'), `${id} (${lang}) DOM leaked 42%/32%`)
      const vis = visibleText(m)
      assert(vis.includes(lang === 'EN' ? 'Unknown' : '未知'), `${id} (${lang}) default report must mark unmeasured fields Unknown`)
      if (id === 'workspace-checkup') {
        assert(!vis.includes('Unknown + Unknown'), `${id} (${lang}) must hide unknown arithmetic equation when counts are omitted`)
      }
      if (lang === 'EN') {
        assert.doesNotMatch(vis, /[\u3400-\u9fff]/, `${id} (EN) default leaked CJK`)
      }
      for (const rect of descendants(m).filter(n => n.tag === 'rect')) {
        assert(Number.isFinite(Number(rect.attributes.width)) && Number(rect.attributes.width) >= 0)
      }
    }
  }
})

test('every workspace view is discoverable by English and Chinese natural-question keywords and unknown query stays empty', () => {
  assert.deepEqual(list('unknown', 64), [])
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

test('all 14 isolated labeled fictional examples compile, label themselves as Sample, reconcile math, and mount cleanly', t => {
  const scratch = mkdtempSync(join(tmpdir(),'iui-ws-samples-'))
  t.after(() => rmSync(scratch, {recursive: true, force: true}))
  const samples = loadDocumentedSamples()
  assert.deepEqual(Object.keys(samples).sort(), [...WORKSPACE_IDS].sort(),
    'Every workspace template must have an isolated labeled fictional example in the guide')

  for (const sample of Object.values(samples)) {
    const compiled = compile(load('basic:' + sample.use))
    assert.deepEqual(Object.keys(sample.params).sort(), Object.keys(compiled.defaults).sort(),
      sample.use + ' documented JSON sample keys must exactly match template Params')
    assert(sample.params.heading.startsWith('Sample'), sample.use + ' example must be clearly labeled Sample')
    const html = render(load('basic:' + sample.use), sample.params)
    assert(html.includes('<html lang="en">'), sample.use + ' should render English lang')
    const main = mountHtml(html)
    const rendered = allText(main)
    assert.doesNotMatch(rendered, /[\u3400-\u9fff]/, sample.use + ' English sample leaked CJK: ' + rendered)
    assert(rendered.includes(sample.params.heading), sample.use + ' missing heading')

    if (sample.use === 'workspace-checkup') {
      assert.doesNotMatch(rendered, /\bworkspace-[a-z-]+\b/, 'Index must not expose raw internal workspace-* IDs')
      assert(rendered.includes('Confirmed issues: 7 + Unknown: 6 + Clear: 0 = 13'), 'Checkup counts must reconcile')
      assert(rendered.includes('[workflow-hierarchy]') && rendered.includes('[cleanup]'), 'Stable topic IDs must be present')
    }
    if (sample.use === 'workspace-workflow-hierarchy') {
      assert(rendered.includes('Owner') && rendered.includes('Release lead'), 'Owner approval must be distinct from release lead')
    }
    if (sample.use === 'workspace-handoff-delays') {
      assert(rendered.includes('190 min (88%) queue wait'), 'Handoff wait share must reconcile')
      assert(rendered.includes('216 min end-to-end'), 'Handoff total must reconcile')
      assert(rendered.includes('Active review') && rendered.includes('Queue wait (to pickup)'), 'Review time vs pickup must be labeled distinctly')
    }
    if (sample.use === 'workspace-permission-map') {
      assert(rendered.includes('Audited actions 7'), 'Permission total must reconcile 2+3+2=7')
    }
    if (sample.use === 'workspace-automation-timeline') {
      assert(rendered.includes('Measured lanes 3: 1 h overlap'), 'Automation overlap badge must report measured lane count')
    }
    if (sample.use === 'workspace-decision-backlog') {
      assert(rendered.includes('Unlocks (1x): 4'), 'Blocked downstream tasks must not double-count shared targets')
      assert(rendered.includes('without positional coupling') && !rendered.includes('downstream edges'),
        'Decision backlog wording must reflect text-filtered tables without positional coupling')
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

  const optGuide = read('intelligent-ui/references/workspace-checkup/optimization.md')
  assert(!optGuide.includes('downstream edges'), 'optimization.md must not claim selection highlights downstream edges')
  assert(optGuide.includes('without positional coupling'), 'optimization.md must document text-filtered tables without positional coupling')
})

test('all 14 views stay internally consistent across tables, expanded details, badges, and chart marks on complete second inputs', () => {
  // 1. workspace-checkup: complete alternate 13-topic checkup (2 confirmed + 3 unknown + 8 clear = 13, 1 waiting) + partial counts
  {
    const m = mountHtml(render(load('basic:workspace-checkup'), {
      heading: 'Staging workspace checkup',
      scopeBadge: 'Staging read-only report · In-scope only, no actions',
      confirmedCount: 2,
      unverifiedCount: 3,
      clearCount: 8,
      waitingCount: 1,
      confirmedLabel: 'Confirmed issues',
      unverifiedLabel: 'Unknown',
      clearLabel: 'Clear',
      waitingLabel: 'Waiting on owner',
      sectionOptions: 'Understanding (6)|Optimization (7)',
      topicColumns: 'Topic & question|One-line outcome',
      uRowsA: 'Hierarchy · Who owns steps?|[Clear] Owner signs off every staging release;Context · Rules loaded?|[Issue] 1 stale local override in staging;Dependencies · Shared tools?|[Clear] Dedicated staging tooling only',
      uRowsB: 'Permissions · Scopes?|[Unknown] Deploy token scope unverified;Completion · Proof?|[Clear] All 4 staging stages verified;Run diff · Changes?|[Clear] Identical to last green staging run',
      uNamesA: 'Hierarchy|Context|Dependencies',
      uDetailsA: '[workflow-hierarchy] Clear: Owner approval receipt logged. Ask: "Who owns staging steps?";[context-audit] Issue: 1 stale local override found. Ask: "Which staging rules loaded?";[dependency-map] Clear: No shared runtime risk found. Ask: "What staging tools are shared?"',
      uNamesB: 'Permissions|Completion|Run diff',
      uDetailsB: '[permission-map] Unknown: Deploy token scope needs read-only check. Ask: "What can staging deployers do?";[completion-evidence] Clear: Phone check passed for staging. Ask: "What staging proof is recorded?";[run-diff] Clear: Zero diffs since last green run. Ask: "Did anything change in staging?"',
      oRowsA: 'Resources · PC usage?|[Clear] 210 GB free, 0 unassigned procs;Automation · Overnight?|[Clear] 0h overlap across staging jobs;Work history · Time split?|[Clear] 10% rework across 10 h logged;Handoffs · Where stalled?|[Clear] 10m queue wait (20%), fast pickup',
      oRowsB: 'Cost & pools · Pool use?|[Unknown] 1 unbilled batch to confirm;Decisions · Waiting on me?|[Issue] 1 owner tag decision blocks 2 tasks;Cleanup · Worth review?|[Unknown] 1 archive branch to verify first',
      oNamesA: 'Resources|Automation|Work history|Handoffs',
      oDetailsA: '[resource-monitor] Clear: 210 GB free, all procs assigned. Ask: "What uses staging resources?";[automation-timeline] Clear: 0h overlap across jobs. Ask: "Do staging jobs overlap?";[work-history] Clear: 10% rework in 10h. Ask: "Where did staging time go?";[handoff-delays] Clear: 10m wait vs 35m work. Ask: "Where did handoffs wait?"',
      oNamesB: 'Cost & pools|Decisions|Cleanup',
      oDetailsB: '[cost-usage] Unknown: 1 staging batch unbilled. Ask: "What used staging pools?";[decision-backlog] Issue: Approve tag waits 3h, blocks 2 tasks. Ask: "What decision waits on me?";[cleanup] Unknown: 1 archive branch unverified. Ask: "What deserves cleanup?"'
    }))
    const txt = allText(m)
    assert(txt.includes('Confirmed issues: 2 + Unknown: 3 + Clear: 8 = 13 · Waiting on owner: 1'))
    assert(txt.includes('1 stale local override found') && txt.includes('Approve tag waits 3h'))
    assert(!txt.includes('190m') && !txt.includes('6.2 GB') && !txt.includes('22% rework'))

    // Partial counts keep equation hidden and omitted metrics Unknown
    const partial = mountHtml(render(load('basic:workspace-checkup'), {
      heading: 'Partial count checkup',
      confirmedCount: 2,
      confirmedLabel: 'Confirmed issues',
      unverifiedLabel: 'Unknown',
      clearLabel: 'Clear',
      waitingLabel: 'Waiting on owner'
    }))
    const pVis = visibleText(partial)
    assert(pVis.includes('Confirmed issues 2') && pVis.includes('Waiting on owner Unknown'))
    assert(!pVis.includes('Unknown + Unknown'))
  }

  // 2. workspace-workflow-hierarchy (explicit verified topology + role evidence + independent lanes/diff/sequence)
  {
    const m = mountHtml(render(load('basic:workspace-workflow-hierarchy'), {
      heading: 'Docs release hierarchy',
      gapBadge: 'Pending sign-off receipt',
      showTopology: 1,
      topologyLabel: 'Verified docs delegation and sign-off paths',
      topologyColumns: 'From → To|Relationship & evidence',
      topologyRows: 'Product owner → Docs coordinator|Set scope (policy doc);Docs coordinator → Writer bot|Assign docs (handoff spec);Docs coordinator → Site deployer|Coordinate stage (handoff spec);Product owner → Site deployer|Final sign-off (policy doc)',
      showRoles: 1,
      rolesLabel: 'Observed docs roles and link evidence',
      roleColumns: 'Role|Scope|Link evidence',
      roleRows: 'Product owner|Final sign-off|Verified direct approval link;Docs coordinator|Schedules build (no sign-off)|Verified delegation to writer & deployer;Writer bot|Drafts & lints|Verified assignment;Site deployer|Stages preview|Waiting on owner sign-off receipt',
      showLanes: 1,
      lanesLabel: 'Three-perspective docs workflow comparison',
      laneColumns: 'View|Draft & lint|Sign-off & stage',
      laneRows: 'Owner intent|Writer drafts & lints|Owner sign-off then stage;Agent plan|Writer drafts & lints|Request owner sign-off;Observed run|Drafted & lint passed|Waiting on owner receipt',
      showDiff: 1,
      diffLabel: 'Docs intent versus observed differences',
      diffColumns: 'Step|Owner intent|Observed record',
      diffRows: 'Draft|Writer bot|Writer bot;Checks|Lint pass|Lint pass;Approval|Owner sign-off|Pending receipt',
      showSequence: 1,
      handoffFold: 'Expand: Docs handoff sequence',
      handoffNodes: 'Product owner|Docs coordinator|Writer bot|Site deployer',
      handoffEdges: '1>2:Set scope;2>3:Assign docs;3>4:Hand off build;4>1:Request sign-off',
      takeaway: 'Only the final owner approval receipt is pending before staging promotion.'
    }))
    const txt = allText(m)
    assert(txt.includes('Product owner') && txt.includes('Docs coordinator') && txt.includes('Changed 1 / 3'))
    assert(!txt.includes('Publisher agent') && !txt.includes('Auto-send'))
  }

  // 3. workspace-context-audit (0 conflicts hides conflict comparison fold cleanly; numeric appliedCount)
  {
    const m = mountHtml(render(load('basic:workspace-context-audit'), {
      heading: 'Clean repo context audit',
      conflictCount: 0,
      conflictSuffix: ' conflicting rules',
      unverifiedCount: 1,
      unverifiedSuffix: ' unknown evidence',
      missingText: 'Unknown',
      availableLabel: 'Available on disk',
      availableCount: 3,
      loadedLabel: 'Loaded',
      loadedCount: 2,
      readLabel: 'Read',
      readCount: 2,
      appliedLabel: 'Verified applied',
      appliedCount: 2,
      ladderSteps: 'Available on disk|Loaded in session|Read in trace|Applied in output',
      showSources: 1,
      sourcesLabel: 'Staging Markdown guides and evidence state',
      sourceColumns: 'Source & status|Finding',
      sourceRows: 'Root guide (Repo P1) · Applied|Owner sign-off followed;CI guide (Repo P2) · Applied|Lint check followed;Legacy guide (Dir P3) · Unknown|No load trace',
      showConflicts: 0,
      takeaway: 'Zero conflicts found across loaded guides; legacy guide load status remains unknown.'
    }))
    const vis = visibleText(m)
    assert(vis.includes('0 conflicting rules') && vis.includes('1 unknown evidence') && vis.includes('Root guide'))
    assert(!vis.includes('Rule state') && !vis.includes('Team guide'))
  }

  // 4. workspace-dependency-map (valid dedicated + malformed shared > unique -> Unknown)
  {
    const m = mountHtml(render(load('basic:workspace-dependency-map'), {
      heading: 'Minimal pipeline deps',
      sharedBadge: 'Shared deps counted 1x',
      impactBadge: 'Check before removal',
      missingText: 'Unknown',
      showLinks: 1,
      linksLabel: 'Verified dependencies across minimal pipeline',
      linkColumns: 'Source → Target|Dependency & evidence',
      linkRows: 'Linter → Builder|Lint (CI config);Signer → Deploy|Sign (release config);Builder → Deploy|Artifact (pipeline spec)',
      showImpact: 1,
      uniqueLabel: 'Unique deps',
      uniqueCount: 3,
      sharedLabel: 'Shared (1x)',
      sharedCount: 0,
      dedicatedLabel: 'Dedicated',
      impactedLabel: 'Affected flows',
      impactedCount: 2,
      impactLabel: 'Removal impact per pipeline component',
      impactColumns: 'Component & uses|If removed',
      impactRows: 'Linter (Tool) · 1 use (Dedicated)|Builder skips lint;Signer (Tool) · 1 use (Dedicated)|Deploy unsigned;Builder (Agent) · 1 use (Dedicated)|No artifact;Deploy (Flow) · 0 uses (Leaf)|Publish pauses',
      guardFold: 'Expand: Static pipeline scope note',
      dedupNote: 'Each tool is dedicated to one downstream stage; runtime plugins were not inspected.'
    }))
    const vis = visibleText(m)
    assert(vis.includes('Unique deps 3') && vis.includes('Shared (1x) 0') && vis.includes('Dedicated 3') && vis.includes('Affected flows 2'))
    assert(!vis.includes('Validator') && !vis.includes('Nightly report'))

    const bad = mountHtml(render(load('basic:workspace-dependency-map'), {
      heading: 'Inconsistent dep counts',
      missingText: 'Unknown',
      uniqueLabel: 'Unique deps',
      uniqueCount: 2,
      sharedLabel: 'Shared (1x)',
      sharedCount: 5,
      dedicatedLabel: 'Dedicated'
    }))
    assert(visibleText(bad).includes('Dedicated Unknown'), 'sharedCount > uniqueCount must stay Unknown instead of clamping to 0')
  }

  // 5. workspace-permission-map (partial counts keep Audited actions Unknown; complete 6-action sandbox audit)
  {
    const partial = mountHtml(render(load('basic:workspace-permission-map'), {
      heading: 'Partial permission audit',
      missingText: 'Unknown',
      totalLabel: 'Audited actions',
      grantedLabel: 'Granted',
      grantedCount: 4,
      restrictedLabel: 'Restricted or denied',
      unverifiedLabel: 'Unknown state'
    }))
    assert(visibleText(partial).includes('Audited actions Unknown') && visibleText(partial).includes('Granted 4'))

    const full = mountHtml(render(load('basic:workspace-permission-map'), {
      heading: 'Locked-down sandbox permissions',
      riskBadge: 'No external publish',
      unverifiedSuffix: ' unknown',
      missingText: 'Unknown',
      totalLabel: 'Audited actions',
      grantedLabel: 'Granted',
      grantedCount: 5,
      restrictedLabel: 'Restricted or denied',
      restrictedCount: 1,
      unverifiedLabel: 'Unknown state',
      unverifiedCount: 0,
      showMatrix: 1,
      matrixLabel: 'Sandbox permission audit',
      matrixColumns: 'Agent & action|Request vs grant|Status',
      matrixRows: 'Reader · Read|Docs -> Docs|Granted;Builder · Write|Branch -> Branch|Granted;Tester · Read|Fixtures -> Fixtures|Granted;Linter · Read|Src -> Src|Granted;Packager · Write|Dist -> Dist|Granted;Deployer · Publish|Prod -> None|Denied',
      showChecklist: 1,
      checkFold: 'Expand: Sandbox audit checklist',
      checkItems: 'Confirm prod publish stays denied|Verify branch write isolation',
      checkChecked: 'none',
      takeaway: 'All six sandbox actions have verified states and production publish stays denied.'
    }))
    assert(visibleText(full).includes('Audited actions 6') && visibleText(full).includes('0 unknown'))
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
      missingText: 'Unknown',
      progressLabel: 'Verified stages',
      stage1: 'Built · Release package checksum matched',
      stage1Verified: 1,
      stage2: 'Tests pass · Unit and layout checks green',
      stage2Verified: 1,
      stage3: 'Deployed · Production version matched',
      stage3Verified: 1,
      stage4: 'User confirmation · Opened on phone at 14:05',
      stage4Verified: 1,
      showEvidence: 1,
      evidenceLabel: 'Recorded proof for every release stage',
      evidenceColumns: 'Stage|Evidence|Verdict',
      evidenceRows: 'Build|Package checksum OK|Verified;Tests|Suite passed|Verified;Deploy|Prod health OK|Verified;User|Phone check at 14:05|Verified',
      showChecklist: 1,
      remainingFold: 'Expand: Post-release archive checks',
      remainingItems: 'Save phone screenshot to release folder|Link checksum in changelog',
      takeaway: 'All four release stages including real phone verification have recorded proof.'
    }))
    const vis = visibleText(m)
    assert(vis.includes('All 4 stages verified') && vis.includes('4 / 4 verified') && vis.includes('100%'))
    assert(!vis.includes('Unverified'))
    const stepItems = descendants(m).filter(n => n.tag === 'li')
    assert.equal(stepItems.length, 4)
    for (const li of stepItems) assert(allText(li).includes('✓ Verified'))
  }

  // 7. workspace-run-diff: nightly build diff (1 changed, 3 unchanged, 2 missing -> 6 checked)
  {
    const m = mountHtml(render(load('basic:workspace-run-diff'), {
      heading: 'Nightly build diff',
      diffSuffix: ' diffs · Cause uninferred',
      noBaselineBadge: 'No verified baseline · All unknown',
      missingSuffix: ' unknown snapshots',
      missingText: 'Unknown',
      checkedLabel: 'Dimensions checked',
      changedLabel: 'Differences found',
      changedCount: 1,
      unchangedLabel: 'Unchanged',
      unchangedCount: 3,
      missingLabel: 'Missing snapshots',
      missingCount: 2,
      showComparison: 1,
      comparisonLabel: 'Verified dimensions (both snapshots recorded)',
      comparisonColumns: 'Dimension|Build #41|Build #42',
      comparisonRows: 'Model|Same model|Same model;Instructions|Same guide|Same guide;Tools|Packager v1.4|Packager v1.5;Input|Same fixture|Same fixture',
      showMissing: 1,
      missingTableLabel: 'Missing snapshots (marked unknown; excluded from Same/Different)',
      missingColumns: 'Dimension & state|Evidence gap',
      missingRows: 'Permissions · Unknown|Build #41 lacked permission snapshot;Environment · Unknown|Runner image digest missing in build #42',
      nextFold: 'Expand: Nightly isolation order',
      nextBody: 'Re-run Packager v1.4 on the same fixture first.',
      takeaway: 'Only Tools changed among 4 verified dimensions; Permissions and Environment remain unknown.'
    }))
    const vis = visibleText(m)
    assert(vis.includes('1 diffs · Cause uninferred') && vis.includes('2 unknown snapshots'))
    assert(vis.includes('Dimensions checked 6') && vis.includes('Unchanged 3') && vis.includes('Missing snapshots 2'))
    assert(vis.includes('Changed 1 / 4') && vis.includes('Permissions · Unknown') && vis.includes('Environment · Unknown'))
    assert(!vis.includes('Calendar connector'))
  }

  // 8. workspace-resource-monitor: complete compact laptop telemetry (100+40+10+50=200 GB) with exact SVG rect widths
  {
    const m = mountHtml(render(load('basic:workspace-resource-monitor'), {
      heading: 'Compact laptop resources',
      freeSuffix: ' free',
      growthBadge: '+2 GB in 7d',
      missingText: 'Unknown',
      otherGb: 100,
      reposGb: 40,
      cacheGb: 10,
      freeGb: 50,
      memUsedGb: 8,
      memTotalGb: 16,
      cpuPct: 12,
      totalLabel: 'Total disk',
      kOther: 'OS & apps',
      kRepos: 'Active repos',
      kCache: 'Package cache (1x)',
      kFree: 'Free space',
      memLabel: 'RAM used',
      cpuLabel: 'CPU 15m avg',
      showBreakdown: 1,
      breakdownColumns: 'Category|Usage & owner|Notes',
      breakdownRows: 'Active repos|40 GB · Workspace A|Single checked-out repo;Package cache|10 GB · Shared (1x)|Reused across branches;Editor proc|1.4 GB RAM · Local|Idle language server',
      dedupFold: 'Expand: Laptop accounting notes',
      dedupNote: 'Total SSD capacity equals 200 GB with 50 GB free and zero unassigned processes.'
    }))
    const vis = visibleText(m)
    assert(vis.includes('50 GB free') && vis.includes('Total disk 200 GB') && vis.includes('RAM used: 8 / 16 GB (50%)') && vis.includes('40 GB'))
    assert(!vis.includes('92 GB') && !vis.includes('58 GB'))
    const rects = descendants(m).filter(n => n.tag === 'rect')
    assert.deepEqual(rects.map(r => Number(r.attributes.width)), [180, 72, 18, 90])
  }

  // 9. workspace-automation-timeline: complete staggered nightly schedule (Measured lanes 3: No overlap)
  {
    const m = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Staggered nightly schedule',
      tzBadge: 'Base TZ UTC',
      overlapPrefix: 'Measured lanes ',
      overlapSuffix: ' overlap',
      noOverlapText: 'No overlap',
      missingText: 'Unknown',
      absentText: 'Absent',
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
      showSchedule: 1,
      scheduleColumns: 'Job|Window & overlap|Last vs next',
      scheduleRows: 'Backup|00:00-02:00 UTC · None|OK (18m) · Next 00:00;Index|03:00-05:00 UTC · None|OK (22m) · Next 03:00;Digest|06:00-07:00 UTC · None|OK (5m) · Next 06:00',
      tzFold: 'Expand: UTC schedule note',
      tzNote: 'All three measured jobs run in UTC with at least a 1-hour gap between windows.'
    }))
    const vis = visibleText(m)
    assert(vis.includes('Measured lanes 3: No overlap') && vis.includes('Backup') && vis.includes('Digest'))
    assert(!vis.includes('Repo index') && !vis.includes('1 h overlap'))
  }

  // 10. workspace-work-history: complete Sprint 14 10h dataset (4+3+2+1=10h -> 40/30/20/10%)
  {
    const m = mountHtml(render(load('basic:workspace-work-history'), {
      heading: 'Sprint 14 work history',
      periodBadge: 'Period: Sprint 14',
      reworkSuffix: ' rework',
      missingText: 'Unknown',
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
      showHistory: 1,
      historyColumns: 'Period & time|Activity & notes',
      historyRows: 'Mon-Tue · 4 h|Build · Feature implementation;Wed · 3 h|Verify · Regression suite;Thu · 2 h|Review · PR walkthrough;Fri · 1 h|Rework · 1 narrow-screen tweak',
      reworkRow: 4,
      methodFold: 'Expand: Sprint 14 accounting note',
      methodNote: 'All 10 hours were logged with timestamps; bar percentages derive strictly from the 4 activities.'
    }))
    const vis = visibleText(m)
    assert(vis.includes('10% rework') && vis.includes('Logged time 10 h') && vis.includes('40%') && vis.includes('30%') && vis.includes('20%'))
    assert(!vis.includes('22% rework') && !vis.includes('9.5 h'))
  }

  // 11. workspace-handoff-delays: complete 50 min handoff (20+10+15+5, 20% queue wait) with exact SVG rect widths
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
      kDraft: 'Drafting',
      kQueue: 'Queue wait (to pickup)',
      kReview: 'Active review',
      kConfirm: 'Confirmation',
      showEvents: 1,
      eventsLabel: 'Fast handoff timestamps',
      eventColumns: 'Time & stage|Event & actor',
      eventRows: '10:00 · Drafting|Draft started · Author;10:20 · Queued|Review requested · Author;10:30 · Active review|Picked up · Reviewer;10:45 · Review done|Approved · Reviewer;10:50 · Confirmed|Owner confirmed · Owner',
      showSequence: 1,
      seqLabel: 'Fast handoff flow',
      seqNodes: 'Author|Queue|Reviewer|Owner',
      seqEdges: '1>2:10:20 Submit;2>3:10:30 Pick up (10m);3>1:10:45 Feedback (15m);1>4:10:50 Confirm',
      takeaway: 'Active work (35 min) dominates queue wait (10 min); no pickup bottleneck.'
    }))
    const vis = visibleText(m)
    assert(vis.includes('10 min (20%) queue wait') && vis.includes('50 min end-to-end'))
    assert(vis.includes('10:30 · Active review') && vis.includes('Fast handoff flow'))
    assert(!vis.includes('190 min') && !vis.includes('12:18') && !vis.includes('Handoff pending'))
    const meter = descendants(m).find(n => n.tag === 'svg' && n.attributes.viewBox === '0 0 360 24')
    const rects = descendants(meter).filter(n => n.tag === 'rect')
    assert.deepEqual(rects.map(r => Number(r.attributes.width)), [144, 72, 108, 36])
  }

  // 12. workspace-cost-usage: complete light week model usage (28% pool, 0 unpriced from single unpricedValue)
  {
    const m = mountHtml(render(load('basic:workspace-cost-usage'), {
      heading: 'Light week model usage',
      poolBadgePrefix: 'Premium pool ',
      poolMissingBadge: 'Premium pool: Unknown',
      chargeLabel: 'Confirmed charges',
      chargeValue: '4.10 USD',
      estimateLabel: 'Unbilled estimate',
      estimateValue: '~0.90 USD',
      poolLabel: 'Premium allowance used',
      poolPct: 28,
      poolMissingText: 'Unknown',
      unpricedLabel: 'Unpriced',
      unpricedValue: '0 sessions',
      allowanceLabel: 'Premium allowance utilization',
      showUsage: 1,
      usageLabel: 'Light week usage by work type',
      usageColumns: 'Work & pool|Amount|Basis & notes',
      usageRows: 'Bug triage · Premium|28% of pool|Plan limit · 2 short sessions;Unit tests · Standard|4.10 USD|Billed · Verified export;Doc check · Standard|~0.90 USD|Estimate · Current day',
      topRow: 1,
      caveatFold: 'Expand: Light week billing basis',
      caveatBody: 'All sessions were metered from local exports; billed charges, estimates and pool limits stay separate.'
    }))
    const vis = visibleText(m)
    assert(vis.includes('Premium pool 28%') && vis.includes('Unpriced: 0 sessions') && vis.includes('4.10 USD') && vis.includes('Bug triage · Premium'))
    assert(!vis.includes('74%') && !vis.includes('18.40 USD') && !vis.includes('Premium pool: Unknown'))
  }

  // 13. workspace-decision-backlog: complete 1-decision queue with ZERO filler
  {
    const m = mountHtml(render(load('basic:workspace-decision-backlog'), {
      heading: 'Single release decision',
      waitingSuffix: ' waiting on owner',
      unlockPrefix: 'Unlocks (1x): ',
      clearBadge: 'No waiting decisions',
      waitingLabel: 'Waiting decisions',
      waitingCount: 1,
      blockedLabel: 'Unique blocked tasks',
      blockedCount: 2,
      oldestLabel: 'Oldest wait',
      oldestWait: '3h',
      showLinks: 1,
      linksLabel: 'Single waiting decision and its 2 unlocked release tasks',
      linkColumns: 'Decision → Task|Unlock condition',
      linkRows: 'Approve tag → Publish zip|Allows zip;Approve tag → Post changelog|Allows notes',
      showDetails: 1,
      backlogLabel: 'Single waiting release decision',
      backlogColumns: 'Decision|Wait & status|Unlocks',
      backlogRows: 'Approve tag|3h · Owner · Waiting|Publish zip, changelog',
      noteFold: 'Expand: Single-decision boundary',
      noteBody: 'Filtering searches locally by text and never approves.'
    }))
    const vis = visibleText(m)
    assert(vis.includes('1 waiting on owner') && vis.includes('Unlocks (1x): 2') && vis.includes('Approve tag'))
    assert(!vis.includes('Approve scope'))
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
      showCandidates: 1,
      candidatesLabel: 'Monthly cleanup inventory',
      candidateColumns: 'Item & size|Status & age|Preserve first',
      candidateRows: 'Old dist zips · 6.5 GB|Unused · 30d ago|Archive checksum list first;Shared npm cache · 20 GB (1x)|Shared · Active|Count once, keep active;Idle watcher · 0.8 GB RAM|[Uncertain] Idle 4h|Check active terminal first',
      cautionRow: 3,
      showChecklist: 1,
      preserveFold: 'Expand: Monthly preservation checks',
      preserveLabel: 'Preservation checks',
      preserveItems: 'Record checksums before removing old zips|Verify watcher has no open build',
      preserveChecked: 'none',
      takeaway: 'Unique disk (6.5 GB), shared cache (20 GB) and idle RAM (0.8 GB) stay separate; no deletes run here.'
    }))
    const vis = visibleText(m)
    assert(vis.includes('~6.5 GB unique disk est.') && vis.includes('20 GB') && vis.includes('0.8 GB') && vis.includes('Uncertain items 1'))
    assert(!vis.includes('~18 GB') && !vis.includes('Old branches'))
  }
})

test('regression: overnight automation timeline wraps across midnight, deduplicates 3-way overlaps, and distinguishes measured, absent and unknown lanes', () => {
  // 1. Overnight wrap + 4-row schedule: 23:00 for 2h overlaps 00:00 for 1h -> Measured lanes 3: 1 h overlap + wrapped rects
  {
    const m = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Overnight wrap + 4-row schedule',
      tzBadge: 'Base TZ UTC',
      overlapPrefix: 'Measured lanes ',
      overlapSuffix: ' overlap',
      noOverlapText: 'No overlap',
      missingText: 'Unknown',
      absentText: 'Absent',
      hourUnit: ' h',
      jobALabel: 'Nightly archive',
      jobAStart: 23,
      jobADur: 2,
      jobBLabel: 'Midnight indexer',
      jobBStart: 0,
      jobBDur: 1,
      jobCLabel: 'Morning digest',
      jobCStart: 5,
      jobCDur: 1,
      showSchedule: 1,
      scheduleColumns: 'Job|Window|Status',
      scheduleRows: 'Nightly archive|23:00-01:00|OK;Midnight indexer|00:00-01:00|OK;Morning digest|05:00-06:00|OK;Extra job 4|05:30-06:30|Outside 3-lane chart'
    }))
    const txt = visibleText(m)
    assert(txt.includes('Measured lanes 3: 1 h overlap'), 'Expected Measured lanes 3: 1 h overlap, got: ' + txt)
    assert(!txt.includes('No overlap'))
    const rects = descendants(m).filter(n => n.tag === 'rect')
    assert.equal(Number(rects[3].attributes.x), 12 + 23 * 14)
    assert.equal(Number(rects[3].attributes.width), 14)
    assert.equal(Number(rects[4].attributes.x), 12)
    assert.equal(Number(rects[4].attributes.width), 14)
    assert.equal(Number(rects[5].attributes.x), 12)
    assert.equal(Number(rects[5].attributes.width), 14)
    assert.equal(Number(rects[6].attributes.width), 0)
  }

  // 2. Midnight boundary touching without overlap: 22:00 for 2h + 00:00 for 2h -> Measured lanes 3: No overlap
  {
    const m = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Midnight touch check',
      overlapPrefix: 'Measured lanes ',
      overlapSuffix: ' overlap',
      noOverlapText: 'No overlap',
      hourUnit: ' h',
      jobAStart: 22, jobADur: 2,
      jobBStart: 0, jobBDur: 2,
      jobCStart: 6, jobCDur: 1
    }))
    assert(visibleText(m).includes('Measured lanes 3: No overlap'))
  }

  // 3. 3-way simultaneous overlap: 1..3 x 3 -> 2 h unique overlap (not 6 h)
  {
    const m = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Three-way overlap check',
      overlapPrefix: 'Measured lanes ',
      overlapSuffix: ' overlap',
      noOverlapText: 'No overlap',
      hourUnit: ' h',
      jobAStart: 1, jobADur: 2,
      jobBStart: 1, jobBDur: 2,
      jobCStart: 1, jobCDur: 2
    }))
    const txt = visibleText(m)
    assert(txt.includes('Measured lanes 3: 2 h overlap') && !txt.includes('6 h overlap'))
  }

  // 4. Staggered concurrent pairs: 1..4, 2..5, 3..6 -> unique overlapped clock hours [2,5] = 3 h (NOT 5 h)
  {
    const m = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Staggered overlap check',
      overlapPrefix: 'Measured lanes ',
      overlapSuffix: ' overlap',
      noOverlapText: 'No overlap',
      hourUnit: ' h',
      jobAStart: 1, jobADur: 3,
      jobBStart: 2, jobBDur: 3,
      jobCStart: 3, jobCDur: 3
    }))
    const txt = visibleText(m)
    assert(txt.includes('Measured lanes 3: 3 h overlap') && !txt.includes('5 h overlap'))
  }

  // 5. 3-way overnight wrap: 23:00 for 3h x 3 -> 3 h unique overlap
  {
    const m = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Three-way overnight check',
      overlapPrefix: 'Measured lanes ',
      overlapSuffix: ' overlap',
      noOverlapText: 'No overlap',
      hourUnit: ' h',
      jobAStart: 23, jobADur: 3,
      jobBStart: 23, jobBDur: 3,
      jobCStart: 23, jobCDur: 3
    }))
    assert(visibleText(m).includes('Measured lanes 3: 3 h overlap'))
  }

  // 6. Invalid out-of-range hour input -> Measured lanes 2: Unknown + 1 / 3 Unknown, only 2 idle tracks drawn
  {
    const m = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Invalid hour input',
      overlapPrefix: 'Measured lanes ',
      missingText: 'Unknown',
      jobALabel: 'Broken job',
      jobAStart: 28, jobADur: 2,
      jobBLabel: 'Index', jobBStart: 1, jobBDur: 2,
      jobCLabel: 'Digest', jobCStart: 5, jobCDur: 1
    }))
    const vis = visibleText(m)
    assert(vis.includes('Measured lanes 2: Unknown') && vis.includes('1 / 3 Unknown') && vis.includes('Broken job: Unknown'))
    assert(!vis.includes('No overlap'))
    assert.equal(descendants(m).filter(n => n.tag === 'rect' && n.attributes.width === '336').length, 2)
  }

  // 7. 0, 1, 2 (no overlap), 2 (confirmed collision), explicit absent (-2), real idle (0h dur), and 15-second overlaps
  {
    // 0 known lanes: diagram hidden, 3 / 3 Unknown, AND named slot badges visible!
    const z = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Zero measured lanes', overlapPrefix: 'Measured lanes ', missingText: 'Unknown'
    }))
    assert(visibleText(z).includes('Measured lanes 0: Unknown') && visibleText(z).includes('3 / 3 Unknown'))
    assert.equal(descendants(z).filter(n => n.className === 'show')[4].hidden, true, 'Diagram must stay hidden when 0 lanes are measured')

    // 1 known lane: ONLY 1 idle track (width=336), lanes B & C explicitly marked Unknown (never idle)
    const one = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'One measured lane', tzBadge: 'Base TZ UTC',
      overlapPrefix: 'Measured lanes ', overlapSuffix: ' overlap', noOverlapText: 'No overlap', missingText: 'Unknown',
      jobALabel: 'Archive', jobAStart: 23, jobADur: 2,
      jobBLabel: 'Index', jobCLabel: 'Digest'
    }))
    const oneVis = visibleText(one)
    assert(oneVis.includes('Measured lanes 1: Unknown') && oneVis.includes('2 / 3 Unknown') && oneVis.includes('Index: Unknown') && oneVis.includes('Digest: Unknown'))
    assert(!oneVis.includes('No overlap'))
    assert.equal(descendants(one).filter(n => n.tag === 'rect' && n.attributes.width === '336').length, 1, 'Only the 1 measured lane may draw an idle track')

    // 2 known lanes with NO overlap + 1 unmeasured -> overall outcome stays Unknown (never No overlap)
    const twoClean = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Two non-overlapping lanes + 1 unknown',
      overlapPrefix: 'Measured lanes ', noOverlapText: 'No overlap', missingText: 'Unknown',
      jobALabel: 'Backup', jobAStart: 1, jobADur: 1,
      jobBLabel: 'Scan', jobBStart: 4, jobBDur: 1,
      jobCLabel: 'Digest'
    }))
    const tcVis = visibleText(twoClean)
    assert(tcVis.includes('Measured lanes 2: Unknown') && tcVis.includes('1 / 3 Unknown') && tcVis.includes('Digest: Unknown') && !tcVis.includes('No overlap'))
    assert.equal(descendants(twoClean).filter(n => n.tag === 'rect' && n.attributes.width === '336').length, 2)

    // 2 known lanes WITH confirmed 1 h collision + 1 unmeasured -> reports Measured lanes 2: 1 h overlap AND 1 / 3 Unknown!
    const twoHit = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Two colliding lanes + 1 unknown',
      overlapPrefix: 'Measured lanes ', overlapSuffix: ' overlap', noOverlapText: 'No overlap', missingText: 'Unknown', hourUnit: ' h',
      jobALabel: 'Index', jobAStart: 1, jobADur: 2,
      jobBLabel: 'Scan', jobBStart: 2, jobBDur: 2,
      jobCLabel: 'Digest'
    }))
    const thVis = visibleText(twoHit)
    assert(thVis.includes('Measured lanes 2: 1 h overlap') && thVis.includes('1 / 3 Unknown') && thVis.includes('Digest: Unknown'))
    assert(!thVis.includes('3 charted lanes') && !thVis.includes('No overlap'))

    // 2 known non-overlapping lanes + 1 explicitly absent slot (-2) -> Measured lanes 2: No overlap, ZERO Unknown badge, 2 idle tracks
    const twoAbsent = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Two scheduled jobs + absent slot',
      overlapPrefix: 'Measured lanes ', noOverlapText: 'No overlap', missingText: 'Unknown', absentText: 'Absent',
      jobALabel: 'Backup', jobAStart: 1, jobADur: 1,
      jobBLabel: 'Scan', jobBStart: 4, jobBDur: 1,
      jobCLabel: 'Slot 3', jobCStart: -2, jobCDur: 0
    }))
    const taVis = visibleText(twoAbsent)
    assert(taVis.includes('Measured lanes 2: No overlap') && taVis.includes('Slot 3: Absent') && !taVis.includes('1 / 3 Unknown'))
    assert.equal(descendants(twoAbsent).filter(n => n.tag === 'rect' && n.attributes.width === '336').length, 2)

    // 0 scheduled jobs (all 3 slots explicitly absent -2) -> Measured lanes 0: No overlap, ZERO Unknown badge
    const allAbsent = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'All slots absent',
      overlapPrefix: 'Measured lanes ', noOverlapText: 'No overlap', missingText: 'Unknown', absentText: 'Absent',
      jobAStart: -2, jobBStart: -2, jobCStart: -2
    }))
    const aaVis = visibleText(allAbsent)
    assert(aaVis.includes('Measured lanes 0: No overlap') && !aaVis.includes('3 / 3 Unknown'))

    // Real measured idle lane (dur=0) alongside 2 non-overlapping jobs -> all 3 idle tracks drawn, No overlap
    const realIdle = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Real measured idle lane',
      overlapPrefix: 'Measured lanes ', noOverlapText: 'No overlap', missingText: 'Unknown',
      jobALabel: 'Idle job', jobAStart: 1, jobADur: 0,
      jobBLabel: 'Index', jobBStart: 3, jobBDur: 2,
      jobCLabel: 'Digest', jobCStart: 6, jobCDur: 1
    }))
    assert(visibleText(realIdle).includes('Measured lanes 3: No overlap') && !visibleText(realIdle).includes('Unknown'))
    assert.equal(descendants(realIdle).filter(n => n.tag === 'rect' && n.attributes.width === '336').length, 3)

    // 15-second overlap (daytime AND across midnight) -> <0.01 h overlap, NEVER No overlap or 0 h
    for (const [lbl, params] of [
      ['15s daytime', { jobAStart: 1, jobADur: 1 + 15 / 3600, jobBStart: 2, jobBDur: 1, jobCStart: 5, jobCDur: 1 }],
      ['15s midnight', { jobAStart: 23, jobADur: 1 + 15 / 3600, jobBStart: 0, jobBDur: 1, jobCStart: 5, jobCDur: 1 }]
    ]) {
      const m15 = mountHtml(render(load('basic:workspace-automation-timeline'), {
        heading: lbl, overlapPrefix: 'Measured lanes ', overlapSuffix: ' overlap', noOverlapText: 'No overlap', hourUnit: ' h',
        ...params
      }))
      const v15 = visibleText(m15)
      assert(v15.includes('Measured lanes 3: <0.01 h overlap'), `${lbl} must display Measured lanes 3: <0.01 h overlap, got: ${v15}`)
      assert(!v15.includes('No overlap') && !v15.includes('0 h overlap'), `${lbl} must stay distinct from zero`)
    }
  }
})

test('regression: decision backlog supports 1 real decision with or without links, unknown totals, 0 decisions empty queue, and zero placeholders', () => {
  // 1a. 1-decision queue WITH verified links (showLinks=1, showDetails=1)
  {
    const m = mountHtml(render(load('basic:workspace-decision-backlog'), {
      heading: 'One waiting decision with links',
      waitingSuffix: ' waiting on owner',
      unlockPrefix: 'Unlocks (1x): ',
      clearBadge: 'No waiting decisions',
      waitingCount: 1,
      blockedCount: 2,
      oldestWait: '3h',
      showLinks: 1,
      linkRows: 'Approve tag → Publish zip|Allows zip;Approve tag → Post changelog|Allows notes',
      showDetails: 1,
      backlogRows: 'Approve tag|3h · Owner · Waiting|Publish zip, changelog'
    }))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, false, 'Links table visible when showLinks=1')
    assert.equal(shows[1].hidden, false, 'Backlog table visible when showDetails=1')
    assert.equal(shows[2].hidden, true, 'Empty box hidden when waitingCount=1')
    const vis = visibleText(m)
    assert(vis.includes('Approve tag → Publish zip') && vis.includes('Approve tag → Post changelog') && vis.includes('Unlocks (1x): 2'))
  }

  // 1b. 1-decision queue with ZERO / UNKNOWN downstream links (showDetails=1, showLinks=0): real row works, NO placeholder paths
  {
    const m = mountHtml(renderCompiled(compile(load('basic:workspace-decision-backlog'), {
      heading: 'Single decision without links',
      waitingCount: 1,
      blockedCount: 0,
      oldestWait: '2h',
      showDetails: 1,
      backlogRows: 'Approve policy|2h · Owner · Waiting|None verified'
    }, false, translateAst)))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true, 'Links table must stay hidden when showLinks=0')
    assert.equal(shows[1].hidden, false, 'Real backlog row must be visible')
    const vis = visibleText(m)
    assert(vis.includes('Approve policy') && vis.includes('None verified') && vis.includes('Unlocks (1x): 0'))
    assert(!vis.includes('Decision A') && !vis.includes('Task A') && !vis.includes('→'), 'Must not leak placeholder unlock path: ' + vis)
  }

  // 1c. Known backlog row when total waitingCount is unknown (-1): independent evidence stays visible
  {
    const m = mountHtml(renderCompiled(compile(load('basic:workspace-decision-backlog'), {
      heading: 'Partial queue with unknown total',
      waitingCount: -1,
      blockedCount: -1,
      oldestWait: 'Unknown',
      showDetails: 1,
      backlogRows: 'Confirm retention|Unknown · Owner · Waiting|Unknown'
    }, false, translateAst)))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true)
    assert.equal(shows[1].hidden, false)
    const vis = visibleText(m)
    assert(vis.includes('Waiting decisions: Unknown') && vis.includes('Confirm retention') && !vis.includes('Decision A'))
  }

  // 2. 0-decision empty queue (even if showDetails/showLinks passed): both tables stay hidden, explicit empty state visible
  {
    const m = mountHtml(render(load('basic:workspace-decision-backlog'), {
      heading: 'Empty decision queue',
      waitingSuffix: ' waiting on owner',
      unlockPrefix: 'Unlocks (1x): ',
      clearBadge: 'No waiting decisions',
      waitingLabel: 'Waiting decisions',
      waitingCount: 0,
      blockedLabel: 'Unique blocked tasks',
      blockedCount: 0,
      oldestLabel: 'Oldest wait',
      oldestWait: 'None',
      showLinks: 1,
      showDetails: 1,
      emptyNote: 'No decisions are waiting on the owner right now.'
    }))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows.length, 3)
    assert.equal(shows[0].hidden, true, 'Links table hidden when waitingCount is 0')
    assert.equal(shows[1].hidden, true, 'Backlog table hidden when waitingCount is 0')
    assert.equal(shows[2].hidden, false, 'Empty-queue notice must be visible when waitingCount is 0')
    const vis = visibleText(m)
    assert(vis.includes('0 waiting on owner') && vis.includes('No waiting decisions') && vis.includes('No decisions are waiting on the owner right now.'))
    assert(!vis.includes('确认发布范围') && !vis.includes('Approve scope'))
  }
})

test('regression: completion evidence drives each stage independently across gapped, alternating, zero, and partial/malformed states', () => {
  assert.throws(() => compile(load('basic:workspace-completion-evidence'), {verifiedSteps: 2}), /Unknown parameter verifiedSteps/)

  // 1. Missing intermediate receipt (1, 0, 1, 0) + explicit no prefix .done checkmarks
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
      showEvidence: 1,
      showChecklist: 1,
      evidenceRows: 'Build|Checksum matched|Verified;Tests|No test receipt|Missing;Deploy|Version readback OK|Verified;User|Not opened yet|Pending'
    }))
    const vis = visibleText(m)
    assert(vis.includes('Intermediate & user proof missing') && vis.includes('2 / 4 verified') && vis.includes('50%'))
    const donePrefixSpans = descendants(m).filter(n => n.tag === 'span' && n.classList.has('done'))
    assert.equal(donePrefixSpans.length, 0, 'Must not use prefix-only Steps done checkmarks')
    const items = descendants(m).filter(n => n.tag === 'li')
    assert.equal(items.length, 4)
    assert(allText(items[0]).includes('✓ Verified') && !allText(items[0]).includes('Unverified'))
    assert(allText(items[1]).includes('Unverified') && !allText(items[1]).includes('✓ Verified'))
    assert(allText(items[2]).includes('✓ Verified') && !allText(items[2]).includes('Unverified'))
    assert(allText(items[3]).includes('Unverified') && !allText(items[3]).includes('✓ Verified'))
  }

  // 2. Alternating non-contiguous stages (0, 1, 0, 1)
  {
    const m = mountHtml(render(load('basic:workspace-completion-evidence'), {
      heading: 'Alternating verified stages',
      verifiedTag: '✓ Verified',
      unverifiedTag: 'Unverified',
      verifiedSuffix: ' verified',
      showChecklist: 1,
      stage1Verified: 0, stage2Verified: 1, stage3Verified: 0, stage4Verified: 1
    }))
    const items = descendants(m).filter(n => n.tag === 'li')
    assert(allText(items[0]).includes('Unverified') && allText(items[1]).includes('✓ Verified'))
    assert(allText(items[2]).includes('Unverified') && allText(items[3]).includes('✓ Verified'))
    assert(visibleText(m).includes('2 / 4 verified') && visibleText(m).includes('50%'))
  }

  // 3. All-zero verified stages (0, 0, 0, 0)
  {
    const m = mountHtml(render(load('basic:workspace-completion-evidence'), {
      heading: 'Unverified deliverable',
      verifiedTag: '✓ Verified',
      unverifiedTag: 'Unverified',
      verifiedSuffix: ' verified',
      stage1Verified: 0, stage2Verified: 0, stage3Verified: 0, stage4Verified: 0,
      showEvidence: 1,
      evidenceRows: 'Build|Unknown|Unknown;Tests|Not run|Missing;Deploy|Not deployed|Missing;User|Not run|Missing'
    }))
    const vis = visibleText(m)
    assert(vis.includes('0 / 4 verified') && !vis.includes('✓ Verified'))
  }

  // 4. Partial / malformed flags (1, 0, -1, 5) -> Unknown, Band hidden
  {
    const m = mountHtml(render(load('basic:workspace-completion-evidence'), {
      heading: 'Partial completion',
      verifiedTag: '✓ Verified',
      unverifiedTag: 'Unverified',
      missingText: 'Unknown',
      verifiedSuffix: ' verified',
      stage1Verified: 1, stage2Verified: 0, stage3Verified: -1, stage4Verified: 5
    }))
    const vis = visibleText(m)
    assert(vis.includes('1 / 4 verified · 2 Unknown') && !vis.includes('25%'))
  }
})

test('regression: run diff handles default unknown, partial tallies in both directions, mixed missing rows, unknown baseline, and zero verified rows without filler', () => {
  // Show order in workspace-run-diff: [0..5] badge shows, [6] Comparison, [7] noVerifiedNote Box, [8] missing Table
  // 1. Default report (all -1, showComparison=0, showMissing=0): Comparison & unknown table hidden, no-verified box visible
  {
    const m = mountHtml(render(load('basic:workspace-run-diff')))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[6].hidden, true, 'Comparison must be hidden by default')
    assert.equal(shows[7].hidden, false, 'No-verified box visible by default')
    assert.equal(shows[8].hidden, true, 'Unknown table hidden when showMissing=0')
  }

  // 2. Mixed missing snapshots (1 changed, 2 unchanged, 2 missing, showComparison=1, showMissing=1): 3 verified pairs + 2 unknown rows
  {
    const m = mountHtml(render(load('basic:workspace-run-diff'), {
      heading: 'Partial snapshot diff',
      diffSuffix: ' diffs · Cause uninferred',
      noBaselineBadge: 'No verified baseline · All unknown',
      missingSuffix: ' unknown snapshots',
      missingText: 'Unknown',
      changedCount: 1,
      unchangedCount: 2,
      missingCount: 2,
      showComparison: 1,
      comparisonRows: 'Model|Same|Same;Tools|v1|v2;Input|Same|Same',
      showMissing: 1,
      missingTableLabel: 'Missing snapshots (unknown)',
      missingColumns: 'Dimension & state|Evidence gap',
      missingRows: 'Permissions · Unknown|No previous permission snapshot;Instructions · Unknown|Current load trace missing'
    }))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[6].hidden, false)
    assert.equal(shows[7].hidden, true)
    assert.equal(shows[8].hidden, false)
    const pairs = descendants(shows[6]).filter(n => n.className.split(' ').includes('pair'))
    assert.equal(pairs.length, 3, 'Comparison must only contain the 3 verified dimensions')
    const vis = visibleText(m)
    assert(vis.includes('Changed 1 / 3') && vis.includes('Permissions · Unknown') && vis.includes('Instructions · Unknown') && vis.includes('2 unknown snapshots'))
  }

  // 3. Entirely unknown baseline (0, 0, 5, showMissing=1, comparisonRows omitted — zero filler)
  {
    const m = mountHtml(render(load('basic:workspace-run-diff'), {
      heading: 'Unknown baseline diff',
      noBaselineBadge: 'No verified baseline · All unknown',
      missingSuffix: ' unknown snapshots',
      missingText: 'Unknown',
      checkedLabel: 'Dimensions checked',
      changedLabel: 'Differences found',
      changedCount: 0,
      unchangedLabel: 'Unchanged',
      unchangedCount: 0,
      missingLabel: 'Missing snapshots',
      missingCount: 5,
      showMissing: 1,
      noVerifiedNote: 'No dimension has both snapshots, so Same/Different comparison is omitted.',
      missingTableLabel: 'Missing snapshots',
      missingColumns: 'Dimension & state|Evidence gap',
      missingRows: 'Model · Unknown|No baseline snapshot;Instructions · Unknown|No baseline snapshot;Tools · Unknown|No baseline snapshot;Permissions · Unknown|No baseline snapshot;Input · Unknown|No baseline snapshot'
    }))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[6].hidden, true)
    assert.equal(shows[7].hidden, false)
    assert.equal(shows[8].hidden, false)
    const vis = visibleText(m)
    assert(vis.includes('No verified baseline · All unknown') && vis.includes('5 unknown snapshots') && vis.includes('Dimensions checked 5') && vis.includes('Model · Unknown') && !vis.includes('Changed '))
  }

  // 4. Zero known and zero missing dimensions (0, 0, 0)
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
    assert.equal(shows[6].hidden, true)
    assert.equal(shows[7].hidden, false)
    assert.equal(shows[8].hidden, true)
    assert(visibleText(m).includes('No snapshots were recorded for either run.'))
  }

  // 5. Partial tallies: unchangedCount=1 with changedCount=-1 -> keeps Unchanged: 1 and paired row visible, NEVER claims all unknown
  {
    const m = mountHtml(renderCompiled(compile(load('basic:workspace-run-diff'), {
      heading: 'Partial unchanged tally',
      unchangedCount: 1,
      showComparison: 1,
      comparisonRows: 'Model|Same model|Same model'
    }, false, translateAst)))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[6].hidden, false, 'Paired comparison must stay visible when unchangedCount=1')
    assert.equal(shows[7].hidden, true, 'No-verified box must stay hidden when unchangedCount=1')
    const vis = visibleText(m)
    assert(vis.includes('Unchanged: 1') && vis.includes('Differences found: Unknown') && vis.includes('Dimensions checked Unknown') && vis.includes('Same model'))
    assert(!vis.includes('No verified baseline') && !vis.includes('All unknown'), 'Partial tally must not force all-unknown claim: ' + vis)
  }

  // 6. Reverse partial tally: changedCount=2 with unchangedCount=-1 -> keeps 2 diffs and paired rows visible, Unchanged stays Unknown
  {
    const m = mountHtml(renderCompiled(compile(load('basic:workspace-run-diff'), {
      heading: 'Partial changed tally',
      changedCount: 2,
      showComparison: 1,
      comparisonRows: 'Tools|v1|v2;Permissions|RW|RO'
    }, false, translateAst)))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[6].hidden, false)
    assert.equal(shows[7].hidden, true)
    const vis = visibleText(m)
    assert(vis.includes('2 diffs · Cause uninferred') && vis.includes('Unchanged: Unknown') && vis.includes('Dimensions checked Unknown') && vis.includes('Permissions'))
    assert(!vis.includes('No verified baseline') && !vis.includes('All unknown'))
  }

  // 7. Partial zero-changed (changed=0, unchanged=-1) and partial missing-only (changed=-1, unchanged=-1, missing=2)
  {
    const zc = mountHtml(renderCompiled(compile(load('basic:workspace-run-diff'), {
      heading: 'Zero changed, unknown unchanged',
      changedCount: 0
    }, false, translateAst)))
    const zcVis = visibleText(zc)
    assert(zcVis.includes('0 diffs · Cause uninferred') && zcVis.includes('Unchanged: Unknown') && !zcVis.includes('No verified baseline'))

    const mo = mountHtml(renderCompiled(compile(load('basic:workspace-run-diff'), {
      heading: 'Missing only',
      missingCount: 2,
      showMissing: 1,
      missingRows: 'Model · Unknown|Missing baseline;Tools · Unknown|Missing current'
    }, false, translateAst)))
    const moShows = descendants(mo).filter(n => n.className === 'show')
    assert.equal(moShows[6].hidden, true, 'No placeholder comparison rows when showComparison=0')
    assert.equal(moShows[8].hidden, false, 'Missing table visible')
    const moVis = visibleText(mo)
    assert(moVis.includes('2 unknown snapshots') && moVis.includes('Model · Unknown') && !moVis.includes('No verified baseline'))
  }

  // 8. Mixed partial: unchanged=1, changed=-1, missing=2 -> BOTH paired comparison AND missing table visible, Checked Unknown
  {
    const mx = mountHtml(renderCompiled(compile(load('basic:workspace-run-diff'), {
      heading: 'Mixed partial diff',
      unchangedCount: 1,
      missingCount: 2,
      showComparison: 1,
      comparisonRows: 'Model|Same|Same',
      showMissing: 1,
      missingRows: 'Tools · Unknown|No log;Permissions · Unknown|No log'
    }, false, translateAst)))
    const mxShows = descendants(mx).filter(n => n.className === 'show')
    assert.equal(mxShows[6].hidden, false)
    assert.equal(mxShows[7].hidden, true)
    assert.equal(mxShows[8].hidden, false)
    const mxVis = visibleText(mx)
    assert(mxVis.includes('Unchanged: 1') && mxVis.includes('2 unknown snapshots') && mxVis.includes('Dimensions checked Unknown') && mxVis.includes('Same') && mxVis.includes('Tools · Unknown'))
    assert(!mxVis.includes('No verified baseline'))
  }
})

test('regression: handoff delays handles pending/partial EN and ZH reports, independent event table vs sequence, and 8/190/12/6 collisions', () => {
  // 1. Pending handoff with real event log AND verified sequence: 8 min draft completed, pickup/review/confirm pending (-1)
  {
    const m = mountHtml(render(load('basic:workspace-handoff-delays'), {
      heading: 'Pending pickup handoff',
      waitSuffix: ' queue wait',
      totalSuffix: ' end-to-end',
      pendingBadge: 'Handoff pending · Total unknown',
      missingText: 'Unknown',
      draftMin: 8, queueMin: -1, reviewMin: -1, confirmMin: -1,
      pendingNote: 'End-to-end total and queue share remain unknown while any phase is pending or missing a receipt.',
      kDraft: 'Drafting effort', kQueue: 'Queue wait (to pickup)', kReview: 'Active review', kConfirm: 'Confirmation',
      showEvents: 1,
      eventsLabel: 'Handoff timestamps',
      eventColumns: 'Time & stage|Event & actor',
      eventRows: '09:00 · Drafting|Draft started · Author agent;09:08 · Awaiting pickup|Review requested · Author agent;Unknown · Pending|Pickup receipt · Reviewer agent',
      showSequence: 1,
      seqLabel: 'Pending handoff flow',
      seqNodes: 'Author agent|Queue|Reviewer agent|Owner',
      seqEdges: '1>2:09:08 Review requested;2>3:Awaiting pickup (unknown)',
      takeaway: 'Drafting took 8 min; pickup has not occurred yet.'
    }))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true, 'Stacked bar hidden while pending')
    assert.equal(shows[1].hidden, false, 'Pending box visible')
    assert.equal(shows[2].hidden, true, 'Ratio note hidden while pending')
    assert.equal(shows[3].hidden, false, 'Caller-supplied event log visible when showEvents=1')
    assert.equal(shows[4].hidden, false, 'Sequence visible when showSequence=1')
    const vis = visibleText(m)
    assert(vis.includes('Handoff pending · Total unknown') && vis.includes('3 / 4 Unknown') && vis.includes('Drafting effort 8 min') && vis.includes('Queue wait (to pickup) Unknown') && vis.includes('09:08 · Awaiting pickup'))
    assert(!vis.includes('min end-to-end') && !vis.includes('190') && !vis.includes('12:18'))
  }

  // 1b. Event list ONLY (showEvents=1, showSequence=0): renders table with ZERO sequence fold or placeholder roles
  {
    const m = mountHtml(renderCompiled(compile(load('basic:workspace-handoff-delays'), {
      heading: 'Events without sequence',
      draftMin: 10, queueMin: 20, reviewMin: 5, confirmMin: 2,
      showEvents: 1,
      eventRows: '09:00|Draft started;09:10|Queued for review'
    }, false, translateAst)))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[3].hidden, false, 'Event table must render when showEvents=1')
    assert.equal(shows[4].hidden, true, 'Sequence fold must stay hidden when showSequence=0')
    const vis = visibleText(m)
    assert(vis.includes('Draft started') && !vis.includes('Unspecified role A') && !vis.includes('Handoff request and receipt flow'))
  }

  // 2. Partial (8/45/-1/-1) WITHOUT events in BOTH EN and ZH -> never leaks 190m or 12:18/12:30/12:36
  for (const [label, params, mustHave] of [
    ['EN minimal partial', {
      heading: 'In-review handoff',
      pendingBadge: 'Handoff pending · Total unknown',
      missingText: 'Unknown',
      pendingNote: 'End-to-end total and queue share remain unknown while any phase is pending.',
      draftMin: 8, queueMin: 45, reviewMin: -1, confirmMin: -1,
      kDraft: 'Drafting effort', kQueue: 'Queue wait (to pickup)', kReview: 'Active review', kConfirm: 'Confirmation',
      takeaway: 'Keep end-to-end total unknown until every phase receipt is recorded.'
    }, ['2 / 4 Unknown', 'Drafting effort 8 min', 'Queue wait (to pickup) 45 min', 'Active review Unknown', 'Confirmation Unknown']],
    ['ZH minimal partial', {
      heading: '交接等待分析（评审中）',
      draftMin: 8, queueMin: 45, reviewMin: -1, confirmMin: -1
    }, ['交接未完成 · 总耗时未知', '2 / 4 未知', '起草执行 8 min', '队列等待（至接手） 45 min', '实际评审 未知', '结果确认 未知']]
  ]) {
    const m = mountHtml(render(load('basic:workspace-handoff-delays'), params))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true, label)
    assert.equal(shows[1].hidden, false, label)
    assert.equal(shows[2].hidden, true, label)
    assert.equal(shows[3].hidden, true, label)
    assert.equal(shows[4].hidden, true, label)
    const vis = visibleText(m)
    for (const s of mustHave) assert(vis.includes(s), label + ' missing: ' + s)
    for (const forbidden of ['190', '12:18', '12:30', '12:36', '216', '53 min', '85%']) {
      assert(!vis.includes(forbidden), label + ' leaked: ' + forbidden)
    }
  }

  // 3. Partial (8/45/-1/-1) WITH caller-supplied events (no sequence) in ZH -> shows 09:53, never 190/12:18
  {
    const m = mountHtml(render(load('basic:workspace-handoff-delays'), {
      heading: '交接等待分析（评审中实测）',
      draftMin: 8, queueMin: 45, reviewMin: -1, confirmMin: -1,
      showEvents: 1,
      eventRows: '09:00 · 起草执行|开始准备草稿 · 作者 Agent;09:08 · 进入队列|发送评审请求 · 作者 Agent;09:53 · 已接手（等 45m）|评审者接手 · 评审 Agent;未知 · 进行中|返回意见 · 评审 Agent',
      takeaway: '起草耗时 8 分钟、等待接手 45 分钟；实际评审与结果确认尚无回执，总耗时与等待占比保持未知。'
    }))
    const vis = visibleText(m)
    assert(vis.includes('09:53 · 已接手（等 45m）') && vis.includes('等待接手 45 分钟'))
    for (const forbidden of ['190', '12:18', '12:30', '12:36', '216', '53 min', '85%', '未提供角色 A']) assert(!vis.includes(forbidden))
  }

  // 4. All four timestamps missing (-1, -1, -1, -1)
  {
    const m = mountHtml(render(load('basic:workspace-handoff-delays'), {
      heading: 'No handoff timestamps',
      pendingBadge: 'Handoff pending · Total unknown',
      missingText: 'Unknown',
      draftMin: -1, queueMin: -1, reviewMin: -1, confirmMin: -1,
      kDraft: 'Drafting effort', kQueue: 'Queue wait (to pickup)', kReview: 'Active review', kConfirm: 'Confirmation'
    }))
    const vis = visibleText(m)
    assert(vis.includes('4 / 4 Unknown') && vis.includes('Drafting effort Unknown') && vis.includes('Confirmation Unknown'))
    assert(!vis.includes('0 min') && !vis.includes('0%') && !vis.includes('190'))
  }

  // 5. Deliberate sample-value collision (8/190/12/6) without showEvents in EN and ZH -> never leaks demo receipts
  for (const [label, params] of [
    ['EN 8/190/12/6 collision', {
      heading: 'Real handoff durations',
      waitSuffix: ' queue wait', totalSuffix: ' end-to-end', missingText: 'Unknown',
      draftMin: 8, queueMin: 190, reviewMin: 12, confirmMin: 6,
      kDraft: 'Drafting effort', kQueue: 'Queue wait (to pickup)', kReview: 'Active review', kConfirm: 'Confirmation'
    }],
    ['ZH 8/190/12/6 collision', {
      heading: '真实交接耗时',
      draftMin: 8, queueMin: 190, reviewMin: 12, confirmMin: 6
    }]
  ]) {
    const html = render(load('basic:workspace-handoff-delays'), params)
    const payload = html.replace(/<style>[\s\S]*?<\/style>/, '')
    for (const leak of ['09:00', '09:08', '12:18', '12:30', '12:36', 'Reviewer took ownership', '评审者接手']) {
      assert(!payload.includes(leak), `${label} leaked fictional handoff event: ${leak}`)
    }
    const m = mountHtml(html)
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, false)
    assert.equal(shows[1].hidden, true)
    assert.equal(shows[2].hidden, false)
    assert.equal(shows[3].hidden, true)
    assert(visibleText(m).includes('190 min (88%)') && visibleText(m).includes('216 min'))
  }
})

test('regression: cost usage derives badge and metric from single unpricedValue and distinguishes unknown (-1), measured 0%, out-of-range, and 74% collisions', () => {
  // Removed redundant unpricedBadge param is rejected so badge and metric can never conflict
  assert.throws(() => compile(load('basic:workspace-cost-usage'), {unpricedBadge: '0 categories'}), /Unknown parameter unpricedBadge/)

  // 0. Single-measurement unpricedValue checks (missing, explicit zero, known nonzero) with NO redundant badge param
  {
    const zeroOnly = mountHtml(renderCompiled(compile(load('basic:workspace-cost-usage'), {
      chargeValue: '10.00 USD',
      estimateValue: '0.00 USD',
      unpricedValue: '0 categories'
    }, false, translateAst)))
    const zVis = visibleText(zeroOnly)
    assert(zVis.includes('Unpriced: 0 categories') && zVis.includes('Unpriced 0 categories') && !zVis.includes('Unpriced: Unknown'))

    const nonzeroOnly = mountHtml(renderCompiled(compile(load('basic:workspace-cost-usage'), {
      chargeValue: '10.00 USD',
      unpricedValue: '2 external sessions'
    }, false, translateAst)))
    const nVis = visibleText(nonzeroOnly)
    assert(nVis.includes('Unpriced: 2 external sessions') && nVis.includes('Unpriced 2 external sessions') && !nVis.includes('Unpriced: Unknown'))
  }

  // 1. Missing premium pool (-1) with confirmed 24.80 USD charges, without showUsage (EN)
  {
    const m = mountHtml(render(load('basic:workspace-cost-usage'), {
      heading: 'Billing only snapshot',
      poolBadgePrefix: 'Premium pool ',
      poolMissingBadge: 'Premium pool: Unknown',
      chargeLabel: 'Confirmed charges',
      chargeValue: '24.80 USD',
      estimateLabel: 'Unbilled estimate',
      estimateValue: '~3.10 USD',
      poolLabel: 'Premium allowance used',
      poolPct: -1,
      poolMissingText: 'Unknown',
      poolMissingNote: 'No valid premium pool export is available, so allowance utilization stays unknown; verified charges and estimates remain separate.',
      unpricedLabel: 'Unpriced',
      unpricedValue: 'No pool export',
      allowanceLabel: 'Premium model allowance utilization'
    }))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true, 'Allowance Band hidden when poolPct < 0')
    assert.equal(shows[1].hidden, false, 'Missing-pool explanation visible')
    assert.equal(shows[2].hidden, true, 'Usage table hidden when showUsage is 0')
    const vis = visibleText(m)
    assert(vis.includes('Premium pool: Unknown') && vis.includes('Unpriced: No pool export') && vis.includes('Confirmed charges 24.80 USD') && vis.includes('Unbilled estimate ~3.10 USD') && vis.includes('Premium allowance used Unknown'))
    assert(!vis.includes('74%') && !vis.includes('42%') && !vis.includes('32%') && !vis.includes('0%'))
  }

  // 2. Missing premium pool (-1) WITH real caller-supplied usage rows (ZH)
  {
    const m = mountHtml(render(load('basic:workspace-cost-usage'), {
      heading: '仅账单导出（高阶池缺失）',
      chargeValue: '24.80 USD',
      estimateValue: '~3.10 USD',
      poolPct: -1,
      unpricedValue: '无高阶池导出',
      showUsage: 1,
      usageRows: '标准池账单|24.80 USD|已出账 · 周期已核对;当日估算|~3.10 USD|估算 · 按令牌未出账;高阶额度池|未知|未知 · 缺导出计量'
    }))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true)
    assert.equal(shows[1].hidden, false)
    assert.equal(shows[2].hidden, false)
    const vis = visibleText(m)
    assert(vis.includes('高阶额度池：未知') && vis.includes('未计价项: 无高阶池导出') && vis.includes('24.80 USD') && vis.includes('高阶包含额度已用 未知'))
    assert(!vis.includes('74%') && !vis.includes('42%') && !vis.includes('32%') && !vis.includes('0%'))
  }

  // 3. Measured 0% premium pool with aligned 0 unpriced sessions + confirmed charges
  {
    const m = mountHtml(render(load('basic:workspace-cost-usage'), {
      heading: 'Standard-only billing week',
      poolBadgePrefix: 'Premium pool ',
      poolMissingBadge: 'Premium pool: Unknown',
      chargeLabel: 'Confirmed charges',
      chargeValue: '12.40 USD',
      estimateLabel: 'Unbilled estimate',
      estimateValue: '0.00 USD',
      poolLabel: 'Premium allowance used',
      poolPct: 0,
      poolMissingText: 'Unknown',
      unpricedLabel: 'Unpriced',
      unpricedValue: '0 sessions',
      allowanceLabel: 'Premium model allowance utilization',
      showUsage: 1,
      usageRows: 'Standard pool · Billed|12.40 USD|Verified export;Premium pool · Measured|0% of pool|Plan limit · 0 premium runs'
    }))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, false)
    assert.equal(shows[1].hidden, true)
    assert.equal(shows[2].hidden, false)
    const vis = visibleText(m)
    assert(vis.includes('Premium pool 0%') && vis.includes('Unpriced: 0 sessions') && vis.includes('12.40 USD') && !vis.includes('Premium pool: Unknown'))
  }

  // 4. Deliberate 74% + 24.80 USD collision without showUsage (EN & ZH)
  for (const [label, params] of [
    ['EN 74% collision', {
      heading: 'Real billing snapshot',
      poolBadgePrefix: 'Premium pool ',
      poolMissingBadge: 'Premium pool: Unknown',
      chargeLabel: 'Confirmed charges',
      chargeValue: '24.80 USD',
      estimateLabel: 'Unbilled estimate',
      estimateValue: 'Unknown',
      poolLabel: 'Premium allowance used',
      poolPct: 74,
      poolMissingText: 'Unknown',
      unpricedLabel: 'Unpriced',
      unpricedValue: 'Unknown',
      allowanceLabel: 'Premium model allowance utilization'
    }],
    ['ZH 74% collision', {
      heading: '真实账单快照',
      chargeValue: '24.80 USD',
      poolPct: 74
    }]
  ]) {
    const html = render(load('basic:workspace-cost-usage'), params)
    const payload = html.replace(/<style>[\s\S]*?<\/style>/, '')
    for (const leak of ['18.40 USD', '42%', '32%', '~6.20 USD', 'Design review', '设计评审']) {
      assert(!payload.includes(leak), `${label} leaked fictional billing data: ${leak}`)
    }
    const m = mountHtml(html)
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, false)
    assert.equal(shows[1].hidden, true)
    assert.equal(shows[2].hidden, true)
    assert(visibleText(m).includes('74%') && visibleText(m).includes('24.80 USD'))
  }

  // 5. Malformed partial showUsage=1 without usageRows & out-of-range poolPct=150
  {
    const partial = render(load('basic:workspace-cost-usage'), {heading: 'Flag only', poolPct: 74, chargeValue: '24.80 USD', showUsage: 1})
    const payload = partial.replace(/<style>[\s\S]*?<\/style>/, '')
    assert(!payload.includes('18.40 USD') && !payload.includes('42%') && !payload.includes('32%'))

    const oob = mountHtml(render(load('basic:workspace-cost-usage'), {
      heading: 'Out-of-range pool pct',
      poolMissingBadge: 'Premium pool: Unknown',
      poolMissingText: 'Unknown',
      poolLabel: 'Premium allowance used',
      poolPct: 150
    }))
    assert(visibleText(oob).includes('Premium pool: Unknown') && visibleText(oob).includes('Premium allowance used Unknown') && !visibleText(oob).includes('150%') && !visibleText(oob).includes('100%'))
  }
})

test('adversarial: resource monitor handles omitted system disk, real zeros, and malformed values without inventing total capacity', () => {
  for (const [label, params, mustHave] of [
    ['EN omitted system disk', {
      heading: 'Scoped disk telemetry',
      freeSuffix: ' free',
      growthBadge: 'Trend unknown',
      missingText: 'Unknown',
      reposGb: 92, cacheGb: 58, freeGb: 60,
      totalLabel: 'Total disk', kOther: 'System & other', kRepos: 'Repositories', kCache: 'Shared cache (1x)', kFree: 'Free space',
      memLabel: 'Memory in use', cpuLabel: 'CPU average (last 15 min)',
      partialDiskNote: 'One or more disk partitions are unmeasured, so total disk capacity and the stacked bar stay unknown.'
    }, ['60 GB free', 'Total disk Unknown', 'Repositories 92 GB', 'Shared cache (1x) 58 GB', 'Free space 60 GB', 'System & other: Unknown', 'Memory in use: Unknown', 'CPU average (last 15 min): Unknown']],
    ['ZH omitted system disk', {
      heading: '局部磁盘实测',
      reposGb: 92, cacheGb: 58, freeGb: 60
    }, ['60 GB 剩余', '磁盘总计 未知', '代码仓库 92 GB', '共享缓存（计 1 次） 58 GB', '剩余空间 60 GB', '系统与其他: 未知', '内存占用: 未知', 'CPU 均值（近 15 分钟）: 未知']]
  ]) {
    const html = render(load('basic:workspace-resource-monitor'), params)
    assert(!html.includes('290') && !html.includes('500 GB') && !html.includes('210 GB') && !html.includes('6.2 GB'),
      `${label} invented system disk, partial sum as total, or sample breakdown`)
    const m = mountHtml(html)
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true)
    assert.equal(shows[1].hidden, false)
    assert.equal(shows[2].hidden, true)
    assert.equal(shows[4].hidden, true)
    assert.equal(shows[6].hidden, true)
    const vis = visibleText(m)
    for (const s of mustHave) assert(vis.includes(s), `${label} missing "${s}"`)
  }

  // Real zero across all partitions + memory + CPU
  {
    const m = mountHtml(render(load('basic:workspace-resource-monitor'), {
      heading: 'Measured zero disk & compute',
      freeSuffix: ' free', missingText: 'Unknown',
      otherGb: 0, reposGb: 0, cacheGb: 0, freeGb: 0, memUsedGb: 0, memTotalGb: 16, cpuPct: 0,
      totalLabel: 'Total disk', kOther: 'System & other', kRepos: 'Repositories', kCache: 'Shared cache (1x)', kFree: 'Free space',
      memLabel: 'Memory in use', cpuLabel: 'CPU average (last 15 min)'
    }))
    const vis = visibleText(m)
    assert(vis.includes('Total disk 0 GB') && vis.includes('System & other: 0 GB') && vis.includes('Memory in use: 0 / 16 GB (0%)') && !vis.includes('NaN'))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true)
    assert.equal(shows[1].hidden, true)
    assert.equal(shows[2].hidden, false)
    assert.equal(shows[4].hidden, false)
  }

  // Tiny fractional equal categories (4 x 0.006 GB = 0.024 GB) -> exact [90, 90, 90, 90] totaling 360 (no clipping!)
  {
    const m = mountHtml(render(load('basic:workspace-resource-monitor'), {
      heading: 'Four 0.006 GB categories',
      totalLabel: 'Total disk', kOther: 'System', kRepos: 'Repos', kCache: 'Cache', kFree: 'Free',
      otherGb: 0.006, reposGb: 0.006, cacheGb: 0.006, freeGb: 0.006
    }))
    const rects = descendants(m).filter(n => n.tag === 'rect')
    const widths = rects.map(r => Math.round(Number(r.attributes.width) * 1000) / 1000)
    assert.deepEqual(widths, [90, 90, 90, 90], 'Raw sum 0.024 GB must divide into four equal 90px segments')
    const lastRight = Number(rects.at(-1).attributes.x) + Number(rects.at(-1).attributes.width)
    assert(Math.abs(lastRight - 360) < 1e-6, 'Stacked rects must fill 360px viewBox without clipping')
    assert(visibleText(m).includes('Total disk 0.02 GB'))
  }

  // Ultra-tiny positive categories (4 x 0.001 GB = 0.004 GB) -> <0.01 GB display (distinct from 0 GB) and [90,90,90,90]
  {
    const m = mountHtml(render(load('basic:workspace-resource-monitor'), {
      heading: 'Four 0.001 GB categories',
      totalLabel: 'Total disk',
      otherGb: 0.001, reposGb: 0.001, cacheGb: 0.001, freeGb: 0.001
    }))
    const rects = descendants(m).filter(n => n.tag === 'rect')
    assert.deepEqual(rects.map(r => Math.round(Number(r.attributes.width) * 1000) / 1000), [90, 90, 90, 90])
    assert(visibleText(m).includes('Total disk <0.01 GB'))
  }

  // Fractional & mixed including legitimate zero (0.5, 0.25, 0, 0.25) -> [180, 90, 0, 90] totaling 360
  {
    const m = mountHtml(render(load('basic:workspace-resource-monitor'), {
      heading: 'Fractional mixed disk',
      totalLabel: 'Total disk', kCache: 'Cache',
      otherGb: 0.5, reposGb: 0.25, cacheGb: 0, freeGb: 0.25
    }))
    const rects = descendants(m).filter(n => n.tag === 'rect')
    assert.deepEqual(rects.map(r => Math.round(Number(r.attributes.width) * 1000) / 1000), [180, 90, 0, 90])
    assert(visibleText(m).includes('Total disk 1 GB') && visibleText(m).includes('Cache 0 GB'))
  }

  // Malformed values stay Unknown
  {
    const m = mountHtml(render(load('basic:workspace-resource-monitor'), {
      heading: 'Malformed telemetry',
      missingText: 'Unknown',
      otherGb: -10, reposGb: 20, cacheGb: 5, freeGb: 10, memUsedGb: 40, memTotalGb: 32, cpuPct: 140,
      totalLabel: 'Total disk', memLabel: 'Memory in use', cpuLabel: 'CPU average'
    }))
    const vis = visibleText(m)
    assert(vis.includes('Total disk Unknown') && vis.includes('Memory in use: Unknown') && vis.includes('CPU average: Unknown'))
    assert(!vis.includes('140%') && !vis.includes('100%') && !vis.includes('40 / 32'))
  }
})

test('adversarial: work history divides by unrounded raw sum (1/60 + 1/60 -> 50%/50%) and preserves derived denominator regressions', () => {
  assert.throws(() => compile(load('basic:workspace-work-history'), {totalHours: 24}), /Unknown parameter totalHours/)

  // 1. Exact 1/60 h + 1/60 h -> 50% and 50% (NOT 55.6% / 55.6%)
  for (const [label, params] of [
    ['EN 1/60 + 1/60', {
      heading: 'Two one-minute activities',
      periodBadge: 'Period: Today', reworkSuffix: ' rework', missingText: 'Unknown',
      buildHours: 1 / 60, verifyHours: 1 / 60, reviewHours: 0, reworkHours: 0, coveragePct: 100,
      totalLabel: 'Logged time', coverageLabel: 'First-pass coverage', reworkMetricLabel: 'Rework time', reworkShareLabel: 'Rework share',
      buildLabel: 'Implementation', verifyLabel: 'Testing & verification', reviewLabel: 'Review & alignment', reworkLabel: 'Rework & retries'
    }],
    ['ZH 1/60 + 1/60', {
      heading: '两项一分钟活动',
      buildHours: 1 / 60, verifyHours: 1 / 60, reviewHours: 0, reworkHours: 0, coveragePct: 100
    }]
  ]) {
    const m = mountHtml(render(load('basic:workspace-work-history'), params))
    const vis = visibleText(m)
    assert(vis.includes('0.03 h') && vis.includes('50%') && !vis.includes('55.6%'), label)
    const bandOutputs = descendants(m).filter(n => n.className === 'band').map(b => allText(b))
    assert(bandOutputs[0].includes('50%') && bandOutputs[1].includes('50%') && bandOutputs[2].includes('0%') && bandOutputs[3].includes('0%'))
  }

  // 2. 1/60 h build + 1/60 h rework -> 50% rework badge & share
  {
    const m = mountHtml(render(load('basic:workspace-work-history'), {
      heading: 'One-minute build and rework', reworkSuffix: ' rework',
      buildHours: 1 / 60, verifyHours: 0, reviewHours: 0, reworkHours: 1 / 60
    }))
    assert(visibleText(m).includes('50% rework') && !visibleText(m).includes('56%') && !visibleText(m).includes('55.6%'))
  }

  // 3. Ordinary derived denominator (5 + 2 + 2 + 1 = 10 h -> 50/20/20/10%)
  {
    const m = mountHtml(render(load('basic:workspace-work-history'), {
      heading: 'Derived denominator check',
      buildHours: 5, verifyHours: 2, reviewHours: 2, reworkHours: 1
    }))
    const vis = visibleText(m)
    assert(vis.includes('10 h') && vis.includes('50%') && vis.includes('20%') && vis.includes('10%') && !vis.includes('—'))
  }

  // 4. Zero logged hours -> preserves 0 h times, omits undefined 0% rework badge and activity share bars, marks Rework share —
  {
    const m = mountHtml(render(load('basic:workspace-work-history'), {
      heading: 'Zero logged hours',
      reworkSuffix: ' rework',
      totalLabel: 'Logged time',
      reworkMetricLabel: 'Rework time',
      reworkShareLabel: 'Rework share',
      buildHours: 0, verifyHours: 0, reviewHours: 0, reworkHours: 0, coveragePct: 0
    }))
    const vis = visibleText(m)
    assert(vis.includes('Logged time 0 h') && vis.includes('Rework time 0 h') && vis.includes('Rework share —'))
    assert(!vis.includes('0% rework') && !vis.includes('Rework share 0%') && !vis.includes('NaN'))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true, 'Rework % badge hidden when rawSum === 0')
    assert.equal(shows[2].hidden, true, 'Activity share Bands hidden when rawSum === 0')
  }

  // 4b. Ultra-tiny positive hours (0.002 + 0.002 h) -> <0.01 h display distinct from 0 h, exact 50%/50% shares
  {
    const m = mountHtml(render(load('basic:workspace-work-history'), {
      heading: 'Ultra-tiny positive hours',
      totalLabel: 'Logged time',
      buildHours: 0.002, verifyHours: 0.002, reviewHours: 0, reworkHours: 0
    }))
    const vis = visibleText(m)
    assert(vis.includes('Logged time <0.01 h') && vis.includes('50%'))
  }

  // 5. Partial hours or out-of-range coverage (> 100) -> Unknown and bars hidden
  {
    const m = mountHtml(render(load('basic:workspace-work-history'), {
      heading: 'Partial activity telemetry', missingText: 'Unknown',
      buildHours: 4, reworkHours: 1, coveragePct: 120,
      totalLabel: 'Logged time', coverageLabel: 'First-pass coverage', reworkMetricLabel: 'Rework time', reworkShareLabel: 'Rework share'
    }))
    const vis = visibleText(m)
    assert(vis.includes('Logged time Unknown') && vis.includes('First-pass coverage Unknown') && vis.includes('Rework time 1 h') && vis.includes('Rework share Unknown') && !vis.includes('120%'))
    assert.equal(descendants(m).filter(n => n.className === 'show')[0].hidden, true)
  }
})

test('regression: workspace checkup restores per-topic selector, 13 topics in order, 523-char and >800-char bilingual mounts, and reopen persistence', t => {
  assert.throws(() => compile(load('basic:workspace-checkup'), {oRowsA: 'x'.repeat(513)}), /Invalid parameter oRowsA/)
  assert.throws(() => compile(load('basic:workspace-checkup'), {oDetailsA: 'x'.repeat(513)}), /Invalid parameter oDetailsA/)

  const oRowsA523 = 'Resources · PC usage?|[Unknown] 58 GB cache (1x), 60 GB free, some processes remain unassigned to a workspace;Automation · Overnight?|[Issue] 2 nightly jobs overlap 1h, mixed TZ;Work history · Time split?|[Issue] 22% rework, offline unlogged;Handoffs · Where stalled?|[Issue] 190m queue wait (88%), check recipient'
  const oRowsB523 = 'Cost & pools · Pool use?|[Unknown] Premium pool 74%, 2 sessions unpriced;Decisions · Waiting on me?|[Issue] 3 waits block 4 unique tasks;Cleanup · Worth review?|[Unknown] 18 GB disk est., old branches unclear'
  assert.equal((oRowsA523 + ';' + oRowsB523).length, 523)

  // Separate mount check on exact 523-char pair
  const m523 = mountHtml(render(load('basic:workspace-checkup'), {
    heading: '523-char Optimization check',
    oRowsA: oRowsA523,
    oRowsB: oRowsB523
  }))
  assert(allText(m523).includes('some processes remain unassigned to a workspace'))

  const longORowsA = 'Resources · Which apps use disk and RAM?|[Unknown] 58 GB shared cache (counted once), 60 GB free, and some background processes remain unassigned to a workspace;Automation · What runs overnight?|[Issue] Two nightly indexing and audit jobs overlap by 1 hour with mixed time zones;Work history · Where did agent hours go?|[Issue] 22% rework from spec drift while offline checks remain unlogged;Handoffs · Where did work wait?|[Issue] 45m queue wait before pickup, active review pending'
  const longORowsB = 'Cost & pools · What used my premium pool?|[Unknown] Confirmed 24.80 USD billed on standard pool while premium pool export is missing;Decisions · What waits on owner approval?|[Issue] Three pending owner decisions block four unique downstream tasks without due dates;Cleanup · What deserves safe review?|[Unknown] 18 GB unique duplicate builds estimated while three old branches need log checks'
  assert((longORowsA + ';' + longORowsB).length > 800)

  const html = render(load('basic:workspace-checkup'), {
    heading: 'Long English workspace checkup',
    scopeBadge: 'Read-only report · In-scope only, no actions',
    confirmedCount: 6, unverifiedCount: 5, clearCount: 2, waitingCount: 3,
    confirmedLabel: 'Confirmed issues', unverifiedLabel: 'Unknown', clearLabel: 'Clear', waitingLabel: 'Waiting on owner',
    sectionOptions: 'Understanding (6)|Optimization (7)',
    topicColumns: 'Topic & question|One-line outcome',
    uRowsA: 'Hierarchy · Who owns steps?|[Issue] No owner approval receipt;Context · Rules loaded?|[Issue] 2 conflicts and 1 dup;Dependencies · What breaks?|[Unknown] Dynamic calls unverified',
    uRowsB: 'Permissions · Scopes?|[Unknown] Publish & spend unverified;Completion · Proof?|[Clear] All 4 stages verified;Run diff · Changes?|[Clear] Baseline snapshots match',
    uNamesA: 'Hierarchy|Context|Dependencies',
    uDetailsA: '[workflow-hierarchy] Issue: Separate release lead coordination from final owner approval. Ask: "Who owns each step?";[context-audit] Issue: Confirm governing scope precedence before editing guides. Ask: "Which rules reached the agent?";[dependency-map] Unknown: Static config cannot prove dynamic runtime calls. Ask: "What breaks if I remove this tool?"',
    uNamesB: 'Permissions|Completion|Run diff',
    uDetailsB: '[permission-map] Unknown: Verify actual publish and billing config directly. Ask: "Which agents can publish or spend?";[completion-evidence] Clear: Build, test, deploy and device checks all have recorded receipts. Ask: "What does done mean here?";[run-diff] Clear: Baseline and current snapshots match across all five dimensions. Ask: "What changed since it worked?"',
    oRowsA: longORowsA,
    oRowsB: longORowsB,
    oNamesA: 'Resources|Automation|Work history|Handoffs',
    oDetailsA: '[resource-monitor] Unknown: Confirm workspace ownership of unassigned memory before cleanup. Ask: "What consumes my PC?";[automation-timeline] Issue: Stagger overlapping overnight runs in one base time zone. Ask: "What runs overnight?";[work-history] Issue: Track offline verification separately without inflating logged hours. Ask: "Where did agents spend time?";[handoff-delays] Issue: Keep end-to-end totals unknown until active review and confirmation complete. Ask: "Where did work stall?"',
    oNamesB: 'Cost & pools|Decisions|Cleanup',
    oDetailsB: '[cost-usage] Unknown: Keep billed standard charges separate from unexported premium pool telemetry. Ask: "What uses my model pool?";[decision-backlog] Issue: Resolve the oldest owner gate first to unblock unique downstream tasks. Ask: "What decisions wait on me?";[cleanup] Unknown: Verify git logs and active sessions before removing branches or stopping processes. Ask: "What deserves cleanup?"'
  })

  // Save to disk and reopen
  const dir = mkdtempSync(join(tmpdir(), 'iui-ws-reopen-'))
  t.after(() => rmSync(dir, {recursive: true, force: true}))
  const saved = join(dir, 'checkup.html')
  writeFileSync(saved, html, 'utf8')
  const reopened = mountHtml(read(saved))

  const txt = allText(reopened)
  assert(txt.includes('Confirmed issues: 6 + Unknown: 5 + Clear: 2 = 13 · Waiting on owner: 3'))
  // All 13 topics appear in exact order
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

  // Per-topic Fold selection shows ONLY ONE topic panel at a time
  const folds = descendants(reopened).filter(n => n.tag === 'details')
  assert.equal(folds.length, 2)
  const uFold = folds[0]
  const uBtns = descendants(uFold).filter(n => n.tag === 'button' && n.attributes['aria-pressed'] !== undefined)
  assert(visibleText(uFold).includes('[workflow-hierarchy]') && !visibleText(uFold).includes('[context-audit]'))
  uBtns.find(b => b.textContent === 'Context').click()
  assert(visibleText(uFold).includes('[context-audit]') && !visibleText(uFold).includes('[workflow-hierarchy]'))
  uBtns.find(b => b.textContent === '4–6').click()
  descendants(uFold).find(b => b.tag === 'button' && b.textContent === 'Run diff').click()
  assert(visibleText(uFold).includes('[run-diff]') && visibleText(uFold).includes('What changed since it worked?'))

  descendants(reopened).find(b => b.tag === 'button' && b.textContent.includes('Optimization')).click()
  const oFold = folds[1]
  assert(visibleText(oFold).includes('[resource-monitor]') && !visibleText(oFold).includes('[handoff-delays]'))
  descendants(oFold).find(b => b.tag === 'button' && b.textContent === '5–7').click()
  descendants(oFold).find(b => b.tag === 'button' && b.textContent === 'Cost & pools').click()
  assert(visibleText(oFold).includes('[cost-usage]') && visibleText(oFold).includes('What uses my model pool?'))

  // Realistic longer Chinese input renders cleanly
  const zhLong = mountHtml(render(load('basic:workspace-checkup'), {
    heading: '较长中文工作区体检总览',
    oRowsA: '资源监控 · 哪些进程与目录占用了本机磁盘与内存？|[未知] 共享缓存 58 GB 仅计一次、磁盘剩余 60 GB，另有部分后台进程尚未归属到明确工作区;排程时间轴 · 夜间定时任务是否存在跨午夜重叠？|[问题] 两项夜间索引与依赖扫描任务在同一基准时区重叠 1 小时;工作历史 · 本周 Agent 实测工时如何分布？|[问题] 返工占已记录工时的 22%，离线核对无时间戳不并入总计;交接等待 · 任务流转具体卡在哪个交接环节？|[问题] 评审接手前队列等待 45 分钟，当前仍在评审中',
    oRowsB: '模型额度 · 高阶额度池与已出账费用如何拆分？|[未知] 标准池已出账 24.80 USD，但缺少高阶额度池导出数据故保持未知;决策积压 · 目前有哪些事项在等待负责人拍板？|[问题] 3 项待决事项阻塞 4 个去重后的下游任务且缺少明确截止时间;清理候选 · 哪些旧分支、重复构建与闲置进程值得核查？|[未知] 唯一磁盘可回收估算 18 GB，旧分支需先核对提交记录后再决定'
  }))
  assert(allText(zhLong).includes('另有部分后台进程尚未归属到明确工作区') && allText(zhLong).includes('缺少高阶额度池导出数据故保持未知'))
})

test('interactive controls update state locally without mutating external state', () => {
  // 1. Entry point tabs switch between Understanding and Optimization
  const checkup = mountHtml(render(load('basic:workspace-checkup')))
  const tabBtns = descendants(checkup).filter(n => n.tag === 'button' && n.attributes['aria-pressed'] !== undefined)
  assert(tabBtns.length >= 2 && tabBtns[0].attributes['aria-pressed'] === 'true')
  tabBtns[1].click()
  assert.equal(tabBtns[1].attributes['aria-pressed'], 'true')
  assert.equal(tabBtns[0].attributes['aria-pressed'], 'false')

  // 2. Dependency map search filters verified paths and impact tables independently by text identity
  const dep = mountHtml(render(load('basic:workspace-dependency-map'), {
    showLinks: 1,
    linkRows: 'Validator → Build agent|Validate;Validator → Release flow|Check;Team rules → Release flow|Guard;Build agent → Release flow|Build;Validator → Nightly report|Format',
    showImpact: 1,
    impactRows: 'Validator · 3|Fails;Team rules · 2|No guard;Build agent · 1|No build;Release flow · 0|Paused;Nightly · 0|Stops'
  }))
  const depFilters = descendants(dep).filter(n => n.tag === 'input' && n.type === 'search')
  assert.equal(depFilters.length, 2)
  depFilters[0].value = 'Team rules'
  depFilters[0].oninput()
  const linkRowsDom = descendants(dep).filter(n => n.tag === 'tbody')[0].children
  assert.equal(linkRowsDom.filter(r => !r.hidden).length, 1)
  depFilters[0].value = ''
  depFilters[0].oninput()
  assert.equal(linkRowsDom.filter(r => !r.hidden).length, 5)

  // 3. Run diff comparison toggles Differences only
  const diff = mountHtml(render(load('basic:workspace-run-diff'), {
    changedCount: 1, unchangedCount: 2, missingCount: 0, showComparison: 1,
    comparisonRows: 'Model|Same|Same;Tools|v1|v2;Input|Same|Same'
  }))
  const diffBtn = descendants(diff).find(n => n.tag === 'button' && n.attributes['aria-pressed'] !== undefined)
  diffBtn.click()
  assert.equal(diffBtn.attributes['aria-pressed'], 'true')
  assert.equal(descendants(diff).filter(n => n.className === 'pair' && n.hidden).length, 2)

  // 4. Cleanup checklist tracks local checks and resets cleanly
  const cleanup = mountHtml(render(load('basic:workspace-cleanup'), {showCandidates: 1, showChecklist: 1}))
  const boxes = descendants(cleanup).filter(n => n.tag === 'input' && n.type === 'checkbox')
  assert.equal(boxes.length, 3)
  boxes[0].click()
  const status = descendants(cleanup).find(n => n.attributes.role === 'status')
  assert.match(status.textContent, /1 \/ 3/)
  descendants(cleanup).find(n => n.tag === 'button' && n.textContent.includes('重置')).click()
  assert.match(status.textContent, /0 \/ 3/)
})

test('edge cases: escaping, zero denominators, long permission labels, duplicate actors, and 5-state context audit', () => {
  // 1. Escaping / XSS safety
  const xss = '</Text><script>alert("xss")</script><img src=x onerror=1>&"'
  const escapedHtml = render(load('basic:workspace-run-diff'), {
    heading: 'Escaping check',
    changedCount: 1, unchangedCount: 1, missingCount: 0, showComparison: 1,
    diffSuffix: xss,
    comparisonRows: 'Model|Same|Same;Tools|' + xss + '|Changed'
  })
  assert.equal(escapedHtml.match(/<script\b/g).length, 1)
  assert(!escapedHtml.includes('<script>alert('))
  assert(allText(mountHtml(escapedHtml)).includes(xss))

  // 2. Zero-minute handoff preserves measured 0 min times while omitting undefined 0% share, ratio note, and empty bar
  const zeroHandoff = mountHtml(render(load('basic:workspace-handoff-delays'), {
    heading: 'Zero-minute automated handoff',
    waitSuffix: ' queue wait', totalSuffix: ' end-to-end',
    kDraft: 'Drafting', kQueue: 'Queue wait', kReview: 'Review', kConfirm: 'Confirm',
    draftMin: 0, queueMin: 0, reviewMin: 0, confirmMin: 0
  }))
  const zVis = visibleText(zeroHandoff)
  assert(zVis.includes('0 min queue wait') && zVis.includes('0 min end-to-end') && zVis.includes('Drafting 0 min') && zVis.includes('Queue wait 0 min'))
  assert(!zVis.includes('(0%)') && !zVis.includes('0 / 0 min'), 'Must omit undefined 0/0 share on all-zero handoff')
  const zShows = descendants(zeroHandoff).filter(n => n.className === 'show')
  assert.equal(zShows[0].hidden, true, 'Empty stacked bar hidden when total is 0 min')
  assert.equal(zShows[2].hidden, true, 'Ratio note hidden when total is 0 min')

  // 2b. Equal tiny positive handoff (1/60 + 1/60 + 0 + 0 min) -> exact 50% share and equal 180px rects
  const tinyHandoff = mountHtml(render(load('basic:workspace-handoff-delays'), {
    heading: 'Equal tiny handoff',
    waitSuffix: ' queue wait', totalSuffix: ' end-to-end',
    draftMin: 1 / 60, queueMin: 1 / 60, reviewMin: 0, confirmMin: 0
  }))
  assert(visibleText(tinyHandoff).includes('(50%) queue wait'))
  const tinyMeter = descendants(tinyHandoff).find(n => n.tag === 'svg' && n.attributes.viewBox === '0 0 360 24')
  assert.deepEqual(descendants(tinyMeter).filter(n => n.tag === 'rect').map(r => Math.round(Number(r.attributes.width))), [180, 180, 0, 0])

  // 3. Permission map long labels near 512-char boundary and 513-char rejection
  const longRow = 'Long-Workspace-Actor-Identifier-Alpha-Beta-Gamma|Requested-With-Detailed-Notes -> Granted-Narrow-Branch-Only|Status-Requires-Manual-Review-Before-Proceeding'
  assert.doesNotThrow(() => mountHtml(render(load('basic:workspace-permission-map'), {
    heading: 'Long label permission audit',
    showMatrix: 1,
    matrixRows: longRow + ';' + longRow
  })))
  assert.throws(() => compile(load('basic:workspace-permission-map'), {heading: 'x'.repeat(513)}), /Invalid parameter/)

  // 4. Duplicate actors disambiguation
  const dupActors = mountHtml(render(load('basic:workspace-workflow-hierarchy'), {
    heading: 'Duplicate actor disambiguation',
    showTopology: 1,
    topologyRows: 'Owner (Primary) → Release Lead (Coord)|Scope;Release Lead (Coord) → Reviewer Agent (A)|Assign first review;Release Lead (Coord) → Reviewer Agent (B)|Assign second review',
    showSequence: 1,
    handoffNodes: 'Owner|Release Lead|Reviewer Agent (A)|Reviewer Agent (B)',
    handoffEdges: '1>2:Scope;2>3:Assign draft;3>4:Second review;4>1:No receipt'
  }))
  assert(allText(dupActors).includes('Reviewer Agent (A)') && allText(dupActors).includes('Reviewer Agent (B)'))

  // 5. Conflicting rules, 5-state ambiguous evidence, and numeric appliedCount in context audit
  const conflict = mountHtml(render(load('basic:workspace-context-audit'), {
    heading: 'Conflicting rules and unknown load state',
    conflictCount: 1, unverifiedCount: 1, appliedCount: 0, showSources: 1,
    sourceRows: 'Org Policy (Org P1) · Loaded|Block send;Repo Guide (Repo P1) · Read|Auto send (tie);Shadow Copy (Dir P2) · Duplicate|Old copy;Task Brief (Task P1) · Unknown|No receipt;Stale Doc (Repo P3) · Available|Never loaded'
  }))
  const conflictText = visibleText(conflict)
  for (const state of ['Loaded', 'Read', 'Duplicate', 'Unknown', 'Available']) {
    assert(conflictText.includes(state), 'Missing evidence state: ' + state)
  }
  assert.throws(() => compile(load('basic:workspace-context-audit'), { appliedCount: '0 (unknown)' }), /Invalid parameter appliedCount/)
  const unkApplied = mountHtml(renderCompiled(compile(load('basic:workspace-context-audit'), { appliedCount: -1 }, false, translateAst)))
  assert(visibleText(unkApplied).includes('Verified applied Unknown'))
})

test('regression: workflow hierarchy gates topology, roles, lanes, diff and sequence independently without inventing roles or links', () => {
  const src = load('basic:workspace-workflow-hierarchy')

  // Removed hardcoded 4-role, coupled showDetails, and occluded Graph topology params must be rejected cleanly
  for (const legacy of ['ownerLabel', 'leadLabel', 'workerALabel', 'workerBLabel', 'hierarchyLabel', 'showDetails', 'topologyNodes', 'topologyEdges']) {
    assert.throws(() => compile(src, {[legacy]: legacy === 'showDetails' ? 1 : 'x'}), new RegExp('Unknown parameter ' + legacy))
  }
  // Invalid column count in topologyRows must fail compilation cleanly
  assert.throws(() => compile(src, {
    showTopology: 1,
    topologyRows: 'Owner|Worker|ExtraColumn'
  }), /Expected 2–2/)

  // 1. Empty report (EN and ZH): zero invented org chart, zero coordinator/workers, all 5 optional sections hidden
  for (const [lang, html] of [['EN', renderCompiled(compile(src, {}, false, translateAst))], ['ZH', render(src)]]) {
    const m = mountHtml(html)
    const vis = visibleText(m)
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true, `${lang} Topology links table hidden`)
    assert.equal(shows[1].hidden, true, `${lang} Roles table hidden`)
    assert.equal(shows[2].hidden, true, `${lang} Inline note hidden when empty`)
    assert.equal(shows[3].hidden, false, `${lang} Empty no-links box visible`)
    assert.equal(shows[5].hidden, true, `${lang} Lanes table hidden`)
    assert.equal(shows[6].hidden, true, `${lang} Diff comparison hidden`)
    assert.equal(shows[7].hidden, true, `${lang} Sequence fold hidden`)
    assert.equal(descendants(m).filter(n => n.className.includes('network')).length, 0, `${lang} Must not render hardcoded Network`)
    assert(!vis.includes('Coordinator') && !vis.includes('Worker A') && !vis.includes('Worker B') && !vis.includes('协调角色') && !vis.includes('执行角色'), `${lang} Default must not invent roles: ${vis}`)
    assert(vis.includes(lang === 'EN' ? 'no directed paths are listed' : '不列出汇报与审批路径'), `${lang} Must explain no links listed`)
  }

  // 2. Direct owner-to-worker report: ONLY 1 verified link, never adds coordinator or second worker
  {
    const m = mountHtml(renderCompiled(compile(src, {
      heading: 'Direct owner-to-worker workflow',
      gapBadge: 'Direct report verified',
      showTopology: 1,
      topologyLabel: 'Verified direct reporting link',
      topologyRows: 'Owner → Worker|Direct report and approval (policy doc)',
      showRoles: 1,
      rolesLabel: 'Observed direct roles',
      roleColumns: 'Role|Scope|Link evidence',
      roleRows: 'Owner|Approves and assigns|Verified direct link to Worker;Worker|Executes and reports directly|Verified direct report to Owner'
    }, false, translateAst)))
    const vis = visibleText(m)
    assert(vis.includes('Owner → Worker') && vis.includes('Direct report and approval (policy doc)'))
    assert(!vis.includes('Coordinator') && !vis.includes('Worker B') && !vis.includes('Release lead'))
    assert.equal(descendants(m).filter(n => n.tag === 'tbody')[0].children.length, 1, 'Exactly 1 verified link row')
  }

  // 3. Explicit split delegation & separate owner approval paths (including skip-rank Owner -> Worker) with zero occlusion
  {
    const m = mountHtml(renderCompiled(compile(src, {
      heading: 'Split delegation and approval',
      gapBadge: 'Approval separate from coordination',
      showTopology: 1,
      topologyLabel: 'Verified delegation and separate owner approval',
      topologyRows: 'Owner → Release lead|Delegate coordination;Owner → Approval gate|Hold owner approval;Release lead → Editor agent|Assign draft;Release lead → Publisher agent|Coordinate package;Approval gate → Publisher agent|Owner approval required;Owner → Publisher agent|Direct override approval'
    }, false, translateAst)))
    const vis = visibleText(m)
    assert(vis.includes('Owner → Release lead') && vis.includes('Owner → Approval gate') && vis.includes('Approval gate → Publisher agent') && vis.includes('Owner → Publisher agent'))
    assert.equal(descendants(m).filter(n => n.tag === 'tbody')[0].children.length, 6)
    const visibleSvgs = (function walkVis(n, out = []) {
      if (n.hidden) return out
      if (n.tag === 'svg' && n.attributes.role === 'img') out.push(n)
      for (const c of n.children || []) walkVis(c, out)
      return out
    })(m)
    assert.equal(visibleSvgs.length, 0, 'No occluding Graph SVG')
  }

  // 4. Roles supplied WITHOUT verified links (including inconsistent or single-role evidence): table only, NO paths or sequence
  {
    const m = mountHtml(renderCompiled(compile(src, {
      heading: 'Roles observed, links unverified',
      gapBadge: 'Links conflicting / unknown',
      showTopology: 0,
      showRoles: 1,
      rolesLabel: 'Observed roles and link conflicts',
      roleColumns: 'Role|Scope|Link evidence',
      roleRows: 'Owner|Stated approver|No verified handoff receipt;Build worker|Runs tests|Conflicting docs: link unverified;Audit bot|Reads logs|Unlinked (unknown)'
    }, false, translateAst)))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true, 'Topology paths table hidden')
    assert.equal(shows[1].hidden, false, 'Roles table visible')
    assert.equal(shows[2].hidden, false, 'No-links note visible')
    assert.equal(shows[5].hidden, true, 'Lanes hidden')
    assert.equal(shows[6].hidden, true, 'Diff hidden')
    assert.equal(shows[7].hidden, true, 'Sequence hidden')
    const vis = visibleText(m)
    assert(vis.includes('Conflicting docs: link unverified') && vis.includes('Unlinked (unknown)') && vis.includes('no directed paths are listed'))
  }

  // 5. Partial / disconnected evidence: 3 roles where only 2 have a verified link -> 1 verified link row, 3rd role unlinked in roles table
  {
    const m = mountHtml(renderCompiled(compile(src, {
      heading: 'Partial verified topology',
      gapBadge: '1 role unlinked',
      showTopology: 1,
      topologyLabel: 'Verified link with disconnected role preserved',
      topologyRows: 'Owner → Worker A|Direct report (verified)',
      showRoles: 1,
      roleColumns: 'Role|Scope|Link evidence',
      roleRows: 'Owner|Approves|Verified link to Worker A;Worker A|Builds|Verified direct report;Reviewer (unlinked)|Reviews|No verified reporting link (unknown)'
    }, false, translateAst)))
    assert.equal(descendants(m).filter(n => n.tag === 'tbody')[0].children.length, 1, 'Only the 1 verified link listed')
    assert.equal(descendants(m).filter(n => n.tag === 'tbody')[1].children.length, 3, 'All 3 roles preserved in roles table')
    assert(visibleText(m).includes('Reviewer (unlinked)') && visibleText(m).includes('No verified reporting link (unknown)'))
  }

  // 6. One-optional-section-at-a-time isolation: lanes-only, diff-only, lanes+diff WITHOUT sequence (zero placeholder sequence!)
  {
    const lanesDiff = mountHtml(renderCompiled(compile(src, {
      heading: 'Intent and diff without sequence',
      showLanes: 1,
      laneRows: 'Owner intent|Draft & check|Owner OK;Observed run|Drafted|No receipt',
      showDiff: 1,
      diffRows: 'Approval|Owner OK|No receipt'
    }, false, translateAst)))
    const shows = descendants(lanesDiff).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true, 'Topology hidden')
    assert.equal(shows[1].hidden, true, 'Roles hidden')
    assert.equal(shows[5].hidden, false, 'Lanes visible')
    assert.equal(shows[6].hidden, false, 'Diff visible')
    assert.equal(shows[7].hidden, true, 'Sequence MUST stay hidden when showSequence=0')
    const vis = visibleText(lanesDiff)
    assert(vis.includes('Owner intent') && vis.includes('Changed 1 / 1') && !vis.includes('Unspecified role A') && !vis.includes('Handoff and approval sequence'))

    const diffOnly = mountHtml(renderCompiled(compile(src, {
      heading: 'Diff only',
      showDiff: 1,
      diffRows: 'Send|Wait for OK|Sent directly'
    }, false, translateAst)))
    const dShows = descendants(diffOnly).filter(n => n.className === 'show')
    assert.equal(dShows[5].hidden, true, 'Lanes hidden when only showDiff=1')
    assert.equal(dShows[6].hidden, false, 'Diff visible when showDiff=1')
    assert.equal(dShows[7].hidden, true, 'Sequence hidden when only showDiff=1')
    assert(!visibleText(diffOnly).includes('Unspecified role A'))
  }
})

test('regression: automation timeline normalizes measured schedules to 1-second exclusive-end intervals across all lane orders and midnight boundaries', () => {
  const src = load('basic:workspace-automation-timeline')

  // 1. Fractional adjacent boundary (6.1 + 0.2 beside 6.3 + 0.5, plus 12 + 1) across ALL 6 lane orders in EN and ZH -> No overlap
  const jobs = [
    ['Job A', 6.1, 0.2],
    ['Job B', 6.3, 0.5],
    ['Job C', 12, 1]
  ]
  const perms = [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
  for (const [i, j, k] of perms) {
    const params = {
      heading: `Adjacent perm ${i}${j}${k}`,
      tzBadge: 'Base TZ UTC',
      jobALabel: jobs[i][0], jobAStart: jobs[i][1], jobADur: jobs[i][2],
      jobBLabel: jobs[j][0], jobBStart: jobs[j][1], jobBDur: jobs[j][2],
      jobCLabel: jobs[k][0], jobCStart: jobs[k][1], jobCDur: jobs[k][2]
    }
    const enM = mountHtml(renderCompiled(compile(src, params, false, translateAst)))
    const enVis = visibleText(enM)
    assert(enVis.includes('Measured lanes 3: No overlap'), `EN perm ${i}${j}${k} false overlap: ${enVis}`)
    assert(!enVis.includes('<0.01 h overlap'), `EN perm ${i}${j}${k} must not report <0.01 h overlap`)

    const zhM = mountHtml(render(src, params))
    const zhVis = visibleText(zhM)
    assert(zhVis.includes('实测轨道 3: 无重叠'), `ZH perm ${i}${j}${k} false overlap: ${zhVis}`)
    assert(!zhVis.includes('<0.01 小时 重叠'))

    if (i === 0 && j === 1 && k === 2) {
      const rects = descendants(enM).filter(n => n.tag === 'rect')
      const aRight = Number(rects[3].attributes.x) + Number(rects[3].attributes.width)
      const bLeft = Number(rects[5].attributes.x)
      assert(Math.abs(aRight - bLeft) < 1e-9, `Chart geometry must align exactly at boundary: aRight=${aRight} bLeft=${bLeft}`)
    }
  }

  // 2. One-second overlap, exact touching, and one-second gap (daytime AND across midnight) in EN and ZH
  const cases = [
    ['daytime 1s overlap', { jobAStart: 6.1, jobADur: 0.2 + 1 / 3600, jobBStart: 6.3, jobBDur: 0.5, jobCStart: 12, jobCDur: 1 }, true],
    ['daytime touching', { jobAStart: 6.1, jobADur: 0.2, jobBStart: 6.3, jobBDur: 0.5, jobCStart: 12, jobCDur: 1 }, false],
    ['daytime 1s gap', { jobAStart: 6.1, jobADur: 0.2 - 1 / 3600, jobBStart: 6.3, jobBDur: 0.5, jobCStart: 12, jobCDur: 1 }, false],
    ['third-hour touching', { jobAStart: 1 / 3, jobADur: 2 / 3, jobBStart: 1, jobBDur: 0.5, jobCStart: 12, jobCDur: 1 }, false],
    ['midnight 1s overlap', { jobAStart: 23, jobADur: 1 + 1 / 3600, jobBStart: 0, jobBDur: 1, jobCStart: 5, jobCDur: 1 }, true],
    ['midnight touching', { jobAStart: 23, jobADur: 1, jobBStart: 0, jobBDur: 1, jobCStart: 5, jobCDur: 1 }, false],
    ['midnight 1s gap', { jobAStart: 23, jobADur: 1 - 1 / 3600, jobBStart: 0, jobBDur: 1, jobCStart: 5, jobCDur: 1 }, false],
    ['23:59:59 2s wrap 1s overlap', { jobAStart: 86399 / 3600, jobADur: 2 / 3600, jobBStart: 0, jobBDur: 10 / 3600, jobCStart: 5, jobCDur: 1 }, true],
    ['23:59:59 1s touch 00:00:00', { jobAStart: 86399 / 3600, jobADur: 1 / 3600, jobBStart: 0, jobBDur: 10 / 3600, jobCStart: 5, jobCDur: 1 }, false],
    ['midnight 15s overlap', { jobAStart: 23, jobADur: 1 + 15 / 3600, jobBStart: 0, jobBDur: 1, jobCStart: 5, jobCDur: 1 }, true]
  ]
  for (const [label, params, expectOverlap] of cases) {
    const enVis = visibleText(mountHtml(renderCompiled(compile(src, { heading: label, ...params }, false, translateAst))))
    const zhVis = visibleText(mountHtml(render(src, { heading: label, ...params })))
    if (expectOverlap) {
      assert(enVis.includes('Measured lanes 3: <0.01 h overlap'), `${label} (EN) expected Measured lanes 3: <0.01 h overlap, got: ${enVis}`)
      assert(zhVis.includes('实测轨道 3: <0.01 小时 重叠'), `${label} (ZH) expected 实测轨道 3: <0.01 小时 重叠, got: ${zhVis}`)
    } else {
      assert(enVis.includes('Measured lanes 3: No overlap'), `${label} (EN) expected Measured lanes 3: No overlap, got: ${enVis}`)
      assert(zhVis.includes('实测轨道 3: 无重叠'), `${label} (ZH) expected 实测轨道 3: 无重叠, got: ${zhVis}`)
    }
  }

  // 3. Partial lanes: 2 measured lanes with 1s overlap + 1 unknown -> reports Measured lanes 2: <0.01 h overlap AND 1 / 3 Unknown
  {
    const m = mountHtml(renderCompiled(compile(src, {
      heading: 'Partial 1s collision',
      jobALabel: 'Archive', jobAStart: 23, jobADur: 1 + 1 / 3600,
      jobBLabel: 'Index', jobBStart: 0, jobBDur: 1,
      jobCLabel: 'Digest'
    }, false, translateAst)))
    const vis = visibleText(m)
    assert(vis.includes('Measured lanes 2: <0.01 h overlap') && vis.includes('1 / 3 Unknown') && vis.includes('Digest: Unknown'))
    assert.equal(descendants(m).filter(n => n.tag === 'rect' && n.attributes.width === '336').length, 2)
  }
})

test('supported CLI render path produces leak-free English with explicit caller params and native Chinese with defaults', t => {
  const scratch = mkdtempSync(join(tmpdir(), 'iui-ws-cli-lang-'))
  t.after(() => rmSync(scratch, { recursive: true, force: true }))
  const samples = loadDocumentedSamples()

  // Representative English CLI outputs (no sidebar locale transform) must have zero CJK leaks in visible DOM
  for (const id of ['workspace-workflow-hierarchy', 'workspace-run-diff', 'workspace-decision-backlog', 'workspace-automation-timeline', 'workspace-handoff-delays', 'workspace-context-audit']) {
    const out = execFileSync(process.execPath, [renderer], {
      input: JSON.stringify(samples[id]),
      encoding: 'utf8',
      env: { ...process.env, ORCA_CHAT_SCRATCH_DIR: scratch }
    }).trim()
    const file = out.match(/file="(ui-[a-f0-9-]+\.html)"/)?.[1]
    assert(file, 'CLI render failed for EN ' + id)
    const html = read(join(scratch, file))
    const vis = visibleText(mountHtml(html))
    assert.doesNotMatch(vis, /[\u3400-\u9fff]/, `CLI English output for ${id} leaked CJK: ${vis}`)
  }

  // Representative Chinese CLI output using defaults
  const zhOut = execFileSync(process.execPath, [renderer], {
    input: JSON.stringify({ use: 'workspace-decision-backlog', params: { waitingCount: 1, blockedCount: 0, oldestWait: '2小时', showDetails: 1, backlogRows: '确认发布范围|2小时 · 负责人 · 待决定|无已核实下游' } }),
    encoding: 'utf8',
    env: { ...process.env, ORCA_CHAT_SCRATCH_DIR: scratch }
  }).trim()
  const zhFile = zhOut.match(/file="(ui-[a-f0-9-]+\.html)"/)?.[1]
  assert(zhFile, 'CLI render failed for ZH decision backlog')
  const zhVis = visibleText(mountHtml(read(join(scratch, zhFile))))
  assert(zhVis.includes('1 项等待负责人') && zhVis.includes('确认发布范围') && !zhVis.includes('下游任务 A'))
})

test('regression (R8): workspace-checkup splits Understanding into uRowsA and uRowsB across 489-char sample, 517-char former failure, 511/512/513 boundaries, and dual long bilingual inputs', t => {
  const src = load('basic:workspace-checkup')
  assert.throws(() => compile(src, {uRows: 'A|B'}), /Unknown parameter uRows/)
  assert.throws(() => compile(src, {expandLabel: 'Expand'}), /Unknown parameter expandLabel/)

  // 1. Documented 489-char sample split cleanly across uRowsA (1-3) + uRowsB (4-6), plus exact 517-char former failure
  const sampleCheckup = loadDocumentedSamples()['workspace-checkup'].params
  const uRowsA489 = sampleCheckup.uRowsA
  const uRowsB489 = sampleCheckup.uRowsB
  assert.equal((uRowsA489 + ';' + uRowsB489).length, 489)
  const uRowsB517 = uRowsB489 + ' on the staging release path'
  assert.equal((uRowsA489 + ';' + uRowsB517).length, 517)

  const m517 = mountHtml(render(src, {
    heading: '517-char Understanding check',
    uRowsA: uRowsA489,
    uRowsB: uRowsB517
  }))
  const t517 = allText(m517)
  assert(t517.includes('Hierarchy') && t517.includes('on the staging release path'))

  // 2. Exact 511 / 512 / 513 length boundaries on BOTH uRowsA and uRowsB
  const pad = (prefix, len) => prefix + 'x'.repeat(len - prefix.length)
  for (const field of ['uRowsA', 'uRowsB']) {
    const p511 = pad('Row|', 511)
    const p512 = pad('Row|', 512)
    const p513 = pad('Row|', 513)
    assert.equal(p511.length, 511)
    assert.equal(p512.length, 512)
    assert.equal(p513.length, 513)
    assert.doesNotThrow(() => compile(src, {[field]: p511}), `${field} length 511 must compile`)
    assert.doesNotThrow(() => compile(src, {[field]: p512}), `${field} length 512 must compile`)
    assert.throws(() => compile(src, {[field]: p513}), /Invalid parameter/, `${field} length 513 must be rejected`)
  }

  // 3. Simultaneous long English text (>900 chars in BOTH Understanding and Optimization) + save/reopen + all 13 selectors
  const longUA = 'Hierarchy · Who actually owns each handoff and approval?|[Issue] Lead coordinates tasks across three worker sessions while final owner release receipt is still missing;Context · Which workspace rules reached the agent?|[Issue] Two conflicting guide rules and one duplicated skill rule remain unresolved;Dependencies · What breaks if a shared tool is removed?|[Unknown] Static manifest shows three links while dynamic script hooks remain unverified'
  const longUB = 'Permissions · Which agents can publish, deploy, or spend?|[Unknown] Read-only scope confirmed for two agents while publish and billing permissions stay unverified;Completion · What proof backs each done claim?|[Issue] Build and unit test receipts exist while target deploy readback and user confirmation remain pending;Run diff · What changed since the previous passing run?|[Issue] Tool version and instruction set changed while one baseline snapshot is missing on the staging release path'
  const longOA = 'Resources · Which apps use disk and RAM?|[Unknown] 58 GB shared cache counted once, 60 GB disk free, unassigned processes need review;Automation · What runs overnight?|[Issue] Two nightly jobs overlap by 1h across midnight in UTC;Work history · Where did hours go?|[Issue] 22% logged rework from spec drift while offline checks stay unlogged;Handoffs · Where did work wait?|[Issue] 45m queue wait before pickup, active review pending'
  const longOB = 'Cost & pools · What used my premium pool?|[Unknown] 24.80 USD billed on standard pool while premium pool export is missing;Decisions · What waits on owner approval?|[Issue] Three pending owner decisions block four unique downstream tasks without due dates;Cleanup · What deserves safe review?|[Unknown] 18 GB unique duplicate builds estimated while three old branches need git log checks'
  assert(longUA.length <= 512 && longUB.length <= 512 && (longUA + ';' + longUB).length > 800)
  assert(longOA.length <= 512 && longOB.length <= 512 && (longOA + ';' + longOB).length > 750)

  const scratch = mkdtempSync(join(tmpdir(), 'iui-ws-r8-checkup-'))
  t.after(() => rmSync(scratch, {recursive: true, force: true}))
  const enParams = {
    heading: 'Dual long bilingual checkup',
    scopeBadge: 'Read-only report · In-scope only, no actions',
    confirmedCount: 7, unverifiedCount: 6, clearCount: 0, waitingCount: 3,
    confirmedLabel: 'Confirmed issues', unverifiedLabel: 'Unknown', clearLabel: 'Clear', waitingLabel: 'Waiting on owner',
    sectionOptions: 'Understanding (6)|Optimization (7)',
    topicColumns: 'Topic & question|One-line outcome',
    uRowsA: longUA, uRowsB: longUB,
    uNamesA: 'Hierarchy|Context|Dependencies',
    uDetailsA: '[workflow-hierarchy] Issue: Confirm owner sign-off receipt.;[context-audit] Issue: Resolve two rule conflicts.;[dependency-map] Unknown: Check dynamic script calls.',
    uNamesB: 'Permissions|Completion|Run diff',
    uDetailsB: '[permission-map] Unknown: Verify publish scope.;[completion-evidence] Issue: Collect deploy and user receipts.;[run-diff] Issue: Compare tool diff on staging.',
    oRowsA: longOA, oRowsB: longOB,
    oNamesA: 'Resources|Automation|Work history|Handoffs',
    oDetailsA: '[resource-monitor] Unknown: Review unassigned RAM.;[automation-timeline] Issue: Stagger midnight overlap.;[work-history] Issue: Track rework separately.;[handoff-delays] Issue: Shorten pickup queue.',
    oNamesB: 'Cost & pools|Decisions|Cleanup',
    oDetailsB: '[cost-usage] Unknown: Export premium pool report.;[decision-backlog] Issue: Resolve oldest owner gate.;[cleanup] Unknown: Check old branch logs.'
  }
  // CLI EN render must have zero CJK leaks
  const out = execFileSync(process.execPath, [renderer], {
    input: JSON.stringify({use: 'workspace-checkup', params: enParams}),
    encoding: 'utf8',
    env: {...process.env, ORCA_CHAT_SCRATCH_DIR: scratch}
  }).trim()
  const file = out.match(/file="(ui-[a-f0-9-]+\.html)"/)?.[1]
  assert(file)
  const enHtml = read(join(scratch, file))
  const m = mountHtml(enHtml)
  assert.doesNotMatch(visibleText(m), /[\u3400-\u9fff]/, 'CLI EN checkup must have zero CJK leaks')
  const full = allText(m)
  assert(full.includes('staging release path') && full.includes('old branches need git log checks'))
  // Exercise every single one of the 13 topic selectors across both sections
  const folds = descendants(m).filter(n => n.tag === 'details')
  const checkTopic = (fold, groupBtn, name, marker) => {
    if (groupBtn) descendants(fold).find(b => b.tag === 'button' && b.textContent === groupBtn).click()
    descendants(fold).find(b => b.tag === 'button' && b.textContent === name).click()
    assert(visibleText(fold).includes(marker), `Selector ${name} failed to show ${marker}`)
  }
  checkTopic(folds[0], '1–3', 'Hierarchy', '[workflow-hierarchy]')
  checkTopic(folds[0], null, 'Context', '[context-audit]')
  checkTopic(folds[0], null, 'Dependencies', '[dependency-map]')
  checkTopic(folds[0], '4–6', 'Permissions', '[permission-map]')
  checkTopic(folds[0], null, 'Completion', '[completion-evidence]')
  checkTopic(folds[0], null, 'Run diff', '[run-diff]')
  descendants(m).find(b => b.tag === 'button' && b.textContent === 'Optimization (7)').click()
  checkTopic(folds[1], '1–4', 'Resources', '[resource-monitor]')
  checkTopic(folds[1], null, 'Automation', '[automation-timeline]')
  checkTopic(folds[1], null, 'Work history', '[work-history]')
  checkTopic(folds[1], null, 'Handoffs', '[handoff-delays]')
  checkTopic(folds[1], '5–7', 'Cost & pools', '[cost-usage]')
  checkTopic(folds[1], null, 'Decisions', '[decision-backlog]')
  checkTopic(folds[1], null, 'Cleanup', '[cleanup]')

  // 4. Simultaneous long Chinese Understanding + Optimization
  const zhM = mountHtml(render(src, {
    heading: '双分区较长中文工作区体检总览',
    uRowsA: '层级 · 谁真正负责各步审批与执行？|[问题] 负责人协调三名执行者但缺少最终批准回执;上下文 · 哪些工作区规则真实进入模型？|[问题] 发现两处冲突规则与一处重复说明尚待确认;依赖 · 删除共享工具会实际中断哪些流程？|[未知] 静态清单可见三处依赖但动态脚本调用未核实',
    uRowsB: '权限 · 哪些 Agent 具备发布、部署或计费权限？|[未知] 已确认只读范围但发布与账单权限缺乏直接配置回执;完成度 · 宣称完成背后有哪些直接证据？|[问题] 构建与单测已留痕但目标环境回读与用户验证仍缺失;差异 · 相比上次正常执行发生了什么变化？|[问题] 工具版本与指令集已变动且预发布链路缺少一项基线快照',
    oRowsA: '资源 · 哪些本机进程与目录占用磁盘和内存？|[未知] 共享缓存 58 GB 仅计一次、磁盘剩余 60 GB，另有未归属进程;排程 · 夜间定时任务是否存在跨午夜重叠？|[问题] 两项夜间任务在 UTC 跨午夜重叠 1 小时;工时 · 本周实测工时如何分布？|[问题] 返工占 22%，离线核对不并入分母;交接 · 任务流转卡在哪一步？|[问题] 评审接手前排队 45 分钟',
    oRowsB: '额度 · 高阶模型池与账单费用如何区分？|[未知] 标准池已出账 24.80 USD，高阶池缺少导出数据;待决 · 哪些事项在等待负责人拍板？|[问题] 3 项待决阻塞 4 个唯一任务;清理 · 哪些旧分支与构建产物值得核查？|[未知] 估算唯一磁盘 18 GB，旧分支需先核对提交历史'
  }))
  const zhAll = allText(zhM)
  assert(zhAll.includes('预发布链路缺少一项基线快照') && zhAll.includes('旧分支需先核对提交历史'))
})

test('regression (R8): workspace-dependency-map decouples verified links and impact tables across missing, 1-tool linkless, links-only, and full states', () => {
  const src = load('basic:workspace-dependency-map')

  // Removed positional/occluding Graph params must be rejected cleanly
  for (const legacy of ['showFocus', 'focusLabel', 'focusOptions', 'showGraph', 'graphLabel', 'nodes', 'edges']) {
    assert.throws(() => compile(src, {[legacy]: legacy.startsWith('show') ? 1 : 'x'}), new RegExp('Unknown parameter ' + legacy))
  }

  // 1. Default missing state (0/0): no placeholder links or impact table
  {
    const m = mountHtml(renderCompiled(compile(src, {}, false, translateAst)))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows.length, 2)
    assert.equal(shows[0].hidden, true, 'Links table hidden by default')
    assert.equal(shows[1].hidden, true, 'Impact table hidden by default')
    const vis = visibleText(m)
    assert(!vis.includes('Item A') && !vis.includes('Flow B'))
  }

  // 2. Single observed tool with ZERO / UNKNOWN downstream links (showImpact=1, showLinks=0)
  {
    const m = mountHtml(renderCompiled(compile(src, {
      heading: 'Single linkless tool inventory',
      uniqueCount: 1,
      sharedCount: 0,
      showImpact: 1,
      impactRows: 'formatter-cli · 0 verified uses|No verified downstream callers, dynamic hooks unverified'
    }, false, translateAst)))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true, 'Links table stays hidden when showLinks=0')
    assert.equal(shows[1].hidden, false, 'Real inventory row MUST be visible when showImpact=1')
    const headers = descendants(descendants(m).filter(n => n.tag === 'thead')[1]).filter(n => n.tag === 'th').map(h => h.textContent)
    assert.deepEqual(headers, ['Component & uses', 'If removed'])
    const vis = visibleText(m)
    assert(vis.includes('formatter-cli') && vis.includes('No verified downstream callers'))
    assert(!vis.includes('Item A') && !vis.includes('Flow B') && !vis.includes('→'), 'Zero placeholder paths allowed: ' + vis)
  }

  // 3. Links only (showLinks=1, showImpact=0)
  {
    const m = mountHtml(renderCompiled(compile(src, {
      heading: 'Verified links only',
      uniqueCount: 2,
      sharedCount: 0,
      showLinks: 1,
      linkRows: 'formatter-cli → build-step|Formats source (build config)'
    }, false, translateAst)))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, false)
    assert.equal(shows[1].hidden, true, 'Impact table must stay hidden when showImpact=0')
    const vis = visibleText(m)
    assert(vis.includes('formatter-cli → build-step') && vis.includes('Formats source'))
    assert(!vis.includes('Item A'))
  }

  // 4. Verified linked map (showLinks=1, showImpact=1) with text-based search filter
  {
    const m = mountHtml(render(src, {
      heading: 'Linked dependency map',
      uniqueCount: 3,
      sharedCount: 1,
      showLinks: 1,
      linkRows: 'Schema checker → Build worker|Checks input;Build worker → Release gate|Builds bundle;Schema checker → Release gate|Direct skip-rank check',
      showImpact: 1,
      impactRows: 'Schema checker · 2 uses|Blocks build & release;Build worker · 1 use|Blocks release;Release gate · 0 uses|Final step'
    }))
    const visibleSvgs = (function walkVis(n, out = []) {
      if (n.hidden) return out
      if (n.tag === 'svg' && n.attributes.role === 'img') out.push(n)
      for (const c of n.children || []) walkVis(c, out)
      return out
    })(m)
    assert.equal(visibleSvgs.length, 0, 'No occluding Graph SVG')
    const vis = visibleText(m)
    assert(vis.includes('Schema checker → Release gate') && vis.includes('Direct skip-rank check'))
  }

  // 5. Invalid column count in linkRows rejected cleanly
  assert.throws(() => compile(src, { heading: 'Bad link row', showLinks: 1, linkRows: 'A|B|C' }), /Expected 2–2/)
})

test('regression (R8): workspace-automation-timeline covers all 27 measured/absent/unknown lane arrangements in EN and ZH', () => {
  const src = load('basic:workspace-automation-timeline')
  const states = [
    { key: 'M', start: 2, dur: 1 },
    { key: 'A', start: -2, dur: -2 },
    { key: 'U', start: -1, dur: -1 }
  ]
  const names = ['Archive', 'Index', 'Digest']
  const seenZeroMeasured = {}

  for (const sA of states) {
    for (const sB of states) {
      for (const sC of states) {
        const combo = `${sA.key}${sB.key}${sC.key}`
        const params = {
          heading: `Timeline ${combo}`,
          jobALabel: names[0], jobAStart: sA.start, jobADur: sA.dur,
          jobBLabel: names[1], jobBStart: sB.start, jobBDur: sB.dur,
          jobCLabel: names[2], jobCStart: sC.start, jobCDur: sC.dur
        }
        const enM = mountHtml(renderCompiled(compile(src, params, false, translateAst)))
        const zhM = mountHtml(render(src, params))
        const enVis = visibleText(enM)
        const zhVis = visibleText(zhM)

        const list = [sA, sB, sC]
        const measuredCount = list.filter(s => s.key === 'M').length
        const unknownCount = list.filter(s => s.key === 'U').length

        // Check every absent and unknown named slot badge is explicitly rendered (EVEN when measuredCount === 0!)
        list.forEach((s, idx) => {
          const n = names[idx]
          if (s.key === 'A') {
            assert(enVis.includes(`${n}: Absent`), `${combo} EN missing "${n}: Absent": ${enVis}`)
            assert(zhVis.includes(`${n}: 无任务`), `${combo} ZH missing "${n}: 无任务": ${zhVis}`)
          } else if (s.key === 'U') {
            assert(enVis.includes(`${n}: Unknown`), `${combo} EN missing "${n}: Unknown": ${enVis}`)
            assert(zhVis.includes(`${n}: 未知`), `${combo} ZH missing "${n}: 未知": ${zhVis}`)
          } else {
            assert(!enVis.includes(`${n}: Absent`) && !enVis.includes(`${n}: Unknown`), `${combo} EN measured slot ${n} falsely marked non-measured`)
          }
        })

        // Diagram lane tracks count must equal measuredCount exactly
        const enTracks = descendants(enM).filter(n => n.tag === 'rect' && n.attributes.width === '336')
        assert.equal(enTracks.length, measuredCount, `${combo} expected ${measuredCount} visible tracks, got ${enTracks.length}`)
        assert.equal(descendants(enM).filter(n => n.className === 'show').some(n => !n.hidden && descendants(n).some(c => c.tag === 'svg')), measuredCount > 0, `${combo} diagram visibility mismatch`)

        if (unknownCount > 0) assert(enVis.includes(`${unknownCount} / 3 Unknown`), `${combo} EN missing unknown summary`)
        else assert(!enVis.includes('/ 3 Unknown'), `${combo} EN unexpected unknown summary`)
        // Zero-measured timelines show plain-language explanation ONCE (no duplicate Fold, no numeric sentinel codes or interval notation)
        if (measuredCount === 0) {
          seenZeroMeasured[combo] = enVis
          assert.equal(enVis.split('Overnight jobs wrap past midnight.').length - 1, 1, `${combo} EN repeated tzNote`)
          assert.equal(zhVis.split('跨午夜任务自动折返。').length - 1, 1, `${combo} ZH repeated tzNote`)
          assert(!enVis.includes('(-2)') && !enVis.includes('(-1)') && !enVis.includes('[start, end)'), `${combo} EN leaked technical codes: ${enVis}`)
          assert(!zhVis.includes('（-2）') && !zhVis.includes('（-1）') && !zhVis.includes('[起, 止)'), `${combo} ZH leaked technical codes: ${zhVis}`)
        }
      }
    }
  }

  // Zero-measured mixed arrangements MUST all be pairwise distinct
  const zeroKeys = ['AAU', 'AUA', 'UAA', 'AUU', 'UAU', 'UUA', 'AAA', 'UUU']
  assert.equal(zeroKeys.length, 8)
  for (let i = 0; i < zeroKeys.length; i++) {
    for (let j = i + 1; j < zeroKeys.length; j++) {
      assert.notEqual(seenZeroMeasured[zeroKeys[i]], seenZeroMeasured[zeroKeys[j]],
        `Zero-measured combos ${zeroKeys[i]} and ${zeroKeys[j]} collapsed to identical text`)
    }
  }
})

test('regression (R8): independent section flags across all mixed-evidence views prevent placeholder leakage', () => {
  // 1. workspace-context-audit: showSources vs showConflicts + legacy collisionRow rejected
  {
    const src = load('basic:workspace-context-audit')
    assert.throws(() => compile(src, {collisionRow: 1}), /Unknown parameter collisionRow/)
    const sOnly = mountHtml(renderCompiled(compile(src, {
      heading: 'Sources only', loadedCount: 2, conflictCount: 1,
      showSources: 1, sourceRows: 'Root guide|Loaded · 10 KB;Team rules|Loaded · 4 KB'
    }, false, translateAst)))
    const sVis = visibleText(sOnly)
    assert(sVis.includes('Root guide') && !sVis.includes('Rule A'))

    const cOnly = mountHtml(renderCompiled(compile(src, {
      heading: 'Conflicts only', conflictCount: 1,
      showConflicts: 1, collisionRows: 'Deploy rule|Global vs Repo|Repo overrides'
    }, false, translateAst)))
    const cVis = visibleText(cOnly)
    assert(cVis.includes('Deploy rule') && !cVis.includes('Source A'))

    // showConflicts=1 with conflictCount=0 must stay hidden
    const cZero = mountHtml(renderCompiled(compile(src, {
      heading: 'Zero conflicts', conflictCount: 0, showConflicts: 1
    }, false, translateAst)))
    assert(!visibleText(cZero).includes('Rule A'))
  }

  // 2. workspace-permission-map: showMatrix vs showChecklist + legacy highlightRow rejected
  {
    const src = load('basic:workspace-permission-map')
    assert.throws(() => compile(src, {highlightRow: 1}), /Unknown parameter highlightRow/)
    const mOnly = mountHtml(renderCompiled(compile(src, {
      heading: 'Matrix only', grantedCount: 1, restrictedCount: 0, unverifiedCount: 0,
      showMatrix: 1, matrixRows: 'Doc bot|Read -> Read|Confirmed read-only'
    }, false, translateAst)))
    const mShows = descendants(mOnly).filter(n => n.className === 'show')
    assert(visibleText(mOnly).includes('Doc bot') && mShows[1].hidden === false && mShows[2].hidden === true)

    const kOnly = mountHtml(renderCompiled(compile(src, {
      heading: 'Checklist only',
      showChecklist: 1, checkItems: 'Verify deploy token scope|Check billing alert cap'
    }, false, translateAst)))
    const kShows = descendants(kOnly).filter(n => n.className === 'show')
    assert(visibleText(kOnly).includes('Verify deploy token scope') && kShows[1].hidden === true && kShows[2].hidden === false && !visibleText(kOnly).includes('No inventory'))
  }

  // 3. workspace-completion-evidence: showEvidence vs showChecklist + legacy gapRow rejected
  {
    const src = load('basic:workspace-completion-evidence')
    assert.throws(() => compile(src, {gapRow: 1}), /Unknown parameter gapRow/)
    const eOnly = mountHtml(renderCompiled(compile(src, {
      heading: 'Evidence table only', stage1Verified: 1, stage2Verified: 0,
      showEvidence: 1, evidenceRows: 'Build|SHA verified|Verified'
    }, false, translateAst)))
    const eShows = descendants(eOnly).filter(n => n.className === 'show')
    assert(visibleText(eOnly).includes('SHA verified') && eShows[3].hidden === false && eShows[4].hidden === true)

    const sOnly = mountHtml(renderCompiled(compile(src, {
      heading: 'Checklist only', stage1Verified: 1, stage2Verified: 0, stage3Verified: 0, stage4Verified: 0,
      showChecklist: 1, remainingItems: 'Confirm target deploy checksum|Verify user screen'
    }, false, translateAst)))
    const sShows = descendants(sOnly).filter(n => n.className === 'show')
    assert(visibleText(sOnly).includes('Confirm target deploy checksum') && sShows[3].hidden === true && sShows[4].hidden === false)
  }

  // 4. workspace-run-diff: showComparison vs showMissing + (-1,-1,-1, showComparison=1) non-contradictory + legacy params rejected
  {
    const src = load('basic:workspace-run-diff')
    assert.throws(() => compile(src, {showDetails: 1}), /Unknown parameter showDetails/)
    assert.throws(() => compile(src, {runPairNote: 'x'}), /Unknown parameter runPairNote/)

    const cmpOnly = mountHtml(renderCompiled(compile(src, {
      heading: 'Comparison without counts',
      showComparison: 1,
      comparisonRows: 'Model|v1|v2'
    }, false, translateAst)))
    const cmpVis = visibleText(cmpOnly)
    assert(cmpVis.includes('Model') && cmpVis.includes('v2'))
    assert(!cmpVis.includes('No verified baseline') && !cmpVis.includes('All unknown'), 'showComparison=1 must not contradict itself with all-unknown note: ' + cmpVis)
    assert(!cmpVis.includes('Dimension A'))
  }

  // 5. workspace-cleanup: showCandidates vs showChecklist
  {
    const src = load('basic:workspace-cleanup')
    const invOnly = mountHtml(renderCompiled(compile(src, {
      heading: 'Inventory only', uniqueDiskGb: 4,
      showCandidates: 1, candidateRows: 'dist-old · 4 GB|Unused · 14d|Check tag first'
    }, false, translateAst)))
    const invShows = descendants(invOnly).filter(n => n.className === 'show')
    assert(visibleText(invOnly).includes('dist-old') && invShows[0].hidden === false && invShows[1].hidden === true)

    const chkOnly = mountHtml(renderCompiled(compile(src, {
      heading: 'Checklist only',
      showChecklist: 1, preserveItems: 'Confirm release tag exists|Check running terminals'
    }, false, translateAst)))
    const chkShows = descendants(chkOnly).filter(n => n.className === 'show')
    assert(visibleText(chkOnly).includes('Confirm release tag exists') && chkShows[0].hidden === true && chkShows[1].hidden === false && !visibleText(chkOnly).includes('Candidate A'))
  }

  // 6. workspace-decision-backlog: 3-column default header in EN and ZH + legacy Graph/Choice params rejected
  {
    const src = load('basic:workspace-decision-backlog')
    for (const legacy of ['showGraph', 'focusLabel', 'focusOptions', 'graphLabel', 'nodes', 'edges']) {
      assert.throws(() => compile(src, {[legacy]: legacy === 'showGraph' ? 1 : 'x'}), new RegExp('Unknown parameter ' + legacy))
    }
    const enM = mountHtml(renderCompiled(compile(src, {
      waitingCount: 1, blockedCount: 1, oldestWait: '2h', showDetails: 1,
      backlogRows: 'Approve patch|2h · Owner · Waiting|Deploy hotfix'
    }, false, translateAst)))
    const enHeaders = descendants(descendants(enM).filter(n => n.tag === 'thead')[1]).filter(n => n.tag === 'th').map(h => h.textContent)
    assert.deepEqual(enHeaders, ['Decision', 'Wait & status', 'Unlocks'])
  }
})

test('systematic (R8): missing-one-input-at-a-time partial sweep across all 14 workspace views stays honest and leak-free', () => {
  const partialCases = [
    ['workspace-checkup', { heading: 'Partial checkup', confirmedCount: 2, unverifiedCount: -1, clearCount: 1, waitingCount: -1 }],
    ['workspace-workflow-hierarchy', { heading: 'Partial hierarchy', showTopology: 1, topologyRows: 'Owner → Worker|Assign (verified)' }],
    ['workspace-context-audit', { heading: 'Partial audit', loadedCount: 4, unverifiedCount: -1, conflictCount: -1, showSources: 1, sourceRows: 'Guide|Loaded' }],
    ['workspace-dependency-map', { heading: 'Partial deps', uniqueCount: 2, sharedCount: -1, showImpact: 1, impactRows: 'cli-tool · Unknown|Not checked' }],
    ['workspace-permission-map', { heading: 'Partial perms', grantedCount: 1, restrictedCount: -1, unverifiedCount: 2 }],
    ['workspace-completion-evidence', { heading: 'Partial completion', stage1Verified: 1, stage2Verified: -1, stage3Verified: 0, stage4Verified: -1, showChecklist: 1, stage1: 'Build ok' }],
    ['workspace-run-diff', { heading: 'Partial diff', changedCount: 1, unchangedCount: -1, missingCount: -1, showComparison: 1, comparisonRows: 'Model|v1|v2' }],
    ['workspace-resource-monitor', { heading: 'Partial resources', otherGb: -1, reposGb: 12, cacheGb: 4, freeGb: 40, memUsedGb: -1, memTotalGb: 32, cpuPct: 18 }],
    ['workspace-automation-timeline', { heading: 'Partial timeline', jobALabel: 'Backup', jobAStart: -2, jobADur: -2, jobBLabel: 'Index', jobBStart: -1, jobBDur: -1, jobCLabel: 'Digest', jobCStart: -1, jobCDur: -1 }],
    ['workspace-work-history', { heading: 'Partial history', buildHours: 4, verifyHours: 1, reviewHours: -1, reworkHours: 1 }],
    ['workspace-handoff-delays', { heading: 'Partial handoff', draftMin: 10, queueMin: -1, reviewMin: 5, confirmMin: -1 }],
    ['workspace-cost-usage', { heading: 'Partial cost', chargeValue: '12.50 USD', poolPct: -1, unpricedValue: '1 session' }],
    ['workspace-decision-backlog', { heading: 'Partial backlog', waitingCount: -1, blockedCount: 2, oldestWait: 'Unknown', showDetails: 1, backlogRows: 'Confirm policy|Unknown · Owner · Waiting|2 tasks' }],
    ['workspace-cleanup', { heading: 'Partial cleanup', uniqueDiskGb: 5, sharedDiskGb: -1, idleRamGb: -1, uncertainCount: 1, showCandidates: 1, candidateRows: 'tmp-build · 5 GB|Unused|Check logs' }]
  ]
  assert.equal(partialCases.length, 14)
  for (const [id, params] of partialCases) {
    const html = renderCompiled(compile(load('basic:' + id), params, false, translateAst))
    const m = mountHtml(html)
    const vis = visibleText(m)
    assert(!/\bNaN\b/.test(vis) && !/\bundefined\b(?![\s,.;]*(?:and bars|shares))/.test(vis), `${id} rendered NaN/undefined: ${vis}`)
    assert(!vis.includes('Item A') && !vis.includes('Source A') && !vis.includes('Candidate A') && !vis.includes('Actor A'), `${id} leaked placeholder: ${vis}`)
    assert(vis.includes('Unknown') || id === 'workspace-workflow-hierarchy', `${id} must mark omitted metrics Unknown: ${vis}`)
  }
})

test('regression (R9): dependency-map, decision-backlog, and workflow-hierarchy preserve exact Source -> Target endpoints with zero edge occlusion and zero positional highlight mismatch', () => {
  const samples = loadDocumentedSamples()

  // 1. Documented dependency-map sample explicitly preserves Team rules -> Release flow and Validator -> Release flow with ZERO false Nightly report -> Release flow path and ZERO Graph SVGs
  {
    const m = mountHtml(render(load('basic:workspace-dependency-map'), samples['workspace-dependency-map'].params))
    assert.equal(descendants(m).filter(n => n.tag === 'svg' && n.attributes.role === 'img').length, 0)
    const vis = visibleText(m)
    assert(vis.includes('Team rules → Release flow') && vis.includes('Approval gate (workspace guide)'))
    assert(vis.includes('Validator → Release flow') && vis.includes('Pre-release check (release gate)'))
    assert(!vis.includes('Nightly report → Release flow'), 'Must never attribute Team rules edge to Nightly report')
  }

  // 2. Permuted Build-first vs Deploy-first + extra linkless row + duplicate labels in dependency-map: text filter matches ONLY intended rows and clearing restores all
  {
    const m = mountHtml(renderCompiled(compile(load('basic:workspace-dependency-map'), {
      heading: 'Permuted dependency order + linkless item',
      uniqueCount: 3, sharedCount: 1, impactedCount: 2,
      showLinks: 1,
      linkRows: 'Deploy → Prod (us-east)|Release push (deploy spec);Build → Deploy|Artifact handoff (CI);Validator (A) → Deploy|Schema check;Validator (B) → Deploy|Policy check',
      showImpact: 1,
      impactRows: 'Build · 1 use|Stops Deploy;Deploy · 1 use|Stops Prod;Lint (linkless) · 0 verified uses|No verified links;Validator (A) · 1 use|Skips schema;Validator (B) · 1 use|Skips policy'
    }, false, translateAst)))
    assert.equal(descendants(m).filter(n => n.classList.has('selected')).length, 0, 'No unsafe positional .selected state')
    const [linkFilter, impactFilter] = descendants(m).filter(n => n.tag === 'input' && n.type === 'search')
    const [linkBody, impactBody] = descendants(m).filter(n => n.tag === 'tbody')

    // Filtering Build in links shows ONLY Build -> Deploy; filtering Build in impact shows ONLY Build row
    linkFilter.value = 'Build'
    linkFilter.oninput()
    const visibleLinks = linkBody.children.filter(r => !r.hidden).map(r => allText(r))
    assert.equal(visibleLinks.length, 1)
    assert(visibleLinks[0].includes('Build → Deploy'))

    impactFilter.value = 'Build'
    impactFilter.oninput()
    const visibleImpacts = impactBody.children.filter(r => !r.hidden).map(r => allText(r))
    assert.equal(visibleImpacts.length, 1)
    assert(visibleImpacts[0].includes('Build · 1 use') && !visibleImpacts[0].includes('Deploy · 1 use'))

    // Filtering linkless item in impact finds ONLY Lint; filtering in links finds 0 rows without mis-highlighting Deploy
    impactFilter.value = 'Lint'
    impactFilter.oninput()
    assert.equal(impactBody.children.filter(r => !r.hidden).length, 1)
    linkFilter.value = 'Lint'
    linkFilter.oninput()
    assert.equal(linkBody.children.filter(r => !r.hidden).length, 0)

    // Duplicate-prefix disambiguation: Validator (A) vs Validator (B)
    impactFilter.value = 'Validator (B)'
    impactFilter.oninput()
    const valB = impactBody.children.filter(r => !r.hidden).map(r => allText(r))
    assert.equal(valB.length, 1)
    assert(valB[0].includes('Validator (B)') && !valB[0].includes('Validator (A)'))

    // Clearing filter returns to All rows
    linkFilter.value = ''; linkFilter.oninput()
    impactFilter.value = ''; impactFilter.oninput()
    assert.equal(linkBody.children.filter(r => !r.hidden).length, 4)
    assert.equal(impactBody.children.filter(r => !r.hidden).length, 5)
  }

  // 3. Permuted decision-backlog (Approve scope first in table, Approve notice first in links + linkless decision) + compact badge & no Graph min-width expansion
  {
    const m = mountHtml(renderCompiled(compile(load('basic:workspace-decision-backlog'), {
      heading: 'Permuted backlog + linkless decision',
      waitingCount: 3, blockedCount: 2, oldestWait: '1d',
      showLinks: 1,
      linkRows: 'Approve notice → Send notice|Allows send;Approve scope → Approve notice|Scope before notice;Approve scope → Send notice|Direct skip-rank gate',
      showDetails: 1,
      backlogRows: 'Approve scope|1d · Owner · Waiting|Approve notice, Send notice;Approve notice|2h · Owner · Waiting|Send notice;Confirm retention|4h · Owner · Waiting|None verified'
    }, false, translateAst)))
    assert.equal(descendants(m).filter(n => n.tag === 'svg' && n.attributes.role === 'img').length, 0, 'No wide/occluding Graph SVG')
    assert(visibleText(m).includes('Unlocks (1x): 2'))
    const [linkFilter, detailFilter] = descendants(m).filter(n => n.tag === 'input' && n.type === 'search')
    const [linkBody, detailBody] = descendants(m).filter(n => n.tag === 'tbody')
    linkFilter.value = 'Approve scope'
    linkFilter.oninput()
    assert.equal(linkBody.children.filter(r => !r.hidden).length, 2)
    detailFilter.value = 'Confirm retention'
    detailFilter.oninput()
    const retRows = detailBody.children.filter(r => !r.hidden).map(r => allText(r))
    assert.equal(retRows.length, 1)
    assert(retRows[0].includes('Confirm retention'))
    linkFilter.value = ''; linkFilter.oninput()
    detailFilter.value = ''; detailFilter.oninput()
    assert.equal(linkBody.children.filter(r => !r.hidden).length, 3)
    assert.equal(detailBody.children.filter(r => !r.hidden).length, 3)
  }
})

test('regression (R9): automation timeline renders accessible HH:MM text windows and durations in timeline-only mode (showSchedule=0) in EN and ZH', () => {
  const src = load('basic:workspace-automation-timeline')

  // 1. Daytime 3-job timeline-only (showSchedule=0) in EN and ZH
  {
    const params = {
      heading: 'Timeline-only accessible windows',
      jobALabel: 'Repo index', jobAStart: 1, jobADur: 2,
      jobBLabel: 'Dep audit', jobBStart: 2, jobBDur: 2,
      jobCLabel: 'Snap sync', jobCStart: 5, jobCDur: 1,
      showSchedule: 0
    }
    const enVis = visibleText(mountHtml(renderCompiled(compile(src, params, false, translateAst))))
    assert(enVis.includes('Repo index: 01:00–03:00 (2 h)'), 'EN missing Job A text window: ' + enVis)
    assert(enVis.includes('Dep audit: 02:00–04:00 (2 h)'), 'EN missing Job B text window: ' + enVis)
    assert(enVis.includes('Snap sync: 05:00–06:00 (1 h)'), 'EN missing Job C text window: ' + enVis)

    const zhVis = visibleText(mountHtml(render(src, params)))
    assert(zhVis.includes('Repo index: 01:00–03:00 (2 小时)'), 'ZH missing Job A text window: ' + zhVis)
    assert(zhVis.includes('Dep audit: 02:00–04:00 (2 小时)'), 'ZH missing Job B text window: ' + zhVis)
    assert(zhVis.includes('Snap sync: 05:00–06:00 (1 小时)'), 'ZH missing Job C text window: ' + zhVis)
  }

  // 2. Overnight wrap, exact 24:00 end, 0h measured idle, fractional minutes, and 1-second precision
  {
    const m = mountHtml(renderCompiled(compile(src, {
      heading: 'Boundary timing windows',
      jobALabel: 'Overnight', jobAStart: 23, jobADur: 2,
      jobBLabel: 'ExactEnd', jobBStart: 23, jobBDur: 1,
      jobCLabel: 'IdleZero', jobCStart: 6, jobCDur: 0,
      showSchedule: 0
    }, false, translateAst)))
    const vis = visibleText(m)
    assert(vis.includes('Overnight: 23:00–01:00 (2 h)'), 'Overnight window wrong: ' + vis)
    assert(vis.includes('ExactEnd: 23:00–24:00 (1 h)'), 'Exact 24:00 end wrong: ' + vis)
    assert(vis.includes('IdleZero: 06:00–06:00 (0 h)'), '0h idle window wrong: ' + vis)
  }
  {
    const m = mountHtml(renderCompiled(compile(src, {
      heading: 'Sub-minute and 1s precision windows',
      jobALabel: 'OneSecWrap', jobAStart: 23, jobADur: 1 + 1 / 3600,
      jobBLabel: 'TinyDur', jobBStart: 6.1, jobBDur: 1 / 3600,
      jobCLabel: 'AbsentSlot', jobCStart: -2, jobCDur: -2,
      showSchedule: 0
    }, false, translateAst)))
    const vis = visibleText(m)
    assert(vis.includes('OneSecWrap: 23:00–00:00:01 (1 h)'), '1s wrap window wrong: ' + vis)
    assert(vis.includes('TinyDur: 06:06–06:06:01 (<0.01 h)'), 'Tiny 1s duration wrong: ' + vis)
    assert(vis.includes('AbsentSlot: Absent'), 'Absent slot wrong: ' + vis)
  }
})
