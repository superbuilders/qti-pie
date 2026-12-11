/**
 * The player's media policy for the extensions that fix a file's type alone, as data alone: the
 * record {@link extensionMediaTypes}, which pantry's `MediaType` closed relation states as rows
 * (`#pantry/qti/media.ts`). The extensions whose type the reference decides, `webm`, are the
 * record of `#pantry/qti/kinded-media-policy.ts`. This module imports nothing and declares no
 * schema, so an application that reads the policy loads no level and compiles no declaration at
 * import; `tools/module-graph.test.ts` holds it a leaf.
 *
 * @module
 */

/**
 * Each extension whose files a player is served as one media type whatever refers to them, with
 * that type: the file types the QTI player renders and a browser runs, which no package and no
 * application chooses: AVIF (`avif`) and BMP (`bmp`) among the images, and Ogg video (`ogv`), which
 * browsers render and TimeBack items reference (QTI-service, 2026-12-11: 6 and 8 items), a JFIF
 * file being a JPEG a package names `.jpg`. A media type may stand under several extensions (`jpg`
 * and `jpeg`). `js` is a Portable Custom Interaction's module, which QTI 3.0.1's loader finds at a
 * `.js` path (information model §7.17.2) and a browser runs only when it is served as JavaScript
 * (RFC 9239). `webm` is not here: a WebM file holds sound alone or moving pictures (the WebM
 * container guidelines name both), so its extension cannot tell `audio/webm` from `video/webm`, and
 * its type is the kind of the reference that names it (`kindedMediaTypes`,
 * `#pantry/qti/kinded-media-policy.ts`). A file's served type is pantry's `ServedFile.type`, which
 * an application reads as each upload's `Content-Type`, keeping no copy of its own.
 */
export const extensionMediaTypes = {
  avif: "image/avif",
  bmp: "image/bmp",
  gif: "image/gif",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  js: "text/javascript",
  m4a: "audio/mp4",
  mp3: "audio/mpeg",
  mp4: "video/mp4",
  ogg: "audio/ogg",
  ogv: "video/ogg",
  pdf: "application/pdf",
  png: "image/png",
  svg: "image/svg+xml",
  vtt: "text/vtt",
  wav: "audio/wav",
  webp: "image/webp",
} as const;

/**
 * Each extension a player serves only as a Portable Custom Interaction's configuration, the file a
 * `qti-interaction-modules`' `primary-configuration` or `secondary-configuration` names (QTI 3.0.1
 * §5.77.1 and §5.77.2, the implementation guide's module resolution file), with its type: a JSON
 * file is part of a PCI's package there, and nowhere else is a JSON file served (QTI-service,
 * 2026-12-11), so its type is the reference's, not its extension's alone.
 */
export const configurationMediaTypes = {
  json: "application/json",
} as const;

/**
 * Each media type {@link extensionMediaTypes} serves, with the one extension a writer names a new
 * file of it by: that record's inverse, a function since each type has exactly one entry here
 * (`jpg` for `image/jpeg`, which `jpeg` also serves). A converter that knows a file's content type
 * and not its name (TimeBack's media crawl) reads its extension here, so the path it writes is one
 * admission types back to that same type; a WebM's is `kindedMediaTypes`'s
 * (`#pantry/qti/kinded-media-policy.ts`).
 */
export const mediaTypeExtensions = {
  "application/pdf": "pdf",
  "audio/mp4": "m4a",
  "audio/mpeg": "mp3",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
  "image/avif": "avif",
  "image/bmp": "bmp",
  "image/gif": "gif",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/svg+xml": "svg",
  "image/webp": "webp",
  "text/javascript": "js",
  "text/vtt": "vtt",
  "video/mp4": "mp4",
  "video/ogg": "ogv",
} as const satisfies Record<
  (typeof extensionMediaTypes)[keyof typeof extensionMediaTypes],
  keyof typeof extensionMediaTypes
>;
