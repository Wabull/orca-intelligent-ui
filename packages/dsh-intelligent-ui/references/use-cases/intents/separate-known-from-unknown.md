# Separate known from unknown

**Use when** The user needs to see which facts are confirmed, assumed or still missing before deciding.

**Needs** Distinct claims with source and confidence for each. Record assumptions supplied by the user or as named hypothetical inputs.

**Build** Use clearly labeled Basic `entry` groups. Explain how an unknown affects the answer. Label the currency when the source establishes it, including for missing charges. Do not encode absent values as zero, empty space or an invented midpoint.

**Missing data or simpler answer** For one unknown, state the known fact and the gap in a sentence. Do not award a confidence score unless a valid rule supports it.

**Related** [Inspect evidence](inspect-evidence.md), [Compare quotes](compare-quotes.md)

## Synthetic example

```jsx
<UI title="Cost facts available now">
  <Grid>
    <Box><Use id="entry" caption="Confirmed" body="Materials cost: 95 USD" hint="Quoted price for 10 units"/></Box>
    <Box><Use id="entry" caption="Unknown" body="Delivery fee (USD)" hint="Delivered total cannot yet be computed"/></Box>
  </Grid>
</UI>
```
