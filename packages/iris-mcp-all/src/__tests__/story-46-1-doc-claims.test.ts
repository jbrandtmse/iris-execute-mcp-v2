/**
 * Story 46.1 QA -- the documents say what `iris_global_hexdump` is and what state it ships in (Rules #30, #43, #51, #45).
 *
 * Written from the spec's docs tasks, over the repository's documents and the shared declaration, not over the implementation's own
 * wording. It pins what a reader needs at the point of use:
 *  - the dev README lists the tool and its details block states the defaults, the ceiling and the default state (enabled; off under
 *    `IRIS_DATA_POLICY=block`; not in `core`);
 *  - `tool_support.md` has the row, the PHI scope row (`residual`, `off`) and the rollup row (13 / 33 / 34);
 *  - the root README's two `block` lists equal `DATA_POLICY_BLOCK_KEYS` in order, and the stated key count equals the declared count
 *    (counted mechanically, Rule #51);
 *  - the CHANGELOG entry and the changeset name both sanction ids, and the changeset bumps `@iris-mcp/dev` and `@iris-mcp/shared` minor.
 *
 * Mutation (Rule #59, 2026-11-29): `iris_global_hexdump` dropped from the second README `block` list -> the README list pin is red.
 * No docker, no IRIS.
 */

import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { REPO_ROOT } from "./pack-fixture";
import { DATA_POLICY_BLOCK_KEYS } from "../../../shared/src/data-policy.js";

const read = (relative: string): string => readFileSync(path.join(REPO_ROOT, relative), "utf8");
const squash = (text: string): string => text.replace(/\s+/g, " ");

const KEY = "iris_global_hexdump";
const rootReadme = squash(read("README.md"));
const devReadme = read("packages/iris-dev-mcp/README.md");
const toolSupport = read("tool_support.md");
const changelog = read("CHANGELOG.md");
const CHANGESET = ".changeset/story-46-1-hex-dump-of-a-global-node.md";

/** The text of the dev README's details block of the tool: from its `<summary>` to the closing `</details>`. */
function detailsBlock(): string {
  const start = devReadme.indexOf(`<summary><strong>${KEY}</strong>`);
  expect(start, "the dev README has a details block for the tool").toBeGreaterThan(-1);
  return squash(devReadme.slice(start, devReadme.indexOf("</details>", start)));
}

describe("Story 46.1: the dev README documents the tool at its point of use (Rule #30)", () => {
  it("lists it in the tool table with its inputs and hints", () => {
    const row = devReadme.split("\n").find((line) => line.startsWith(`| \`${KEY}\``));
    expect(row, "a table row for the tool").toBeDefined();
    expect(row).toContain("`global`, `subscripts?`, `namespace?`, `offset?`, `maxLength?`");
    expect(row).toMatch(/readOnly/);
  });

  it("states the defaults, the ceiling, the layout and the default state in the details block", () => {
    const block = detailsBlock();

    expect(block).toContain("`offset` (an integer from 0, default 0)");
    expect(block).toContain("`maxLength` (an integer from 1 to 4096, default 1024)");
    expect(block).toContain("ZZDUMP");
    expect(block).toContain("enabled by default");
    expect(block).toContain("`IRIS_DATA_POLICY=block` turns it off");
    expect(block).toContain("not in the `core`");
    expect(block, "an undefined node is a normal response").toContain("`defined: false`, `dollarData: 0`");
  });

  it("never names a REST path in the details block", () => {
    expect(detailsBlock()).not.toMatch(/\/global\/dump|\/api\/executemcp/);
  });
});

describe("Story 46.1: tool_support.md carries the row, the PHI scope row and the rollup", () => {
  it("has row 33 for the tool, an ExecuteMCPv2-backed one", () => {
    const row = toolSupport.split("\n").find((line) => line.startsWith(`| 33 | \`${KEY}\``));
    expect(row, "row 33").toBeDefined();
    expect(row).toContain("ExecuteMCPv2");
  });

  it("has the PHI scope row: a residual, off under block, dated 2026-11-29", () => {
    const row = toolSupport.split("\n").find((line) => line.startsWith(`| \`${KEY}\` | residual | off |`));
    expect(row, "the PHI scope row").toBeDefined();
    expect(row).toContain("2026-11-29");
  });

  it("has the rollup row as Story 46.2 moved it: 14 ExecuteMCPv2-backed dev tools, 34 package tools and 35 advertised (13, 33 and 34 when this story landed)", () => {
    expect(toolSupport).toContain("| 20 | 14 | 0 | **34** | **35** |");
  });
});

describe("Story 46.1: the root README's block lists equal DATA_POLICY_BLOCK_KEYS (Rule #51)", () => {
  const expectedList = DATA_POLICY_BLOCK_KEYS.map((key) => `\`${key}\``);

  it("the declared set is 16 keys and includes the tool exactly once", () => {
    expect(DATA_POLICY_BLOCK_KEYS).toHaveLength(16);
    expect(DATA_POLICY_BLOCK_KEYS.filter((key) => key === KEY)).toHaveLength(1);
  });

  it("each README list of the covered keys names every key, in declaration order", () => {
    const lists = rootReadme.split(/\*\*What `block` turns off(?: here)?\.\*\*/).slice(1);
    expect(lists, "the README has two block lists (the payload section and the 45.5 section)").toHaveLength(2);
    for (const text of lists) {
      let from = 0;
      for (const key of expectedList) {
        const at = text.indexOf(key, from);
        expect(at, `${key} appears, in order, in a README block list`).toBeGreaterThanOrEqual(from);
        from = at + key.length;
      }
    }
  });

  it("the README states the count of the declared set, and no stale 15", () => {
    expect(rootReadme).toContain(`(${DATA_POLICY_BLOCK_KEYS.length} keys)`);
    expect(rootReadme).not.toContain("(15 keys)");
  });
});

describe("Story 46.1: the CHANGELOG entry and the changeset", () => {
  it("the top entry is headed for the story and names both sanctions, the default state and the block coverage", () => {
    const heading = changelog.search(/^## \[(?:Unreleased|\d+\.\d+\.\d+ detail)\] - Story 46\.1: Hex Dump of a Global Node$/m);
    expect(heading, "the CHANGELOG has the Story 46.1 entry").toBeGreaterThan(-1);
    const next = changelog.indexOf("\n## ", heading + 4);
    const entry = squash(changelog.slice(heading, next === -1 ? undefined : next));

    expect(entry).toContain("`S-46.1-hexdump-tool`");
    expect(entry).toContain("`S-46.1-hexdump-governance`");
    expect(entry).toContain("enabled by default");
    expect(entry).toContain("`IRIS_DATA_POLICY=block` turns it off");
  });

  it("the changeset (while it exists) bumps dev and shared minor and carries the sanctions", () => {
    // `changeset version` consumes the file at the release, so it is checked only while it exists (Story 42.1's rule).
    if (!existsSync(path.join(REPO_ROOT, CHANGESET))) return;
    const changeset = read(CHANGESET);

    expect(changeset).toMatch(/^"@iris-mcp\/dev": minor$/m);
    expect(changeset).toMatch(/^"@iris-mcp\/shared": minor$/m);
    expect(changeset).toContain("`S-46.1-hexdump-tool`");
    expect(changeset).toContain("`S-46.1-hexdump-governance`");
  });
});
