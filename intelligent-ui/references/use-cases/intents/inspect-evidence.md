# Inspect evidence

**Use when** The user needs to trace a claim to its supporting observations and judge what the evidence covers.

**Needs** Claim, source locator, source scope or revision and the observed result. Include provenance and any missing type of proof.

**Build** Use Basic `entry` to pair claims and evidence. Keep accessible labels and put permitted source links in prose. Lead with what the strongest source establishes.

**Missing data or simpler answer** If a receipt or source is unavailable, label the claim unverified. A source link and a sentence may suffice for one straightforward claim.

**Related** [Separate known from unknown](separate-known-from-unknown.md), [Identify conflicts](identify-conflicts.md)

## Synthetic example

```jsx
<UI title="What the two receipts establish">
  <Stack>
    <Use id="entry" caption="Test passed" body="12 of 12 fixture checks passed" hint="Fixture report for build 17"/>
    <Use id="entry" caption="Live outcome unverified" body="Deployment receipt shows build 17 uploaded" hint="No post-deployment status was recorded"/>
  </Stack>
</UI>
```
