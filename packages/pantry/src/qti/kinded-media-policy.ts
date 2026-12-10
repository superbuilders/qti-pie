/**
 * The player's media policy for the extensions whose type the reference decides, as data alone:
 * the record {@link kindedMediaTypes}, which pantry's `KindedMediaType` closed relation states as
 * rows (`#pantry/qti/media.ts`). This module imports nothing and declares no schema;
 * `tools/module-graph.test.ts` holds it a leaf.
 *
 * @module
 */

/**
 * Each media type a player is served files of an extension as, keyed by the type, with that
 * extension: an extension that holds either sound or moving pictures, so the type is the one whose
 * top-level type (RFC 6838 §4.2.2 `audio`, §4.2.5 `video`) is the kind the file's references fix
 * (an `<audio>` source, a `<video>` source, a declared `type` or `mime-type`). No extension here is
 * one of `extensionMediaTypes` (`#pantry/qti/media-policy.ts`), and each type's top-level type is
 * a media kind (`MediaKind`, `#pantry/qti/media.ts`), both held where the rows are built.
 */
export const kindedMediaTypes = {
  "audio/webm": "webm",
  "video/webm": "webm",
} as const;
