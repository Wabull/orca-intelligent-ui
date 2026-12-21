# Order steps

**Use when** The user wants the next action and the order of work so they know where to start.

**Needs** Required actions, any fixed ordering, current completion and where work can happen in parallel.

**Build** Use the underlying `Steps` primitive for verified consecutive completion when you need a localized completion note. Use a `Flow` for planned order if no completion status is known. For independent actions, use `<Checklist label="Review" items="Copy|Layout|Links" checked="101"/>` with verified starting values. Clicks are local, never approvals. Say what the next action is in prose.

**Missing data or simpler answer** If the order is uncertain, distinguish suggested order from a requirement. Give a direct next action when there is only one.

**Related** [Find dependencies](find-dependencies.md), [Track approvals](track-approvals.md)

## Synthetic example

```jsx
<UI title="Prepare a packet for review">
  <Steps done={1}><Text>Collect files</Text><Text>Check page count</Text><Text>Request review</Text></Steps>
  <Text>Only collecting files is complete. Check the page count next.</Text>
</UI>
```
