# Trace a failure

**Use when** The user wants the last observed success, first observed failure and where evidence ends.

**Needs** Stage order and the same run's observations, times or error results. Identify missing observations and distinguish symptoms from causes.

**Build** Use `Flow` for the verified sequence. Add status words to each stage and stop the observed chain at the first failure. Say which downstream stages were unobserved.

**Missing data or simpler answer** If the order or failure boundary is uncertain, list known observations and the gap. For a single observed error, lead with it in prose.

**Related** [Choose the next test](choose-the-next-test.md), [Explain a process](explain-a-process.md)

## Synthetic example

```jsx
<UI title="First observed failure in the report run">
  <Flow steps="Received: passed|Parsed: passed|Write: failed"/>
  <Note>Arrows show the observed order. Publishing was not observed. The write result identifies the failing stage. Its cause is unknown.</Note>
</UI>
```
