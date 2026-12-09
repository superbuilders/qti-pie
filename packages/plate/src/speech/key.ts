/**
 * A said sentence's key: the lowercase hex SHA-256 of the UTF-8 bytes of its script, exactly as
 * {@link read} gives it and as the voice is asked to say it. The key names the sentence wherever
 * it stands, and nothing but the words enters it: no voice, model, date, salt or version, so one
 * sentence has one recording everywhere. It is no address: the host joins it to its recording, a
 * file named by the SHA-256 of its own bytes, and plays that file; a re-voice is a new file, and
 * the key's one recording moves to it.
 *
 * The bytes are the script's own: no trim, no Unicode normalization, no folding of case or
 * whitespace, a lone surrogate encoded as U+FFFD, as the Encoding Standard's UTF-8 encoder writes
 * it. Two scripts that differ in any code point are two sentences. `key.vectors.json` beside this
 * file pins the function to the bit, its keys computed apart from it (coreutils `sha256sum`), and
 * every consumer of the key tests against that one file.
 *
 * A host that stores a key stores its 32 bytes (ledger's `SaidSentence.key` and
 * `SpeechRecording.key`, `sha256` columns) and reads each back as the key it is through
 * {@link speechKeyOfDigest}, so what it stored joins what plate keyed in one representation, and
 * no host spells a key's hex of its own.
 *
 * The module is synchronous; its hash is `#plate/digest.ts`'s, the one module that loads
 * `node:crypto`, which the server core may load; no `"use client"` module reaches it.
 *
 * @module
 */
import { Brand, Option } from "effect";
import { sha256Hex } from "#plate/digest.ts";

/**
 * The encoder of a script's UTF-8 bytes.
 *
 * @see https://encoding.spec.whatwg.org/#utf-8-encoder
 */
const utf8 = new TextEncoder();

/**
 * A said sentence's key: 64 lowercase hexadecimal digits, the SHA-256 of its script's UTF-8 bytes.
 */
export type SpeechKey = Brand.Branded<string, "SpeechKey">;

/**
 * The brand's constructor, kept to this module: a key is only ever a script's digest, or the bytes
 * a host stored of one read back ({@link speechKeyOfDigest}).
 */
const keyOf = Brand.nominal<SpeechKey>();

/**
 * The key of a script.
 *
 * @param script The words a recording says, exactly as `read` gives them.
 * @returns The lowercase hex SHA-256 of the script's UTF-8 bytes.
 * @see https://www.rfc-editor.org/rfc/rfc6234
 */
export const speechKey = (script: string): SpeechKey => keyOf(sha256Hex(utf8.encode(script)));

/**
 * The key a host stored, read back from its bytes: the 32 bytes of the SHA-256 {@link speechKey}
 * gave as hex, as a host's `sha256` column holds them, given again as that key, their lowercase
 * hex. Bytes of any other length are no SHA-256, and no key.
 *
 * @param digest The key's bytes, as the host stored them.
 * @returns The key, none for bytes that are not 32.
 * @see https://www.rfc-editor.org/rfc/rfc6234
 */
export const speechKeyOfDigest = (digest: Uint8Array): Option.Option<SpeechKey> =>
  digest.length === 32 ? Option.some(keyOf(digest.toHex())) : Option.none();
