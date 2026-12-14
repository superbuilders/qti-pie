/**
 * TimeBack's QTI 2 gaps read as QTI 3.0.1's (`#processing/alpha/timeback/unprefixed-gaps.ts`), over
 * every drawn gap match of the store's shape: one to three gaps in a table, keyed in order or
 * crosswise, a gap the key does not name, a gap outside the interaction, laid out or not, and every
 * answer that fills each gap with one text or leaves it empty. The oracle is QTI 3.0.1 (QTI 2's
 * `gap` is `qti-gap`) and the match_correct template, a multiple response equal to its key:
 * each keyed gap becomes a `qti-gap` of its identifier, any other `gap` stays, a second pass
 * changes nothing, the key earns full credit, and an answer earns it exactly when it holds the
 * key's pairs.
 */
import { assert, describe, it } from "@effect/vitest";
import { unprefixedGaps } from "#processing/alpha/timeback/unprefixed-gaps.ts";
import { containerOfSingles } from "#processing/compile/declarations.ts";
import { compileItem } from "#processing/entries.ts";
import { readValue } from "#processing/lexical.ts";
import type { CompiledItem } from "#processing/program.ts";
import { noRubrics } from "#processing/rubric.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { gradedOnce, rootOf } from "#processing/test/xml.ts";
import type { Single } from "#processing/value.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * The gap texts a drawn item offers, by index.
 */
const texts = ["volunteer", "voluntary", "involuntary"] as const;

/**
 * A drawn gap match: its gaps, its key's pairing, an answer (each gap's text index, or none), and
 * whether it holds a gap the key does not name, a gap outside the interaction, and line breaks.
 */
interface Drawn {
  readonly answer: readonly (number | undefined)[];
  readonly crosswise: boolean;
  readonly gaps: number;
  readonly laidOut: boolean;
  readonly outside: boolean;
  readonly unkeyed: boolean;
}

/**
 * The first n indices.
 *
 * @param n - The count.
 * @returns The indices.
 */
const indices = (n: number): readonly number[] => Array.from({ length: n }, (_, at) => at);

/**
 * Every answer to a gap match of some gaps: each gap filled by one text or left empty.
 *
 * @param gaps - The gaps.
 * @returns The answers.
 */
const answersOf = (gaps: number): readonly (readonly (number | undefined)[])[] =>
  indices(gaps).reduce<readonly (readonly (number | undefined)[])[]>(
    (sofar) =>
      sofar.flatMap((answer) => [undefined, ...indices(gaps)].map((text) => [...answer, text])),
    [[]],
  );

/**
 * Every drawn gap match.
 */
const members: readonly Drawn[] = [1, 2, 3].flatMap((gaps) =>
  answersOf(gaps).flatMap((answer) =>
    [false, true].flatMap((crosswise) =>
      [false, true].flatMap((unkeyed) =>
        [false, true].flatMap((outside) =>
          [false, true].map((laidOut) => ({ answer, crosswise, gaps, laidOut, outside, unkeyed })),
        ),
      ),
    ),
  ),
);

/**
 * The key's pairs, each a text and the gap it fills: in order, or reversed.
 *
 * @param drawn - The gap match.
 * @returns The pairs.
 */
const keyOf = (drawn: Drawn): readonly (readonly [number, number])[] =>
  indices(drawn.gaps).map(
    (text) => [text, drawn.crosswise ? drawn.gaps - 1 - text : text] as const,
  );

/**
 * A pair as QTI's lexical form of a directed pair writes it.
 *
 * @param pair - The text and the gap.
 * @returns The text.
 */
const pairText = ([text, gap]: readonly [number, number]): string =>
  `${texts[text] ?? ""} pos${gap + 1}`;

/**
 * An answer's pairs.
 *
 * @param drawn - The gap match.
 * @returns The pairs.
 */
const answerPairs = (drawn: Drawn): readonly (readonly [number, number])[] =>
  drawn.answer.flatMap((text, gap) => (text === undefined ? [] : [[text, gap] as const]));

/**
 * Whether an answer holds exactly the key's pairs.
 *
 * @param drawn - The gap match.
 * @returns Whether it does.
 */
const answersKey = (drawn: Drawn): boolean => {
  const key = keyOf(drawn).map(pairText).toSorted();
  const answer = answerPairs(drawn).map(pairText).toSorted();

  return key.length === answer.length && key.every((pair, at) => pair === answer[at]);
};

/**
 * A drawn gap match as TimeBack's incept items store it: its gaps written `gap`, each in a table
 * cell.
 *
 * @param drawn - The gap match.
 * @returns The item's text.
 */
