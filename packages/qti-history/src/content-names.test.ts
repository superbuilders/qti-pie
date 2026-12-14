/**
 * `contentNameOf` against C-MEDIA-CONTENT-NAME's rule (metis's `alphatest-import/src/media.ts`,
 * `CONTENT_NAME`), over every address composed of the parts the rule distinguishes: an `http` or
 * `https` address of a host, any path of segments before its last that holds no `?` or `#`, and a
 * last segment of 40 lowercase hex digits, a dot and a lowercase extension, with nothing after it,
 * is named by its host and that segment; any other address has no name.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter, Option } from "effect";
import { contentNameOf } from "#qti-history/publish.ts";

/**
 * Forty lowercase hex digits.
 */
const hex = "0123456789abcdef0123456789abcdef01234567";

/**
 * Each part of an address, and whether the rule admits it where a name is read.
 */
const schemes = [
  { admits: true, text: "https://" },
  { admits: true, text: "http://" },
  { admits: false, text: "ftp://" },
] as const;
const hosts = [
  { admits: true, text: "ai-first-incept-media.s3.amazonaws.com" },
  { admits: true, text: "h.example:8443" },
  { admits: false, text: "" },
] as const;
const paths = [
  { admits: true, text: "" },
  { admits: true, text: "images/unit_2/" },
  { admits: false, text: "a?b/" },
  { admits: false, text: "a#b/" },
] as const;
const segments = [
  { admits: true, text: `${hex}.png` },
  { admits: true, text: `${hex}.mp3` },
  { admits: false, text: `${hex.toUpperCase()}.png` },
  { admits: false, text: `${hex.slice(1)}.png` },
  { admits: false, text: `${hex}.PNG` },
  { admits: false, text: `x${hex}.png` },
  { admits: false, text: hex },
  { admits: false, text: "picture.png" },
] as const;
const suffixes = [
  { admits: true, text: "" },
  { admits: false, text: "?versionId=1" },
  { admits: false, text: "#top" },
] as const;

describe("contentNameOf", () => {
  it.effect(
    "names exactly the addresses C-MEDIA-CONTENT-NAME names, by their host and last segment",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every address of 3 schemes, 3 hosts, 4 paths, 8 last segments and 3 suffixes: 864 addresses",
            caseHang: Duration.minutes(1),
            coverage: requiredInSpace<"named" | "unnamed">(["named", "unnamed"]),
            generator: (source) => ({
              host: source.draw(element(hosts)),
              path: source.draw(element(paths)),
              scheme: source.draw(element(schemes)),
              segment: source.draw(element(segments)),
              suffix: source.draw(element(suffixes)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "munge's CONTENT_NAME (metis alphatest-import/src/media.ts): an http(s) address whose last segment is a content-derived file name is named <host>/<segment>",
            },
            suite: "timeback/content-names",
          },
          ({ host, path, scheme, segment, suffix }, c) =>
            Effect.sync(() => {
              const address = `${scheme.text}${host.text}/${path.text}${segment.text}${suffix.text}`;
              const admitted = [scheme, host, path, segment, suffix].every((part) => part.admits);
              c.note(admitted ? "named" : "unnamed");
              assert.deepStrictEqual(
                contentNameOf(address),
                admitted ? Option.some(`${host.text}/${segment.text}`) : Option.none(),
                address,
              );
            }),
        ),
      ),
  );
});
