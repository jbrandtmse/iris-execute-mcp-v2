#!/usr/bin/env node
/**
 * Story 46.1 (Rule #36) -- captures the terminal output of the real `ZZDUMP` command for the fixture values of the
 * `iris_global_hexdump` oracle, and writes it to `src/__tests__/fixtures/zzdump-captures.json`.
 *
 *   node packages/iris-dev-mcp/scripts/capture-zzdump-fixtures.mjs --state <throwaway state file>
 *
 * There is no default target: `--state` names a throwaway container started with `scripts/throwaway-iris.mjs up`, and the
 * capture runs through `scripts/throwaway-iris.mjs session --namespace USER` against it, never against any other
 * instance. The capture is read-only: it only runs ZZDUMP over local variables and writes no global.
 *
 * What it does, per fixture: builds the value in the local `v`, runs `ZZDUMP v` between two marker lines, and writes a META
 * line with the length, wideness and `$vector` state of the dumped value. The session output is decoded as UTF-8 and must
 * hold no carriage return. The text between the BEGIN and END markers must start and end with a line feed; `dump` is that
 * text without them. The JSON file is written only after the script has parsed its own output back, with every character
 * above U+007E written as a `\uXXXX` escape so that the file is plain ASCII. Nothing in it is edited by hand.
 */

import { execFileSync } from "node:child_process";
import { closeSync, mkdtempSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "..", "..", "..");
const throwaway = path.join(repoRoot, "scripts", "throwaway-iris.mjs");
const outFile = path.join(here, "..", "src", "__tests__", "fixtures", "zzdump-captures.json");

/**
 * The fixture definitions: `setup` leaves the value in the local `v`. `lines` is an optional 1-based inclusive range of
 * dump lines to keep (for a value whose full dump is too long to commit).
 */
export const FIXTURES = [
  { id: "narrow-13", setup: 'Set v="Hello, World!"' },
  { id: "narrow-16", setup: 'Set v="ABCDEFGHIJKLMNOP"' },
  { id: "narrow-43", setup: 'Set v="The quick brown fox jumps over the lazy dog"' },
  { id: "narrow-300", setup: 'Set v="" For i=0:1:299 { Set v=v_$C(33+(i#94)) }' },
  { id: "control", setup: 'Set v=$C(0,1,9,10,13,27,31,32,126,127,128,159,160,255)_"z"' },
  { id: "wide", setup: 'Set v="A"_$C(233,8364,20013)_"BCDEFGHIJ"' },
  { id: "wide-control", setup: 'Set v=$C(8364,0,10,133,8232,65279)_"x"' },
  { id: "surrogate", setup: 'Set v=$C(55357,56832,55296)_"x"' },
  { id: "list", setup: 'Set v=$LB(1,"ab",2.5)' },
  { id: "vector", setup: 'Set $VECTOR(v,1,"integer")=1,$VECTOR(v,2,"integer")=2' },
  { id: "empty", setup: 'Set v=""' },
  { id: "long-65539", setup: 'Set v="" For i=0:1:65538 { Set v=v_$C(65+(i#26)) }', lines: [4096, 4097] },
];

/** The terminal commands of the capture session for `fixtures`. */
export function buildSessionScript(fixtures) {
  const lines = ['Do ##class(%SYS.NLS.Device).SetIO("UTF8")', 'Write "@@ZZ46 ZV ",$ZV,!'];
  for (const { id, setup } of fixtures) {
    lines.push(
      `Kill v ${setup} Write !,"@@ZZ46 BEGIN ${id}" ZZDUMP v Write !,"@@ZZ46 END ${id}",! ` +
        `Set x=v If $IsVector(x),x'="" { Set x=$ZU(220,x,3) } ` +
        `Write "@@ZZ46 META ${id} ",$Length(x),",",$ZISWIDE(x),",",($IsVector(v)&&(v'="")),!`,
    );
  }
  lines.push("Halt");
  return `${lines.join("\n")}\n`;
}

/** Count the occurrences of `needle` in `text`. */
function occurrences(text, needle) {
  let count = 0;
  for (let at = text.indexOf(needle); at !== -1; at = text.indexOf(needle, at + needle.length)) count += 1;
  return count;
}

