# Check available time

**Use when** The user asks whether given time windows contain a shared slot of sufficient length.

**Needs** Dates, time zones, start and end times, required duration and which calendars or limits the windows represent.

**Build** Use aligned Basic `interval` rows for small, equal-unit windows plus a legend. State the confirmed overlap and any buffers directly.

**Missing data or simpler answer** Say which availability remains unconfirmed. Do not infer free time from gaps in partial records. Give one confirmed slot in text when no comparison is needed.

**Related** [Find dependencies](find-dependencies.md), [Find a target](find-a-target.md)

## Synthetic example

```jsx
<UI title="Monday availability, 09:00 to 17:00 UTC">
  <Legend><Key color={1} label="Available"/><Key mark="empty" label="Outside the stated window"/></Legend>
  <Use id="interval" caption="Team A, 10:00 to 13:00" offset={1} length={3} total={8}/>
  <Use id="interval" caption="Team B, 12:00 to 15:00" offset={3} length={3} total={8}/>
  <Text>One cell is one hour from 09:00 UTC. Both teams are available 12:00 to 13:00. A 45-minute slot fits.</Text>
</UI>
```
