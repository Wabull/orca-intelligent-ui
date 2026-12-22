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
      assert(rendered.includes('3 charted lanes: 1 h overlap'), 'Automation overlap badge must preserve 3-lane scope')
    }
    if (sample.use === 'workspace-decision-backlog') {
      assert(rendered.includes('Unlocks unique tasks: 4'), 'Blocked downstream tasks must not double-count shared targets')
      assert(rendered.includes('node and table row') && !rendered.includes('downstream edges'),
        'Decision backlog highlighting wording must match actual node + row behavior')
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

  // Guide prose for decision backlog must also accurately describe node + table row highlighting (not downstream edges)
  const optGuide = read('intelligent-ui/references/workspace-checkup/optimization.md')
  assert(!optGuide.includes('downstream edges'), 'optimization.md must not claim selection highlights downstream edges')
  assert(optGuide.includes('node and table row'), 'optimization.md must state selection highlights node and table row')
})

test('adversarial: deliberate sample-value collisions never leak fictional billing rows or handoff receipts', () => {
  // 1. Cost usage collision: measured 74% + confirmed 24.80 USD without showUsage or usageRows (EN + ZH)
  for (const [label, params] of [
    ['EN 74% collision', {
      heading: 'Real billing snapshot',
      poolBadgePrefix: 'Premium pool ',
      poolMissingBadge: 'Premium pool: Unknown',
      unpricedBadge: 'No unpriced rows',
      chargeLabel: 'Confirmed charges',
      chargeValue: '24.80 USD',
      estimateLabel: 'Unbilled estimate',
      estimateValue: 'Unknown',
      poolLabel: 'Premium allowance used',
      poolPct: 74,
      poolMissingText: 'Unknown',
      unpricedLabel: 'Unpriced or unknown',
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
      assert(!payload.includes(leak), `${label} leaked fictional billing data in payload: ${leak}`)
    }
    const m = mountHtml(html)
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, false, `${label}: 74% allowance Band must be visible`)
    assert.equal(shows[1].hidden, true, `${label}: missing-pool box must be hidden`)
    assert.equal(shows[2].hidden, true, `${label}: usage table must remain hidden when showUsage is not set`)
    const vis = visibleText(m)
    assert(vis.includes('74%') && vis.includes('24.80 USD'))
  }

  // 2. Malformed partial cost call: showUsage=1 without usageRows still shows neutral Unknown, never fictional rows
  {
    const html = render(load('basic:workspace-cost-usage'), {
      heading: 'Partial cost call with flag only',
      poolPct: 74,
      chargeValue: '24.80 USD',
      showUsage: 1
    })
    const payload = html.replace(/<style>[\s\S]*?<\/style>/, '')
    assert(!payload.includes('18.40 USD') && !payload.includes('42%') && !payload.includes('32%'))
  }

  // 3. Handoff delays collision: measured 8 / 190 / 12 / 6 without showEvents or eventRows (EN + ZH)
  for (const [label, params] of [
    ['EN 8/190/12/6 collision', {
      heading: 'Real handoff durations',
      waitSuffix: ' queue wait',
      totalSuffix: ' end-to-end',
      missingText: 'Unknown',
      draftMin: 8,
      queueMin: 190,
      reviewMin: 12,
      confirmMin: 6,
      kDraft: 'Drafting effort',
      kQueue: 'Queue wait (to pickup)',
      kReview: 'Active review',
      kConfirm: 'Confirmation'
    }],
    ['ZH 8/190/12/6 collision', {
      heading: '真实交接耗时',
      draftMin: 8,
      queueMin: 190,
      reviewMin: 12,
      confirmMin: 6
    }]
  ]) {
    const html = render(load('basic:workspace-handoff-delays'), params)
    for (const leak of ['09:00', '09:08', '12:18', '12:30', '12:36', 'Reviewer took ownership', '评审者接手']) {
      assert(!html.includes(leak), `${label} leaked fictional handoff event data in HTML: ${leak}`)
    }
    const m = mountHtml(html)
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, false, `${label}: stacked bar visible when all 4 durations are known`)
    assert.equal(shows[1].hidden, true, `${label}: pending box hidden`)
    assert.equal(shows[2].hidden, false, `${label}: ratio note visible`)
    assert.equal(shows[3].hidden, true, `${label}: event table & sequence hidden when showEvents is not set`)
    const vis = visibleText(m)
    assert(vis.includes('190 min (88%)') && vis.includes('216 min'))
  }
})

