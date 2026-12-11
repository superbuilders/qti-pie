/**
 * The words an Upload says: its chooser, its drop zone, its states and its refusals. The server
 * fills them from plate's message catalog (`labelsOf` in `#plate/ui/item/interactions/labels.ts`)
 * and passes them to the island as plain strings, so no wording ships in the client's code. Its
 * chooser's name is the island's `naming`, which the server resolves.
 *
 * @module
 */
import type { LabelKeys } from "#plate/ui/item/interactions/labels.ts";

/**
 * The catalog's message for each text an Upload writes for the child.
 */
export const uploadKeys = {
  /**
   * The control that stops a file going up, keeping the file held before it.
   */
  cancel: "uploadCancel",
  /**
   * The chooser's text while no file is held.
   */
  choose: "uploadChoose",
  /**
   * The drop zone's line under the chooser.
   */
  drop: "uploadDrop",
  /**
   * What stands in place of a file while none is held, and in a review of a response left NULL.
   */
  empty: "uploadEmpty",
  /**
   * A failure of the network or the host's server.
   */
  failed: "uploadFailed",
  /**
   * The control that removes the file held, the response NULL again.
   */
  remove: "uploadRemove",
  /**
   * The chooser's text while a file is held.
   */
  replace: "uploadReplace",
  /**
   * The control that sends a failed file again.
   */
  retry: "uploadRetry",
  /**
   * The progress's name while a file goes up.
   */
  sending: "uploadSending",
  /**
   * A file past the largest the host takes.
   */
  tooLarge: "uploadTooLarge",
  /**
   * The name of the held file's media type.
   */
  type: "uploadType",
  /**
   * A file whose name holds no character a name can keep (`fileNameOf` in
   * `#plate/interactions/upload-files.ts`).
   */
  unnamed: "uploadUnnamed",
  /**
   * A file of a type the item does not take.
   */
  unsupported: "uploadUnsupported",
} as const satisfies LabelKeys<
  | "cancel"
  | "choose"
  | "drop"
  | "empty"
  | "failed"
  | "remove"
  | "replace"
  | "retry"
  | "sending"
  | "tooLarge"
  | "type"
  | "unnamed"
  | "unsupported"
>;