/** Parse the session output into `{zv, fixtures}`; throws on anything that does not match the capture contract. */
export function parseCapture(output, fixtures) {
  if (output.includes("\r")) throw new Error("the session output holds a carriage return");
  const zvMatch = /^@@ZZ46 ZV (.*)$/m.exec(output);
  if (!zvMatch) throw new Error("no $ZV line in the session output");
  const captured = [];
  for (const { id, setup, lines } of fixtures) {
    // Each marker is followed by a line feed, so `wide` never matches the marker of `wide-control`.
    const begin = `@@ZZ46 BEGIN ${id}\n`;
    const end = `@@ZZ46 END ${id}\n`;
    if (occurrences(output, begin) !== 1 || occurrences(output, end) !== 1) {
      throw new Error(`${id}: the BEGIN and END markers must each appear exactly once in the session output`);
    }
    const from = output.indexOf(begin) + begin.length - 1;
    const to = output.indexOf(end);
    if (to < from) throw new Error(`${id}: END before BEGIN`);
    const between = output.slice(from, to);
    if (!between.startsWith("\n") || !between.endsWith("\n")) {
      throw new Error(`${id}: the text between the markers must start and end with a line feed`);
    }
    let dump = between === "\n" ? "" : between.slice(1, -1);
    const meta = new RegExp(`^@@ZZ46 META ${id} (\\d+),(\\d+),(\\d+)$`, "m").exec(output);
    if (!meta) throw new Error(`${id}: no META line`);
    const entry = { id, setup };
    if (lines !== undefined) {
      const all = dump.split("\n");
      const [first, last] = lines;
      dump = all.slice(first - 1, last).join("\n");
      entry.dump = dump;
      entry.lineRange = [first, last];
    } else {
      entry.dump = dump;
    }
    entry.length = Number(meta[1]);
    entry.wide = meta[2] !== "0";
    entry.vector = meta[3] !== "0";
    captured.push(entry);
  }
  return { zv: zvMatch[1], fixtures: captured };
}

/** `JSON.stringify` with two-space indentation and every character above U+007E written as a `\uXXXX` escape. */
export function toAsciiJson(value) {
  return JSON.stringify(value, null, 2).replace(
    /[\u007f-\uffff]/g,
    (ch) => `\\u${ch.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
}

function main(argv) {
  const at = argv.indexOf("--state");
  const state = at === -1 ? undefined : argv[at + 1];
  if (!state || state.startsWith("--") || argv.length !== 2) {
    process.stderr.write("usage: node packages/iris-dev-mcp/scripts/capture-zzdump-fixtures.mjs --state <throwaway state file>\n");
    return 2;
  }
  const dir = mkdtempSync(path.join(tmpdir(), "zzdump-capture-"));
  try {
    const script = path.join(dir, "capture.script");
    writeFileSync(script, buildSessionScript(FIXTURES), "utf8");
    // The session output goes to a file, not a pipe: throwaway-iris.mjs exits right after writing it, and a pipe
    // holds only the first 64 KiB of an output this large.
    const outPath = path.join(dir, "session.out");
    const outFd = openSync(outPath, "w");
    try {
      execFileSync(
        process.execPath,
        [throwaway, "session", "--state", path.resolve(state), "--namespace", "USER", "--script", script],
        { stdio: ["ignore", outFd, "inherit"], timeout: 540_000 },
      );
    } finally {
      closeSync(outFd);
    }
    const parsed = parseCapture(readFileSync(outPath).toString("utf8"), FIXTURES);
    const document = {
      capturedWith: "node packages/iris-dev-mcp/scripts/capture-zzdump-fixtures.mjs --state <throwaway state file>",
      zv: parsed.zv,
      capturedAt: new Date().toISOString(),
      fixtures: parsed.fixtures,
    };
    const text = `${toAsciiJson(document)}\n`;
    if (JSON.stringify(JSON.parse(text)) !== JSON.stringify(document)) {
      throw new Error("the JSON file does not parse back to the captured document");
    }
    writeFileSync(outFile, text, "utf8");
    process.stdout.write(`wrote ${parsed.fixtures.length} fixtures to ${outFile}\n`);
    return 0;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
