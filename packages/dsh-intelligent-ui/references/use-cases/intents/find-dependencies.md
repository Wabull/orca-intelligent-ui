# Find dependencies

**Use when** The user asks what must finish first or which tasks can run in parallel.

**Needs** Work items and verified prerequisite edges. For critical-path claims, also require durations, a schedule and constraints.

**Build** Use `Flow` for a small merge or split, where arrows mean a prerequisite. Use an explicit `Diagram` if not all items on each side connect.

**Missing data or simpler answer** Label unresolved prerequisites and avoid promising a start date. Use a sentence for a single edge.

**Related** [Order steps](order-steps.md), [Surface blockers](surface-blockers.md)

## Synthetic example

```jsx
<UI title="Two requirements before printing">
  <Flow from="Approve content|Confirm page count" to="Start print run"/>
  <Note>Each arrow means that its starting task must finish before printing. The two starting tasks can run in parallel.</Note>
</UI>
```
