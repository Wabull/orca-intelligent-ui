# Explain a process

**Use when** The user wants to understand how inputs become outputs through a sequence.

**Needs** The input, output and verified transformations or decision points. Identify branches or loops explicitly.

**Build** Use `Flow` to show 2–8 stages and name what moves or changes along each arrow. Use Basic `steps` for a simple completion list.

**Missing data or simpler answer** Mark an unverified transition as unknown in prose. A one-step definition is usually clearer in a sentence.

**Related** [Order steps](order-steps.md), [Trace a failure](trace-a-failure.md)

## Synthetic example

```jsx
<UI title="How a report is published">
  <Flow steps="Collect readings|Check units|Sum readings|Publish report"/>
  <Note>Arrows show how readings become a checked report, from left to right.</Note>
</UI>
```
