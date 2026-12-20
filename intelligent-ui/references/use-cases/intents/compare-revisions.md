# Compare revisions

**Use when** The user wants additions, removals or changes between two named snapshots of the same thing.

**Needs** Two dated or versioned sources and stable field or item identifiers. Record units and distinguish deletion from a missing field.

**Build** Put verified before and after values side by side as Basic `entry` cards. Call out only meaningful changes and give exact old and new values in the answer.

**Missing data or simpler answer** If the earlier snapshot is missing, describe the current snapshot and ask for the baseline. Use one sentence for a lone edit.

**Related** [Show differences](show-differences.md), [Show a trend](show-a-trend.md)

## Synthetic example

```jsx
<UI title="Change in delivery and returns">
  <Grid>
    <Box><Use id="entry" caption="Revision 1" body="7-day delivery" hint="Returns within 14 days"/></Box>
    <Box><Use id="entry" caption="Revision 2" body="5-day delivery" hint="Returns within 14 days"/></Box>
  </Grid>
  <Text>Delivery is 2 days faster. The return window is unchanged.</Text>
</UI>
```
