/**
 * Story 46.2 -- the documents say what `iris_routine_objcode` is and what state it ships in (Rules #30, #43, #51, #45).
 *
 * Written from the spec's docs tasks, over the repository's documents and the shared declarations, not over the implementation's own
 * wording. It pins what a reader needs at the point of use:
 *  - the dev README lists the tool and its details block states the defaults, the ceiling, the inference label and the default state
 *    (enabled; stays on under `IRIS_DATA_POLICY=block`; parent `iris_global_get`; not in `core`);
 *  - `tool_support.md` has row 34, the PHI scope row (`residual`, `on`) and the rollup row (14 / 34 / 35);
 *  - the tool is NOT among the keys `block` turns off, and the stated key count is still the declared one (owner decision 3);
 *  - the CHANGELOG entry and the changeset name both sanction ids, and the changeset bumps `@iris-mcp/dev` and `@iris-mcp/shared` minor.
 *
 * Mutation (Rule #59, 2026-11-30): the `iris_routine_objcode` row of the PHI scope table removed from `tool_support.md` -> the scope-row pin
 * is red. No docker, no IRIS.
 */

import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { REPO_ROOT } from "./pack-fixture";
import { DATA_POLICY_BLOCK_KEYS } from "../../../shared/src/data-policy.js";

const read = (relative: string): string => readFileSync(path.join(REPO_ROOT, relative), "utf8");
const squash = (text: string): string => text.replace(/\s+/g, " ");

const KEY = "iris_routine_objcode";
const rootReadme = squash(read("README.md"));
const devReadme = read("packages/iris-dev-mcp/README.md");
const toolSupport = read("tool_support.md");
const changelog = read("CHANGELOG.md");
const CHANGESET = ".changeset/story-46-2-object-code-inspector.md";

/** The text of the dev README's details block of the tool: from its `<summary>` to the closing `</details>`. */
function detailsBlock(): string {
  const start = devReadme.indexOf(`<summary><strong>${KEY}</strong>`);
  expect(start, "the dev README has a details block for the tool").toBeGreaterThan(-1);
  return squash(devReadme.slice(start, devReadme.indexOf("</details>", start)));
}

describe("Story 46.2: the dev README documents the tool at its point of use (Rule #30)", () => {
  it("lists it in the tool table with its inputs and hints", () => {
    const row = devReadme.split("\n").find((line) => line.startsWith(`| \`${KEY}\``));
    expect(row, "a table row for the tool").toBeDefined();
    expect(row).toContain("`name`, `namespace?`, `offset?`, `maxLength?`");
    expect(row).toMatch(/readOnly/);
  });

  it("states the defaults, the ceiling, the inference label, the limits and the default state in the details block", () => {
    const block = detailsBlock();

    expect(block).toContain("`offset` (an integer from 0, default 0)");
    expect(block).toContain("`maxLength` (an integer from 1 to 4096, default 1024)");
    expect(block).toContain("inferred from IRIS 2026.2 Build 221U");
    expect(block).toContain("not a disassembler or a decompiler");
    expect(block).toContain("`decoded: false`");
    expect(block).toContain("at most 64 segments of at most 65,536 bytes each");
    expect(block).toContain("enabled by default");
    expect(block).toContain("`IRIS_DATA_POLICY=block` leaves it on");
    expect(block).toContain("Its parent key is `iris_global_get`");
    expect(block).toContain("not in the `core`");
    expect(block, "a name with no object code is a normal response").toContain("`found: false`");
  });

  it("never names a REST path in the details block's description of the tool, only in the IRIS-side bullet", () => {
    const block = detailsBlock();
    const beforeIrisSide = block.slice(0, block.indexOf("**IRIS side.**"));

    expect(beforeIrisSide).not.toMatch(/\/routine\/objcode|\/api\/executemcp/);
  });
});

describe("Story 46.2: tool_support.md carries the row, the PHI scope row and the rollup", () => {
  it("has row 34 for the tool, an ExecuteMCPv2-backed one", () => {
    const row = toolSupport.split("\n").find((line) => line.startsWith(`| 34 | \`${KEY}\``));
    expect(row, "row 34").toBeDefined();
    expect(row).toContain("ExecuteMCPv2");
    expect(row).toContain("enabled by default");
  });

  it("has the PHI scope row: a residual, on under block, dated 2026-11-30", () => {
    const row = toolSupport.split("\n").find((line) => line.startsWith(`| \`${KEY}\` | residual | on |`));
    expect(row, "the PHI scope row").toBeDefined();
    expect(row).toContain("2026-11-30");
  });

  it("has the rollup row with 14 ExecuteMCPv2-backed dev tools, 34 package tools and 35 advertised", () => {
    expect(toolSupport).toContain("| 20 | 14 | 0 | **34** | **35** |");
  });
});

describe("Story 46.2: the tool is not covered by dataPolicy block (owner decision 3)", () => {
  it("is not among the keys the README says block turns off, and the declared set is still 16 keys", () => {
    expect(DATA_POLICY_BLOCK_KEYS).not.toContain(KEY);
    expect(DATA_POLICY_BLOCK_KEYS).toHaveLength(16);
    const lists = rootReadme.split(/\*\*What `block` turns off(?: here)?\.\*\*/).slice(1);
    expect(lists, "the README has two block lists").toHaveLength(2);
    for (const text of lists) {
      const paragraph = text.slice(0, text.indexOf("An explicit"));
      expect(paragraph).not.toContain(KEY);
    }
  });

  it("the root README names the parent key relation", () => {
    expect(rootReadme).toContain("`iris_routine_objcode` declares the same parent (Story 46.2)");
  });
});

describe("Story 46.2: the CHANGELOG entry and the changeset", () => {
  it("the top entry is headed for the story and names both sanctions, the default state, the parent key and the inference label", () => {
    const heading = changelog.search(/^## \[(?:Unreleased|\d+\.\d+\.\d+ detail)\] - Story 46\.2: Object-Code Inspector: Header, Segments and Payload$/m);
    expect(heading, "the CHANGELOG has the Story 46.2 entry").toBeGreaterThan(-1);
    const next = changelog.indexOf("\n## ", heading + 4);
    const entry = squash(changelog.slice(heading, next === -1 ? undefined : next));

    expect(entry).toContain("`S-46.2-objcode-tool`");
    expect(entry).toContain("`S-46.2-objcode-governance`");
    expect(entry).toContain("enabled by default");
    expect(entry).toContain("parent key is `iris_global_get`");
    expect(entry).toContain("2026.2 Build 221U");
    expect(entry).toContain("`IRIS_DATA_POLICY=block` leaves it on");
  });

  it("the changeset (while it exists) bumps dev and shared minor and carries the sanctions", () => {
    // `changeset version` consumes the file at the release, so it is checked only while it exists (Story 42.1's rule).
    if (!existsSync(path.join(REPO_ROOT, CHANGESET))) return;
    const changeset = read(CHANGESET);

    expect(changeset).toMatch(/^"@iris-mcp\/dev": minor$/m);
    expect(changeset).toMatch(/^"@iris-mcp\/shared": minor$/m);
    expect(changeset).toContain("`S-46.2-objcode-tool`");
    expect(changeset).toContain("`S-46.2-objcode-governance`");
  });
});