test('adversarial: resource monitor handles omitted system disk, real zeros, and malformed values without inventing total capacity', () => {
  // 1. Omitted system disk (otherGb left at -1), known repos=92, cache=58, free=60, missing breakdown
  for (const [label, params, mustHave] of [
    ['EN omitted system disk', {
      heading: 'Scoped disk telemetry',
      freeSuffix: ' free',
      growthBadge: 'Trend unknown',
      missingText: 'Unknown',
      reposGb: 92,
      cacheGb: 58,
      freeGb: 60,
      totalLabel: 'Total disk',
      kOther: 'System & other',
      kRepos: 'Repositories',
      kCache: 'Shared cache (1x)',
      kFree: 'Free space',
      memLabel: 'Memory in use',
      cpuLabel: 'CPU average (last 15 min)',
      partialDiskNote: 'One or more disk partitions are unmeasured, so total disk capacity and the stacked bar stay unknown.'
    }, ['60 GB free', 'Total disk Unknown', 'Repositories 92 GB', 'Shared cache (1x) 58 GB', 'Free space 60 GB', 'System & other: Unknown', 'Memory in use: Unknown', 'CPU average (last 15 min): Unknown']],
    ['ZH omitted system disk', {
      heading: '局部磁盘实测',
      reposGb: 92,
      cacheGb: 58,
      freeGb: 60
    }, ['60 GB 剩余', '磁盘总计 未知', '代码仓库 92 GB', '共享缓存（计 1 次） 58 GB', '剩余空间 60 GB', '系统与其他: 未知', '内存占用: 未知', 'CPU 均值（近 15 分钟）: 未知']]
  ]) {
    const html = render(load('basic:workspace-resource-monitor'), params)
    assert(!html.includes('290') && !html.includes('500 GB') && !html.includes('210 GB') && !html.includes('6.2 GB'),
      `${label} invented system disk, partial sum as total, or sample breakdown`)
    const m = mountHtml(html)
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true, `${label}: stacked disk Diagram must be hidden when any partition is missing`)
    assert.equal(shows[1].hidden, false, `${label}: partialDiskNote must be visible`)
    assert.equal(shows[2].hidden, true, `${label}: mem Band must be hidden when unmeasured`)
    assert.equal(shows[3].hidden, false, `${label}: mem Unknown note visible`)
    assert.equal(shows[4].hidden, true, `${label}: cpu Band must be hidden when unmeasured`)
    assert.equal(shows[5].hidden, false, `${label}: cpu Unknown note visible`)
    assert.equal(shows[6].hidden, true, `${label}: breakdown table hidden when showBreakdown is not set`)
    const vis = visibleText(m)
    for (const s of mustHave) assert(vis.includes(s), `${label} missing "${s}" in "${vis}"`)
  }

  // 2. Measured real zero across all partitions + memory + CPU
  {
    const m = mountHtml(render(load('basic:workspace-resource-monitor'), {
      heading: 'Measured zero disk & compute',
      freeSuffix: ' free',
      missingText: 'Unknown',
      otherGb: 0,
      reposGb: 0,
      cacheGb: 0,
      freeGb: 0,
      memUsedGb: 0,
      memTotalGb: 16,
      cpuPct: 0,
      totalLabel: 'Total disk',
      kOther: 'System & other',
      kRepos: 'Repositories',
      kCache: 'Shared cache (1x)',
      kFree: 'Free space',
      memLabel: 'Memory in use',
      cpuLabel: 'CPU average (last 15 min)'
    }))
    const vis = visibleText(m)
    assert(vis.includes('Total disk 0 GB') && vis.includes('System & other: 0 GB'))
    assert(vis.includes('Memory in use: 0 / 16 GB (0%)'))
    assert(!vis.includes('NaN') && !vis.includes('Total disk Unknown'))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true, 'Empty 0 GB total hides blank stacked bar cleanly')
    assert.equal(shows[1].hidden, true, 'Partial disk warning stays hidden when all 4 partitions are measured')
    assert.equal(shows[2].hidden, false, 'Valid 0 / 16 GB memory Band visible')
    assert.equal(shows[4].hidden, false, 'Valid 0% CPU Band visible')
  }

  // 3. Malformed inputs (memUsedGb > memTotalGb, memTotalGb === 0, cpuPct > 100, negative partition) stay Unknown
  {
    const m = mountHtml(render(load('basic:workspace-resource-monitor'), {
      heading: 'Malformed telemetry',
      missingText: 'Unknown',
      otherGb: -10,
      reposGb: 20,
      cacheGb: 5,
      freeGb: 10,
      memUsedGb: 40,
      memTotalGb: 32,
      cpuPct: 140,
      totalLabel: 'Total disk',
      memLabel: 'Memory in use',
      cpuLabel: 'CPU average'
    }))
    const vis = visibleText(m)
    assert(vis.includes('Total disk Unknown') && vis.includes('Memory in use: Unknown') && vis.includes('CPU average: Unknown'))
    assert(!vis.includes('140%') && !vis.includes('100%') && !vis.includes('40 / 32'))
  }
})

