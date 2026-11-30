/**
 * The one framing every digest of the check ETL is taken over: each field its byte length, 8 bytes
 * big-endian, then its bytes. The length prefix makes the encoding injective: no two field lists
 * frame to the same bytes. A subject's digest (`#checks/pull.ts`) and the rules' digest
 * (`#checks/registry.generate.ts`) both frame through it.
 *
 * @module
 */

/**
 * Fields framed: each its byte length, 8 bytes big-endian, then its bytes.
 */
export const framed = (fields: readonly Uint8Array[]): Uint8Array => {
  let length = 0;

  for (const field of fields) {
    length += 8 + field.length;
  }

  const bytes = new Uint8Array(length);
  const view = new DataView(bytes.buffer);
  let offset = 0;

  for (const field of fields) {
    view.setBigUint64(offset, BigInt(field.length));
    bytes.set(field, offset + 8);
    offset += 8 + field.length;
  }

  return bytes;
};
