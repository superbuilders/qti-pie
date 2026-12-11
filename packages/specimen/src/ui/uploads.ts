/**
 * Specimen's host upload capability (`FileUploads`, `@qti-pie/plate/ui/client`): the one its
 * harnesses and suites hand `<Responses>`, so an Upload's island answers in a headless page with no
 * server. It stands where a host's server would: it reads the file's octets in the page, hashes
 * them with Web Crypto's SHA-256 and gives the digest, and the file's media type as its browser
 * reports it, lower-cased with no parameter, `application/octet-stream` where it reports none. It
 * stores nothing, refuses nothing a real host's server would refuse, and reports the whole file
 * sent once its octets are read, so a suite that needs a host's refusals writes its own. It holds
 * no answer back for a file going up: its pages post nothing.
 *
 * @module
 * @see https://w3c.github.io/webcrypto/#SubtleCrypto-method-digest
 */
import type { FileUploads, UploadResult } from "@qti-pie/plate/ui/client";
import { textOf } from "@qti-pie/processing/value.ts";
import { Function } from "effect";

/**
 * The largest file specimen's capability takes, in bytes: 16 MiB, far past any file a suite
 * chooses.
 */
const specimenMaxBytes = 16 * 1024 * 1024;

/**
 * Write octets as lowercase hexadecimal digits, two to an octet.
 *
 * @param octets The octets.
 * @returns The digits.
 */
const hexOf = (octets: Uint8Array): string =>
  Array.from(octets, (octet) => octet.toString(16).padStart(2, "0")).join("");

/**
 * The upload capability specimen's hosts hand `<Responses>`.
 */
export const specimenUploads: FileUploads = {
  maxBytes: specimenMaxBytes,
  onPending: Function.constVoid,
  upload: async ({ file, onProgress, signal }): Promise<UploadResult> => {
    const octets = await file.arrayBuffer();
    const digest = await crypto.subtle.digest("SHA-256", octets);
    const [essence = ""] = file.type.split(";");
    const contentType = textOf(essence.trim().toLowerCase()) ?? textOf("application/octet-stream");

    if (signal.aborted) {
      return { failure: "aborted", ok: false };
    }

    onProgress(1);

    return contentType === undefined
      ? { failure: "failed", ok: false }
      : { contentType, digest: { sha256: hexOf(new Uint8Array(digest)) }, ok: true };
  },
};