test('adversarial: work history divides by unrounded raw sum (1/60 + 1/60 -> 50%/50%) and handles unknown/malformed inputs', () => {
  assert.throws(() => compile(load('basic:workspace-work-history'), {totalHours: 24}), /Unknown parameter totalHours/)

  // 1. Exact 1/60 h + 1/60 h -> 50% and 50% (NOT 55.6% / 55.6% = 111.2%)
  for (const [label, params] of [
    ['EN 1/60 + 1/60', {
      heading: 'Two one-minute activities',
      periodBadge: 'Period: Today',
      reworkSuffix: ' rework',
      missingText: 'Unknown',
      buildHours: 1 / 60,
      verifyHours: 1 / 60,
      reviewHours: 0,
      reworkHours: 0,
      coveragePct: 100,
      totalLabel: 'Logged time',
      coverageLabel: 'First-pass coverage',
      reworkMetricLabel: 'Rework time',
      reworkShareLabel: 'Rework share',
      buildLabel: 'Implementation',
      verifyLabel: 'Testing & verification',
      reviewLabel: 'Review & alignment',
      reworkLabel: 'Rework & retries'
    }],
    ['ZH 1/60 + 1/60', {
      heading: '两项一分钟活动',
      buildHours: 1 / 60,
      verifyHours: 1 / 60,
      reviewHours: 0,
      reworkHours: 0,
      coveragePct: 100
    }]
  ]) {
    const m = mountHtml(render(load('basic:workspace-work-history'), params))
    const vis = visibleText(m)
    assert(vis.includes('0.03 h'), `${label}: display total should round to 0.03 h`)
    assert(vis.includes('50%'), `${label}: equal 1-minute shares must be 50%`)
    assert(!vis.includes('55.6%'), `${label}: must never divide by rounded 0.03 h display total`)
    const bandOutputs = descendants(m).filter(n => n.className === 'band').map(b => allText(b))
    assert.equal(bandOutputs.length, 4)
    assert(bandOutputs[0].includes('50%') && bandOutputs[1].includes('50%') && bandOutputs[2].includes('0%') && bandOutputs[3].includes('0%'))
  }

  // 2. 1/60 h build + 1/60 h rework -> reworkPct badge & share are exact 50% (not 56%)
  {
    const m = mountHtml(render(load('basic:workspace-work-history'), {
      heading: 'One-minute build and rework',
      reworkSuffix: ' rework',
      buildHours: 1 / 60,
      verifyHours: 0,
      reviewHours: 0,
      reworkHours: 1 / 60
    }))
    const vis = visibleText(m)
    assert(vis.includes('50% rework') && !vis.includes('56%') && !vis.includes('55.6%'))
  }

  // 3. Zero logged hours -> 0 h, 0%, no NaN or dash
  {
    const m = mountHtml(render(load('basic:workspace-work-history'), {
      heading: 'Zero logged hours',
      buildHours: 0,
      verifyHours: 0,
      reviewHours: 0,
      reworkHours: 0,
      coveragePct: 0
    }))
    const vis = visibleText(m)
    assert(vis.includes('0 h') && vis.includes('0%'))
    assert(!vis.includes('NaN') && !vis.includes('—'))
  }

  // 4. Partial hours or out-of-range coverage (> 100) -> Unknown and bars hidden
  {
    const m = mountHtml(render(load('basic:workspace-work-history'), {
      heading: 'Partial activity telemetry',
      missingText: 'Unknown',
      buildHours: 4,
      reworkHours: 1,
      coveragePct: 120,
      totalLabel: 'Logged time',
      coverageLabel: 'First-pass coverage',
      reworkMetricLabel: 'Rework time',
      reworkShareLabel: 'Rework share'
    }))
    const vis = visibleText(m)
    assert(vis.includes('Logged time Unknown') && vis.includes('First-pass coverage Unknown') && vis.includes('Rework time 1 h') && vis.includes('Rework share Unknown'))
    assert(!vis.includes('120%'))
    const shows = descendants(m).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true, 'Activity percentage Bands must be hidden when any activity hour is unmeasured')
  }
})

