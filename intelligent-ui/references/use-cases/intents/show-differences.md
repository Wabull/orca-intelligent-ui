# Show differences

**Use when** The user is comparing distinct alternatives or configurations and wants the differences that affect a choice.

**Needs** Stable option names and the same fields, definitions and units for each option. Identify which fields matter to the decision.

**Build** Use `Comparison` for paired fields. Omit `delta` for identifiers or incompatible scales. Align short Basic `entry` summaries or labeled `metric` values. Surface decision criteria, units and exact differences. Use a lookup table if there are many fields.

**Missing data or simpler answer** Keep unsupported cells unknown. If the user is comparing before and after versions, use revision comparison. State a lone difference in text.

**Related** [Compare revisions](compare-revisions.md), [Compare quotes](compare-quotes.md)

## Synthetic example

```jsx
<UI title="Two storage configurations">
  <Grid>
    <Box><Use id="entry" caption="Compact" body="40 L capacity" hint="Fits the 50 cm bay"/></Box>
    <Box><Use id="entry" caption="Extended" body="65 L capacity" hint="Needs a 70 cm bay"/></Box>
  </Grid>
</UI>
```
