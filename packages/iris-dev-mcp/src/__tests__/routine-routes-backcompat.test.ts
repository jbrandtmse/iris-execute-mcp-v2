/**
 * Story 46.2 (AC 46.2.2; AD-33, AD-35, Rules #7, #15, #19) - `GET /routine/objcode` is additive, and its handler is read-only.
 *
 * `REST/Dispatch.cls` gains one route and the new class `REST/Routine.cls` carries its handler. Pinned here:
 *
 *  - `Dispatch.cls` and the generated embed hold exactly one `/routine/objcode` route line, and every other route line, in
 *    order, hashes to the 105 route lines of the revision before the story (the lines are compared by hash, so a changed,
 *    dropped or reordered line fails); a later story lists its own new route line in `LATER_STORY_ROUTES`;
 *  - `Global.cls` (the `/global` handlers and `FormatDump`) is byte-identical to that revision, in the source and the embed;
 *  - `Routine.cls` keeps the REST handler rules and the inert, read-only rules that no test of the route can see: no
 *    `New $NAMESPACE`, no `$Get(` around a method call, no `Xecute`, no indirection, no global write, the name check before
 *    the namespace switch, a `Catch` that restores the namespace first, and one render of the result.
 *
 * The hashes were captured with:
 *
 *   git show 8460dcbd1885a6a4389e6917649b3c22b8a07505:src/ExecuteMCPv2/REST/Dispatch.cls   (the `<Route ` lines, LF-joined)
 *   git show 8460dcbd1885a6a4389e6917649b3c22b8a07505:src/ExecuteMCPv2/REST/Global.cls
 *
 * Needs no IRIS.
 */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { BOOTSTRAP_CLASSES } from "@iris-mcp/shared";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REST_DIR = path.resolve(HERE, "..", "..", "..", "..", "src", "ExecuteMCPv2", "REST");
const read = (name: string): string => readFileSync(path.join(REST_DIR, name), "utf8");
const DISPATCH_SOURCE = read("Dispatch.cls");
const GLOBAL_SOURCE = read("Global.cls");
const ROUTINE_SOURCE = read("Routine.cls");
const DISPATCH_EMBED = BOOTSTRAP_CLASSES.get("ExecuteMCPv2.REST.Dispatch.cls") ?? "";
const GLOBAL_EMBED = BOOTSTRAP_CLASSES.get("ExecuteMCPv2.REST.Global.cls") ?? "";
const ROUTINE_EMBED = BOOTSTRAP_CLASSES.get("ExecuteMCPv2.REST.Routine.cls") ?? "";

/** The sha256 of the 105 `<Route ` lines (LF-joined) and of `Global.cls` at revision 8460dcbd1885a6a4389e6917649b3c22b8a07505. */
const PRE_STORY_ROUTE_LINES_SHA256 = "585ae70f5eb6c32bfc69884375a54fd9852fea8726189f1784a60e172b358fd2";
const PRE_STORY_ROUTE_LINE_COUNT = 105;
const PRE_STORY_GLOBAL_CLS_SHA256 = "311340404a3d3199aa37b32bbdd8b7dcb8cfb8ff30fd2fdeeb564c87a097c912";

const OBJCODE_ROUTE = '  <Route Url="/routine/objcode" Method="GET" Call="ExecuteMCPv2.REST.Routine:ObjCode" />';

/** The exact route lines later stories add, by story (`docdb-register.test.ts` keeps the same kind of list). */
const LATER_STORY_ROUTES: Record<string, string[]> = {};

const sha256 = (text: string): string => createHash("sha256").update(text).digest("hex");
const routeLines = (text: string): string[] => text.replace(/\r/g, "").split("\n").filter((line) => line.includes("<Route "));

