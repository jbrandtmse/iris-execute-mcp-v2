/**
 * Story 46.2 (AD-12 pin, offline half; Rule #36) - `formatHexDump` renders the same text as the terminal `ZZDUMP`.
 *
 * Every NARROW capture in `fixtures/zzdump-captures.json` (taken from the real terminal command by
 *
 *   node packages/iris-dev-mcp/scripts/capture-zzdump-fixtures.mjs --state <throwaway state file>
 *
 * and, for the same bytes on the wire, by `GET /global/dump` in `global-hexdump-live-gate.test.ts`) is turned back into
 * bytes from its own hex column, and `formatHexDump` must reproduce the capture byte for byte. The live half of the pin
 * (`routine-objcode-live-gate.test.ts`) compares the renderer with the route on a window past offset 0x10000.
 *
 * Wide captures are out of scope: bytes are always narrow.
 */

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { formatHexDump } from "../tools/hex-dump.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));

interface Capture {
  id: string;
  dump: string;
  length: number;
  wide: boolean;
  vector: boolean;
  lineRange?: [number, number];
}

const CAPTURES = (
  JSON.parse(readFileSync(path.join(HERE, "fixtures", "zzdump-captures.json"), "utf8")) as { fixtures: Capture[] }
).fixtures;
const NARROW = CAPTURES.filter((entry) => !entry.wide);

/** The bytes and the first line's label of a narrow capture, read from its hex column. */
function bytesOf(dump: string): { bytes: Uint8Array; firstLabel: number } {
  if (dump === "") return { bytes: new Uint8Array(0), firstLabel: 0 };
  const values: number[] = [];
  let firstLabel = -1;
  for (const line of dump.split("\n")) {
    const match = /^([0-9A-F]{4,}): /.exec(line);
    if (!match?.[1]) throw new Error(`no label in capture line ${JSON.stringify(line)}`);
    if (firstLabel < 0) firstLabel = parseInt(match[1], 16);
    const hexColumn = line.slice(match[0].length, 62).trim();
    for (const group of hexColumn.split(" ")) values.push(parseInt(group, 16));
  }
  return { bytes: Uint8Array.from(values), firstLabel };
}

describe("formatHexDump against the ZZDUMP captures (Story 46.2, AD-12)", () => {
  it("has narrow captures to pin, including the empty value and a window past 0x10000", () => {
    const ids = NARROW.map((entry) => entry.id);
    expect(ids).toEqual(expect.arrayContaining(["narrow-13", "narrow-16", "narrow-43", "narrow-300", "control", "list", "vector", "empty", "long-65539"]));
    expect(NARROW.find((entry) => entry.id === "long-65539")?.lineRange).toEqual([4096, 4097]);
  });

  for (const entry of NARROW) {
    it(`${entry.id}: renders the capture byte for byte`, () => {
      const { bytes, firstLabel } = bytesOf(entry.dump);
      expect(formatHexDump(bytes, firstLabel)).toBe(entry.dump);
    });
  }

  it("long-65539: the labels cross from FFF0 to the five-digit 10000", () => {
    const entry = NARROW.find((candidate) => candidate.id === "long-65539");
    if (!entry) throw new Error("no long-65539 capture");
    const { bytes, firstLabel } = bytesOf(entry.dump);
    expect(firstLabel).toBe(0xfff0);
    const lines = formatHexDump(bytes, firstLabel).split("\n");
    expect(lines.map((line) => line.slice(0, line.indexOf(":")))).toEqual(["FFF0", "10000"]);
  });

  it("control: bytes 0-31 and 127-159 show as a dot, 160 and 255 as themselves", () => {
    const entry = NARROW.find((candidate) => candidate.id === "control");
    if (!entry) throw new Error("no control capture");
    const text = formatHexDump(bytesOf(entry.dump).bytes, 0).slice(62);
    expect(text).toBe(".......\u0020~...\u00a0\u00ffz");
  });

  it("an empty window renders as the empty string, and an offset only moves the labels", () => {
    expect(formatHexDump(new Uint8Array(0), 0)).toBe("");
    expect(formatHexDump(new Uint8Array(0), 4096)).toBe("");
    const two = Uint8Array.from([0x41, 0x42]);
    expect(formatHexDump(two, 0x2f).startsWith("002F: 41 42 ")).toBe(true);
    expect(formatHexDump(two, 0x2f)).toHaveLength(62 + 2);
  });
});
