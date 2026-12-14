/**
 * A sent document is read as beyond-qti-2 9d08345 read it (`readSentXml` of
 * `#qti-history/sent.ts`), against upstream's own recorded answers
 * (`#qti-history/sent.recorded.fixtures.ts`): the text a version stores and its JSON `content` byte
 * for byte; a document upstream refused is refused, with upstream's sentence where it was
 * upstream's own and with its status and prefix where it was Bun.XML's or its namespace check's,
 * which crust words otherwise (QTI-service's gap X1). And the markup pass before the parse
 * (`markupPassOf`), which jumps from opener to opener by native search, against upstream's
 * `scanMarkup` walked one character at a time over texts drawn from the openers, closers and
 * references it tells apart.
 *
 * @module
 */
import { drawn, explore } from "@bjornpagen/testing/explore";
import { required } from "@bjornpagen/testing/features";
import { array, element, map } from "@bjornpagen/testing/gen";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { Array as Arr, Duration, Effect, Result, String as Str } from "effect";
import { markupPassOf, readSentXml } from "#qti-history/sent.ts";
import { saxEntityCodePoints } from "#qti-history/sax-entities.ts";
import { recordedItemXml } from "#qti-history/sent.recorded.fixtures.ts";
import { orderedOf, orderedOfText } from "#qti-history/test/ordered.ts";

/**
 * The sentences of upstream's parse that are Bun.XML's own or its namespace check's, which crust
 * words otherwise: a refusal of these classes is held to its status and its prefix.
 */
const parserWorded = [
  "Malformed XML: XML Parse error:",
  "Malformed XML: The prefix '",
  "Malformed XML: The default namespace",
  "Malformed XML: The element name '",
  "Malformed XML: The attribute name '",
  "Malformed XML: The attributes '",
] as const;

describe("readSentXml", () => {
  it.effect("reads every recorded sent document as upstream read it", () =>
    Effect.gen(function* readsAsUpstream() {
      for (const recorded of recordedItemXml) {
        const answer = recorded.answer;
        const read = yield* readSentXml(recorded.case).pipe(Effect.result);
        if (answer.read === "refused") {
          assert.strictEqual(read._tag, "Failure", `upstream refused ${recorded.case}`);
          if (read._tag === "Failure") {
            assert.strictEqual(read.failure.status, answer.refusal.status, recorded.case);
            if (Arr.some(parserWorded, (prefix) => Str.startsWith(prefix)(answer.refusal.detail))) {
              assert.isTrue(Str.startsWith("Malformed XML: ")(read.failure.detail), recorded.case);
            } else {
              assert.strictEqual(read.failure.detail, answer.refusal.detail, recorded.case);
            }
          }
          continue;
        }
        assert.strictEqual(
          read._tag,
          "Success",
          `upstream read ${recorded.case}: ${read._tag === "Failure" ? read.failure.detail : ""}`,
        );
        if (read._tag === "Success") {
          assert.strictEqual(read.success.text, answer.text, "the stored text is upstream's");
          assert.deepStrictEqual(
            orderedOf(read.success.content),
            orderedOfText(answer.content),
            "the stored content is upstream's, member for member in its order",
          );
        }
      }
    }),
  );
});

/**
 * An ASCII letter, and an ASCII letter or digit: what an entity name upstream rewrote starts with,
 * and goes on with.
 */
const letter = regex("[A-Za-z]");
const letterOrDigit = regex("[A-Za-z0-9]");

/**
 * Sax's HTML entity names, XML's five aside, each to its code point: the names upstream's
 * `scanMarkup` rewrote.
 */
const htmlNames: ReadonlyMap<string, number> = new Map(
  Object.entries(saxEntityCodePoints).filter(
    ([name]) => !["amp", "lt", "gt", "quot", "apos"].includes(name),
  ),
);

/**
 * Upstream's `scanMarkup` (beyond-qti-2 9d08345, src/qti/xml/parse.ts) walked one character at a
 * time: outside comments, CDATA sections and processing instructions, each HTML entity name becomes
 * a character reference and a DOCTYPE is refused; a processing-instruction target with a colon is
 * refused; an unterminated opener takes the rest of the text.
 *
 * @param xml - The text.
 * @returns The text the parse reads, or the sentence of the refusal.
 */
