# Isolate a bottleneck

**Use when** The user wants to see which stage limits an otherwise comparable process.

**Needs** Per-stage throughput or capacity in the same window and units, demand, and queue or waiting evidence. Check that stages belong to the same path.

**Build** Use comparable `Band` rows with a shared scale and explicit legend. Label observed capacity, queue growth and period; keep diagnosis conditional when evidence is incomplete.

**Missing data or simpler answer** If the only data is elapsed time, describe the slowest measured stage as an observation. Avoid inferring the limiting stage without demand and throughput evidence.

**Related** [Surface blockers](surface-blockers.md), [Trace a failure](trace-a-failure.md)

## Synthetic example

```jsx
<UI title="Review limits the current processing rate">
  <Legend><Key color={1} label="Observed hourly throughput"/><Key mark="empty" label="Remainder to the 20-item comparison scale"/></Legend>
  <Band label="Intake" value={18} max={20} unit=" items/hour" color={1}/>
  <Band label="Review" value={8} max={20} unit=" items/hour" color={1}/>
  <Note>Both stages had work throughout the same hour. Ten items accumulated before review.</Note>
</UI>
```
