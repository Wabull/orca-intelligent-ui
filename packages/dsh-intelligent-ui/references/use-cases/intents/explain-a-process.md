# Explain a process

**Use when** The user wants to understand how inputs become outputs through a sequence.

**Needs** The input, output and verified transformations or decision points. Identify branches or loops explicitly.

**Build** Use `Flow` to show 2–8 stages and name the handoffs in task order. Describe the sequence in words that work when the flow wraps vertically. Use Basic `steps` for a simple completion list.

**Missing data or simpler answer** Mark an unverified transition as unknown in prose. A one-step definition is usually clearer in a sentence.

**Related** [Order steps](order-steps.md), [Trace a failure](trace-a-failure.md)

## Synthetic example

```jsx
<UI title="How a report is published">
  <Flow steps="Collect readings|Check units|Sum readings|Publish report"/>
  <Note>Collect readings, check their units, add the checked readings, then publish the report.</Note>
</UI>
```
