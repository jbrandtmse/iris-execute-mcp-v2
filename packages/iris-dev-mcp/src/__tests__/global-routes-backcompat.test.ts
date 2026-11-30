/**
 * Story 46.1 (AC 46.1.5, AC 46.1.9; Rule #19) - the `/global` routes and their handlers are additive-only.
 *
 * `GET /global/dump` is a new route in `REST/Dispatch.cls` and two new methods (`FormatDump`, `DumpGlobal`) in `REST/Global.cls`.
 * The four existing routes, their four handler methods and the two private helpers they share are pinned unchanged:
 *
 *  - `Dispatch.cls` and the generated embed (`BOOTSTRAP_CLASSES`) each hold the four existing `/global` route lines verbatim and
 *    exactly one `/global/dump` route;
 *  - the source text of `GetGlobal`, `SetGlobal`, `KillGlobal`, `ListGlobals`, `BuildGlobalRef` and `ValidateGlobalName` (each
 *    method's text from its doc comment to its closing brace) hashes to the sha256 captured from the revision before the story, in
 *    both `Global.cls` and the embed;
 *  - `DumpGlobal` keeps the REST handler rules that no test of the route can see (AD-13, Rules #7 and #15): no `New $NAMESPACE`, no
 *    `$Get(` around a method call, and a `Catch` whose first statement restores the namespace.
 *
 * The hashes were captured with (the method text is the doc comment lines above `ClassMethod <Name>(` down to the first line that is
 * exactly `}`, joined with LF):
 *
 *   git show 01d00cd44a28e52953befdd021ce735a308cbda5:src/ExecuteMCPv2/REST/Global.cls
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
const GLOBAL_SOURCE = readFileSync(path.join(REST_DIR, "Global.cls"), "utf8");
const DISPATCH_SOURCE = readFileSync(path.join(REST_DIR, "Dispatch.cls"), "utf8");
const GLOBAL_EMBED = BOOTSTRAP_CLASSES.get("ExecuteMCPv2.REST.Global.cls") ?? "";
const DISPATCH_EMBED = BOOTSTRAP_CLASSES.get("ExecuteMCPv2.REST.Dispatch.cls") ?? "";

/** The sha256 of each pre-story method text, from revision 01d00cd44a28e52953befdd021ce735a308cbda5. */
const PRE_STORY_METHOD_SHA256: Record<string, string> = {
  GetGlobal: "556b4847891d1008f5e8d571461981519dda75687c338106c9c3c00155f0d899",
  SetGlobal: "7a83a20b50d2d21024bcc1ff573499688469b478daeb75347a91eb651e3b987e",
  KillGlobal: "ada8b64f983ae168905f2bda28b67f8e13d6e06a2c013f431ef3251c3dd9867f",
  ListGlobals: "38a57a1a0028c785994e43c3d522abf2d9d85e130c3dd3ab4eba0d0966a4223b",
  BuildGlobalRef: "16beedfd23beddf214c38e68099241162dc0354d6fb3366e27798d3e07d94a98",
  ValidateGlobalName: "1fcf17dd72eb463a8a7119a9ef9d49db672404321f09f6a15b24cfaf583cc8e2",
};

const EXISTING_ROUTES = [
  '  <Route Url="/global" Method="GET" Call="ExecuteMCPv2.REST.Global:GetGlobal" />',
  '  <Route Url="/global" Method="PUT" Call="ExecuteMCPv2.REST.Global:SetGlobal" />',
  '  <Route Url="/global" Method="DELETE" Call="ExecuteMCPv2.REST.Global:KillGlobal" />',
  '  <Route Url="/global/list" Method="GET" Call="ExecuteMCPv2.REST.Global:ListGlobals" />',
];
const DUMP_ROUTE = '  <Route Url="/global/dump" Method="GET" Call="ExecuteMCPv2.REST.Global:DumpGlobal" />';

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

const sha256 = (text: string): string => createHash("sha256").update(text).digest("hex");
const routeLines = (text: string): string[] => text.split("\n").filter((line) => line.includes('Url="/global'));

