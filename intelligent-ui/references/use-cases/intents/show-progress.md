# Show progress

**Use when** The user wants to assess completed work against a meaningful, fixed total.

**Needs** Completed count or amount, total of the same unit, completion criteria and cutoff. Check that completed items are within the denominator.

**Build** Use Basic `progress` with an explicit legend in the answer language. For a single-bot or whole-team task status snapshot with filterable states and next steps, use Basic `task-tracker` or `team-tracker` (counting each task once). Label the cutoff and unit. For a local self-check across independent items, use `Checklist`. Keep verified reporting separate from editable checks.

**Missing data or simpler answer** If total scope is unknown, give the completed count and say how much is unscoped. Do not show a percentage. One count may be enough.

**Related** [Surface blockers](surface-blockers.md), [Track approvals](track-approvals.md)

## Synthetic example

```jsx
<UI title="Checks passed at Wednesday cutoff">
  <Legend><Key color={1} label="Passed"/><Key mark="empty" label="Not yet passed"/></Legend>
  <Use id="progress" caption="Checks passed" amount={6} total={10} segments={10}/>
</UI>
```
