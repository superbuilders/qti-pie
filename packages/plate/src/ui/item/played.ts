/**
 * A media element of the content as the one player draws it (`Played` in
 * `#plate/ui/player/player.tsx`, from {@link PlayedMedia}): the data the server hands the player
 * in place of the element, so no other module of plate writes an `audio` or a `video` (Bjorn's
 * ruling of 2026-12-09: one way to play audio, and video alike). A Media's shell hands it its media
 * (`#plate/ui/item/interactions/media.tsx`), and the content walk every other media element
 * (`#plate/ui/item/content.tsx`).
 *
 * @module
 */
import { Option } from "effect";
import { bodyAttributeOf } from "#plate/model/attributes.ts";
import type { BodyElement, RedactedLevel } from "#plate/model/item.ts";
import { booleanHolds } from "#plate/ui/item/html.ts";

/**
 * One file a player plays: its signed address and its media type.
 */
export interface PlayedSource {
  readonly src: string;
  readonly type: string | undefined;
}

/**
 * One text track of a video, as its `track` writes it, its file at its signed address.
 */
export interface PlayedTrack {
  readonly default: boolean;
  readonly kind: string | undefined;
  readonly label: string | undefined;
  readonly src: string;
  readonly srclang: string | undefined;
}

/**
 * The media a Media interaction plays, as data: the author's `audio` or `video` (QTI 3.0.1
 * information model 5.92), its sources and tracks each at its signed address
 * (`addressOf` in `#plate/speech/spoken.ts`), its `controls` and `muted` as the author set them,
 * its `loop` the interaction's, and a video's `poster`, `width` and `height`. The player alone
 * draws the element from it.
 */
export interface PlayedMedia {
  readonly controls: boolean;
  readonly height: string | undefined;
  readonly kind: "audio" | "video";
  readonly loop: boolean;
  readonly muted: boolean;
  readonly poster: string | undefined;
  readonly sources: readonly PlayedSource[];
  readonly tracks: readonly PlayedTrack[];
  readonly width: string | undefined;
}

/**
 * Give a file's signed address: the one resolver's (`addressOf` in `#plate/speech/spoken.ts`),
 * over the document's location and the configuration's assets. A file they give no address, or
 * withhold, throws the document's own refusal (`AssetMissing`, `RubricAssetMissing`): the page
 * fails closed, never playing silent (Bjorn's decision D5 of 2026-12-09).
 */
export type FileAddress = (href: string) => string;

/**
 * Give an attribute of a media element or of one of its children, as written.
 *
 * @param element The element.
 * @param name The attribute's name.
 * @returns Its value, or undefined where it is not written.
 */
const attributeOf = (element: BodyElement<RedactedLevel>, name: string): string | undefined =>
  Option.getOrUndefined(bodyAttributeOf(element.attributes, name));

/**
 * Tell whether a boolean attribute is set: written, with a value that means true (`booleanHolds`
 * in `#plate/ui/item/html.ts`).
 *
 * @param element The element.
 * @param name The attribute's name.
 * @returns Whether it is set.
 */
export const setOn = (element: BodyElement<RedactedLevel>, name: string): boolean => {
  const value = attributeOf(element, name);

  return value !== undefined && booleanHolds(value);
};

/**
 * Give the address of a file an element names, where it names one.
 *
 * @param element The element.
 * @param name The URL attribute's name.
 * @param address The one resolver's addresses.
 * @returns Its address, or undefined where the attribute is not written.
 */
const addressAt = (
  element: BodyElement<RedactedLevel>,
  name: string,
  address: FileAddress,
): string | undefined => {
  const href = attributeOf(element, name);

  return href === undefined ? undefined : address(href);
};

/**
 * Give a media element's children of one tag.
 *
 * @param element The media element.
 * @param tag The children's tag.
 * @returns Them, in document order.
 */
const childrenTagged = (
  element: BodyElement<RedactedLevel>,
  tag: string,
): readonly BodyElement<RedactedLevel>[] =>
  element.children.filter(
    (child): child is BodyElement<RedactedLevel> => child.kind === "element" && child.tag === tag,
  );

/**
 * Give an `audio` or a `video` as the data the one player draws it from: its sources, its own `src`
 * first and then each `source`, and each `track`, every file at the address the one resolver gives,
 * a file with no address failing the page ({@link FileAddress}); `controls`, `muted` and each
 * track's `default` as the author set them, a written `false` unset; `loop` as the caller gives it;
 * and no `autoplay`, so nothing sounds that the candidate or the interaction did not start
 * (information model 5.92).
 *
 * @param element The media element.
 * @param loop Whether it loops: a Media's own `loop`, or the element's as the author set it.
 * @param address The one resolver's addresses.
 * @returns The media's data.
 */
export const playedOf = (
  element: BodyElement<RedactedLevel>,
  loop: boolean,
  address: FileAddress,
): PlayedMedia => {
  const own = addressAt(element, "src", address);

  return {
    controls: setOn(element, "controls"),
    height: attributeOf(element, "height"),
    kind: element.tag === "video" ? "video" : "audio",
    loop,
    muted: setOn(element, "muted"),
    poster: addressAt(element, "poster", address),
    sources: [
      ...(own === undefined ? [] : [{ src: own, type: undefined }]),
      ...childrenTagged(element, "source").flatMap((source) => {
        const src = addressAt(source, "src", address);

        return src === undefined ? [] : [{ src, type: attributeOf(source, "type") }];
      }),
    ],
    tracks: childrenTagged(element, "track").flatMap((track) => {
      const src = addressAt(track, "src", address);

      return src === undefined
        ? []
        : [
            {
              default: setOn(track, "default"),
              kind: attributeOf(track, "kind"),
              label: attributeOf(track, "label"),
              src,
              srclang: attributeOf(track, "srclang"),
            },
          ];
    }),
    width: attributeOf(element, "width"),
  };
};
