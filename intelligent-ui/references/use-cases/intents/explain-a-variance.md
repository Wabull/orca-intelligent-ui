# Explain a variance

**Use when** The user wants the size and cause of a gap between actual and planned values.

**Needs** Comparable plan and actual values at a named cutoff. Each attributed driver needs evidence, non-overlapping scope and a sign.

**Build** Use Basic `metric` for target and actual, then show quantified drivers and any unexplained remainder. State the sign convention.

**Missing data or simpler answer** Report the measured gap if causes are unknown. Attribute only supported drivers and avoid estimating the unexplained share from a story.

**Related** [Break down a total](break-down-total.md), [Isolate a bottleneck](isolate-a-bottleneck.md)

## Synthetic example

```jsx
<UI title="Actual hours were 10 above plan">
  <Grid>
    <Use id="metric" caption="Planned (hours)" amount={80}/>
    <Use id="metric" caption="Actual (hours)" amount={90}/>
  </Grid>
  <Text>Actual minus plan is +10 hours. Verified rework accounts for +6 hours. The remaining +4 hours are unexplained.</Text>
</UI>
```
