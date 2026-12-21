# Find dependencies

**Use when** The user asks what must finish first or which tasks can run in parallel.

**Needs** Work items and verified prerequisite edges. For overlap or critical-path claims, also verify durations, timing, available people or equipment and other scheduling constraints.

**Build** Use `Flow` for a chain or a single split or join. With multiple sources and targets, `Flow` pairs list entries by position. Use `Graph` and enter each verified prerequisite as its own directed edge. Keep edge labels or a text edge list so readers can check exactly which task depends on which.

**Missing data or simpler answer** Label unresolved prerequisites and avoid promising a start date. Use a sentence for a single edge.

**Related** [Order steps](order-steps.md), [Surface blockers](surface-blockers.md)

## Synthetic example

```jsx
<UI title="Requirements for printing and publishing">
  <Graph label="Each arrow runs from a prerequisite to the dependent task."
    nodes="Approve content|Confirm page count|Print packet|Publish PDF"
    edges="1>3:required;1>4:required;2>3:required"/>
  <Note>Both outputs need content approval. Printing also needs page count confirmation. Check staff and equipment availability before scheduling overlapping work.</Note>
</UI>
```
