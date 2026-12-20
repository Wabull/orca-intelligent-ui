# Find a target

**Use when** The user wants the smallest feasible change that reaches a goal or stays under a cap.

**Needs** Goal and direction, current level, a justified conversion or model, and constraints such as whole units, rates or caps.

**Build** Show current and required values with Basic `metric` and explain the gap. Add interaction only if exploring alternative goals helps. Check rounding and feasibility.

**Missing data or simpler answer** If capacity or the model is unknown, report the conditional requirement and withhold a feasibility claim. Give the threshold directly when asked for a single number.

**Related** [Find a break-even point](break-even.md), [Check available time](check-available-time.md)

## Synthetic example

```jsx
<UI title="Four batches reach the 90-item goal">
  <Grid>
    <Use id="metric" caption="Current (items)" amount={62}/>
    <Use id="metric" caption="Goal (items)" amount={90}/>
  </Grid>
  <Text>The gap is 28 items. At 8 items per whole batch, 3 batches add 24 and 4 add 32, reaching 94.</Text>
</UI>
```
