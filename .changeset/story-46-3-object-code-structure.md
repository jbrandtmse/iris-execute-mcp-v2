---
"@iris-mcp/dev": minor
---

feat: `iris_routine_objcode` returns a class's method table and each code routine's strings and method blocks (Story 46.3, Epic 46, `S-46.2-objcode-tool`)

- For a class: the method table (name, code routine, payload offset, argument count read there, class or instance, private, property methods). Per code routine: the strings of its string table and a hex dump of each method's block.
- New optional input `method`: the output is limited to that method's row and block.
- Each list is limited and paged by the payload `offset`. A row that cannot be verified says `verified: false` with a reason; a part that does not match the observed structure says `decoded: false`. The structure is inferred from IRIS 2026.2 Build 221U. It does not name or explain instructions.
- No new tool, governance key, IRIS route or bootstrapped class.
