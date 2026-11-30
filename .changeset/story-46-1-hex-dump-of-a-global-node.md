---
"@iris-mcp/dev": minor
"@iris-mcp/shared": minor
---

feat: `iris_global_hexdump`, a read-only hex dump of one window of a global node's value in the layout of `ZZDUMP` (Story 46.1, Epic 46, `S-46.1-hexdump-tool`)

- New `@iris-mcp/dev` tool `iris_global_hexdump` (dev 32 to 33 package tools): `global`, `subscripts` and `namespace` as for `iris_global_get`, plus `offset` (default 0) and `maxLength` (default 1024, at most 4096). It returns `dump`, `defined`, `dollarData`, `length`, `wide`, `vector`, `offset`, `returned` and `truncated`; a truncated dump names the `offset` to continue from. The dump is formatted on IRIS by the new additive route `GET /global/dump`; the four existing `/global` routes are unchanged.
- It is a read, so it is **enabled by default** (including under the read-only preset); it is in the `developer` preset and not in `core`. Its parent key is `iris_global_get`: an explicit disable of `iris_global_get` turns it off too, unless `iris_global_hexdump` is set explicitly.
- `IRIS_DATA_POLICY=block` turns it off, with `iris_global_get` (`S-46.1-hexdump-governance`): `@iris-mcp/shared` adds it to `DATA_POLICY_BLOCK_KEYS`, which is now 16 keys as of 2026-11-29.
- `BOOTSTRAP_VERSION` moves from `1.3.0+13.864f12b75f7b` to `1.3.0+14.d8510ee0a835`: `ExecuteMCPv2.REST.Global` gains `DumpGlobal` and `FormatDump`, and `ExecuteMCPv2.REST.Dispatch` the route. Run one server start with the automatic install on, or `zpm`, after the release that carries it.
