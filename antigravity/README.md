# Intelligent UI for Antigravity

Use the Antigravity App (2.34 or later) for inline interactive figures. CLI and IDE clients receive a text summary. The plugin starts a local Node.js MCP server over standard input and output. No network listener, cloud account, personal template directory or Orca installation is needed.

From the source repository, run `node antigravity/build.mjs` and `node --test antigravity/test.mjs`. In the built plugin directory run `agy plugin validate . --strict` followed by `agy plugin install .`. If the app is already running, check Plugins → Installed → Intelligent UI → MCP and restart the figures server if needed.

In an Orca session, this server exposes no tools or UI resources. In Antigravity, visual_list returns IDs and titles by default. Supply a query to see matching examples. Only clients advertising MCP Apps receive compiled figure data. Restart an existing server after an upgrade so it picks up these changes.

Try “用 Intelligent UI 画一个能勾选车票、证件、充电器的清单”. Check that the progress changes on click and the answer contains no HTML filename. Interaction stays in the card. The model receives no checkbox state. Use `agy plugin uninstall intelligent-ui` to remove this plugin.

[Antigravity MCP Apps](https://antigravity.google/docs/mcp-apps/) · [Plugin format](https://antigravity.google/docs/build-plugins/)