/** The text of a class method: its doc comment, its signature and its body, down to the first line that is exactly `}`. */
function methodText(source: string, name: string): string {
  const lines = source.split("\n");
  const at = lines.findIndex((line) => line.startsWith(`ClassMethod ${name}(`));
  if (at === -1) throw new Error(`no ClassMethod ${name}`);
  let start = at;
  while (start > 0 && (lines[start - 1] as string).startsWith("///")) start -= 1;
  let end = at;
  while (end < lines.length && lines[end]?.replace(/\r$/, "") !== "}") end += 1;
  if (end >= lines.length) throw new Error(`ClassMethod ${name} has no closing brace line`);
  return lines.slice(start, end + 1).join("\n");
}

describe("the /routine/objcode route is additive (Story 46.2, AD-33)", () => {
  for (const [label, text] of [["Dispatch.cls", DISPATCH_SOURCE], ["the embed", DISPATCH_EMBED]] as const) {
    it(`${label} holds exactly one /routine/objcode route line, and every other route line is the pre-story one, in order`, () => {
      expect(text, `${label} is present`).not.toBe("");

      const lines = routeLines(text);
      expect(lines.filter((line) => line.includes('Url="/routine/objcode"'))).toEqual([OBJCODE_ROUTE]);
      const later = Object.values(LATER_STORY_ROUTES).flat();
      const others = lines.filter((line) => line !== OBJCODE_ROUTE && !later.includes(line));
      expect(others).toHaveLength(PRE_STORY_ROUTE_LINE_COUNT);
      expect(sha256(others.join("\n"))).toBe(PRE_STORY_ROUTE_LINES_SHA256);
    });
  }

  it("the new route sits in its own commented Epic 46 block after the /global block", () => {
    const at = DISPATCH_SOURCE.indexOf(OBJCODE_ROUTE);
    const dump = DISPATCH_SOURCE.indexOf('Url="/global/dump"');

    expect(dump).toBeGreaterThan(0);
    expect(at).toBeGreaterThan(dump);
    expect(DISPATCH_SOURCE.slice(dump, at)).toContain("<!-- Epic 46: Object Code -->");
  });

  for (const [label, source] of [["Global.cls", GLOBAL_SOURCE], ["the embed", GLOBAL_EMBED]] as const) {
    it(`${label}: the /global handlers and FormatDump are byte-identical to the pre-story revision`, () => {
      expect(source, `${label} is present`).not.toBe("");

      const text = label === "Global.cls" ? source : `${source}\n`;
      expect(sha256(text)).toBe(PRE_STORY_GLOBAL_CLS_SHA256);
    });
  }

  it("the embed's Routine.cls and Dispatch.cls are the source files (the generator drops the final line feed)", () => {
    expect(ROUTINE_EMBED).toBe(ROUTINE_SOURCE.replace(/\n$/, ""));
    expect(DISPATCH_EMBED).toBe(DISPATCH_SOURCE.replace(/\n$/, ""));
  });
});

