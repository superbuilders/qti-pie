/**
 * What an Upload decides of a file the candidate chooses before the host's server takes it: the
 * name the file value holds ({@link fileNameOf}) and whether its media type is one the interaction
 * accepts ({@link acceptsType}). The island (`#plate/ui/upload/upload.tsx`) checks both before it
 * hands the file to the host's upload; the host's server, which reads the octets, decides the
 * content type the value holds and refuses a type the interaction does not accept, so these checks
 * spare the child a wait and never stand in for the server's.
 *
 * @module
 */
import { textOf } from "@qti-pie/processing/value.ts";
import type { Text } from "@qti-pie/processing/value.ts";
import { isXmlText } from "#plate/model/values.ts";

/**
 * Give the name a file value holds for a file the candidate's browser names: the last segment of
 * the name, after its last `/` or `\`, in Unicode Normalization Form C, where it holds a character
 * and only characters XML can carry; none otherwise. The File API names a file "without path
 * information", but a browser that gives its path (and a dropped file's name, written by the
 * program it came from) is read so too, so no folder of the candidate's machine reaches the value.
 * A file whose name has no such segment is refused, never named for it: a file value's name is the
 * name the candidate's file had (`QtiFile` in `@qti-pie/processing/value.ts`).
 *
 * @example
 *   fileNameOf("C:\\Users\\ana\\essay.pdf"); // "essay.pdf"
 *   fileNameOf("folder/"); // undefined
 *
 * @param written The name the browser gives the file, `File.name`.
 * @returns The name, or `undefined` where there is none to give.
 * @see https://w3c.github.io/FileAPI/#dfn-name
 */
export const fileNameOf = (written: string): Text | undefined => {
  const last = written.slice(Math.max(written.lastIndexOf("/"), written.lastIndexOf("\\")) + 1);
  const name = textOf(last);

  return name !== undefined && isXmlText(name) ? name : undefined;
};

/**
 * Report whether an Upload accepts a media type: where it lists none, any type; else where one of
 * its items names the type, compared case-insensitively as RFC 2045 compares type and subtype
 * (§5.1), or is a range holding it: `type/*`, every subtype of its type, and `*` over `*`, every
 * type, as HTML's `accept` and HTTP's media ranges read them (spec reading `upload-type-ranges`);
 * an item of type `*` and another subtype is no range, and names no type.
 * A parameter after the type is no part of it, so `text/plain;charset=utf-8` is `text/plain`.
 *
 * @param accepted The types the Upload's `type` lists, lower-cased, none for any type.
 * @param type The file's media type, as its browser or the host's server reports it, not empty.
 * @returns Whether the Upload accepts it.
 * @see https://www.rfc-editor.org/rfc/rfc2045#section-5.1
 * @see https://www.rfc-editor.org/rfc/rfc9110#section-12.5.1
 */
export const acceptsType = (accepted: readonly string[], type: string): boolean => {
  const [essence = ""] = type.split(";");
  const [major, minor] = essence.trim().toLowerCase().split("/");

  return (
    accepted.length === 0 ||
    accepted.some((item) => {
      const [itemMajor, itemMinor] = item.split("/");

      return item === "*/*" || (itemMajor === major && (itemMinor === "*" || itemMinor === minor));
    })
  );
};