test('adversarial: workspace checkup restores per-topic selector with stable IDs, long bilingual inputs, and reopen persistence', t => {
  // Generic 512-char Param guard stays intact on every bounded portion
  assert.throws(() => compile(load('basic:workspace-checkup'), {oRowsA: 'x'.repeat(513)}), /Invalid parameter oRowsA/)
  assert.throws(() => compile(load('basic:workspace-checkup'), {oDetailsA: 'x'.repeat(513)}), /Invalid parameter oDetailsA/)

  // Exact 523-char English Optimization outcome example + >800-char realistic input
  const oRowsA523 = 'Resources · PC usage?|[Unknown] 58 GB cache (1x), 60 GB free, some processes remain unassigned to a workspace;Automation · Overnight?|[Issue] 2 nightly jobs overlap 1h, mixed TZ;Work history · Time split?|[Issue] 22% rework, offline unlogged;Handoffs · Where stalled?|[Issue] 190m queue wait (88%), check recipient'
  const oRowsB523 = 'Cost & pools · Pool use?|[Unknown] Premium pool 74%, 2 sessions unpriced;Decisions · Waiting on me?|[Issue] 3 waits block 4 unique tasks;Cleanup · Worth review?|[Unknown] 18 GB disk est., old branches unclear'
  assert.equal((oRowsA523 + ';' + oRowsB523).length, 523)

  const longORowsA = 'Resources · Which apps use disk and RAM?|[Unknown] 58 GB shared cache (counted once), 60 GB free, and some background processes remain unassigned to a workspace;Automation · What runs overnight?|[Issue] Two nightly indexing and audit jobs overlap by 1 hour with mixed time zones;Work history · Where did agent hours go?|[Issue] 22% rework from spec drift while offline checks remain unlogged;Handoffs · Where did work wait?|[Issue] 45m queue wait before pickup, active review pending'
  const longORowsB = 'Cost & pools · What used my premium pool?|[Unknown] Confirmed 24.80 USD billed on standard pool while premium pool export is missing;Decisions · What waits on owner approval?|[Issue] Three pending owner decisions block four unique downstream tasks without due dates;Cleanup · What deserves safe review?|[Unknown] 18 GB unique duplicate builds estimated while three old branches need log checks'
  assert((longORowsA + ';' + longORowsB).length > 800)

  const html = render(load('basic:workspace-checkup'), {
    heading: 'Long English workspace checkup',
    scopeBadge: 'Read-only report · In-scope only, no actions',
    confirmedCount: 6,
    unverifiedCount: 5,
    clearCount: 2,
    waitingCount: 3,
    confirmedLabel: 'Confirmed issues',
    unverifiedLabel: 'Unknown',
    clearLabel: 'Clear',
    waitingLabel: 'Waiting on owner',
    sectionOptions: 'Understanding (6)|Optimization (7)',
    topicColumns: 'Topic & question|One-line outcome',
    expandLabel: 'Expand: Select topic for evidence gap & question',
    uRows: 'Hierarchy · Who owns steps?|[Issue] No owner approval receipt;Context · Rules loaded?|[Issue] 2 conflicts and 1 dup;Dependencies · What breaks?|[Unknown] Dynamic calls unverified;Permissions · Scopes?|[Unknown] Publish & spend unverified;Completion · Proof?|[Clear] All 4 stages verified;Run diff · Changes?|[Clear] Baseline snapshots match',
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

  // Save to disk and reopen to confirm persistence of structure, topic IDs, and interactive selectors
  const dir = mkdtempSync(join(tmpdir(), 'iui-ws-reopen-'))
  t.after(() => rmSync(dir, {recursive: true, force: true}))
  const saved = join(dir, 'checkup.html')
  writeFileSync(saved, html, 'utf8')
  const reopened = mountHtml(read(saved))

  assert(allText(reopened).includes('Confirmed issues: 6 + Unknown: 5 + Clear: 2 = 13 · Waiting on owner: 3'))
  // Understanding fold shows ONLY ONE topic panel at a time
  const folds = descendants(reopened).filter(n => n.tag === 'details')
  assert.equal(folds.length, 2, 'Each section must have its own per-topic Fold')
  const uFold = folds[0]
  const uBtns = descendants(uFold).filter(n => n.tag === 'button' && n.attributes['aria-pressed'] !== undefined)
  // Initial active topic in Understanding 1-3 is [workflow-hierarchy]; [context-audit] is hidden!
  assert(visibleText(uFold).includes('[workflow-hierarchy]') && visibleText(uFold).includes('Ask: "Who owns each step?"'))
  assert(!visibleText(uFold).includes('[context-audit]'), 'Per-topic selector must display only one topic panel at a time')
  // Click Context tab -> reveals [context-audit], hides [workflow-hierarchy]
  uBtns.find(b => b.textContent === 'Context').click()
  assert(visibleText(uFold).includes('[context-audit]') && !visibleText(uFold).includes('[workflow-hierarchy]'))
  // Switch group 1–3 -> 4–6 and select Run diff
  uBtns.find(b => b.textContent === '4–6').click()
  const runDiffBtn = descendants(uFold).find(b => b.tag === 'button' && b.textContent === 'Run diff')
  runDiffBtn.click()
  assert(visibleText(uFold).includes('[run-diff]') && visibleText(uFold).includes('What changed since it worked?'))

  // Switch top section to Optimization and verify per-topic selection across 1–4 and 5–7
  const topTabs = descendants(reopened).filter(n => n.tag === 'button' && n.textContent.includes('Optimization'))
  topTabs[0].click()
  const oFold = folds[1]
  assert(visibleText(oFold).includes('[resource-monitor]') && !visibleText(oFold).includes('[handoff-delays]'))
  descendants(oFold).find(b => b.tag === 'button' && b.textContent === '5–7').click()
  descendants(oFold).find(b => b.tag === 'button' && b.textContent === 'Cost & pools').click()
  assert(visibleText(oFold).includes('[cost-usage]') && visibleText(oFold).includes('What uses my model pool?'))

  // Realistic longer Chinese input renders cleanly with all 13 topics preserved
  const zhLong = mountHtml(render(load('basic:workspace-checkup'), {
    heading: '较长中文工作区体检总览',
    oRowsA: '资源监控 · 哪些进程与目录占用了本机磁盘与内存？|[未知] 共享缓存 58 GB 仅计一次、磁盘剩余 60 GB，另有部分后台进程尚未归属到明确工作区;排程时间轴 · 夜间定时任务是否存在跨午夜重叠？|[问题] 两项夜间索引与依赖扫描任务在同一基准时区重叠 1 小时;工作历史 · 本周 Agent 实测工时如何分布？|[问题] 返工占已记录工时的 22%，离线核对无时间戳不并入总计;交接等待 · 任务流转具体卡在哪个交接环节？|[问题] 评审接手前队列等待 45 分钟，当前仍在评审中',
    oRowsB: '模型额度 · 高阶额度池与已出账费用如何拆分？|[未知] 标准池已出账 24.80 USD，但缺少高阶额度池导出数据故保持未知;决策积压 · 目前有哪些事项在等待负责人拍板？|[问题] 3 项待决事项阻塞 4 个去重后的下游任务且缺少明确截止时间;清理候选 · 哪些旧分支、重复构建与闲置进程值得核查？|[未知] 唯一磁盘可回收估算 18 GB，旧分支需先核对提交记录后再决定'
  }))
  assert(allText(zhLong).includes('另有部分后台进程尚未归属到明确工作区'))
  assert(allText(zhLong).includes('缺少高阶额度池导出数据故保持未知'))
})

test('all 14 views stay internally consistent on complete second inputs with zero sample leakage', () => {
  // 1. workspace-checkup: partial counts (confirmed only -> total stays Unknown) + complete alternate counts
  {
    const partial = mountHtml(render(load('basic:workspace-checkup'), {
      heading: 'Partial count checkup',
      confirmedCount: 2,
      confirmedLabel: 'Confirmed issues',
      unverifiedLabel: 'Unknown',
      clearLabel: 'Clear',
      waitingLabel: 'Waiting on owner'
    }))
    assert(visibleText(partial).includes('Confirmed issues: 2 + Unknown: Unknown + Clear: Unknown = Unknown · Waiting on owner: Unknown'))
  }

  // 2. workspace-workflow-hierarchy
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
      showDetails: 1,
      lanesLabel: 'Three-perspective docs workflow comparison',
      laneColumns: 'View|Draft & lint|Sign-off & stage',
      laneRows: 'Owner intent|Writer drafts & lints|Owner sign-off then stage;Agent plan|Writer drafts & lints|Request owner sign-off;Observed run|Drafted & lint passed|Waiting on owner receipt',
      gapRow: 3,
      diffLabel: 'Docs intent versus observed differences',
      diffColumns: 'Step|Owner intent|Observed record',
      diffRows: 'Draft|Writer bot|Writer bot;Checks|Lint pass|Lint pass;Approval|Owner sign-off|Pending receipt',
      handoffFold: 'Expand: Docs handoff sequence',
      handoffNodes: 'Product owner|Docs coordinator|Writer bot|Site deployer',
      handoffEdges: '1>2:Set scope;2>3:Assign docs;3>4:Hand off build;4>1:Request sign-off',
      takeaway: 'Only the final owner approval receipt is pending before staging promotion.'
    }))
    const txt = allText(m)
    assert(txt.includes('Product owner') && txt.includes('Docs coordinator') && txt.includes('Changed 1 / 3'))
  }

  // 3. workspace-context-audit (0 conflicts hides conflict comparison fold cleanly)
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
      appliedCount: '2 verified',
      ladderSteps: 'Available on disk|Loaded in session|Read in trace|Applied in output',
      showSources: 1,
      sourcesLabel: 'Staging Markdown guides and evidence state',
      sourceColumns: 'Source & status|Finding',
      sourceRows: 'Root guide (Repo P1) · Applied|Owner sign-off followed;Legacy guide (Dir P3) · Unknown|No load trace',
      collisionRow: 0,
      takeaway: 'Zero conflicts found across loaded guides; legacy guide load status remains unknown.'
    }))
    const vis = visibleText(m)
    assert(vis.includes('0 conflicting rules') && vis.includes('1 unknown evidence') && vis.includes('Root guide'))
    assert(!vis.includes('Rule state'))
  }

  // 4. workspace-dependency-map (valid dedicated + malformed shared > unique -> Unknown)
  {
    const m = mountHtml(render(load('basic:workspace-dependency-map'), {
      heading: 'Minimal pipeline deps',
      missingText: 'Unknown',
      showGraph: 1,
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
      impactRows: 'Linter (Tool)|1 · Dedicated|Builder skips lint;Signer (Tool)|1 · Dedicated|Deploy unsigned;Builder (Agent)|1 · Dedicated|No artifact;Deploy (Flow)|0 · Leaf|Publish pauses'
    }))
    const vis = visibleText(m)
    assert(vis.includes('Unique deps 3') && vis.includes('Shared (1x) 0') && vis.includes('Dedicated 3') && vis.includes('Affected flows 2'))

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

  // 5. workspace-permission-map (partial counts keep Audited actions Unknown; complete counts reconcile)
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
      matrixRows: 'Reader · Read|Docs -> Docs|Granted;Deployer · Publish|Prod -> None|Denied',
      highlightRow: 2
    }))
    assert(visibleText(full).includes('Audited actions 6') && visibleText(full).includes('0 unknown'))
  }

  // 6. workspace-completion-evidence (partial unknown vs non-contiguous 1,0,1,0 vs full 4/4)
  {
    assert.throws(() => compile(load('basic:workspace-completion-evidence'), {verifiedSteps: 2}), /Unknown parameter verifiedSteps/)
    const partial = mountHtml(render(load('basic:workspace-completion-evidence'), {
      heading: 'Partial completion',
      verifiedTag: '✓ Verified',
      unverifiedTag: 'Unverified',
      missingText: 'Unknown',
      verifiedSuffix: ' verified',
      stage1Verified: 1,
      stage2Verified: 0,
      stage3Verified: -1,
      stage4Verified: 5 // out-of-range invalid -> treated as Unknown
    }))
    const pVis = visibleText(partial)
    assert(pVis.includes('1 / 4 verified · 2 Unknown'))
    assert(!pVis.includes('25%'), 'Progress Band must stay hidden when any stage status is unknown')

    const gapped = mountHtml(render(load('basic:workspace-completion-evidence'), {
      heading: 'Gapped stage verification',
      gapBadge: 'Intermediate & user proof missing',
      completeBadge: 'All 4 stages verified',
      verifiedSuffix: ' verified',
      verifiedTag: '✓ Verified',
      unverifiedTag: 'Unverified',
      progressLabel: 'Verified stages',
      stage1: 'Built · Checksum matched',
      stage1Verified: 1,
      stage2: 'Tests · Receipt missing',
      stage2Verified: 0,
      stage3: 'Deployed · Version matched',
      stage3Verified: 1,
      stage4: 'User · Pending',
      stage4Verified: 0,
      showEvidence: 1,
      evidenceRows: 'Build|OK|Verified;Tests|Missing|Missing;Deploy|OK|Verified;User|Pending|Pending',
      gapRow: 2
    }))
    const gVis = visibleText(gapped)
    assert(gVis.includes('2 / 4 verified') && gVis.includes('50%'))
    const items = descendants(gapped).filter(n => n.tag === 'li')
    assert(allText(items[0]).includes('✓ Verified') && allText(items[1]).includes('Unverified'))
    assert(allText(items[2]).includes('✓ Verified') && allText(items[3]).includes('Unverified'))
  }

  // 7. workspace-run-diff (mixed missing + unknown baseline)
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
      showDetails: 1,
      noVerifiedNote: 'No dimension has both snapshots, so Same/Different comparison is omitted.',
      missingTableLabel: 'Missing snapshots',
      missingColumns: 'Dimension & state|Evidence gap',
      missingRows: 'Model · Unknown|No baseline snapshot;Tools · Unknown|No baseline snapshot'
    }))
    const vis = visibleText(m)
    assert(vis.includes('No verified baseline · All unknown') && vis.includes('5 unknown snapshots') && vis.includes('Model · Unknown'))
    assert(!vis.includes('Changed '))
  }

  // 8. workspace-automation-timeline (3-lane scope with 4 table rows, overnight wrap, 3-way dedup, out-of-range unknown)
  {
    const m = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Overnight wrap + 4-row schedule',
      tzBadge: 'Base TZ UTC',
      overlapPrefix: '3 charted lanes: ',
      overlapSuffix: ' overlap',
      noOverlapText: '3 charted lanes: No overlap',
      missingText: 'Unknown',
      hourUnit: ' h',
      jobALabel: 'Archive',
      jobAStart: 23,
      jobADur: 2,
      jobBLabel: 'Index',
      jobBStart: 0,
      jobBDur: 1,
      jobCLabel: 'Digest',
      jobCStart: 5,
      jobCDur: 1,
      showSchedule: 1,
      scheduleColumns: 'Job|Window|Status',
      scheduleRows: 'Archive|23:00-01:00|OK;Index|00:00-01:00|OK;Digest|05:00-06:00|OK;Extra job 4|05:30-06:30|Outside 3-lane chart'
    }))
    assert(visibleText(m).includes('3 charted lanes: 1 h overlap'))
    const rects = descendants(m).filter(n => n.tag === 'rect')
    assert.equal(Number(rects[3].attributes.x), 12 + 23 * 14)
    assert.equal(Number(rects[3].attributes.width), 14)
    assert.equal(Number(rects[4].attributes.x), 12)
    assert.equal(Number(rects[4].attributes.width), 14)

    const threeWay = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: '3-way simultaneous overlap',
      overlapPrefix: '3 charted lanes: ',
      overlapSuffix: ' overlap',
      noOverlapText: '3 charted lanes: No overlap',
      hourUnit: ' h',
      jobAStart: 1, jobADur: 2,
      jobBStart: 1, jobBDur: 2,
      jobCStart: 1, jobCDur: 2
    }))
    assert(visibleText(threeWay).includes('3 charted lanes: 2 h overlap') && !visibleText(threeWay).includes('6 h overlap'))

    const noOv = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Staggered 3 lanes + 4th job',
      overlapPrefix: '3 charted lanes: ',
      noOverlapText: '3 charted lanes: No overlap',
      jobAStart: 22, jobADur: 2,
      jobBStart: 0, jobBDur: 2,
      jobCStart: 6, jobCDur: 1
    }))
    assert(visibleText(noOv).includes('3 charted lanes: No overlap'))

    const invalid = mountHtml(render(load('basic:workspace-automation-timeline'), {
      heading: 'Invalid hour input',
      overlapPrefix: '3 charted lanes: ',
      missingText: 'Unknown',
      jobAStart: 28, jobADur: 2,
      jobBStart: 1, jobBDur: 2,
      jobCStart: 5, jobCDur: 1
    }))
    assert(visibleText(invalid).includes('3 charted lanes: Unknown'))
  }

  // 9. workspace-cost-usage (missing -1, out-of-range 150, measured 0%, known nonzero with showUsage=1)
  {
    const oob = mountHtml(render(load('basic:workspace-cost-usage'), {
      heading: 'Out-of-range pool pct',
      poolMissingBadge: 'Premium pool: Unknown',
      poolMissingText: 'Unknown',
      poolLabel: 'Premium allowance used',
      poolPct: 150
    }))
    assert(visibleText(oob).includes('Premium pool: Unknown') && visibleText(oob).includes('Premium allowance used Unknown'))
    assert(!visibleText(oob).includes('150%') && !visibleText(oob).includes('100%'))

    const zero = mountHtml(render(load('basic:workspace-cost-usage'), {
      heading: 'Measured 0% pool',
      poolBadgePrefix: 'Premium pool ',
      poolMissingBadge: 'Premium pool: Unknown',
      chargeLabel: 'Confirmed charges',
      chargeValue: '12.40 USD',
      poolLabel: 'Premium allowance used',
      poolPct: 0,
      showUsage: 1,
      usageRows: 'Standard|12.40 USD|Billed;Premium|0% of pool|Measured zero'
    }))
    assert(visibleText(zero).includes('Premium pool 0%') && visibleText(zero).includes('12.40 USD') && !visibleText(zero).includes('Premium pool: Unknown'))
  }

  // 10. workspace-decision-backlog (1-decision zero-filler + 0-decision empty queue)
  {
    const one = mountHtml(render(load('basic:workspace-decision-backlog'), {
      heading: 'Single release decision',
      waitingSuffix: ' waiting on owner',
      unlockPrefix: 'Unlocks unique tasks: ',
      waitingCount: 1,
      blockedCount: 2,
      oldestWait: '3h',
      showDetails: 1,
      focusOptions: 'All decisions|Approve tag',
      nodes: 'Approve tag|Publish zip|Post changelog',
      edges: '1>2:Allows zip;1>3:Allows notes',
      backlogRows: 'Approve tag|3h · Owner|Publish zip, changelog|Waiting'
    }))
    const btns = descendants(one).filter(n => n.tag === 'button' && n.attributes['aria-pressed'] !== undefined)
    assert.equal(btns.length, 2)
    const rows = descendants(one).filter(n => n.tag === 'tbody')[0].children
    assert.equal(rows.length, 1)
    assert.equal(rows[0].classList.has('selected'), false)
    btns[1].click()
    assert.equal(rows[0].classList.has('selected'), true)

    const empty = mountHtml(render(load('basic:workspace-decision-backlog'), {
      heading: 'Empty queue',
      waitingSuffix: ' waiting on owner',
      clearBadge: 'No waiting decisions',
      waitingCount: 0,
      blockedCount: 0,
      oldestWait: 'None',
      emptyNote: 'No decisions are waiting on the owner right now.'
    }))
    const shows = descendants(empty).filter(n => n.className === 'show')
    assert.equal(shows[0].hidden, true)
    assert.equal(shows[1].hidden, false)
    assert(visibleText(empty).includes('0 waiting on owner') && visibleText(empty).includes('No waiting decisions'))
  }

  // 11. workspace-cleanup (unit separation & showCandidates=1)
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
      candidateRows: 'Old dist zips · 6.5 GB|Unused|Archive list;Idle watcher · 0.8 GB RAM|[Uncertain]|Check terminal',
      preserveItems: 'Record checksums|Verify watcher'
    }))
    const vis = visibleText(m)
    assert(vis.includes('~6.5 GB unique disk est.') && vis.includes('20 GB') && vis.includes('0.8 GB') && vis.includes('Uncertain items 1'))
  }
})

