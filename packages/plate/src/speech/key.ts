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
 * The module is synchronous; its hash is `#plate/digest.ts`'s, the one module that loads
 * `node:crypto`, which the server core may load; no `"use client"` module reaches it.
 *
 * @module
 */
import { Brand } from "effect";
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
 * The brand's constructor, kept to this module: a key is only ever a script's digest.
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
