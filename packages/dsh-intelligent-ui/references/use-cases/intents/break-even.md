# Find a break-even point

**Use when** The better option switches at an input value and the user would benefit from seeing both sides of the threshold.

**Needs** Comparable cost formulas, common units, the input range, any fixed costs and bounds. Check whether equality is feasible.

**Build** State the threshold and the direction on each side. Use a labeled `Slider` and `Metric` when varying the input helps. Set a meaningful default at the verified baseline or tie.

**Missing data or simpler answer** Keep an unknown fee symbolic. Show a threshold only if it follows from the known inputs. If the user asks only for the threshold, answer directly.

**Related** [Compare quotes](compare-quotes.md), [Find a target](find-a-target.md)

## Synthetic example

```jsx
<UI title="Delivery fee changes the cheaper quote">
  <State name="fee" initial={25}/>
  <Slider label="Quote B delivery fee" bind="fee" min={0} max={50} step={1} unit=" USD"/>
  <Grid>
    <Use id="metric" caption="Quote A, delivered (USD)" amount={120}/>
    <Metric label="Quote B, delivered" value={95+fee} unit=" USD"/>
  </Grid>
  <Text>Quote B is 95 USD before delivery. The totals tie at a 25 USD delivery fee. {fee===25?"Equal totals":fee<25?"Quote B costs less":"Quote A costs less"}.</Text>
</UI>
```
