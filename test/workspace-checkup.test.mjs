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

test('all 14 views update calculations, badges, and chart marks on a second materially different input', () => {
  const samples = loadDocumentedSamples()
  const alt = (id, overrides) => ({ ...samples[id].params, ...overrides })

  // 1. workspace-checkup: 2 confirmed + 3 unknown + 8 clear = 13, 1 waiting on owner
  {
    const m = mountHtml(render(load('basic:workspace-checkup'), alt('workspace-checkup', {
      heading: 'Staging workspace checkup',
      confirmedCount: 2,
      unverifiedCount: 3,
      clearCount: 8,
      waitingCount: 1,
      uRows: 'Hierarchy · Who owns steps?|[Clear] Owner approves every publish;Context · Rules loaded?|[Issue] 1 stale local override;Dependencies · Shared tools?|[Clear] No shared risk found;Permissions · Scopes?|[Unknown] Deploy token scope unverified;Completion · Proof?|[Clear] All 4 stages verified;Run diff · Changes?|[Clear] Identical to last green run',
      oRows: 'Resources · Disk & RAM?|[Clear] 210 GB free, 0 unassigned;Automation · Nightly?|[Clear] 0h overlap across jobs;Work history · Rework?|[Clear] 4% rework across 10 h;Handoffs · Delays?|[Clear] 5m queue wait (14%);Cost & pools · Usage?|[Unknown] 1 unbilled batch;Decisions · Waiting?|[Issue] 1 owner decision blocks 2 tasks;Cleanup · Unused?|[Unknown] 1 archive branch to verify'
    })))
    const txt = allText(m)
    assert(txt.includes('Confirmed issues: 2 + Unknowns: 3 + Clear: 8 = 13'))
    assert(txt.includes('Waiting on owner: 1'))
    assert(!txt.includes('190m queue wait'))
  }

  // 2. workspace-workflow-hierarchy: different roles, 1 of 3 differences
  {
    const m = mountHtml(render(load('basic:workspace-workflow-hierarchy'), alt('workspace-workflow-hierarchy', {
      heading: 'Docs release hierarchy',
      gapBadge: 'Verified chain',
      ownerLabel: 'Product owner',
      leadLabel: 'Docs coordinator',
      workerALabel: 'Writer bot',
      workerBLabel: 'Site deployer',
      handoffNodes: 'Product owner|Docs coordinator|Writer bot|Site deployer',
      handoffEdges: '1>2:Set scope;2>3:Assign docs;3>4:Hand off build;4>1:Request sign-off',
      diffRows: 'Draft|Writer bot|Writer bot;Checks|Lint pass|Lint pass;Approval|Owner sign-off|Pending receipt',
      takeaway: 'Only the final approval receipt is pending.'
    })))
    const txt = allText(m)
    assert(txt.includes('Product owner') && txt.includes('Docs coordinator') && txt.includes('Changed 1 / 3'))
    assert(!txt.includes('Publisher agent'))
  }

  // 3. workspace-context-audit: 0 conflicts, 3 unknown
  {
    const m = mountHtml(render(load('basic:workspace-context-audit'), alt('workspace-context-audit', {
      heading: 'Clean repo context audit',
      conflictCount: 0,
      unverifiedCount: 3,
      availableCount: 6,
      loadedCount: 2,
      readCount: 2,
      appliedCount: '2 verified',
      sourceRows: 'Root guide (Repo P1) · Applied|Followed in output;CI guide (Repo P2) · Applied|Followed in output;Legacy guide (Dir P3) · Unknown|No trace'
    })))
    const txt = allText(m)
    assert(txt.includes('0 conflicting rules') && txt.includes('3 unknown evidence') && txt.includes('2 verified'))
    assert(!txt.includes('2 conflicting rules'))
  }

  // 4. workspace-dependency-map: 5 unique, 1 shared -> 4 dedicated computed
  {
    const m = mountHtml(render(load('basic:workspace-dependency-map'), alt('workspace-dependency-map', {
      heading: 'Minimal pipeline deps',
      focusOptions: 'Linter|Signer|Builder|Deploy',
      nodes: 'Linter|Signer|Builder|Deploy',
      edges: '1>3:Lint;2>4:Sign;3>4:Artifact',
      uniqueCount: 5,
      sharedCount: 1,
      impactedCount: 2,
      impactRows: 'Linter (Tool)|1 · Dedicated|Builder skips lint;Signer (Tool)|1 · Dedicated|Deploy unsigned;Builder (Agent)|1 · Shared(1x)|No artifact;Deploy (Flow)|0 · Leaf|No release'
    })))
    const txt = allText(m)
    assert(txt.includes('Unique deps 5') && txt.includes('Shared (1x) 1') && txt.includes('Dedicated 4') && txt.includes('Affected flows 2'))
  }

  // 5. workspace-permission-map: 5 granted + 1 restricted + 0 unknown = 6 audited
  {
    const m = mountHtml(render(load('basic:workspace-permission-map'), alt('workspace-permission-map', {
      heading: 'Locked-down sandbox permissions',
      grantedCount: 5,
      restrictedCount: 1,
      unverifiedCount: 0,
      matrixRows: 'Reader · Read|Docs -> Docs|Granted;Builder · Write|Branch -> Branch|Granted;Tester · Read|Fixtures -> Fixtures|Granted;Linter · Read|Src -> Src|Granted;Packager · Write|Dist -> Dist|Granted;Deployer · Publish|Prod -> None|Denied'
    })))
    const txt = allText(m)
    assert(txt.includes('Audited actions 6') && txt.includes('0 unknown'))
    assert(!txt.includes('2 unknown'))
  }

  // 6. workspace-completion-evidence: 4 of 4 verified flips badge to completeBadge and 100%
  {
    const m = mountHtml(render(load('basic:workspace-completion-evidence'), alt('workspace-completion-evidence', {
      heading: 'Verified mobile release',
      verifiedSteps: 4,
      stage4: 'User confirmation · Opened on phone and verified',
      evidenceRows: 'Build · Package|Matched|Verified;Tests · Suite|Green|Verified;Deploy · Prod|Healthy|Verified;User · Phone|Opened at 14:05|Verified',
      takeaway: 'All four stages have recorded proof.'
    })))
    const txt = allText(m)
    assert(txt.includes('All 4 stages verified') && txt.includes('4 / 4 verified') && txt.includes('100%'))
    assert(!txt.includes('Live user proof missing'))
  }

  // 7. workspace-run-diff: 6 checked, 1 changed, 2 missing -> 3 unchanged computed
  {
    const m = mountHtml(render(load('basic:workspace-run-diff'), alt('workspace-run-diff', {
      heading: 'Nightly build diff',
      checkedCount: 6,
      changedCount: 1,
      missingCount: 2,
      comparisonRows: 'Model|Same|Same;Instructions|Same|Same;Tools|v1|v2;Input|Same|Same'
    })))
    const txt = allText(m)
    assert(txt.includes('1 diffs · Cause uninferred') && txt.includes('Unchanged 3') && txt.includes('Missing snapshots 2') && txt.includes('Changed 1 / 4'))
  }

  // 8. workspace-resource-monitor: 100 + 40 + 10 + 50 = 200 GB total, SVG rects scale to 50%/20%/5%/25%
  {
    const m = mountHtml(render(load('basic:workspace-resource-monitor'), alt('workspace-resource-monitor', {
      heading: 'Compact laptop resources',
      otherGb: 100,
      reposGb: 40,
      cacheGb: 10,
      freeGb: 50,
      memUsedGb: 8,
      memTotalGb: 16,
      cpuPct: 12,
      growthBadge: '+2 GB in 7d'
    })))
    const txt = allText(m)
    assert(txt.includes('50 GB free') && txt.includes('Total disk 200 GB') && txt.includes('50%'))
    const rects = descendants(m).filter(n => n.tag === 'rect')
    assert.deepEqual(rects.map(r => Number(r.attributes.width)), [180, 72, 18, 90])
  }

  // 9. workspace-automation-timeline: non-overlapping jobs -> "No overlap" badge
  {
    const m = mountHtml(render(load('basic:workspace-automation-timeline'), alt('workspace-automation-timeline', {
      heading: 'Staggered nightly schedule',
      jobALabel: 'Backup',
      jobAStart: 0,
      jobADur: 2,
      jobBLabel: 'Index',
      jobBStart: 3,
      jobBDur: 2,
      jobCLabel: 'Digest',
      jobCStart: 6,
      jobCDur: 1
    })))
    const txt = allText(m)
    assert(txt.includes('No overlap') && txt.includes('Backup') && txt.includes('Digest'))
    assert(!txt.includes('1 h overlap'))
  }

  // 10. workspace-work-history: 4 + 3 + 2 + 1 = 10 h, 10% rework computed
  {
    const m = mountHtml(render(load('basic:workspace-work-history'), alt('workspace-work-history', {
      heading: 'Sprint 14 work history',
      totalHours: 10,
      buildHours: 4,
      verifyHours: 3,
      reviewHours: 2,
      reworkHours: 1,
      coveragePct: 90
    })))
    const txt = allText(m)
    assert(txt.includes('10% rework') && txt.includes('Logged time 10 h') && txt.includes('Rework share 10%'))
    assert(!txt.includes('22% rework'))
  }

  // 11. workspace-handoff-delays: 20 + 10 + 15 + 5 = 50 min, 20% queue wait, SVG rect widths proportional
  {
    const m = mountHtml(render(load('basic:workspace-handoff-delays'), alt('workspace-handoff-delays', {
      heading: 'Fast review handoff',
      draftMin: 20,
      queueMin: 10,
      reviewMin: 15,
      confirmMin: 5,
      takeaway: 'Active work (35 min) dominates queue wait (10 min).'
    })))
    const txt = allText(m)
    assert(txt.includes('10 min (20%) queue wait') && txt.includes('50 min end-to-end'))
    assert(!txt.includes('190 min'))
    const meter = descendants(m).find(n => n.tag === 'svg' && n.attributes.viewBox === '0 0 360 24')
    const rects = descendants(meter).filter(n => n.tag === 'rect')
    assert.deepEqual(rects.map(r => Number(r.attributes.width)), [144, 72, 108, 36])
  }

  // 12. workspace-cost-usage: poolPct 28% updates badge and bar
  {
    const m = mountHtml(render(load('basic:workspace-cost-usage'), alt('workspace-cost-usage', {
      heading: 'Light week model usage',
      poolPct: 28,
      chargeValue: '4.10 USD',
      estimateValue: '~0.90 USD',
      unpricedValue: '0 sessions'
    })))
    const txt = allText(m)
    assert(txt.includes('Premium pool 28%') && txt.includes('4.10 USD') && txt.includes('28%'))
    assert(!txt.includes('74%'))
  }

  // 13. workspace-decision-backlog: 1 waiting unlocks 2 unique tasks
  {
    const m = mountHtml(render(load('basic:workspace-decision-backlog'), alt('workspace-decision-backlog', {
      heading: 'Single release decision',
      waitingCount: 1,
      blockedCount: 2,
      oldestWait: '3h',
      focusOptions: 'Approve tag|Verify notes',
      nodes: 'Approve tag|Verify notes|Publish zip|Post changelog',
      edges: '1>3:Allows zip;1>4:Allows notes',
      backlogRows: 'Approve tag|3h · Owner|Publish zip, changelog|Waiting'
    })))
    const txt = allText(m)
    assert(txt.includes('1 waiting on owner') && txt.includes('Unlocks unique tasks: 2') && txt.includes('3h'))
    assert(!txt.includes('3 waiting on owner'))
  }

  // 14. workspace-cleanup: 6.5 GB disk, 20 GB shared, 0.8 GB RAM, 1 uncertain
  {
    const m = mountHtml(render(load('basic:workspace-cleanup'), alt('workspace-cleanup', {
      heading: 'Monthly cleanup review',
      uniqueDiskGb: 6.5,
      sharedDiskGb: 20,
      idleRamGb: 0.8,
      uncertainCount: 1
    })))
    const txt = allText(m)
    assert(txt.includes('~6.5 GB unique disk est.') && txt.includes('20 GB') && txt.includes('0.8 GB') && txt.includes('Uncertain items 1'))
    assert(!txt.includes('~18 GB'))
  }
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
    heading: 'Missing handoff timestamps',
    draftMin: 0, queueMin: 0, reviewMin: 0, confirmMin: 0,
    eventRows: 'Unknown|No pickup receipt|Unknown|Unknown'
  })
  const zeroHandoffMain = mountHtml(zeroHandoff)
  const meterSvg = descendants(zeroHandoffMain).find(n => n.tag === 'svg' && n.attributes.viewBox === '0 0 360 24')
  assert(meterSvg, 'Missing handoff meter SVG')
  for (const rect of descendants(meterSvg).filter(n => n.tag === 'rect')) {
    assert.equal(rect.attributes.width, '0')
    assert.notEqual(rect.attributes.x, 'NaN')
  }

  // Zero verified steps on completion evidence
  const zeroDone = mountHtml(render(load('basic:workspace-completion-evidence'), {
    heading: 'Unverified deliverable',
    verifiedSteps: 0,
    evidenceRows: 'Build · Package|Unknown|Unknown;Tests · Suite|Not run|Missing;Deploy · Env|Not deployed|Missing;User · Try|Not run|Missing'
  }))
  assert.match(allText(zeroDone), /0 \/ 4/)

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
