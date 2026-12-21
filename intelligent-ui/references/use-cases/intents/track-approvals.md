# Track approvals

**Use when** The user asks who signed off, whose decision is pending, or whether work is authorized.

**Needs** Required roles, decision records, dates and the exact revision or scope each approval covers.

**Build** Show named statuses with Basic `entry` or `badge`, and keep each approval tied to its revision and source. In prose distinguish readiness from authorization.

**Missing data or simpler answer** Treat silence, a preview interaction and missing records as unverified approval. If a single decision gates the work, state it directly.

**Related** [Inspect evidence](inspect-evidence.md), [Show progress](show-progress.md)

## Synthetic example

```jsx
<UI title="Approval status for revision B">
  <Stack>
    <Use id="entry" caption="Scope review: approved" body="Approval recorded for revision B" hint="Scope decision log, May 5"/>
    <Use id="entry" caption="Release: awaiting decision" body="No release approval is recorded for revision B" hint="Release register checked May 6"/>
  </Stack>
</UI>
```
