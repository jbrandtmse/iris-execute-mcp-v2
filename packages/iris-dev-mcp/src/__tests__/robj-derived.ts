/**
 * Derived object-code cases built in a test from a repository-authored capture (never committed as a capture).
 */

/** `entry` with `payload` stored as one raw segment (at most 65,535 bytes), under the captured header. */
export function storedRaw<T extends { storedBase64: string }>(entry: T, payload: Buffer): T {
  const header = Buffer.from(entry.storedBase64, "base64").subarray(0, 20);
  const lengths = Buffer.alloc(8);
  header.writeUInt32LE(1, 14);
  lengths.writeUInt32LE(payload.length, 0);
  lengths.writeUInt16LE(payload.length, 6);
  return { ...entry, storedBase64: Buffer.concat([header, lengths, payload]).toString("base64") };
}
