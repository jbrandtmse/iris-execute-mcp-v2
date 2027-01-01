---
"@iris-mcp/dev": minor
"@iris-mcp/shared": minor
---

feat: `iris_routine_objcode`, a read-only inspector of the stored object code of a routine or class: header, segments and a window of the decompressed payload (Story 46.2, Epic 46, `S-46.2-objcode-tool`, `S-46.2-objcode-governance`)

- New `@iris-mcp/dev` tool `iris_routine_objcode` (dev 33 to 34 package tools): `name` (a routine or a class), `namespace`, `offset` (default 0) and `maxLength` (default 1024, at most 4096). Per routine it returns the decoded header, the segments (compression, uncompressed and stored length), the subnodes, the routine index entry, the mapped database and a hex dump of the decompressed payload window in the layout of `ZZDUMP`; what cannot be decoded comes back as `decoded: false` with the reason and a dump of the stored bytes. The structure is inferred from IRIS 2026.2 Build 221U and labelled as such. It is not a disassembler. Zstandard decompression uses Node's built-in `node:zlib` (no new dependency).
- It is a read, so it is **enabled by default** (including under the read-only preset); it is in the `developer` preset and not in `core`. Its parent key is `iris_global_get`: an explicit disable of `iris_global_get` turns it off too, unless `iris_routine_objcode` is set explicitly. It reads code, not data, so `IRIS_DATA_POLICY=block` leaves it on.
- `BOOTSTRAP_VERSION` moves from `1.3.0+14.d8510ee0a835` to `1.3.0+15.ffa7ae64ec9d`: the new class `ExecuteMCPv2.REST.Routine` serves the additive route `GET /routine/objcode`, and `ExecuteMCPv2.REST.Dispatch` gains the route line (36 bootstrapped classes). Run one server start with the automatic install on, or `zpm`, after the release that carries it.
