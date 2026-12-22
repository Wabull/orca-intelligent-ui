---
name: inline-figures
description: Antigravity 内联图解、清单与交互图表。Antigravity only, outside Orca.
---

# Inline figures in Antigravity

In Orca, stop here and follow the Orca intelligent-ui skill. Otherwise use the plugin’s visual_render once per useful figure, near the related explanation. Never resend successful renders or print JSX, file links or Orca directives.

Use the user's language. Pass a short plain-text explanation as `summary` for clients without interactive views. Include the essential data or result, never just “see the figure”. The card state is local. Don't wait for a click or claim to know which options the user chose.

Skip lookup when you know the template. Use `visual_list` with a specific `query` for parameter examples. Replace sample data with the user's values. For a custom figure, see [restricted JSX](jsx.en.md) or [中文语法](jsx.md). For "Show me my workspace" or workspace understanding and optimization views (`workspace-checkup` and the 13 `workspace-*` templates), see the [workspace checkup guide](workspace-checkup/README.md). Use a single UI root and a concise title. Keep each figure under 800 px when possible.

```jsx
<UI title="出行准备">
  <Use id="checklist" caption="行前核对" items="车票|证件|充电器" checked="100"/>
</UI>
```

Supply literal labels and numeric parameters only. Never pass arbitrary scripts, local paths or remote images. Respect requests for text only.
