/**
 * The player's media policy read backwards: {@link mediaTypeExtensions}, the one extension a writer
 * names a new file of each type by. It is the inverse of `extensionMediaTypes`
 * (`#pantry/qti/media-policy.ts`), held to it by its type, so it imports that leaf and stands
 * beside it rather than in it, which keeps the leaf one record and nothing else.
 *
 * @module
 */
import type { extensionMediaTypes } from "#pantry/qti/media-policy.ts";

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
