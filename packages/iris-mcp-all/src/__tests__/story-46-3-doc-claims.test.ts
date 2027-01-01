/**
 * Story 46.3 -- the documents say what the structure parts of `iris_routine_objcode` hold and do not hold (Rules #30, #43, #45).
 *
 * Written from the spec's docs task, over the repository's documents. It pins what a reader needs at the point of use:
 *  - the dev README's table row lists the `method` input, and its details block states the parts, what `verified` means, the limits and
 *    paging, what is not listed, and the default state;
 *  - `tool_support.md` has the story note;
 *  - the CHANGELOG entry names `S-46.2-objcode-tool` as the entry that now carries the tool, and the changeset bumps `@iris-mcp/dev` minor.
 *
 * Mutation (Rule #59): the "Limits and paging" bullet removed from the dev README -> the details-block pin is red. No docker, no IRIS.
 */

import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { REPO_ROOT } from "./pack-fixture";

const read = (relative: string): string => readFileSync(path.join(REPO_ROOT, relative), "utf8");
const squash = (text: string): string => text.replace(/\s+/g, " ");

const KEY = "iris_routine_objcode";
const devReadme = read("packages/iris-dev-mcp/README.md");
const toolSupport = read("tool_support.md");
const changelog = read("CHANGELOG.md");
const CHANGESET = ".changeset/story-46-3-object-code-structure.md";

function detailsBlock(): string {
  const start = devReadme.indexOf(`<summary><strong>${KEY}</strong>`);
  expect(start, "the dev README has a details block for the tool").toBeGreaterThan(-1);
  return squash(devReadme.slice(start, devReadme.indexOf("</details>", start)));
}

describe("Story 46.3: the dev README documents the structure parts at the point of use", () => {
  it("lists the method input in the tool table", () => {
    const row = devReadme.split("\n").find((line) => line.startsWith(`| \`${KEY}\``));
    expect(row).toContain("`offset?`, `maxLength?`, `method?`");
  });

  it("states the input, the parts, what verified means, the limits, paging, what is not listed and the default state", () => {
    const block = detailsBlock();

    for (const clause of [
      "`method` (optional, 1 to 220 characters, exact and case-sensitive)",
      "`methodTable`",
      "`verified: true` means only that the offset lands on an observed block start",
      "none is dropped",
      "Abstract methods",
      "`strings`",
      "inside a method's bytes (a number, a single character, and in some expressions a longer literal)",
      "does not tell literals from names",
      "To read the rest of a cut string",
      "or a string list that reads in two different ways, is `decoded: false`",
      "keeps its payload window",
      "`methodBlocks`",
      "`methodFound: false`",
      "At most 64 rows, 64 strings and 80 characters of one string",
      "`nextOffset`",
      "`inferredFrom`",
      "`decoded: false`",
      "it does not name or explain instructions",
      "enabled by default",
    ]) {
      expect(block, clause).toContain(clause);
    }
    // The only `verified` is a row's: a string list is decoded or it is not.
    expect(block).not.toContain("`strings` carries its own `verified`");
    expect(block).not.toContain("gets no method table");
  });
});

describe("Story 46.3: tool_support.md, the CHANGELOG and the changeset", () => {
  it("tool_support.md has the story note", () => {
    expect(toolSupport).toContain("**Story 46.3 (2026-12-30)");
  });

  it("the CHANGELOG entry names the ledger entry that carries the tool and the inference label", () => {
    const heading = changelog.search(
      /^## \[(?:Unreleased|\d+\.\d+\.\d+ detail)\] - Story 46\.3: Object-Code Inspector: Method Table, Name Pool and Method Blocks$/m,
    );
    expect(heading, "the CHANGELOG has the Story 46.3 entry").toBeGreaterThan(-1);
    const next = changelog.indexOf("\n## ", heading + 4);
    const entry = squash(changelog.slice(heading, next === -1 ? undefined : next));

    expect(entry).toContain("`S-46.2-objcode-tool`");
    expect(entry).toContain("2026.2 Build 221U");
    expect(entry).toContain("enabled by default");
  });

  it("the changeset (while it exists) bumps dev minor", () => {
    // `changeset version` consumes the file at the release, so it is checked only while it exists (Story 42.1's rule).
    if (!existsSync(path.join(REPO_ROOT, CHANGESET))) return;
    expect(read(CHANGESET)).toMatch(/^"@iris-mcp\/dev": minor$/m);
  });
});
