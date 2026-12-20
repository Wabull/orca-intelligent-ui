# Map relationships

**Use when** The user needs to see which items connect and the meaning of those connections.

**Needs** Named entities and verified edges. Know the direction, relationship type and any shared endpoints.

**Build** Use Basic `hub` for confirmed undirected links to one center. Use explicit `Flow` for simple directed branches or a labeled `Diagram` for a verified edge list.

**Missing data or simpler answer** Show verified edges only and name the missing links in prose. A single relationship needs only a sentence.

**Related** [Find dependencies](find-dependencies.md), [Trace a failure](trace-a-failure.md)

## Synthetic example

```jsx
<UI title="Which sensors are paired to the hub">
  <Use id="hub" center="Hub" left="North sensor" right="South sensor" caption="Each dashed line is a confirmed pairing with the hub. Pairing has no direction."/>
</UI>
```
