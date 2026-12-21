# Compare revisions

**Use when** The user wants additions, removals or changes between two named snapshots of the same thing.

**Needs** Two dated or versioned sources and stable field or item identifiers. Record units and distinguish deletion from a missing field.

**Build** Align fields with `Comparison` or use Basic `entry` for short notes. Keep units in each numeric row name. Call out only meaningful changes and give exact old and new values in the answer.

**Missing data or simpler answer** If the earlier snapshot is missing, describe the current snapshot and ask for the baseline. Use one sentence for a lone edit.

**Related** [Show differences](show-differences.md), [Show a trend](show-a-trend.md)

## Synthetic example

```jsx
<UI title="Change in delivery and returns">
  <Comparison label="Policy changes" columns="Policy|Revision 1|Revision 2" rows="Delivery (days)|7|5;Returns (days)|14|14" delta/>
  <Text>Delivery is 2 days faster. The return window is unchanged.</Text>
</UI>
```