const upstreamScanned = (xml: string): Result.Result<string, string> => {
  const past = (needle: string, from: number): number => {
    let at = from;
    while (at < xml.length && !xml.startsWith(needle, at)) {
      at += 1;
    }
    return at === xml.length ? at : at + needle.length;
  };
  let text = "";
  let copied = 0;
  let at = 0;
  while (at < xml.length) {
    if (xml.startsWith("<!--", at)) {
      at = past("-->", at + 4);
    } else if (xml.startsWith("<![CDATA[", at)) {
      at = past("]]>", at + 9);
    } else if (xml.startsWith("<!DOCTYPE", at)) {
      return Result.fail("The document has a DOCTYPE declaration, which is not allowed");
    } else if (xml.startsWith("<!", at)) {
      at += 2;
    } else if (xml.startsWith("<?", at)) {
      let end = at + 2;
      while (end < xml.length && !"\t\n\r ?".includes(xml.charAt(end))) {
        end += 1;
      }
      const target = xml.slice(at + 2, end);
      if (target.includes(":")) {
        return Result.fail(`The processing instruction target '${target}' contains a colon`);
      }
      at = past("?>", at + 2);
    } else if (xml.charAt(at) === "&") {
      let end = at + 1;
      if (letter.test(xml.charAt(end))) {
        end += 1;
        while (letterOrDigit.test(xml.charAt(end))) {
          end += 1;
        }
      }
      const name = xml.charAt(end) === ";" && end > at + 1 ? xml.slice(at + 1, end) : "";
      const codePoint = htmlNames.get(name);
      if (codePoint === undefined) {
        at += 1;
      } else {
        text += `${xml.slice(copied, at)}&#${String(codePoint)};`;
        copied = at + name.length + 2;
        at = copied;
      }
    } else {
      at += 1;
    }
  }
  return Result.succeed(copied === 0 ? xml : text + xml.slice(copied));
};

/**
 * What the markup pass tells apart, each a situation its witnesses must reach.
 */
const passSituations = [
  "comment",
  "cdata",
  "doctype",
  "declaration",
  "pi",
  "colon target",
  "html entity",
  "xml reference",
  "unterminated",
] as const;

/**
 * The pieces a drawn text is made of: every opener and closer the pass reads, references of each
 * kind, a target with and without a colon, white space and plain characters, astral ones among
 * them, so an opener lands inside every other's span.
 */
const passPieces = [
  "<!--",
  "-->",
  "<![CDATA[",
  "]]>",
  "<!DOCTYPE",
  "<!",
  "<?",
  "?>",
  "x:y",
  "pi",
  "&",
  ";",
  "&amp;",
  "&lt;",
  "&#160;",
  "&nbsp;",
  "&nbsp",
  "&eacute;",
  "&Agrave;",
  "&x1;",
  "&9;",
  "<a>",
  "</a>",
  " ",
  "\t",
  "\n",
  "?",
  "-",
  "]",
  "x",
  "é",
  "𝑥",
] as const;

describe("markupPassOf", () => {
  it.effect(
    "passes the markup exactly as upstream's scanMarkup did one character at a time, over texts of every opener, closer and reference it reads",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang: Duration.seconds(30),
            coverage: required<(typeof passSituations)[number]>(passSituations, {
              cases: 400,
              sense: notesOnly,
            }),
            draw: drawn(map(array(element(passPieces), { max: 24, min: 0 }), Arr.join(""))),
            floor: 200,
            kept: [],
            literal: (text) => JSON.stringify(text),
            oracle: {
              kind: "second-implementation",
              name: "beyond-qti-2 9d08345's scanMarkup (src/qti/xml/parse.ts), walked one character at a time",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "timeback/sent/markup-pass",
          },
          (text, c) =>
            Effect.gen(function* passesAsUpstream() {
              const expected = upstreamScanned(text);
              const passed = yield* markupPassOf(text).pipe(
                Effect.mapError((unread) => unread.why),
                Effect.result,
              );
              c.noteAll(
                passSituations.filter((situation) => {
                  switch (situation) {
                    case "comment":
                      return text.includes("<!--");
                    case "cdata":
                      return text.includes("<![CDATA[");
                    case "doctype":
                      return Result.isFailure(expected) && expected.failure.includes("DOCTYPE");
                    case "declaration":
                      return text.includes("<!") && !text.includes("<!--");
                    case "pi":
                      return text.includes("<?");
                    case "colon target":
                      return Result.isFailure(expected) && expected.failure.includes("colon");
                    case "html entity":
                      return Result.isSuccess(expected) && expected.success !== text;
                    case "xml reference":
                      return text.includes("&amp;") || text.includes("&#");
                    case "unterminated":
                      return [
                        ["<!--", "-->"],
                        ["<![CDATA[", "]]>"],
                        ["<?", "?>"],
                      ].some(([open = "", close = ""]) => {
                        const at = text.lastIndexOf(open);
                        return at !== -1 && !text.includes(close, at + open.length);
                      });
                  }
                }),
              );
              assert.deepStrictEqual(passed, expected, text);
            }),
        ),
      ),
  );
});
