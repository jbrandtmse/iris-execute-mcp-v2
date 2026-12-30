/**
 * Hex dump of a byte string in the narrow layout of the terminal `ZZDUMP` command.
 *
 * {@link formatHexDump} renders the same text as `ExecuteMCPv2.REST.Global:FormatDump` (the renderer behind
 * `GET /global/dump`) for the same bytes. The two are pinned to each other by `hex-dump.test.ts` (offline, against the
 * committed `ZZDUMP` captures) and by the armed live gate (against the route). Pure: no I/O.
 *
 * Layout, per line: 16 bytes, each as 2 uppercase hex digits followed by one space; the label is the absolute offset of the
 * line's first byte in uppercase hex, zero-padded to at least 4 digits and never truncated, then `": "`; the line is
 * padded with spaces to 62 characters; then the text, where bytes 0-31 and 127-159 show as `.` and every other byte shows
 * as the Latin-1 character of that code. Lines are joined with a line feed, with no leading or trailing one; an empty
 * window gives `""`.
 */

/** Bytes per dump line. */
const BYTES_PER_LINE = 16;

/** The column at which every line's text starts. */
const TEXT_COLUMN = 62;

/** True for the codes the dump shows as `.`: 0-31 and 127-159. */
function isControl(byte: number): boolean {
  return byte < 32 || (byte >= 127 && byte <= 159);
}

/**
 * Render `bytes` as a hex dump. `offset` is the absolute offset of `bytes[0]`, which sets the line labels.
 */
export function formatHexDump(bytes: Uint8Array, offset: number): string {
  const lines: string[] = [];
  for (let start = 0; start < bytes.length; start += BYTES_PER_LINE) {
    const chunk = bytes.subarray(start, Math.min(start + BYTES_PER_LINE, bytes.length));
    let line = `${(offset + start).toString(16).toUpperCase().padStart(4, "0")}: `;
    let text = "";
    for (const byte of chunk) {
      line += `${byte.toString(16).toUpperCase().padStart(2, "0")} `;
      text += isControl(byte) ? "." : String.fromCharCode(byte);
    }
    lines.push(line.padEnd(TEXT_COLUMN, " ") + text);
  }
  return lines.join("\n");
}
