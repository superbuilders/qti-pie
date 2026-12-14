/**
 * The rich-text essay's reading of Quill's document (`#plate/rich-text/xhtml.ts`,
 * `opsOfDocument`): what Quill's `getContents` gives is a Delta of inserts alone, as quill-delta
 * defines a document ("a Delta with only inserts", its README's Document section), so the reading
 * takes exactly the documents quill-delta's own `Delta` builds, an insert's `attributes` absent or
 * undefined alike, and refuses any other operation and any value that is no Delta.
 *
 * Over every one-operation Delta built from an insert member (absent, text, an embed's object, a
 * number, null), an attributes member (absent, undefined, an object, text, null) and another
 * operation's member (none, `delete`, `retain`), and over values that are no Delta at all. The
 * oracle is quill-delta: its `Delta` builds the document a valid insert makes, and its README
 * admits no other shape.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter, Option } from "effect";
import deltaModule from "quill-delta";
import { opsOfDocument } from "#plate/rich-text/xhtml.ts";
import { boxHolds } from "#plate/test/box.ts";

/**
 * Quill-delta's `Delta`. Its declarations write it as the default export of a CommonJS module,
 * which under `nodenext` names the module's exports object, whose `default` the module also sets
 * to the class.
 */
const { default: Delta } = deltaModule;

/**
 * How long one case may run before it is stopped and reported: a hang guard, never a budget.
 */
const caseHang = Duration.seconds(30);

/**
 * The value each insert member holds: text and an embed's object, which a document's insert
 * holds, and a number and null, which no insert holds.
 */
const insertValues = { embed: { image: "x.png" }, null: null, number: 1, text: "a" } as const;

/**
 * The value each attributes member holds: an object, which an insert's attributes are, undefined,
 * which quill-delta writes as none, and text and null, which no attributes are.
 */
const attributeValues = { null: null, object: { bold: true }, text: "bold", undefined } as const;

/**
 * The values that are no Delta.
 */
const nonDeltas = {
  empty: {},
  null: null,
  "ops-text": { ops: "a" },
  text: "text",
  undefined,
} as const;

/**
 * One case: an operation's insert member and attributes member, each absent or of a value, and
 * another operation's member beside them, or none; or a value that is no Delta.
 */
type Shape =
  | {
      readonly attributes: "absent" | keyof typeof attributeValues;
      readonly insert: "absent" | keyof typeof insertValues;
      readonly kind: "op";
      readonly other: "delete" | "none" | "retain";
    }
  | { readonly kind: "value"; readonly value: keyof typeof nonDeltas };

/**
 * Draw one case.
 *
 * @param source The source drawn from.
 * @returns The case.
 */
const shapes: Gen<Shape> = (source) =>
  source.draw(element(["op", "value"] as const)) === "op"
    ? {
        attributes: source.draw(
          element(["absent", "object", "undefined", "text", "null"] as const),
        ),
        insert: source.draw(element(["absent", "text", "embed", "number", "null"] as const)),
        kind: "op",
        other: source.draw(element(["none", "delete", "retain"] as const)),
      }
    : {
        kind: "value",
        value: source.draw(element(["undefined", "null", "text", "empty", "ops-text"] as const)),
      };

/**
 * How many cases the box holds: 5 insert members by 5 attributes members by 3 other members, and
 * 5 values.
 */
const SHAPE_CASES = 5 * 5 * 3 + 5;

/**
 * Write a case as the value Quill could hand the reading.
 *
 * @param shape The case.
 * @returns The value.
 */
const valueOf = (shape: Shape): unknown =>
  shape.kind === "value"
    ? nonDeltas[shape.value]
    : {
        ops: [
          {
            ...(shape.insert === "absent" ? {} : { insert: insertValues[shape.insert] }),
            ...(shape.attributes === "absent"
              ? {}
              : { attributes: attributeValues[shape.attributes] }),
            ...(shape.other === "delete" ? { delete: 1 } : {}),
            ...(shape.other === "retain" ? { retain: 1 } : {}),
          },
        ],
      };

/**
 * The document quill-delta's `Delta` builds of a case, none where quill-delta's README admits no
 * document: an operation other than an insert of text or an embed's object, attributes that are no
 * object, or a value that is no Delta.
 *
 * @param shape The case.
 * @returns The document's operations.
 */
const expectedOf = (shape: Shape): Option.Option<unknown> => {
  if (
    shape.kind === "value" ||
    shape.other !== "none" ||
    (shape.insert !== "text" && shape.insert !== "embed") ||
    shape.attributes === "text" ||
    shape.attributes === "null"
  ) {
    return Option.none();
  }

  return Option.some(
    new Delta().insert(
      insertValues[shape.insert],
      shape.attributes === "object" ? attributeValues.object : undefined,
    ).ops,
  );
};

describe("opsOfDocument", () => {
  it.effect(
    `reads exactly the documents quill-delta's Delta builds, as it builds them: ${String(SHAPE_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(shapes, SHAPE_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every one-operation Delta of an insert member (absent, text, an embed, a number, null), an attributes member (absent, undefined, an object, text, null) and another operation's member (none, delete, retain), and five values that are no Delta",
              caseHang,
              coverage: requiredInSpace<"op" | "value">(["op", "value"]),
              generator: shapes,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "quill-delta's README, Document: a document is a Delta with only inserts, each of text or an embed's object, its attributes an object; quill-delta's Delta builds each",
              },
              suite: "plate/rich-text/document",
            },
            (shape, c) =>
              Effect.sync(() => {
                c.note(shape.kind);
                assert.deepStrictEqual(opsOfDocument(valueOf(shape)), expectedOf(shape));
              }),
          ),
        ),
      ),
  );
});
