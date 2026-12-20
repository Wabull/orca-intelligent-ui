# Break down a total

**Use when** The user wants to see what makes up a total and how large the parts are.

**Needs** An authoritative total, mutually exclusive parts, common units and reconciliation. Identify any difference that has no explanation.

**Build** Use Basic `metric` for the total plus same-scale `Band` rows with a direct legend. Label an arithmetic remainder as unaccounted for only when the total and known parts support it.

**Missing data or simpler answer** Avoid percentages without a denominator. Use text for one subtraction or a compact table for exact, numerous line items.

**Related** [Explain a variance](explain-a-variance.md), [Show progress](show-progress.md)

## Synthetic example

```jsx
<UI title="What makes up the 100 USD total">
  <Use id="metric" caption="Total (USD)" amount={100}/>
  <Legend><Key color={1} label="Category share"/><Key mark="empty" label="Rest of the 100 USD total"/></Legend>
  <Band label="Materials" value={60} max={100} unit=" USD" color={1}/>
  <Band label="Labor" value={40} max={100} unit=" USD" color={1}/>
</UI>
```
