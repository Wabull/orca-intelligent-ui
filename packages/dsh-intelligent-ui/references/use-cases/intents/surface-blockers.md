# Surface blockers

**Use when** The user asks where work is stuck and needs to see what will unlock the next step.

**Needs** Current state, documented dependency and evidence of which step it prevents. Include the next owner or action only if confirmed.

**Build** Use Basic `entry` cards for short blocker and next-action pairs, or Basic `task-tracker` / `team-tracker` when multiple open, waiting, and needs-you tasks belong in one filterable snapshot. Keep confirmed blockers and unconfirmed risks distinct in labels.

**Missing data or simpler answer** If the cause or owner is unknown, say what is observed and what to check. A single blocker often fits in one sentence.

**Related** [Find dependencies](find-dependencies.md), [Isolate a bottleneck](isolate-a-bottleneck.md)

## Synthetic example

```jsx
<UI title="Two confirmed blockers and their next actions">
  <Stack>
    <Use id="entry" caption="Print run is blocked" body="Final page count is missing" hint="Editor must confirm page count"/>
    <Use id="entry" caption="Pickup is blocked" body="No pickup window has been booked" hint="Dispatch must book a window"/>
  </Stack>
</UI>
```