test('interactive controls, escaping, zero handoff, and duplicate actors work safely', () => {
  // Interactive cleanup checklist resets locally
  const cleanup = mountHtml(render(load('basic:workspace-cleanup'), {showCandidates: 1}))
  const boxes = descendants(cleanup).filter(n => n.tag === 'input' && n.type === 'checkbox')
  assert.equal(boxes.length, 3)
  boxes[0].click()
  const status = descendants(cleanup).find(n => n.attributes.role === 'status')
  assert.match(status.textContent, /1 \/ 3/)
  descendants(cleanup).find(n => n.tag === 'button' && n.textContent.includes('重置')).click()
  assert.match(status.textContent, /0 \/ 3/)

  // Interactive run diff Differences-only toggle
  const diff = mountHtml(render(load('basic:workspace-run-diff'), {
    changedCount: 1,
    unchangedCount: 2,
    missingCount: 0,
    showDetails: 1,
    comparisonRows: 'Model|Same|Same;Tools|v1|v2;Input|Same|Same'
  }))
  const diffBtn = descendants(diff).find(n => n.tag === 'button' && n.attributes['aria-pressed'] !== undefined)
  diffBtn.click()
  assert.equal(descendants(diff).filter(n => n.className === 'pair' && n.hidden).length, 2)

  // Escaping / XSS safety
  const xss = '</Text><script>alert("xss")</script><img src=x onerror=1>&"'
  const escapedHtml = render(load('basic:workspace-run-diff'), {
    heading: 'Escaping check',
    changedCount: 1,
    unchangedCount: 1,
    missingCount: 0,
    showDetails: 1,
    diffSuffix: xss,
    comparisonRows: 'Model|Same|Same;Tools|' + xss + '|Changed'
  })
  assert.equal(escapedHtml.match(/<script\b/g).length, 1)
  assert(!escapedHtml.includes('<script>alert('))
  assert(allText(mountHtml(escapedHtml)).includes(xss))

  // Zero-minute handoff draws clean 0-width rects with no NaN
  const zeroHandoff = mountHtml(render(load('basic:workspace-handoff-delays'), {
    heading: 'Zero-minute automated handoff',
    draftMin: 0, queueMin: 0, reviewMin: 0, confirmMin: 0
  }))
  const meterSvg = descendants(zeroHandoff).find(n => n.tag === 'svg' && n.attributes.viewBox === '0 0 360 24')
  assert(meterSvg)
  for (const rect of descendants(meterSvg).filter(n => n.tag === 'rect')) {
    assert.equal(rect.attributes.width, '0')
    assert.notEqual(rect.attributes.x, 'NaN')
  }

  // Duplicate actors disambiguation
  const dupActors = mountHtml(render(load('basic:workspace-workflow-hierarchy'), {
    heading: 'Duplicate actor disambiguation',
    ownerLabel: 'Owner (Primary)',
    leadLabel: 'Release Lead (Coord)',
    workerALabel: 'Reviewer Agent',
    workerBLabel: 'Reviewer Agent',
    showDetails: 1,
    handoffNodes: 'Owner|Release Lead|Reviewer Agent (A)|Reviewer Agent (B)',
    handoffEdges: '1>2:Scope;2>3:Assign draft;3>4:Second review;4>1:No receipt'
  }))
  assert(allText(dupActors).includes('Reviewer Agent (A)') && allText(dupActors).includes('Reviewer Agent (B)'))
})