const itemOf = (drawn: Drawn): string => {
  const space = drawn.laidOut ? "\n  " : "";
  const rows = indices(drawn.gaps)
    .map(
      (at) =>
        `<tr>${space}<td>meaning ${at + 1}</td>${space}<td><gap id="pos${at + 1}"/></td></tr>`,
    )
    .join(space);
  const loose = drawn.unkeyed ? `<tr><td>spare</td><td><gap id="spare"/></td></tr>` : "";
  const key = keyOf(drawn)
    .map((pair) => `<qti-value>${space}${pairText(pair)}${space}</qti-value>`)
    .join("");
  const offered = texts
    .slice(0, drawn.gaps)
    .map(
      (text) =>
        `<qti-gap-text identifier="${text}" match-max="${drawn.gaps}">${text}</qti-gap-text>`,
    )
    .join(space);

  return `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="gaps" title="Gaps" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="directedPair"><qti-correct-response>${key}</qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body>${drawn.outside ? `<p>Write it here: <gap id="pos1"/></p>` : ""}<qti-gap-match-interaction response-identifier="RESPONSE" max-associations="${drawn.gaps}" shuffle="true">${offered}<table><thead><tr><th>Meaning</th><th>Word</th></tr></thead><tbody>${rows}${loose}</tbody></table></qti-gap-match-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>`;
};

/**
 * The identifiers of a tree's elements of a name, in document order: an `identifier` or else an
 * `id`.
 *
 * @param element - The tree.
 * @param local - The name.
 * @returns The identifiers.
 */
const namesOf = (element: XmlElement, local: string): readonly string[] =>
  element.children.flatMap((child) => {
    if (child.kind !== "element") {
      return [];
    }

    const own =
      child.local === local
        ? [
            child.attributes.find((each) => each.local === "identifier" || each.local === "id")
              ?.value ?? "",
          ]
        : [];

    return [...own, ...namesOf(child, local)];
  });

/**
 * The SCORE an answer of directed pairs leaves.
 *
 * @param compiled - The item.
 * @param pairs - The pairs, as QTI's lexical form writes them.
 * @returns The score.
 */
const scoreOf = (compiled: CompiledItem, pairs: readonly string[]): number => {
  const read = pairs.flatMap((pair): readonly Single[] => {
    const value = readValue("directedPair", pair);

    return value.kind === "read" && value.value.kind === "single" ? [value.value] : [];
  });
  const grade = gradedOnce(
    compiled,
    new Map([["RESPONSE", containerOfSingles("multiple", "directedPair", read)]]),
    new Map(),
  );
  if ("failure" in grade || grade.result.kind !== "done") {
    return assert.fail("graded");
  }

  const score = grade.result.outcomes.get("SCORE");

  return score?.kind === "single" && score.base === "float" ? score.value : Number.NaN;
};

/**
 * Every drawn gap match, as a list the search reads at least one of.
 */
const [firstDrawn, ...restDrawn] = members;
const nonEmpty: readonly [Drawn, ...Drawn[]] =
  firstDrawn === undefined ? assert.fail("a gap match drawn") : [firstDrawn, ...restDrawn];

describe("unprefixedGaps", () => {
  it.effect(
    "writes each keyed gap qti-gap, leaves every other, and grades as the key reads",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "one to three gaps × key order × an unkeyed gap × a gap outside × layout × every answer",
          members: nonEmpty,
          oracle:
            "QTI 3.0.1 qti-gap (QTI 2.x's gap) in a gap match; the match_correct template, a multiple response equal to its correct response; the metis coordinator's ruling of 11 Dec 2026",
          suite: "processing/alpha/unprefixed-gaps",
        },
        (drawn) => {
          const once = unprefixedGaps(rootOf(itemOf(drawn)));
          assert.deepStrictEqual(
            namesOf(once.root, "qti-gap"),
            indices(drawn.gaps).map((at) => `pos${at + 1}`),
            "each keyed gap is a qti-gap of its identifier",
          );
          assert.deepStrictEqual(
            namesOf(once.root, "gap"),
            [...(drawn.outside ? ["pos1"] : []), ...(drawn.unkeyed ? ["spare"] : [])],
            "a gap no key names stays",
          );
          assert.strictEqual(
            unprefixedGaps(once.root).root,
            once.root,
            "a second pass changes nothing",
          );
          if (drawn.unkeyed || drawn.outside) {
            return;
          }

          const compiled = compileItem(once.root, { sha256: "6".repeat(64) }, noRubrics);
          const item = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
          assert.strictEqual(
            scoreOf(item, keyOf(drawn).map(pairText)),
            1,
            "the key earns full credit",
          );
          assert.strictEqual(
            scoreOf(item, answerPairs(drawn).map(pairText)),
            answersKey(drawn) ? 1 : 0,
            "an answer earns credit exactly when it holds the key",
          );
        },
      ),
  );
});
