/**
 * The laws every media store holds, as a check any host runs over its own store: pantry's folder
 * and memory stores in pantry's suite, and the store a host supplies (the QTI install's CDN) in the
 * host's. For each sample of bytes:
 *
 * - `put` returns the SHA-256 of the bytes, computed apart from the store by the platform's Web
 *   Crypto, so a store that returns any other digest breaks it;
 * - `get` of that digest gives the bytes back, octet for octet;
 * - A second `put` of the same bytes returns the same digest.
 *
 * And for every store: a `get` of a digest no `put` returned, {@link absentDigest}, fails with
 * `MediaMissing`, so an export names the file the store lacks rather than reading other bytes.
 *
 * @module
 */
import { Effect, Result } from "effect";
import type { PlatformError } from "effect";
import { digestOf, MediaStore } from "#pantry/package/media.ts";
import type { MediaMissing, MediaUnstored } from "#pantry/package/media.ts";

/**
 * A digest no `put` of the law's samples returns: the SHA-256 of a text no sample spells, its 64
 * bytes past the samples' 64.
 */
const absentDigest = digestOf(
  new TextEncoder().encode(
    "pantry media-laws: the bytes of this text are put in no store, so no store holds their digest",
  ),
);

/**
 * Bytes as 64 lowercase hexadecimal digits, two a byte.
 *
 * @param bytes - The bytes.
 * @returns Their hexadecimal.
 */
const hexOf = (bytes: Uint8Array): string =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

/**
 * Bytes as a view over a buffer of their own, which Web Crypto's digest takes.
 *
 * @param bytes - The bytes.
 * @returns The same octets over an `ArrayBuffer`.
 */
const ownBuffer = (bytes: Uint8Array): Uint8Array<ArrayBuffer> => Uint8Array.from(bytes);

/**
 * The SHA-256 of bytes, by the platform's Web Crypto, in hexadecimal.
 *
 * @param bytes - The bytes.
 * @returns Their digest.
 */
const webDigestOf = (bytes: Uint8Array): Effect.Effect<string> =>
  Effect.map(
    Effect.promise(() => crypto.subtle.digest("SHA-256", ownBuffer(bytes))),
    (digest) => hexOf(new Uint8Array(digest)),
  );

/**
 * Each law the store breaks over one sample, in words: none where it holds them all.
 *
 * @param bytes - The sample.
 * @returns The breaches.
 */
export const mediaStoreBreaches = (
  bytes: Uint8Array,
): Effect.Effect<
  readonly string[],
  MediaMissing | MediaUnstored | PlatformError.PlatformError,
  MediaStore
> =>
  Effect.gen(function* checksStore() {
    const store = yield* MediaStore;
    const expected = yield* webDigestOf(bytes);
    const digest = yield* store.put(bytes);
    const read = yield* store.get(digest);
    const again = yield* store.put(bytes);
    const absent = yield* Effect.result(store.get(absentDigest));

    return [
      ...(digest.toHex() === expected
        ? []
        : [`put returned ${digest.toHex()} for bytes whose SHA-256 is ${expected}`]),
      ...(hexOf(read) === hexOf(bytes) ? [] : [`get of ${digest.toHex()} gave other bytes`]),
      ...(again.toHex() === digest.toHex()
        ? []
        : [`a second put returned ${again.toHex()}, the first ${digest.toHex()}`]),
      ...(Result.isFailure(absent) && absent.failure._tag === "MediaMissing"
        ? []
        : [
            `get of ${absentDigest.toHex()}, which no put returned, did not fail with MediaMissing`,
          ]),
    ];
  });
