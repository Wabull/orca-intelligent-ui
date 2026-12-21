# Try scenarios

**Use when** The user wants to compare a few meaningful bundles of assumptions or choices.

**Needs** Named scenarios, assumptions for each, a common outcome measure and calculation, and a verified baseline if available.

**Build** Show all comparable outcomes together in the initial view. Label the baseline and hypothetical outputs. Use `Tabs` for optional details, for example `<Tabs label="Fee details" options="Baseline|Rush" panels="30 USD per trip;45 USD per trip"/>`. Keep the comparable totals together outside the tabs.

**Missing data or simpler answer** Use conditional prose when key inputs are unknown. Use a small table when the user needs to look up precise outcomes and assumptions.

**Related** [Test sensitivity](test-sensitivity.md), [Find a target](find-a-target.md)

## Synthetic example

```jsx
<UI title="Delivery cost under three scenarios">
  <Text>Hypothetical costs for two trips in each scenario.</Text>
  <Grid>
    <Metric label="Consolidated total" value={48} unit=" USD"/>
    <Metric label="Baseline total" value={60} unit=" USD"/>
    <Metric label="Rush total" value={90} unit=" USD"/>
  </Grid>
  <Fold label="Fees for one trip">
    <Text>Consolidated: 24 USD. Baseline: 30 USD. Rush: 45 USD.</Text>
  </Fold>
</UI>
```