describe("ObjCode keeps the REST handler rules and is read-only (Story 46.2, AC 46.2.2; AD-13, AD-35, Rules #7, #15)", () => {
  const objCode = methodText(ROUTINE_SOURCE, "ObjCode");
  /** The code, without the `;` comment lines. */
  const code = objCode
    .split("\n")
    .filter((line) => !line.trim().startsWith(";") && !line.trim().startsWith("///"))
    .join("\n");

  it("is a ClassMethod of a class that extends ExecuteMCPv2.REST.Base", () => {
    expect(ROUTINE_SOURCE).toContain("Class ExecuteMCPv2.REST.Routine Extends ExecuteMCPv2.REST.Base");
  });

  it("never uses New $NAMESPACE", () => {
    expect(ROUTINE_SOURCE).not.toMatch(/New\s+\$NAMESPACE/i);
  });

  it("never wraps a method call in $Get() (the grep of Rule #15)", () => {
    expect(ROUTINE_SOURCE).not.toMatch(/\$Get\([a-zA-Z_]+\./);
  });

  it("never executes, evaluates or indirects: no Xecute, no @ indirection, no compile or load call", () => {
    expect(code).not.toMatch(/\bXecute\b|\$Xecute\b/i);
    expect(code).not.toContain("@");
    expect(code).not.toMatch(/\bZ(Load|Save|Insert|Remove|Zdump)\b/i);
    expect(code).not.toMatch(/##class\(%(Compiler|Routine|SYSTEM\.OBJ|SYS\.Python)\b/);
    expect(code).not.toMatch(/\$System\.OBJ\./);
  });

  it("writes no global: no Set ^, Kill ^, Merge ^, Lock ^ or $Increment on a global", () => {
    expect(code).not.toMatch(/\b(Set|S)\s+\^/i);
    expect(code).not.toMatch(/\b(Kill|K)\s+\^/i);
    expect(code).not.toMatch(/\bMerge\b/i);
    expect(code).not.toMatch(/\$(Increment|I)\(\^/i);
    expect(code).not.toMatch(/\.%Save\(|\.%Delete|%DeleteId\(|\.%Remove/);
  });

  it("reads only ^rOBJ and ^rINDEX", () => {
    const globals = new Set([...code.matchAll(/\^([A-Za-z%][A-Za-z0-9]*)\(/g)].map((match) => match[1]));
    expect([...globals].sort()).toEqual(["rINDEX", "rOBJ"]);
  });

  it("validates the name against the grammar before the namespace switch and before any read", () => {
    const refusal = objCode.indexOf("Invalid routine or class name");
    const grammar = objCode.indexOf('1A.AN.(1"."1.AN)');
    const length = objCode.indexOf("..#MAXNAMELENGTH");
    const firstSwitch = objCode.indexOf("SwitchNamespace(");
    const firstRead = objCode.indexOf("$Data(^rOBJ(");

    expect(refusal).toBeGreaterThan(0);
    expect(grammar).toBeGreaterThan(0);
    expect(length).toBeGreaterThan(0);
    expect(firstSwitch).toBeGreaterThan(Math.max(refusal, grammar, length));
    expect(firstRead).toBeGreaterThan(firstSwitch);
  });

  it("the first statement of its Catch restores the namespace", () => {
    const lines = objCode.split("\n");
    const at = lines.findIndex((line) => /^\s*\}\s*Catch\s+ex\s*\{\s*$/.test(line));
    expect(at, "ObjCode has a Catch").toBeGreaterThan(0);

    expect((lines[at + 1] as string).trim()).toBe("Set $NAMESPACE = tOrigNS");
  });

  it("restores the namespace before it renders the result, and renders the result once on the success path", () => {
    const restore = objCode.indexOf("Set $NAMESPACE = tOrigNS\n\n        ; Return result");
    const render = objCode.indexOf("Do ..RenderResponseBody($$$OK, , tResult)");

    expect(restore).toBeGreaterThan(0);
    expect(render).toBeGreaterThan(restore);
    expect(objCode.split("Do ..RenderResponseBody($$$OK, , tResult)")).toHaveLength(2);
  });

  it("resolves a class by direct lookup of .0 to .15 only, and keeps every limit as a class parameter", () => {
    expect(ROUTINE_SOURCE).toContain("Parameter MAXCODEROUTINE As %Integer = 15;");
    expect(ROUTINE_SOURCE).toContain("Parameter MAXSUBNODES As %Integer = 16;");
    expect(ROUTINE_SOURCE).toContain("Parameter MAXSUBNODEVALUE As %Integer = 256;");
    expect(ROUTINE_SOURCE).toContain("Parameter MAXNAMELENGTH As %Integer = 255;");
    expect(objCode).toContain("For tK = 0:1:..#MAXCODEROUTINE");
    expect(objCode).not.toMatch(/\$Order\(\^rOBJ\(\s*[a-zA-Z]+\s*\)\)/);
  });
});
