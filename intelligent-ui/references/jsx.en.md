# Restricted JSX quick reference

Use one UI root with a title. JSX here is data. Never include JS statements, property access, event handlers, arbitrary HTML, remote URLs, or scripts. Use text nodes inside Text, Heading, Badge, or Note. Keep labels short and put the takeaway in the surrounding answer. The example below uses illustrative data.

```jsx
<UI title="Delivery">
  <State name="step" initial={2}/>
  <State name="visible" initial={1}/>
  <Slider bind="step" label="Step" min={0} max={10} step={0.1}/>
  <Toggle bind="visible" label="Model"/>
  <Plot xMin={0} xMax={10} yMin={0} yMax={12} bind="step">
    <Series label="Data" points={[[1,3],[4,7],[9,2]]}/>
    <Area label="Estimate" y={x} when={visible}/>
  </Plot>
  <Use id="metric" caption="Double" amount={step*2}/>
  <Plot xMin={0} xMax={3} yMin={0} yMax={10}>
    <Bar label="Accepted" points={[[1,3],[2,4]]} stack/>
    <Bar label="Pending" points={[[1,2],[2,4]]} stack/>
  </Plot>
  <Graph nodes="Start|A|B|End" edges="1>2;1>3;2>4;3>4" label="Pipeline" active={round(step)}/>
  <Sequence nodes="Client|Queue|Server" edges="1>2:send;2>3:read;3>1:reply" label="Messages"/>
  <Table label="State" columns="Job|Status" rows="A|Done;B|Pending" active={2} filter/>
</UI>
```

- Declare numeric State before use. Bind exactly one Slider (min, max, optional step), Choice (zero-based, pipe-separated options), or Toggle (0 or 1) per controlled state. Use Let for derived values, Show when={condition} for groups, Reset for defaults. Arithmetic, comparisons, ternaries, sin, cos, sqrt, abs, min, max, pow, round and log10 are supported. Use pi and e. Reserve x for sampling.
- Plot needs fixed xMin, xMax, yMin and yMax. Up to five layers. Curve takes y={sin(x)}. Series takes strictly increasing literal [x,y] pairs. Cursor values snap to the closest sample per series. Bar uses aligned points and a linear scale containing zero. Use stack on every bar for signed stacks. Area takes either points or y. All layers support when. Use logY only for positive data.
- Graph and Sequence take 2–12 short names separated by | and up to 32 directed edges separated by semicolons. Number nodes from 1. Labels after a colon are optional. Graph handles splits, joins and cycles. Sequence orders messages from top to bottom. active highlights a node or message by its one-based index.
- Table uses | for cells and ; for rows (up to 80 by 10). The filter flag enables local search. active selects an original row starting at 1. Provide a label. Use Band for a part of a fixed whole, Flow steps="A|B|C" for a chain, and Grid, Box, Row or Stack to group content.
- For custom geometry use Diagram with width, height and label. Children may be Dot, Line, Label, Rect, Trace or Arc. Color numbers 1–5 match Legend / Key swatches. Use consistent units and define the arrows.
- Use references bundled components only, up to 16 per figure, without recursion. A numeric display input can read outer state or a derived expression. Text, ranges and initial values stay static. Child state is isolated. Keep personal template references out of shared messages.
- Use PNG for slides or SVG for browser viewing. Both export the current view. SVG uses foreignObject and requires a compatible viewer.

## Local checks, browsing and differences

- Checklist accepts 1–80 pipe-separated items. Optional checked gives one 0 or 1 per item. Omit it or use "none" to start empty. Pending-only filtering and list reset affect this list alone. A check is never an external approval.
- Tabs accepts 2–12 pipe-separated options and one element per option. Wrap groups in Stack. Alternatively use panels with semicolon-separated text. The optional initial index starts at 0. Keep essential comparisons visible outside panels.
- Comparison takes three column names and up to 80 rows. Use | for cells and ; for rows. Differences compare trimmed text. Add delta for comparable decimal quantities only, with units in the row name. Δ is right minus left, rounded for display. Use the raw values for exact readings. The comparison template enables delta. Omit delta in direct JSX for identifiers and categories.
- Each control has a visible label. Use direct JSX with localized labels or supply parameters to checklist, tabs and comparison. This example is illustrative.

```jsx
<UI title="Release rehearsal">
  <Checklist label="Local rehearsal" items="Copy|Layout|Links" checked="101"/>
  <Tabs label="Help" options="Layout|Links">
    <Text>Try a narrow screen.</Text>
    <Text>Check each destination.</Text>
  </Tabs>
  <Comparison label="Two builds" columns="Metric|Previous|Current" rows="Time (s)|7|5;Checks|12|12" delta/>
</UI>
```

## Task and team trackers

- When `mode` is omitted, providing `bots` selects team mode. Explicit `single` still validates `bots` and counts it toward the input limits, while hiding its roster. Team-wide unassigned counts describe the supplied rows before filtering, including when a snapshot has a larger declared `total`.

- `TaskTracker` displays a static, read-only task snapshot for a single bot (`mode="single"`, template `task-tracker`) or a whole team (`mode="team"`, template `team-tracker`). It never polls live sources, runs actions, or embeds clickable external URLs; place native links in the surrounding reply.
- Required attributes: `scope`, `updated`, and `items` (up to 200 semicolon-separated rows / 36,864 chars in Orca and DeepSeek Harness, or `"none"` for a zero state; Antigravity caps the entire `visual_render` JSX `source` at 32,768 chars before compilation). Each row uses pipe-separated fields: `id|status|title|outcome|owner|ref|next|evidence|workers` (3–9 fields; trailing optional fields may be omitted; escape literal `|` as `\|`, `;` as `\;`, and literal `\` as `\\` when needed before separators or in UNC `\\` paths—a single `\` before any other character is kept literally).
- Allowed statuses: `needs_you`, `in_progress`, `waiting`, `planned`, `done`, `canceled`. Each task `#id` must be unique and is counted once even when `workers` (0–99) is greater than 1; active workers are summed separately. Exceeding input limits rejects clearly rather than silently dropping items; optional `total` (integer ≥ listed tasks) explicitly labels an incomplete scope when only a subset is supplied.
- Team mode accepts `bots` (up to 64 semicolon-separated entries / 4,096 chars like `Studio;Archive|paused`, or `"none"`) and optional `pageSize` (1–50, default 7), adding bot selection, a Bots roster with empty/paused states, per-row owners, search, and paging (with first/last controls beyond 2 pages). General `Param` strings remain capped at 512 chars; larger bounds apply only to `Param`s bound exclusively to `TaskTracker` `items` or `bots`. Optional `labels` overrides the 6 pipe-separated status labels; `footnote` overrides the snapshot note; bare `search` enables search in single mode.

```jsx
<UI title="Studio · Tasks">
  <TaskTracker
    scope="Studio · Open + closed today"
    updated="Example · 9:00 AM"
    items="101|needs_you|Approve poster|Two drafts ready|Studio||Pick option A or B|Drafts uploaded|0;102|in_progress|Book room|Venue checking dates|Studio|Issue example/events#23|Confirm Friday slot|Two venues queried|2"
  />
</UI>
```
