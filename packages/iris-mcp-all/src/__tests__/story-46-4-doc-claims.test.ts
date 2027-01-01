/**
 * Story 46.4 -- the documents say how `iris_global_hexdump` and `iris_routine_objcode` continue a cut dump, what the counts and the
 * `method` answers mean, and what the inspector can show under `dataPolicy: block` (Rules #30, #43, #45).
 *
 * Written from the spec's docs task, over the repository's documents:
 *  - the dev README states `nextOffset` for both dumps, limits the `unknown` entries to the header and the segments, and states the
 *    `total`, `offset`, unread-table and `X.1` behavior of `method`;
 *  - the `tool_support.md` scope row names the cached-query residual and the owner's decision;
 *  - the CHANGELOG has the 46.4 entry, and the 46.2 entry does not announce a later story;
 *  - the comment of the dev package's `prepublish-gate.mjs` names every class the live gate writes.
 *
 * Mutation (Rule #59): the `((literal))` clause removed from the scope row, or `ZZ46ObjGate.Wide` removed from the gate comment ->
 * the matching pin is red. No docker, no IRIS.
 */

import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { REPO_ROOT } from "./pack-fixture";

const read = (relative: string): string => readFileSync(path.join(REPO_ROOT, relative), "utf8");
const squash = (text: string): string => text.replace(/\s+/g, " ");

const devReadme = read("packages/iris-dev-mcp/README.md");
const toolSupport = read("tool_support.md");
const changelog = read("CHANGELOG.md");
const CHANGESET = ".changeset/story-46-4-one-vocabulary.md";

function detailsBlock(tool: string): string {
  const start = devReadme.indexOf(`<summary><strong>${tool}</strong>`);
  expect(start, `the dev README has a details block for ${tool}`).toBeGreaterThan(-1);
  return squash(devReadme.slice(start, devReadme.indexOf("</details>", start)));
}

/** The CHANGELOG entry of a story, squashed. */
function entryOf(heading: RegExp): string {
  const start = changelog.search(heading);
  expect(start, String(heading)).toBeGreaterThan(-1);
  const next = changelog.indexOf("\n## ", start + 4);
  return squash(changelog.slice(start, next === -1 ? undefined : next));
}

describe("Story 46.4: the dev README", () => {
  it("says for both dumps that truncated means more follows and nextOffset continues", () => {
    for (const [tool, truncated] of [
      ["iris_global_hexdump", "`truncated` is true when more follows"],
      ["iris_routine_objcode", "When the payload is longer than the window, `truncated` is true"],
    ] as const) {
      const block = detailsBlock(tool);
      expect(block, tool).toContain(truncated);
      expect(block, tool).toContain("`nextOffset` is the `offset` to pass to continue");
    }
  });

  it("limits the unknown entries to the header and the segments", () => {
    const block = detailsBlock("iris_routine_objcode");

    expect(block).toContain("In the header and the `segments` entries, bytes whose meaning is not known come back as `unknown` entries");
  });

  it("states what total and offset mean with method, and the two answers that give a way forward", () => {
    const block = detailsBlock("iris_routine_objcode");

    for (const clause of [
      "`total` counts the whole part",
      "`offset` applies to the method's block, not to its row",
      "keeps its payload window",
      "every code routine is returned with its payload window",
      "`methodReason` says to ask for the class",
    ]) {
      expect(block, clause).toContain(clause);
    }
  });
});

describe("Story 46.4: tool_support.md, the CHANGELOG, the changeset and the gate comment", () => {
  it("the inspector's scope row names the cached-query residual and stays on under block", () => {
    const row = toolSupport.split("\n").find((line) => line.startsWith("| `iris_routine_objcode` | residual | on |")) ?? "";

    for (const clause of [
      "2026-11-30",
      "The object code of a cached query (`%sqlcq.*`) can show a literal that the statement forces with double parentheses (`((literal))`)",
      "`block` leaves it on, by the owner's decision of 2027-01-01",
    ]) {
      expect(row, clause).toContain(clause);
    }
    expect(toolSupport).toContain("**Story 46.4 (2027-01-01)");
  });

  it("the CHANGELOG entry names the two sanction entries that carry the tools and the default states", () => {
    const entry = entryOf(/^## \[(?:Unreleased|\d+\.\d+\.\d+ detail)\] - Story 46\.4: One Vocabulary for the Two Inspection Tools$/m);

    for (const clause of ["`maxLength`", "`nextOffset`", "`S-46.1-hexdump-tool`", "`S-46.2-objcode-tool`", "No sanction is added", "enabled by default"]) {
      expect(entry, clause).toContain(clause);
    }
  });

  it("the 46.2 entry names maxLength and does not announce a later story", () => {
    const entry = entryOf(/^## \[(?:Unreleased|\d+\.\d+\.\d+ detail)\] - Story 46\.2: Object-Code Inspector: Header, Segments and Payload$/m);

    expect(entry).toContain("`maxLength`");
    expect(entry).not.toContain("Story 46.3");
    expect(entry).toContain("in the header and the segment list, bytes of unknown meaning are returned as `unknown`");
  });

  it("the changeset (while it exists) bumps dev minor", () => {
    // `changeset version` consumes the file at the release, so it is checked only while it exists (Story 42.1's rule).
    if (!existsSync(path.join(REPO_ROOT, CHANGESET))) return;
    expect(read(CHANGESET)).toMatch(/^"@iris-mcp\/dev": minor$/m);
  });

  it("the dev prepublish gate's comment names every class the object-code live gate writes", () => {
    const gate = read("packages/iris-dev-mcp/src/__tests__/routine-objcode-live-gate.test.ts");
    const classes = [...gate.matchAll(/^const [A-Z0-9_]+ = "(ZZ46ObjGate\.[A-Za-z0-9]+)";/gm)].map((match) => match[1] as string);
    expect(classes.length, "the live gate declares its classes as constants").toBeGreaterThanOrEqual(4);

    const script = read("packages/iris-dev-mcp/scripts/prepublish-gate.mjs");
    const end = script.indexOf('"src/__tests__/routine-objcode-live-gate.test.ts"');
    const start = script.lastIndexOf("// Story 46.2", end);
    expect(start, "the gate has the comment of the object-code live gate").toBeGreaterThan(-1);
    const comment = script.slice(start, end);
    for (const name of classes) expect(comment, name).toContain(name);
  });
});
