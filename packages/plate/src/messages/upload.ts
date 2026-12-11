/**
 * The English texts of the Upload interaction's island and review (Q-21, `#plate/ui/upload/`).
 * One area of the catalog (`#plate/messages.ts`).
 *
 * @module
 */

/**
 * Upload's texts, keyed by the role each plays. The island's chooser says `uploadChoose`, or
 * `uploadReplace` once it holds a file, and its drop zone `uploadDrop`; `uploadEmpty` stands where
 * no file is held, in the island and in a review of a response left NULL. While a file goes up the
 * island says `uploadSending` beside its progress, and `uploadCancel` stops it; a held file is
 * named, with `uploadRemove` beside it. A file refused says why, each a next step the child can
 * take: `uploadTooLarge` past the host's largest file, `uploadUnsupported` of a type the item does
 * not take, `uploadUnnamed` for a file whose name holds no character a name can keep, and
 * `uploadFailed` for any other failure, with `uploadRetry` to send it again. A review names the
 * file's type after `uploadType`.
 */
export const uploadMessages = {
  uploadCancel: "Stop",
  uploadChoose: "Choose a file",
  uploadDrop: "Or drop a file here.",
  uploadEmpty: "No file yet",
  uploadFailed: "Your file didn't upload. Try again, and tell your teacher if it keeps happening.",
  uploadRemove: "Remove",
  uploadReplace: "Choose a different file",
  uploadRetry: "Try again",
  uploadSending: "Uploading",
  uploadTooLarge: "This file is too big. Choose a smaller file.",
  uploadType: "Type",
  uploadUnnamed: "This file's name can't be used. Rename the file, then choose it again.",
  uploadUnsupported: "This kind of file can't be used here. Choose a different file.",
} as const;
