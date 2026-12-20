# Test sensitivity

**Use when** The user wants to see how much an outcome changes as one input varies while other inputs stay fixed.

**Needs** A verified or explicitly hypothetical formula, units, a defensible range and a baseline. Identify which parameters are held constant.

**Build** Bind a labeled `Slider` and `Metric` to the same state. Pick a defensible default and state the rate of change in prose. Use a plot only if the shape helps.

**Missing data or simpler answer** Keep the result conditional when the input range or relationship is unsupported. Use a direct slope or before/after delta if that answers the question.

**Related** [Try scenarios](try-scenarios.md), [Find a break-even point](break-even.md)

## Synthetic example

```jsx
<UI title="How each additional batch changes cost">
  <State name="batches" initial={3}/>
  <Slider bind="batches" label="Number of batches" min={1} max={6} step={1}/>
  <Metric label="Modeled total cost" value={20+12*batches} unit=" USD"/>
  <Reset label="Return to 3 batches"/>
  <Text>Example assumes a fixed 20 USD setup and 12 USD per batch.</Text>
</UI>
```