describe("the /global routes (Story 46.1, AC 46.1.9)", () => {
  for (const [label, text] of [["Dispatch.cls", DISPATCH_SOURCE], ["the embed", DISPATCH_EMBED]] as const) {
    it(`${label} holds the four existing /global route lines verbatim and exactly one /global/dump route`, () => {
      expect(text, `${label} is present`).not.toBe("");

      expect(routeLines(text)).toEqual([...EXISTING_ROUTES, DUMP_ROUTE]);
      expect(text.split("\n").filter((line) => line.includes('Url="/global/dump"'))).toEqual([DUMP_ROUTE]);
    });
  }
});

describe("the existing /global handler methods and helpers are unchanged (Story 46.1, AC 46.1.9)", () => {
  for (const [label, source] of [["Global.cls", GLOBAL_SOURCE], ["the embed", GLOBAL_EMBED]] as const) {
    for (const [name, expected] of Object.entries(PRE_STORY_METHOD_SHA256)) {
      it(`${label}: ${name} hashes to its pre-story text`, () => {
        expect(source, `${label} is present`).not.toBe("");

        expect(sha256(methodText(source, name))).toBe(expected);
      });
    }
  }

  it("the embed's Global.cls and Dispatch.cls are the source files (the generator drops the final line feed)", () => {
    expect(GLOBAL_EMBED).toBe(GLOBAL_SOURCE.replace(/\n$/, ""));
    expect(DISPATCH_EMBED).toBe(DISPATCH_SOURCE.replace(/\n$/, ""));
  });
});

describe("DumpGlobal keeps the REST handler rules (Story 46.1, AC 46.1.5; AD-13, Rules #7 and #15)", () => {
  const dumpGlobal = methodText(GLOBAL_SOURCE, "DumpGlobal");

  it("never uses New $NAMESPACE", () => {
    expect(dumpGlobal).not.toMatch(/New\s+\$NAMESPACE/i);
  });

  it("never wraps a method call in $Get() (the grep of Rule #15)", () => {
    expect(dumpGlobal).not.toMatch(/\$Get\([a-zA-Z_]+\./);
  });

  it("reads the node through the shared validator and reference builder, never by concatenating the reference", () => {
    expect(dumpGlobal).toContain("..ValidateGlobalName(tGlobal)");
    expect(dumpGlobal).toContain("Set tRef = ..BuildGlobalRef(tGlobal, tSubscripts)");
    expect(dumpGlobal).toContain("$Data(@tRef)");
    expect(dumpGlobal).toContain("$Get(@tRef)");
    expect(dumpGlobal).not.toMatch(/\$(Data|Get)\(@\s*["(]/);
  });

  it("the first statement of its Catch restores the namespace", () => {
    const lines = dumpGlobal.split("\n");
    const at = lines.findIndex((line) => /^\s*\}\s*Catch\s+ex\s*\{\s*$/.test(line));
    expect(at, "DumpGlobal has a Catch").toBeGreaterThan(0);

    expect((lines[at + 1] as string).trim()).toBe("Set $NAMESPACE = tOrigNS");
  });

  it("refuses a bad offset or maxLength before the namespace switch and the read (AC 46.1.4: no read happens)", () => {
    const offsetRefusal = dumpGlobal.indexOf(`"Invalid offset '"`);
    const maxRefusal = dumpGlobal.indexOf(`"Invalid maxLength '"`);
    const firstSwitch = dumpGlobal.indexOf("SwitchNamespace(");
    const firstRead = dumpGlobal.indexOf("$Data(@tRef)");

    expect(offsetRefusal, "the offset refusal").toBeGreaterThan(0);
    expect(maxRefusal, "the maxLength refusal").toBeGreaterThan(0);
    expect(firstSwitch, "the switch comes after both refusals").toBeGreaterThan(Math.max(offsetRefusal, maxRefusal));
    expect(firstRead, "the read comes after the switch").toBeGreaterThan(firstSwitch);
  });

  it("restores the namespace before it renders the result, and renders the result once", () => {
    const restore = dumpGlobal.indexOf("Set $NAMESPACE = tOrigNS\n\n        ; A non-empty $vector");
    const render = dumpGlobal.indexOf("Do ..RenderResponseBody($$$OK, , tResult)");

    expect(restore, "the restore after the read").toBeGreaterThan(0);
    expect(render, "the render of the result").toBeGreaterThan(restore);
    expect(dumpGlobal.split("Do ..RenderResponseBody($$$OK, , tResult)").length - 1).toBe(1);
  });
});
