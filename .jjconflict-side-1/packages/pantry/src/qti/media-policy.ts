/**
 * The player's media policy as data alone: the record {@link mediaPolicy}, which pantry's
 * `MediaType` closed relation states as rows (`#pantry/qti/media.ts`). This module imports nothing
 * and declares no schema, so an application that reads the policy (to name an upload's
 * `Content-Type`, or a converter's packaged file) loads no level and compiles no declaration at
 * import; `tools/module-graph.test.ts` holds it a leaf.
 *
 * @module
 */

/**
 * The player's media policy, each extension whose files a player is served with the media type it
 * is served them as, the one policy of every installation: the file types the QTI player renders
 * and a browser runs, which no package and no application chooses. A media type may stand under
 * several extensions (`jpg` and `jpeg`). `js` is a Portable Custom Interaction's module, which QTI
 * 3.0.1's loader finds at a `.js` path (information model §7.17.2) and a browser runs only when it
 * is served as JavaScript (RFC 9239). An application that serves a package's files reads it here,
 * the rows pantry's `MediaType` holds, as each upload's `Content-Type`, and keeps no copy of its
 * own.
 */
export const mediaPolicy = {
  gif: "image/gif",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  js: "text/javascript",
  m4a: "audio/mp4",
  mp3: "audio/mpeg",
  mp4: "video/mp4",
  ogg: "audio/ogg",
  pdf: "application/pdf",
  png: "image/png",
  svg: "image/svg+xml",
  vtt: "text/vtt",
  wav: "audio/wav",
  webm: "video/webm",
  webp: "image/webp",
} as const;
