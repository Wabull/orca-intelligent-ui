# Intelligent UI use cases for agents

Consider a visual when it helps the user see a difference, relationship, exception or consequence. Lead with the answer. Keep exact lookups in tables and simple answers in prose.

## Choose what to open

When a visual could help the reader, start here even if you already know the components. Scan the family questions below or search this file for a short phrase from the question, such as `where are we stuck`, `what changed` or `打平`. Search by meaning when wording differs. Open only the matching intent page. Open a related page only if it answers a separate part of the question.

| Family | Question |
| --- | --- |
| Compare | Which option is better, and when would that change? |
| Explain | How does this work, connect or add up? |
| Changes | What changed over time or between versions? |
| Status | Where do things stand right now? |
| Plan | What must happen next, and when can it happen? |
| Diagnose | Where did it go wrong, and what would narrow it down? |
| Explore | What happens if I change an input? |
| Verify | What does the evidence actually establish? |

| Family | Intent | Search phrases |
| --- | --- | --- |
| Compare | [Compare quotes](intents/compare-quotes.md) | which quote / compare bids / delivered cost / same scope / 比报价 |
| Compare | [Show differences](intents/show-differences.md) | what's different / which option / key differences / side by side / 有何不同 |
| Compare | [Find a break-even point](intents/break-even.md) | break even / when does it flip / delivery fee threshold / when are they tied / 打平 |
| Explain | [Explain a process](intents/explain-a-process.md) | how does it work / walk me through / inputs and outputs / how it flows / 怎么运作 |
| Explain | [Map relationships](intents/map-relationships.md) | what connects to what / how are they related / who connects to whom / linkages / 有什么关系 |
| Explain | [Break down a total](intents/break-down-total.md) | what makes up the total / where the money went / allocation / split of total / 总额构成 |
| Changes | [Compare revisions](intents/compare-revisions.md) | what changed / old vs new / between versions / added or removed / 有哪些改动 |
| Changes | [Show a trend](intents/show-a-trend.md) | over time / going up or down / pattern by week / where did it turn / 趋势 |
| Changes | [Explain a variance](intents/explain-a-variance.md) | why are we over / actual vs plan / budget gap / missed target / 偏差原因 |
| Status | [Show progress](intents/show-progress.md) | how far along / how much is done / percent complete / where do things stand / 进度 |
| Status | [Surface blockers](intents/surface-blockers.md) | where are we stuck / what's holding us up / what is blocking / what would unblock it / 卡在哪 |
| Status | [Track approvals](intents/track-approvals.md) | who signed off / which approvals are pending / cleared to proceed / still waiting for a decision / 谁批准了 |
| Plan | [Order steps](intents/order-steps.md) | what happens next / what do I do first / in what order / sequence the work / 下一步 |
| Plan | [Find dependencies](intents/find-dependencies.md) | what has to finish first / what depends on this / can run in parallel / prerequisites / 依赖 |
| Plan | [Check available time](intents/check-available-time.md) | when can we fit it / free slot / overlapping availability / do we have enough time / 空闲时间 |
| Diagnose | [Trace a failure](intents/trace-a-failure.md) | where did it fail / what broke / last good step / first error / 哪里出错 |
| Diagnose | [Isolate a bottleneck](intents/isolate-a-bottleneck.md) | what is slowing us down / queue building up / rate limiting step / capacity bottleneck / 瓶颈 |
| Diagnose | [Choose the next test](intents/choose-the-next-test.md) | what should we check first / narrow down the cause / which test distinguishes / next diagnostic check / 下一项检查 |
| Explore | [Try scenarios](intents/try-scenarios.md) | what if / best case / baseline versus rush / alternative scenarios / 情景比较 |
| Explore | [Test sensitivity](intents/test-sensitivity.md) | how sensitive / change one input / for every extra / hold everything else fixed / 敏感性 |
| Explore | [Find a target](intents/find-a-target.md) | how much do we need / minimum required / reach the goal / stay under the cap / 达到目标 |
| Verify | [Inspect evidence](intents/inspect-evidence.md) | what proves it / show the evidence / where did that claim come from / check the source / 有什么证据 |
| Verify | [Separate known from unknown](intents/separate-known-from-unknown.md) | what do we actually know / what's unverified / missing pieces / confirmed versus assumed / 已知与未知 |
| Verify | [Identify conflicts](intents/identify-conflicts.md) | these numbers disagree / which record is right / conflicting sources / reconcile the totals / 两个来源不一致 |

For “where are we stuck,” start with the current blocker. Use the failure path if there is a failed run, or throughput if there is measured queue buildup. For “what changed,” use revisions for two named snapshots, a trend for repeated observations, and variance for actual versus plan. For “what if,” pick scenarios when several assumptions change, sensitivity for one varying input, and a threshold when the user asks where a decision flips. On follow-up, keep the prior intent if the question is unchanged. Update the changed fact and recompute every dependent label, value and takeaway.

## Apply the selected guide

- Follow the active host’s Intelligent UI skill for supported formats and how to present a visual. Use Basic first where it faithfully represents the data. Choose a supported primitive when Basic cannot express the relationship.
- Establish required facts before rendering. Mark unknowns in words, exclude them from calculations they cannot support and distinguish hypothetical scenarios from observations. Use only data the user may see in this reply. The examples are synthetic and never supply facts about the user's task.
- State the takeaway and units in the reply. Label each axis, series and control. Use explicit legends or direct labels in the answer language, including Chinese when the answer is in Chinese. Name Reset controls in the answer language. Put the verified baseline or most relevant state first. The default view should answer the question without a click. An exploratory control never records a decision or approval.
- The Orca 4.3.2 chat and standalone HTML renderer declares `lang="zh-CN"` even for English figures. A screen reader may therefore pronounce English labels as Chinese. Preserve the main comparison, sequence or finding in ordinary reply text so the answer can be used without the figure.
- Honor silent agent mail and format restrictions first. For a silent workflow, emit only the response its protocol requires. For JSON-only, plain-text-only or another strict format, follow that format exactly and omit visuals. For a simple answer or unavailable renderer, give the answer in text. Never emit literal JSX, render input, a fabricated directive or a scratch path unless the user explicitly requests applicable source or file details.
- A renderer retry may fix markup under the installed skill's rules. It does not fix missing facts. Use the host skill’s Advanced template guidance for reusable, generic designs. Keep user data and one-off examples out of that library.
