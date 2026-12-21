# Identify conflicts

**Use when** The user has sources that disagree and needs to know exactly where reconciliation is required.

**Needs** Both claims, sources, dates, units and coverage. Check whether both refer to the same object and revision before treating the disagreement as real.

**Build** Use side-by-side Basic `entry` cards or a compact table. Make the conflicting values explicit and state what evidence would resolve them.

**Missing data or simpler answer** If sources cover different scopes, label the differences without declaring a conflict. If the conflict remains unresolved, retain both values and leave the final value open.

**Related** [Inspect evidence](inspect-evidence.md), [Compare revisions](compare-revisions.md)

## Synthetic example

```jsx
<UI title="Two sources give different counts for the same batch">
  <Grid>
    <Box><Use id="entry" caption="Packing list: 12 boxes" body="Batch Z, May 5" hint="Outbound packing record"/></Box>
    <Box><Use id="entry" caption="Receiving log: 11 boxes" body="Batch Z, May 5" hint="Inbound receiving record"/></Box>
  </Grid>
  <Text>One box is unreconciled. Compare the item identifiers in the two records.</Text>
</UI>
```
