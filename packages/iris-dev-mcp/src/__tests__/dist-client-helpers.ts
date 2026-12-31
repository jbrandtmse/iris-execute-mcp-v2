/**
 * A real MCP client over stdio to the BUILT dev server (`dist/index.js`), for tests that must observe what a client
 * receives from the published artifact rather than from the TypeScript sources.
 */

import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PACKAGES = path.resolve(HERE, "..", "..", "..");
const ENTRY = path.join(PACKAGES, "iris-dev-mcp", "dist", "index.js");

/**
 * Start the built dev server with `env` and `PATH` and connect a client. The SDK transport adds only its own default
 * variables (`HOME`, `USER` and the like), so no `IRIS_*` or `MCP_*` variable of the operator reaches the server. Throws,
 * never skips, when the dev or shared dist is missing or older than its source.
 */
export async function connectDistServer(env: Record<string, string>): Promise<Client> {
  const freshness = (await import(pathToFileURL(path.resolve(PACKAGES, "..", "scripts", "lib", "dist-freshness.mjs")).href)) as {
    checkDistFresh(dir: string, name: string): { ok: boolean; reason?: string };
  };
  for (const name of ["shared", "iris-dev-mcp"]) {
    const fresh = freshness.checkDistFresh(path.join(PACKAGES, name), name);
    if (!fresh.ok) throw new Error(fresh.reason);
  }
  const client = new Client({ name: "dev-dist-e2e", version: "0.0.0" });
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: [ENTRY],
      env: { PATH: process.env.PATH ?? "", ...env },
      stderr: "ignore",
    }),
  );
  return client;
}
