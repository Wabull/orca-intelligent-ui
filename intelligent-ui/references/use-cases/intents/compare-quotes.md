# Compare quotes

**Use when** The user needs to choose between offers and can benefit from seeing cost and scope together.

**Needs** Comparable quantities, currency, delivery, taxes and exclusions. Gather lead times or terms only when relevant.

**Build** Use Basic `metric` for totals and `entry` for meaningful differences in scope. Put like fields in the same order. State the reason for the choice in prose.

**Missing data or simpler answer** Label omitted charges unknown or show a supported threshold. Avoid ranking unlike scopes. For a single known difference, give the amount.

**Related** [Find a break-even point](break-even.md), [Show differences](show-differences.md)

## Synthetic example

```jsx
<UI title="Delivered cost for 10 units">
  <Grid>
    <Box><Use id="metric" caption="A, delivered (USD)" amount={120}/><Text>2-day lead time</Text></Box>
    <Box><Use id="metric" caption="B, delivered (USD)" amount={115}/><Text>5-day lead time</Text></Box>
  </Grid>
</UI>
```
