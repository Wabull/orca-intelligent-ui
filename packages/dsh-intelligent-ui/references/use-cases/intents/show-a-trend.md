# Show a trend

**Use when** The user asks whether a measure is rising, falling or reversing over ordered observations.

**Needs** At least two comparable measurements with timestamps, units and consistent definitions. Use elapsed time for spacing when observations are irregular.

**Build** Use `Plot` and `Series` with meaningful axis units, named series and an explicit summary of the latest verified point. State notable movement in the answer.

**Missing data or simpler answer** Split or omit a connected line when gaps would mislead. List observed values and gaps. Two points often need only a change statement.

**Related** [Compare revisions](compare-revisions.md), [Explain a variance](explain-a-variance.md)

## Synthetic example

```jsx
<UI title="Weekly items completed">
  <Plot xMin={0} xMax={14} yMin={0} yMax={16} xLabel="Days since May 1" yLabel="Items completed">
    <Series label="Weekly completions" points={[[0,12],[7,9],[14,15]]}/>
  </Plot>
  <Text>May 15: 15 items, up 6 from May 8. Lines connect weekly observations.</Text>
</UI>
```
