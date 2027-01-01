---
"@iris-mcp/dev": minor
---

feat: one vocabulary for `iris_global_hexdump` and `iris_routine_objcode` (Story 46.4, Epic 46; no earlier release has either tool)

- The window size of `iris_routine_objcode` is `maxLength`, as in `iris_global_hexdump`.
- A cut dump of either tool carries `nextOffset`, the `offset` to pass to continue.
- Descriptions and text headings say what the tools do. `method` on a name such as `X.1` says to ask for the class, and with an unread method table every code routine of the class comes back with its payload window.
- Default states are unchanged, and no IRIS route or class changes.
