# Try scenarios

**Use when** The user wants to compare a few meaningful bundles of assumptions or choices.

**Needs** Named scenarios, assumptions for each, a common outcome measure and calculation, and a verified baseline if available.

**Build** Use `Choice` and `Show` for distinct scenario panels if switching reveals useful detail. Show the baseline by default and label hypothetical outputs.

**Missing data or simpler answer** Use conditional prose when key inputs are unknown. An exact two-column comparison may be clearer if the user needs both results at once.

**Related** [Test sensitivity](test-sensitivity.md), [Find a target](find-a-target.md)

## Synthetic example

```jsx
<UI title="Delivery cost under three scenarios">
  <State name="scenario" initial={0}/>
  <Text>These are hypothetical costs for two trips at a fixed fee per trip.</Text>
  <Choice label="Scenario" bind="scenario" options="Baseline: $30/trip|Consolidated: $24/trip|Rush: $45/trip"/>
  <Show when={scenario===0}><Metric label="Baseline total" value={60} unit=" USD"/></Show>
  <Show when={scenario===1}><Metric label="Consolidated total" value={48} unit=" USD"/></Show>
  <Show when={scenario===2}><Metric label="Rush total" value={90} unit=" USD"/></Show>
</UI>
```
