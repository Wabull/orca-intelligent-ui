# Choose the next test

**Use when** The user needs a low-impact check whose result distinguishes plausible explanations.

**Needs** Current observations, competing explanations, a permitted test, and what each outcome would support. Include limits on what it proves.

**Build** Use Basic `entry` cards when two outcomes are worth comparing. Keep the proposed test and expected results separate from observed evidence.

**Missing data or simpler answer** If outcomes cannot discriminate, name the missing observation. For one straightforward check, give the action and expected signal in text.

**Related** [Trace a failure](trace-a-failure.md), [Inspect evidence](inspect-evidence.md)

## Synthetic example

```jsx
<UI title="What a known-good sample can tell us">
  <Text>Next check: pass the known-good sample through the same local export step.</Text>
  <Grid>
    <Box><Use id="entry" caption="Known-good sample passes" body="Investigate the original input" hint="Does not establish which field failed"/></Box>
    <Box><Use id="entry" caption="Known-good sample also fails" body="Investigate shared export settings" hint="Does not establish the exact cause"/></Box>
  </Grid>
</UI>
```
