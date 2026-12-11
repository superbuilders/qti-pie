/**
 * A done attempt's parts (`#processing/parts.ts`), through the public grade over synthetic items of
 * every interaction kind a part is judged for, each scored four ways: the published `match_correct`
 * and `map_response` templates (`map_response_point` for a point) and their per-response sums,
 * per-response additive `qti-match` against base values (edu-maintenance #3519's shape), and
 * per-response alternates (`qti-or` of matches). The oracle is QTI's correct response, stated from
 * each scoring's own definition: a part is right exactly where its value as given is one the
 * scoring credits in full on its own, independent of every other part; an ordered part not so
 * credited is right at a place of its key where its key with that place as given is.
 *
 * A part is right only where proved: given its key's value exactly (not a float's −0 for 0, nor a
 * bag's members in another order where the rules tell them, round 7; nor a pair's members the other
 * way round where an operator reads them in order, nor a value read in a draw's bounds, round 8),
 * or one no run of the rules tells from it (an alternate, a value mapped as the key is, one within
 * a tolerance, a text normalised through outcomes before it is compared, under a fixed outcome the
 * walk sets as the run does); wrong only where a
 * context shows it short, every other part at its key or every one NULL; else unjudged. Items whose
 * SCORE is stepped, clamped or capped (the review's, round 4) and the review's K1, K2, K3 and
 * seven-response item (round 5) are exhausted over every value of every part, the seven laid out
 * every way with its parts beside R1 at their keys or x, and drawn items of points capped alone or
 * in pairs are explored: each verdict SCORE's own over those contexts, and over every set of other
 * parts NULL none right where its value earns less in one and none wrong where it earns less in
 * none, so half credit no context tells is unjudged, never right. Unjudged too: a part that matters
 * in none of its contexts (a response SCORE never reads), a value not proved alike to its key
 * that no context shows short (a response `qti-index` reads as its n), one whose walk fails (past
 * the computation bound, round 8), a run that waits on a
 * recorded operator, fails or leaves SCORE above the maximum, and every part where the key falls
 * short in the attempt (template processing) or where the parts contradict the credit (a part wrong
 * at full credit, none short of it). Left for follow-ups, each held here: a value told short only
 * with some other parts NULL, not all, is unjudged; a part credited only beside another at its key
 * (a gated part) is right at its key, whatever the other holds; a part credited for agreeing with
 * another as given (an error carried forward) is judged against the key, so wrong. The runs as the
 * attempt ran: its draw stream and numAttempts, none of its recorded answers.
 *
 * The budget: k + 1 runs of the item's processing for k parts each told in its first context, every
 * other part at its key; for 200 parts, 201 so, and 601 where SCORE forgives every value but NULL,
 * whatever it reads together, by SCOREs of the test's own and by items' own processing; two for a
 * bag, given its key's members in any order or not; and never more than 3k + 2p + 2 for k parts and
 * ordered keys of p places, met but for one key reading where both contexts are run. A response's
 * walk takes a step a piece it reads or set it runs (round 8): one look beside 50 outcomes set from
 * literals, 50 runs and a look chained through them.
 */
import { noRubrics } from "#processing/rubric.ts";
import { drawn, explore } from "@bjornpagen/testing/explore";
import { required } from "@bjornpagen/testing/features";
import { element, int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import { compileItemOver } from "#processing/compile/document.ts";
import { containerOfSingles } from "#processing/compile/declarations.ts";
import type { Credit } from "#processing/credit.ts";
import { readSingle } from "#processing/lexical.ts";
import { asked, recordedOperator } from "#processing/operator.ts";
import { operatorTable } from "#processing/operators/table.ts";
import { ownReadsOf } from "#processing/own-reads.ts";
import { partsOf } from "#processing/parts.ts";
import type { Earning, Part, Parts, Verdict } from "#processing/parts.ts";
import { declaredAs } from "#processing/program.ts";
import type { CompiledItem, ResponseDeclaration } from "#processing/program.ts";
import { customOperatorIn, registered } from "#processing/registry.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { floatReply } from "#processing/test/run.ts";
import { attemptWith, takeWith } from "#processing/session.ts";
import { processingSeed } from "#processing/stream.ts";
import type { Seed } from "#processing/stream.ts";
import { compiledFrom, gradedOnce, rootOf } from "#processing/test/xml.ts";
import { nullOf, single, textValue } from "#processing/value.ts";
import type { BaseType, Value } from "#processing/value.ts";

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A response's cardinality, as a part is judged by it.
 */
type Cardinality = "multiple" | "ordered" | "single";

/**
 * How a kind's response is mapped under `map_response`: by values (a single's key and alternate 1,
 * its wrong value 0; a container's key members 1/2 each, at most 1), by areas around its key and
 * its alternate, or not at all (an ordered response, which no mapping credits in order).
 */
type Mapped =
  | { readonly coords: readonly string[]; readonly kind: "areas" }
  | { readonly kind: "none" }
  | { readonly kind: "values" };

/**
 * An interaction kind as a part: its response's type, its body, its key, an alternate a scoring
 * may also credit, and a wrong value, each as its members' lexical forms. A container's key holds
 * two members.
 */
interface Kind {
  readonly alternate: readonly string[];
  readonly base: BaseType;
  readonly body: (response: string) => string;
  readonly cardinality: Cardinality;
  readonly key: readonly string[];
  readonly mapped: Mapped;
  readonly name: string;
  readonly wrong: readonly string[];
}

/**
 * An image of 100 by 100.
 */
const image = `<img src="a.png" alt="" width="100" height="100"/>`;

/**
 * A response's own identifier for a choice: no two choices of an item share one (QTI 3.0.1
 * §5.7.1), so each response's interaction suffixes its choices' with the response.
 *
 * @param response - The response.
 * @param identifier - The choice's identifier within its interaction.
 * @returns The identifier in the item.
 */
const ownIdentifier = (response: string, identifier: string): string => `${identifier}-${response}`;

/**
 * Elements of one name with identifiers and their text, a response's own.
 *
 * @param response - The response.
 * @param name - The element.
 * @param identifiers - Their identifiers within the interaction.
 * @param attributes - Their other attributes, as written.
 * @returns The elements.
 */
const each = (
  response: string,
  name: string,
  identifiers: readonly string[],
  attributes: string,
): string =>
  identifiers
    .map(
      (identifier) =>
        `<${name} identifier="${ownIdentifier(response, identifier)}" ${attributes}>${identifier}</${name}>`,
    )
    .join("");

/**
 * Hotspots of one name, each a square of 10 on a diagonal, a response's own.
 *
 * @param response - The response.
 * @param name - The element.
 * @param identifiers - Their identifiers within the interaction.
 * @param attributes - Their other attributes, as written.
 * @returns The elements.
 */
const hotspots = (
  response: string,
  name: string,
  identifiers: readonly string[],
  attributes: string,
): string =>
  identifiers
    .map(
      (identifier, index) =>
        `<${name} identifier="${ownIdentifier(response, identifier)}" shape="rect" coords="${String(index * 20)},${String(index * 20)},${String(index * 20 + 10)},${String(index * 20 + 10)}" ${attributes}/>`,
    )
    .join("");

/**
 * Every interaction kind a part is judged for.
 */
const kinds: readonly Kind[] = [
  {
    alternate: ["B"],
    base: "identifier",
    body: (response) =>
      `<qti-choice-interaction response-identifier="${response}" max-choices="1">${each(response, "qti-simple-choice", ["A", "B", "C", "D"], "")}</qti-choice-interaction>`,
    cardinality: "single",
    key: ["A"],
    mapped: { kind: "values" },
    name: "choice-single",
    wrong: ["C"],
  },
  {
    alternate: ["A", "C"],
    base: "identifier",
    body: (response) =>
      `<qti-choice-interaction response-identifier="${response}" max-choices="0">${each(response, "qti-simple-choice", ["A", "B", "C", "D"], "")}</qti-choice-interaction>`,
    cardinality: "multiple",
    key: ["A", "B"],
    mapped: { kind: "values" },
    name: "choice-multiple",
    wrong: ["D"],
  },
  {
    alternate: ["B"],
    base: "identifier",
    body: (response) =>
      `<p>Pick <qti-inline-choice-interaction response-identifier="${response}">${each(response, "qti-inline-choice", ["A", "B", "C"], "")}</qti-inline-choice-interaction>.</p>`,
    cardinality: "single",
    key: ["A"],
    mapped: { kind: "values" },
    name: "inline-choice",
    wrong: ["C"],
  },
  {
    alternate: ["twelve"],
    base: "string",
    body: (response) =>
      `<p>Type <qti-text-entry-interaction response-identifier="${response}"/>.</p>`,
    cardinality: "single",
    key: ["12"],
    mapped: { kind: "values" },
    name: "text-entry",
    wrong: ["13"],
  },
  {
    alternate: ["S1 T2", "S2 T1"],
    base: "directedPair",
    body: (response) =>
      `<qti-match-interaction response-identifier="${response}" max-associations="0"><qti-simple-match-set>${each(response, "qti-simple-associable-choice", ["S1", "S2", "S3"], `match-max="0"`)}</qti-simple-match-set><qti-simple-match-set>${each(response, "qti-simple-associable-choice", ["T1", "T2", "T3"], `match-max="0"`)}</qti-simple-match-set></qti-match-interaction>`,
    cardinality: "multiple",
    key: ["S1 T1", "S2 T2"],
    mapped: { kind: "values" },
    name: "match",
    wrong: ["S3 T3"],
  },
  {
    alternate: ["A C", "B D"],
    base: "pair",
    body: (response) =>
      `<qti-associate-interaction response-identifier="${response}" max-associations="0">${each(response, "qti-simple-associable-choice", ["A", "B", "C", "D", "E", "F"], `match-max="0"`)}</qti-associate-interaction>`,
    cardinality: "multiple",
    key: ["A B", "C D"],
    mapped: { kind: "values" },
    name: "associate",
    wrong: ["E F"],
  },
  {
    alternate: ["W2 G1", "W1 G2"],
    base: "directedPair",
    body: (response) =>
      `<qti-gap-match-interaction response-identifier="${response}" max-associations="0">${each(response, "qti-gap-text", ["W1", "W2", "W3"], `match-max="0"`)}<p>${["G1", "G2", "G3"].map((gap) => `<qti-gap identifier="${ownIdentifier(response, gap)}"/>`).join(" ")}</p></qti-gap-match-interaction>`,
    cardinality: "multiple",
    key: ["W1 G1", "W2 G2"],
    mapped: { kind: "values" },
    name: "gap-match",
    wrong: ["W3 G3"],
  },
  {
    alternate: ["W2 A1", "W1 A2"],
    base: "directedPair",
    body: (response) =>
      `<qti-graphic-gap-match-interaction response-identifier="${response}" max-associations="0">${image}${["W1", "W2", "W3"].map((gap) => `<qti-gap-img identifier="${ownIdentifier(response, gap)}" match-max="0"><img src="${gap}.png" alt="" width="10" height="10"/></qti-gap-img>`).join("")}${hotspots(response, "qti-associable-hotspot", ["A1", "A2", "A3"], `match-max="1"`)}</qti-graphic-gap-match-interaction>`,
    cardinality: "multiple",
    key: ["W1 A1", "W2 A2"],
    mapped: { kind: "values" },
    name: "graphic-gap-match",
    wrong: ["W3 A3"],
  },
  {
    alternate: ["H2"],
    base: "identifier",
    body: (response) =>
      `<qti-hotspot-interaction response-identifier="${response}" max-choices="1">${image}${hotspots(response, "qti-hotspot-choice", ["H1", "H2", "H3"], "")}</qti-hotspot-interaction>`,
    cardinality: "single",
    key: ["H1"],
    mapped: { kind: "values" },
    name: "hotspot",
    wrong: ["H3"],
  },
  {
    alternate: ["50 50"],
    base: "point",
    body: (response) =>
      `<qti-select-point-interaction response-identifier="${response}" max-choices="1">${image}</qti-select-point-interaction>`,
    cardinality: "single",
    key: ["10 10"],
    mapped: { coords: ["5,5,15,15", "45,45,55,55"], kind: "areas" },
    name: "select-point",
    wrong: ["90 90"],
  },
  {
    alternate: ["B", "A", "C"],
    base: "identifier",
    body: (response) =>
      `<qti-order-interaction response-identifier="${response}">${each(response, "qti-simple-choice", ["A", "B", "C"], "")}</qti-order-interaction>`,
    cardinality: "ordered",
    key: ["A", "B", "C"],
    mapped: { kind: "none" },
    name: "order",
    wrong: ["C", "B", "A"],
  },
  {
    alternate: ["H2", "H1", "H3"],
    base: "identifier",
    body: (response) =>
      `<qti-graphic-order-interaction response-identifier="${response}">${image}${hotspots(response, "qti-hotspot-choice", ["H1", "H2", "H3"], "")}</qti-graphic-order-interaction>`,
    cardinality: "ordered",
    key: ["H1", "H2", "H3"],
    mapped: { kind: "none" },
    name: "graphic-order",
    wrong: ["H3", "H2", "H1"],
  },
  {
    alternate: ["B"],
    base: "identifier",
    body: (response) =>
      `<qti-hottext-interaction response-identifier="${response}" max-choices="1"><p>${each(response, "qti-hottext", ["A", "B", "C"], "")}</p></qti-hottext-interaction>`,
    cardinality: "single",
    key: ["A"],
    mapped: { kind: "values" },
    name: "hottext",
    wrong: ["C"],
  },
  {
    alternate: ["41"],
    base: "integer",
    body: (response) =>
      `<qti-slider-interaction response-identifier="${response}" lower-bound="0" upper-bound="100" step="1"/>`,
    cardinality: "single",
    key: ["40"],
    mapped: { kind: "values" },
    name: "slider",
    wrong: ["90"],
  },
];

/**
 * The ways an item is scored.
 */
const scorings = ["match_correct", "map_response", "base-values", "alternates"] as const;

/**
 * A way an item is scored.
 */
type Scoring = (typeof scorings)[number];

/**
 * A response's own lexical form of a member: each identifier it holds the response's own; a value
 * of no identifiers as it is.
 *
 * @param kind - The response's kind.
 * @param response - The response.
 * @param member - The member within its interaction.
 * @returns The member in the item.
 */
const ownMember = (kind: Kind, response: string, member: string): string =>
  kind.base === "identifier" || kind.base === "pair" || kind.base === "directedPair"
    ? member
        .split(" ")
        .map((identifier) => ownIdentifier(response, identifier))
        .join(" ")
    : member;

/**
 * A kind as one response holds it: its key, alternate and wrong value the response's own.
 *
 * @param kind - The kind.
 * @param response - The response.
 * @returns The response's kind.
 */
const ownKind = (kind: Kind, response: string): Kind => {
  const own = (members: readonly string[]) =>
    members.map((member) => ownMember(kind, response, member));

  return { ...kind, alternate: own(kind.alternate), key: own(kind.key), wrong: own(kind.wrong) };
};

/**
 * A response's value from its members' lexical forms within its interaction: NULL for none.
 *
 * @param kind - The response's kind.
 * @param response - The response.
 * @param members - Its members.
 * @returns The value.
 */
const valueOf = (kind: Kind, response: string, members: readonly string[]): Value => {
  const singles = members.map((given) => {
    const member = ownMember(kind, response, given);
    const read = readSingle(kind.base, member);

    return read?.kind === "single" ? read : assert.fail(`${member} is no ${kind.base}`);
  });
  if (kind.cardinality !== "single") {
    return containerOfSingles(kind.cardinality, kind.base, singles);
  }

  const [only] = singles;

  return only ?? nullOf({ base: kind.base, cardinality: "single" });
};

/**
 * Members as values of the item's text.
 *
 * @param members - The members.
 * @returns The `qti-value` elements.
 */
const valuesXml = (members: readonly string[]): string =>
  members.map((member) => `<qti-value>${member}</qti-value>`).join("");

/**
 * A response's mapping under `map_response`.
 *
 * @param kind - The response's kind.
 * @returns The mapping's text.
 */
const mappingXml = (kind: Kind): string => {
  switch (kind.mapped.kind) {
    case "none": {
      return "";
    }
    case "areas": {
      return `<qti-area-mapping default-value="0" lower-bound="0" upper-bound="1">${kind.mapped.coords.map((coords) => `<qti-area-map-entry shape="rect" coords="${coords}" mapped-value="1"/>`).join("")}</qti-area-mapping>`;
    }
    case "values": {
      const entries: readonly (readonly [string, string])[] =
        kind.cardinality === "single"
          ? [
              ...[...kind.key, ...kind.alternate].map((member) => [member, "1"] as const),
              ...kind.wrong.map((member) => [member, "0"] as const),
            ]
          : kind.key.map((member) => [member, "0.5"] as const);

      return `<qti-mapping default-value="0" lower-bound="0" upper-bound="1">${entries.map(([member, value]) => `<qti-map-entry map-key="${member}" mapped-value="${value}"/>`).join("")}</qti-mapping>`;
    }
  }
};

/**
 * A literal of members, as a rule compares a response with it.
 *
 * @param kind - The response's kind.
 * @param members - The members.
 * @returns The expression's text.
 */
const literalXml = (kind: Kind, members: readonly string[]): string => {
  const values = members
    .map((member) => `<qti-base-value base-type="${kind.base}">${member}</qti-base-value>`)
    .join("");
  switch (kind.cardinality) {
    case "single": {
      return values;
    }
    case "multiple": {
      return `<qti-multiple>${values}</qti-multiple>`;
    }
    case "ordered": {
      return `<qti-ordered>${values}</qti-ordered>`;
    }
  }
};

/**
 * A `qti-match` of a response with an expression.
 *
 * @param response - The response.
 * @param expression - The expression's text.
 * @returns The match's text.
 */
const matchXml = (response: string, expression: string): string =>
  `<qti-match><qti-variable identifier="${response}"/>${expression}</qti-match>`;

/**
 * One response's condition under a scoring that credits a response by a condition.
 *
 * @param kind - The response's kind.
 * @param scoring - The scoring.
 * @param response - The response.
 * @returns The condition's text.
 */
const conditionXml = (
  kind: Kind,
  scoring: Exclude<Scoring, "map_response">,
  response: string,
): string => {
  switch (scoring) {
    case "match_correct": {
      return matchXml(response, `<qti-correct identifier="${response}"/>`);
    }
    case "base-values": {
      return matchXml(response, literalXml(kind, kind.key));
    }
    case "alternates": {
      return `<qti-or>${matchXml(response, literalXml(kind, kind.key))}${matchXml(response, literalXml(kind, kind.alternate))}</qti-or>`;
    }
  }
};

/**
 * Add 1 to SCORE where a condition holds, as the ticket's item does once a response.
 *
 * @param condition - The condition's text.
 * @returns The rule's text.
 */
const addOneXml = (condition: string): string =>
  `<qti-response-condition><qti-response-if>${condition}<qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-base-value base-type="float">1</qti-base-value></qti-sum></qti-set-outcome-value></qti-response-if></qti-response-condition>`;

/**
 * An item's response processing: a published template for one response `RESPONSE` under
 * `match_correct` or `map_response`; else the scoring's rules, a response each, summed.
 *
 * @param kind - The responses' kind.
 * @param scoring - The scoring.
 * @param responses - The responses.
 * @returns The processing's text.
 */
const processingXml = (kind: Kind, scoring: Scoring, responses: readonly string[]): string => {
  const point = kind.mapped.kind === "areas";
  const templated = responses.length === 1 && responses[0] === "RESPONSE";
  if (templated && scoring !== "base-values" && scoring !== "alternates") {
    const name = scoring === "map_response" && point ? "map_response_point" : scoring;

    return `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/${name}"/>`;
  }

  if (scoring === "map_response") {
    const operator = point ? "qti-map-response-point" : "qti-map-response";

    return `<qti-response-processing><qti-set-outcome-value identifier="SCORE"><qti-sum>${responses.map((response) => `<${operator} identifier="${response}"/>`).join("")}</qti-sum></qti-set-outcome-value></qti-response-processing>`;
  }

  return `<qti-response-processing>${responses.map((response) => addOneXml(conditionXml(ownKind(kind, response), scoring, response))).join("")}</qti-response-processing>`;
};

/**
 * An item of responses of one kind, scored one way, SCORE out of one a response.
 *
 * @param kind - The responses' kind.
 * @param scoring - The scoring.
 * @param responses - The responses, in body order.
 * @returns The item's text.
 */
const itemXml = (kind: Kind, scoring: Scoring, responses: readonly string[]): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="parts" title="parts" adaptive="false" time-dependent="false">${responses
    .map((response) => {
      const own = ownKind(kind, response);

      return `<qti-response-declaration identifier="${response}" cardinality="${kind.cardinality}" base-type="${kind.base}"><qti-correct-response>${valuesXml(own.key)}</qti-correct-response>${scoring === "map_response" ? mappingXml(own) : ""}</qti-response-declaration>`;
    })
    .join(
      "",
    )}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="${String(responses.length)}"/><qti-item-body>${responses.map((response) => kind.body(response)).join("")}</qti-item-body>${processingXml(kind, scoring, responses)}</qti-assessment-item>`;

/**
 * An item's text compiled.
 *
 * @param xml - The item's text.
 * @returns The item.
 */
const compiled = (xml: string): CompiledItem => {
  const item = compiledFrom(xml);

  return item.ok ? item.value : assert.fail(`${item.refusal.code}: ${item.refusal.detail}`);
};

/**
 * Whether two answers are the same value: a bag's members in any order, else in order.
 *
 * @param kind - Their kind.
 * @param left - One answer's members.
 * @param right - The other's.
 * @returns Whether they are the same.
 */
const same = (kind: Kind, left: readonly string[], right: readonly string[]): boolean =>
  kind.cardinality === "multiple"
    ? left.toSorted().join("\u001F") === right.toSorted().join("\u001F")
    : left.join("\u001F") === right.join("\u001F");

/**
 * Whether a scoring credits an answer to one response in full, from the scoring's own definition:
 * `qti-match` with the key; with the key or the alternate; or, mapped, a mapped sum reaching 1 (a
 * single at its key or alternate, a point in an area, a container holding both key members).
 *
 * @param kind - The response's kind.
 * @param scoring - The scoring.
 * @param answer - The answer's members.
 * @returns Whether it is credited in full.
 */
const credited = (kind: Kind, scoring: Scoring, answer: readonly string[]): boolean => {
  switch (scoring) {
    case "match_correct":
    case "base-values": {
      return same(kind, answer, kind.key);
    }
    case "alternates": {
      return same(kind, answer, kind.key) || same(kind, answer, kind.alternate);
    }
    case "map_response": {
      return kind.cardinality === "single"
        ? same(kind, answer, kind.key) || same(kind, answer, kind.alternate)
        : kind.key.every((member) => answer.includes(member));
    }
  }
};

/**
 * The part QTI's correct response gives an answer to one response: right where the scoring credits
 * it in full, else wrong; an ordered one also at each place of its key, right where the part is,
 * else where the key with that place as given is credited, wrong where the answer holds no such
 * place. Every part of these scorings matters at the key: the key with it NULL, or without a place,
 * is credited short.
 *
 * @param kind - The response's kind.
 * @param scoring - The scoring.
 * @param answer - The answer's members.
 * @returns The part.
 */
const expectedPart = (kind: Kind, scoring: Scoring, answer: readonly string[]): Part => {
  const right = credited(kind, scoring, answer);
  const verdict = right ? "right" : "wrong";
  if (kind.cardinality !== "ordered") {
    return { kind: "whole", verdict };
  }

  return {
    kind: "places",
    places: kind.key.map((_, place) => {
      const own = answer[place];
      if (right) {
        return "right";
      }

      if (own === undefined) {
        return "wrong";
      }

      return credited(
        kind,
        scoring,
        kind.key.map((member, index) => (index === place ? own : member)),
      )
        ? "right"
        : "wrong";
    }),
    verdict,
  };
};

/**
 * The answers a part is given: its key, its alternate, a wrong value, none, and for a bag its key
 * short of a member and its key with a wrong member over.
 *
 * @param kind - The part's kind.
 * @returns The answers.
 */
const answersOf = (kind: Kind): readonly (readonly string[])[] => {
  const [first] = kind.key;
  const bag =
    kind.cardinality === "multiple" && first !== undefined
      ? [[first], [...kind.key, ...kind.wrong]]
      : [];

  return [kind.key, kind.alternate, kind.wrong, [], ...bag];
};

/**
 * One graded case: a kind, a scoring, and an answer to each of its responses.
 */
interface Case {
  readonly answers: readonly (readonly string[])[];
  readonly kind: string;
  readonly scoring: Scoring;
}

/**
 * A space's members, at least one.
 *
 * @param members - The members.
 * @returns Them, as a space holds them.
 */
const nonEmpty = <A>(members: readonly A[]): readonly [A, ...A[]] => {
  const [first, ...rest] = members;

  return first === undefined ? assert.fail("a member") : [first, ...rest];
};

/**
 * Every case: each kind under each scoring that applies to it, with one response `RESPONSE` given
 * each answer, and with two responses given each pair of answers.
 *
 * @returns The cases.
 */
const cases = (): readonly [Case, ...Case[]] =>
  nonEmpty(
    kinds.flatMap((kind) =>
      scorings
        .filter((scoring) => scoring !== "map_response" || kind.mapped.kind !== "none")
        .flatMap((scoring) => {
          const answers = answersOf(kind);

          return [
            ...answers.map((answer): Case => ({ answers: [answer], kind: kind.name, scoring })),
            ...answers.flatMap((left) =>
              answers.map((right): Case => ({ answers: [left, right], kind: kind.name, scoring })),
            ),
          ];
        }),
    ),
  );

/**
 * The kinds, by name.
 */
const kindsByName: ReadonlyMap<string, Kind> = new Map(kinds.map((kind) => [kind.name, kind]));

/**
 * A case's responses: `RESPONSE` alone, or R1, R2, ...
 *
 * @param count - How many.
 * @returns Their identifiers.
 */
const responsesOf = (count: number): readonly string[] =>
  count === 1 ? ["RESPONSE"] : Array.from({ length: count }, (_, index) => `R${String(index + 1)}`);

/**
 * A done grade's credit and parts, in response order.
 *
 * @param item - The item.
 * @param values - Each response's value, in order.
 * @param responses - The responses, in order.
 * @returns The credit and each response's part, or `unjudged`.
 */
const gradedParts = (
  item: CompiledItem,
  values: readonly Value[],
  responses: readonly string[],
): { readonly credit: Credit | undefined; readonly parts: readonly Part[] | "unjudged" } => {
  const grade = gradedOnce(
    item,
    new Map(
      responses.map((response, index) => [response, values[index] ?? assert.fail("a value")]),
    ),
    new Map(),
  );
  if (!("result" in grade) || grade.result.kind !== "done") {
    return assert.fail("graded done");
  }

  const { credit, parts } = grade.result;

  return {
    credit,
    parts:
      parts.kind === "unjudged"
        ? "unjudged"
        : responses.map((response) => parts.responses.get(response) ?? assert.fail(response)),
  };
};

/**
 * An item of its own identifier (its seed's), its declarations, body and response processing, SCORE
 * out of a maximum, any other outcomes and templates, and any template processing.
 *
 * @param identifier - The item's identifier.
 * @param declarations - The response declarations' text.
 * @param body - The body's text.
 * @param processing - The response processing's rules.
 * @param maximum - SCORE's `normal-maximum`.
 * @param outcomes - The other outcome and template declarations' text, or nothing.
 * @param templateProcessing - Its template processing's text, or nothing.
 * @returns The item's text.
 */
const ownItemXml = (
  identifier: string,
  declarations: string,
  body: string,
  processing: string,
  maximum: number,
  outcomes: string,
  templateProcessing: string,
): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="${identifier}" title="parts" adaptive="false" time-dependent="false">${declarations}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="${String(maximum)}"/>${outcomes}${templateProcessing}<qti-item-body>${body}</qti-item-body><qti-response-processing>${processing}</qti-response-processing></qti-assessment-item>`;

/**
 * A single string response's declaration: its correct response, if any, and any more.
 *
 * @param response - The response.
 * @param key - Its correct response, or none.
 * @param extra - The rest of the declaration (a mapping), or nothing.
 * @returns The declaration's text.
 */
const textDeclarationXml = (response: string, key: string | undefined, extra: string): string =>
  `<qti-response-declaration identifier="${response}" cardinality="single" base-type="string">${key === undefined ? "" : `<qti-correct-response><qti-value>${key}</qti-value></qti-correct-response>`}${extra}</qti-response-declaration>`;

/**
 * A text entry for each response.
 *
 * @param responses - The responses.
 * @returns The body's text.
 */
const textEntriesXml = (responses: readonly string[]): string =>
  responses
    .map((response) => `<p><qti-text-entry-interaction response-identifier="${response}"/></p>`)
    .join("");

/**
 * A `qti-match` of a string response with a text.
 *
 * @param response - The response.
 * @param text - The text.
 * @returns The match's text.
 */
const matchTextXml = (response: string, text: string): string =>
  matchXml(response, `<qti-base-value base-type="string">${text}</qti-base-value>`);

/**
 * Texts typed, as string values.
 *
 * @param typed - The texts.
 * @returns The values.
 */
const typedValues = (typed: readonly string[]): readonly Value[] =>
  typed.map((text) => textValue("string", text));

/**
 * Parts judged whole, by verdict.
 *
 * @param verdicts - Each part's verdict.
 * @returns The parts.
 */
const wholes = (verdicts: readonly Verdict[]): readonly Part[] =>
  verdicts.map((verdict): Part => ({ kind: "whole", verdict }));

/**
 * An order of choices, as an ordered identifier value: NULL for none.
 *
 * @param choices - The choices, in order.
 * @returns The value.
 */
const orderOf = (choices: readonly string[]): Value =>
  choices.length === 0
    ? nullOf({ base: "identifier", cardinality: "ordered" })
    : containerOfSingles(
        "ordered",
        "identifier",
        choices.flatMap((choice) => {
          const member = textValue("identifier", choice);

          return member.kind === "single" ? [member] : [];
        }),
      );

/**
 * An order interaction `RESPONSE` of choices, each its identifier as its text.
 *
 * @param choices - The choices' identifiers.
 * @returns The body's text.
 */
const orderXml = (choices: readonly string[]): string =>
  `<qti-order-interaction response-identifier="RESPONSE" min-choices="1">${choices.map((choice) => `<qti-simple-choice identifier="${choice}">${choice}</qti-simple-choice>`).join("")}</qti-order-interaction>`;

/**
 * Three text entries R1..R3 keyed a, b and c, each a point by `qti-match` against its key.
 */
const threeResponses = ["R1", "R2", "R3"] as const;

/**
 * The three text entries' declarations and body.
 */
const threeXml = {
  body: textEntriesXml(threeResponses),
  declarations:
    textDeclarationXml("R1", "a", "") +
    textDeclarationXml("R2", "b", "") +
    textDeclarationXml("R3", "c", ""),
} as const;

/**
 * The three text entries' points, SCORE capped at 2 by `qti-min`: the key with any one of them
 * NULL still earns the maximum.
 */
const threeCappedXml = `${addOneXml(matchTextXml("R1", "a"))}${addOneXml(matchTextXml("R2", "b"))}${addOneXml(matchTextXml("R3", "c"))}<qti-set-outcome-value identifier="SCORE"><qti-min><qti-variable identifier="SCORE"/><qti-base-value base-type="float">2</qti-base-value></qti-min></qti-set-outcome-value>`;

/**
 * Two text entries R1 and R2 keyed 3 and 6, SCORE out of 2 by rules of their own: the item
 * edu-maintenance #3519's review read the parts over.
 *
 * @param identifier - The item's identifier.
 * @param processing - Its response processing's rules.
 * @returns The item.
 */
const threeSixItem = (identifier: string, processing: string): CompiledItem =>
  compiled(
    ownItemXml(
      identifier,
      textDeclarationXml("R1", "3", "") + textDeclarationXml("R2", "6", ""),
      textEntriesXml(["R1", "R2"]),
      processing,
      2,
      "",
      "",
    ),
  );

/**
 * OVER, an outcome holding 5 by its default: a SCORE set from it passes the maximum only at run
 * time, which the compile's `score-above-maximum` law, reading literals alone, leaves to the run.
 */
const overXml = `<qti-outcome-declaration identifier="OVER" cardinality="single" base-type="float"><qti-default-value><qti-value>5</qti-value></qti-default-value></qti-outcome-declaration>`;

/**
 * SCORE set to OVER (5) where a condition holds.
 *
 * @param condition - The condition.
 * @returns The rule's text.
 */
const overWhereXml = (condition: string): string =>
  `<qti-response-condition><qti-response-if>${condition}<qti-set-outcome-value identifier="SCORE"><qti-variable identifier="OVER"/></qti-set-outcome-value></qti-response-if></qti-response-condition>`;

/**
 * A rule setting SCORE to a value where a condition holds.
 *
 * @param condition - The condition's text.
 * @param score - The value.
 * @returns The rule's text.
 */
const scoreWhereXml = (condition: string, score: number): string =>
  `<qti-response-condition><qti-response-if>${condition}<qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">${String(score)}</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition>`;

/**
 * Both of R1 and R2 matched with texts.
 *
 * @param first - R1's text.
 * @param second - R2's text.
 * @returns The condition's text.
 */
const pairXml = (first: string, second: string): string =>
  `<qti-and>${matchTextXml("R1", first)}${matchTextXml("R2", second)}</qti-and>`;

/**
 * An item of one text entry R1 keyed a, SCORE out of 1, compiled with a recorded operator of its
 * own whose grader replies a float.
 *
 * @param identifier - The item's identifier.
 * @param definition - The operator's definition.
 * @param processing - The response processing's rules.
 * @param outcomes - The other outcome declarations' text, or nothing.
 * @param sha256 - The item's digest.
 * @returns The item.
 */
const recordedItem = (
  identifier: string,
  definition: string,
  processing: string,
  outcomes: string,
  sha256: string,
): CompiledItem => {
  const operator = recordedOperator({
    essay: { kind: "none" },
    handoff: false,
    key: { definition, kind: "uri" },
    operands: [],
    reply: floatReply,
    result: { base: "float", cardinality: "single" },
    rubric: undefined,
    settle: () => asked,
  });
  const checked = compileItemOver(
    rootOf(
      ownItemXml(
        identifier,
        textDeclarationXml("R1", "a", ""),
        textEntriesXml(["R1"]),
        processing,
        1,
        outcomes,
        "",
      ),
    ),
    { sha256 },
    operatorTable,
    customOperatorIn([...registered, operator]),
    noRubrics,
  );

  return checked.ok ? checked.value : assert.fail(checked.refusal.detail);
};

describe("a done attempt's parts", () => {
  it.effect(
    "are right exactly where each part as given is credited in full on its own, whatever the other parts hold, for every interaction kind under every scoring (edu-maintenance #3519)",
    (ctx) => {
      const items = new Map<string, CompiledItem>();

      return everyMember(
        ctx,
        {
          box: "every interaction kind (choice single and multiple, inline choice, text entry, match, associate, gap match, graphic gap match, hotspot, select point, order, graphic order, hottext, slider) under match_correct, map_response (by area for a point), additive qti-match against base values and qti-or alternates, one response given each of its key, an alternate, a wrong value and none (a bag also its key short a member and over by one), and two responses given each pair of those",
          members: cases(),
          oracle:
            "QTI 3.0.1's correct response, a response that earns the maximum: a part right where its scoring credits its value in full on its own (qti-match with the key, the key or an alternate, a mapped sum reaching 1), else wrong, whatever the other part holds; an ordered part also at each place of its key, right where the part is, else where its key with that place as given is",
          suite: "processing/parts/kinds",
        },
        ({ answers, kind: name, scoring }) => {
          const kind = kindsByName.get(name) ?? assert.fail(name);
          const responses = responsesOf(answers.length);
          const at = `${name}\u001F${scoring}\u001F${String(answers.length)}`;
          const item = items.get(at) ?? compiled(itemXml(kind, scoring, responses));
          items.set(at, item);
          const graded = gradedParts(
            item,
            answers.map((answer, index) =>
              valueOf(kind, responses[index] ?? assert.fail("a response"), answer),
            ),
            responses,
          );
          assert.strictEqual(
            graded.credit?.kind === "full",
            answers.every((answer) => credited(kind, scoring, answer)),
          );
          assert.deepStrictEqual(
            graded.parts,
            answers.map((answer) => expectedPart(kind, scoring, answer)),
          );
        },
      );
    },
  );

  it("read the ticket's shape: three drop-downs, the second wrong, 2 of 3 credited and the parts right, wrong, right (edu-maintenance #3519)", () => {
    const kind = kindsByName.get("inline-choice") ?? assert.fail("inline-choice");
    const responses = ["R1", "R2", "R3"];
    const graded = gradedParts(
      compiled(itemXml(kind, "base-values", responses)),
      [kind.key, kind.wrong, kind.key].map((answer, index) =>
        valueOf(kind, responses[index] ?? assert.fail("a response"), answer),
      ),
      responses,
    );
    assert.deepStrictEqual(graded.credit, { earned: 2, kind: "partial", maximum: 3 });
    assert.deepStrictEqual(graded.parts, wholes(["right", "wrong", "right"]));
  });

  it("accept what an operator other than qti-match accepts: a slider within qti-equal's tolerance, a text matched without case", () => {
    const item = compiled(
      `<qti-assessment-item xmlns="${ns}" identifier="parts" title="parts" adaptive="false" time-dependent="false"><qti-response-declaration identifier="SLIDER" cardinality="single" base-type="integer"><qti-correct-response><qti-value>40</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="TEXT" cardinality="single" base-type="string"><qti-correct-response><qti-value>twelve</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="2"/><qti-item-body><qti-slider-interaction response-identifier="SLIDER" lower-bound="0" upper-bound="100" step="1"/><p><qti-text-entry-interaction response-identifier="TEXT"/></p></qti-item-body><qti-response-processing>${addOneXml(`<qti-equal tolerance-mode="absolute" tolerance="2 2"><qti-variable identifier="SLIDER"/><qti-base-value base-type="integer">40</qti-base-value></qti-equal>`)}${addOneXml(`<qti-string-match case-sensitive="false"><qti-variable identifier="TEXT"/><qti-base-value base-type="string">twelve</qti-base-value></qti-string-match>`)}</qti-response-processing></qti-assessment-item>`,
    );
    const partsOfAnswer = (slider: bigint, typed: string) =>
      gradedParts(item, [single("integer", slider), textValue("string", typed)], ["SLIDER", "TEXT"])
        .parts;
    assert.deepStrictEqual(partsOfAnswer(42n, "eleven"), wholes(["right", "wrong"]));
    assert.deepStrictEqual(partsOfAnswer(45n, "TWELVE"), wholes(["wrong", "right"]));
  });
});

/**
 * An item of two inline choices, each scored by `qti-match` with its correct response, which
 * template processing sets: to A each, the value the rules then credit, or, for the first, to B.
 *
 * @param firstKey - The first response's correct response, as template processing sets it.
 * @returns The item.
 */
const templated = (firstKey: string): CompiledItem => {
  const kind = kindsByName.get("inline-choice") ?? assert.fail("inline-choice");
  const declaration = (response: string) =>
    `<qti-response-declaration identifier="${response}" cardinality="single" base-type="identifier"/>`;
  const setKey = (response: string, value: string) =>
    `<qti-set-correct-response identifier="${response}"><qti-base-value base-type="identifier">${ownIdentifier(response, value)}</qti-base-value></qti-set-correct-response>`;

  return compiled(
    `<qti-assessment-item xmlns="${ns}" identifier="parts" title="parts" adaptive="false" time-dependent="false">${declaration("R1")}${declaration("R2")}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="2"/><qti-template-declaration identifier="T" cardinality="single" base-type="integer"/><qti-template-processing>${setKey("R1", firstKey)}${setKey("R2", "A")}</qti-template-processing><qti-item-body>${kind.body("R1")}${kind.body("R2")}</qti-item-body><qti-response-processing>${addOneXml(matchXml("R1", literalXml(kind, [ownIdentifier("R1", "A")])))}${addOneXml(matchXml("R2", `<qti-correct identifier="R2"/>`))}</qti-response-processing></qti-assessment-item>`,
  );
};

describe("a done attempt's parts are unjudged, never wrong for want of a judge", () => {
  it("where the key template processing sets falls short of the maximum, and judged over the key it sets where it earns it", () => {
    const answer = [
      textValue("identifier", ownIdentifier("R1", "A")),
      textValue("identifier", ownIdentifier("R2", "C")),
    ];
    assert.deepStrictEqual(
      gradedParts(templated("A"), answer, ["R1", "R2"]).parts,
      wholes(["right", "wrong"]),
    );
    assert.strictEqual(gradedParts(templated("B"), answer, ["R1", "R2"]).parts, "unjudged");
  });

  it("where SCORE comes from a recorded operator, as an essay's grader is, its answer in", () => {
    const essay = recordedOperator({
      essay: { kind: "none" },
      handoff: false,
      key: { definition: "urn:test:parts-essay", kind: "uri" },
      operands: [],
      reply: floatReply,
      result: { base: "float", cardinality: "single" },
      rubric: undefined,
      settle: () => asked,
    });
    const root = rootOf(
      `<qti-assessment-item xmlns="${ns}" identifier="parts" title="parts" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body><qti-response-processing><qti-set-outcome-value identifier="SCORE"><qti-custom-operator definition="urn:test:parts-essay"/></qti-set-outcome-value></qti-response-processing></qti-assessment-item>`,
    );
    const checked = compileItemOver(
      root,
      { sha256: "3".repeat(64) },
      operatorTable,
      customOperatorIn([...registered, essay]),
      noRubrics,
    );
    const item = checked.ok ? checked.value : assert.fail(checked.refusal.detail);
    const responses = new Map([["RESPONSE", textValue("string", "An essay.")]]);
    const pending = gradedOnce(item, responses, new Map());
    if (!("result" in pending) || pending.result.kind !== "pending") {
      return assert.fail("pending on the grader");
    }

    const [demand] = pending.result.demands;
    const place = demand?.place ?? assert.fail("a demand");
    const grade = gradedOnce(
      item,
      responses,
      new Map([[place, { kind: "answered", value: single("float", 0.5) }]]),
    );
    if (!("result" in grade) || grade.result.kind !== "done") {
      return assert.fail("graded done");
    }

    assert.strictEqual(grade.result.credit?.kind, "partial");
    assert.deepStrictEqual(grade.result.parts, { kind: "unjudged" });
  });
});

describe("a part is judged where it matters, the other parts at the key or NULL: unjudged where it matters in none of its contexts (edu-maintenance #3519, rounds 2, 4 and 5)", () => {
  it.effect(
    "SCORE capped below the key's sum: three points, at most 2 of them; each part matters with the others NULL, so right at its key and wrong off it, never a wrong part right",
    (ctx) => {
      const capped = compiled(
        ownItemXml("capped", threeXml.declarations, threeXml.body, threeCappedXml, 2, "", ""),
      );

      return everyMember(
        ctx,
        {
          box: "three text entries keyed a, b and c, a point each by qti-match, SCORE capped at 2 by qti-min: each part given its key or a wrong text",
          members: nonEmpty(
            Array.from({ length: 8 }, (_, mask) =>
              ["a", "b", "c"].map((key, index) => ((mask & (1 << index)) === 0 ? "x" : key)),
            ),
          ),
          oracle:
            "the key with any one part NULL still earns 2, but with the others NULL each part's point is its own (1, and 0 with it NULL or x): each part right at its key and wrong at x, whatever the others hold; the parts unjudged whole at full credit with a part wrong (two of three keys, the cap forgiving the third), never right; the credit the capped sum",
          suite: "processing/parts/capped",
        },
        (typed) => {
          const graded = gradedParts(capped, typedValues(typed), threeResponses);
          const earned = Math.min(typed.filter((text) => text !== "x").length, 2);
          const verdicts = typed.map((text): Verdict => (text === "x" ? "wrong" : "right"));
          assert.strictEqual(graded.credit?.earned, earned);
          assert.deepStrictEqual(
            graded.parts,
            earned === 2 && verdicts.includes("wrong") ? "unjudged" : wholes(verdicts),
          );
        },
      );
    },
  );

  it("any two of three earning the one point: a part matters only with one other NULL, some others NULL but not all, a context never tried (left for a follow-up), so it is unjudged at any value, never right and never wrong: x, y, z and a, y, z, short of the point with no part wrong, have their parts unjudged whole, and a, b, z at full credit every part unjudged", () => {
    const both = (left: string, right: string) =>
      `<qti-and>${matchTextXml(left, left === "R1" ? "a" : "b")}${matchTextXml(right, right === "R2" ? "b" : "c")}</qti-and>`;
    const anyTwo = compiled(
      ownItemXml(
        "any-two",
        threeXml.declarations,
        threeXml.body,
        scoreWhereXml(
          `<qti-or>${both("R1", "R2")}${both("R1", "R3")}${both("R2", "R3")}</qti-or>`,
          1,
        ),
        1,
        "",
        "",
      ),
    );
    const graded = gradedParts(anyTwo, typedValues(["x", "y", "z"]), threeResponses);
    assert.strictEqual(graded.credit?.kind, "none");
    assert.strictEqual(graded.parts, "unjudged");
    assert.deepStrictEqual(gradedParts(anyTwo, typedValues(["a", "y", "z"]), threeResponses), {
      credit: { earned: 0, kind: "none", maximum: 1 },
      parts: "unjudged",
    });
    const full = gradedParts(anyTwo, typedValues(["a", "b", "z"]), threeResponses);
    assert.strictEqual(full.credit?.kind, "full");
    assert.deepStrictEqual(full.parts, wholes(["unjudged", "unjudged", "unjudged"]));
  });

  it("a response SCORE never reads is unjudged; the parts SCORE reads are judged beside it", () => {
    const unscored = compiled(
      ownItemXml(
        "unscored",
        textDeclarationXml("R1", "a", "") + textDeclarationXml("R2", "b", ""),
        textEntriesXml(["R1", "R2"]),
        `${addOneXml(matchTextXml("R1", "a"))}<qti-set-outcome-value identifier="SEEN"><qti-is-null><qti-variable identifier="R2"/></qti-is-null></qti-set-outcome-value>`,
        1,
        `<qti-outcome-declaration identifier="SEEN" cardinality="single" base-type="boolean"/>`,
        "",
      ),
    );
    assert.deepStrictEqual(
      gradedParts(unscored, typedValues(["x", "anything"]), ["R1", "R2"]).parts,
      wholes(["wrong", "unjudged"]),
    );
    assert.deepStrictEqual(
      gradedParts(unscored, typedValues(["a", "anything"]), ["R1", "R2"]).parts,
      wholes(["right", "unjudged"]),
    );
  });

  it("a run that leaves SCORE above the maximum judges nothing and is passed over, wherever it falls (the part as given, the key without it, the key in a context): the part told by its other contexts, unjudged where none tells, never wrong or right by that run", () => {
    const over = compiled(
      ownItemXml(
        "over",
        textDeclarationXml("R1", "a", "") + textDeclarationXml("R2", "b", ""),
        textEntriesXml(["R1", "R2"]),
        `${addOneXml(matchTextXml("R1", "a"))}${addOneXml(matchTextXml("R2", "b"))}${overWhereXml(pairXml("x", "b"))}`,
        2,
        overXml,
        "",
      ),
    );
    assert.deepStrictEqual(
      gradedParts(over, typedValues(["x", "y"]), ["R1", "R2"]),
      {
        credit: { earned: 0, kind: "none", maximum: 2 },
        parts: wholes(["wrong", "wrong"]),
      },
      "x beside R2's key leaves SCORE at 5, a run passed over; with R2 NULL x earns 0 of the key's 1, so wrong",
    );
    const overCapped = compiled(
      ownItemXml(
        "over-capped",
        threeXml.declarations,
        threeXml.body,
        `${threeCappedXml}${overWhereXml(`<qti-and>${matchTextXml("R1", "a")}<qti-is-null><qti-variable identifier="R3"/></qti-is-null></qti-and>`)}`,
        2,
        overXml,
        "",
      ),
    );
    assert.deepStrictEqual(
      gradedParts(overCapped, typedValues(["a", "b", "c"]), threeResponses),
      {
        credit: { earned: 2, kind: "full", maximum: 2 },
        parts: wholes(["unjudged", "right", "right"]),
      },
      "R1 matters in none of its contexts: the key without it earns 2, and the key with R3 NULL, alone or with R2, leaves SCORE at 5 (passed over); R2 matters with R1 and R3 NULL; R3's key without it leaves SCORE at 5, so it is told with R1 NULL, the response read beside it",
    );
    const overLater = compiled(
      ownItemXml(
        "over-later",
        textDeclarationXml("R1", "a", "") + textDeclarationXml("R2", "b", ""),
        textEntriesXml(["R1", "R2"]),
        `${scoreWhereXml(`<qti-or>${matchTextXml("R1", "a")}${matchTextXml("R2", "b")}</qti-or>`, 1)}${overWhereXml(`<qti-and>${matchTextXml("R1", "a")}<qti-is-null><qti-variable identifier="R2"/></qti-is-null></qti-and>`)}`,
        1,
        overXml,
        "",
      ),
    );
    assert.deepStrictEqual(
      gradedParts(overLater, typedValues(["a", "b"]), ["R1", "R2"]),
      {
        credit: { earned: 1, kind: "full", maximum: 1 },
        parts: wholes(["unjudged", "right"]),
      },
      "R1 does not matter at the key, R2 earning the point, and the key with R2 NULL leaves SCORE at 5; R2's key without it is that run, so R2 is told with R1 NULL",
    );
  });

  it("a run that waits on a recorded operator judges nothing, even where the key's SCORE is in before it: the attempt's recorded answers are its own, never the key's", () => {
    const item = recordedItem(
      "recorded",
      "urn:test:parts-feedback",
      `${addOneXml(matchTextXml("R1", "a"))}<qti-set-outcome-value identifier="FEEDBACK"><qti-custom-operator definition="urn:test:parts-feedback"/></qti-set-outcome-value>`,
      `<qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="float"/>`,
      "4".repeat(64),
    );
    const responses = new Map([["R1", textValue("string", "x")]]);
    const pending = gradedOnce(item, responses, new Map());
    if (!("result" in pending) || pending.result.kind !== "pending") {
      return assert.fail("pending on the operator");
    }

    const place = pending.result.demands[0]?.place ?? assert.fail("a demand");
    const grade = gradedOnce(
      item,
      responses,
      new Map([[place, { kind: "answered", value: single("float", 1) }]]),
    );
    if (!("result" in grade) || grade.result.kind !== "done") {
      return assert.fail("graded done");
    }

    assert.strictEqual(grade.result.credit?.kind, "none");
    assert.deepStrictEqual(grade.result.parts, { kind: "unjudged" });
  });

  it("a key whose own run waits on a recorded operator judges nothing, even where the attempt's run never reaches it", () => {
    const item = recordedItem(
      "recorded-at-key",
      "urn:test:parts-at-key",
      `<qti-response-condition><qti-response-if>${matchTextXml("R1", "a")}<qti-set-outcome-value identifier="SCORE"><qti-custom-operator definition="urn:test:parts-at-key"/></qti-set-outcome-value></qti-response-if></qti-response-condition>`,
      "",
      "5".repeat(64),
    );
    const graded = gradedParts(item, typedValues(["x"]), ["R1"]);
    assert.strictEqual(graded.credit?.kind, "none");
    assert.strictEqual(graded.parts, "unjudged");
  });

  it("each run draws the attempt's own stream: a key whose point is a coin the attempt drew is judged exactly where the attempt's coin earns it (template processing, so no key is proved at compile)", () => {
    const seen = new Set<boolean>();
    for (let index = 0; index < 40; index += 1) {
      const coin = compiled(
        ownItemXml(
          `coin-${String(index)}`,
          textDeclarationXml("R1", "a", ""),
          textEntriesXml(["R1"]),
          `<qti-set-outcome-value identifier="COIN"><qti-random-integer min="0" max="1"/></qti-set-outcome-value>${addOneXml(matchTextXml("R1", "a"))}${addOneXml(`<qti-match><qti-variable identifier="COIN"/><qti-base-value base-type="integer">0</qti-base-value></qti-match>`)}`,
          2,
          `<qti-outcome-declaration identifier="COIN" cardinality="single" base-type="integer"/><qti-template-declaration identifier="T" cardinality="single" base-type="integer"/>`,
          `<qti-template-processing><qti-set-template-value identifier="T"><qti-base-value base-type="integer">0</qti-base-value></qti-set-template-value></qti-template-processing>`,
        ),
      );
      const grade = gradedOnce(coin, new Map([["R1", textValue("string", "x")]]), new Map());
      if (!("result" in grade) || grade.result.kind !== "done") {
        return assert.fail("graded done");
      }

      const coinDrawn = grade.result.outcomes.get("COIN");
      const heads = coinDrawn?.kind === "single" && coinDrawn.value === 0n;
      seen.add(heads);
      assert.deepStrictEqual(
        grade.result.parts,
        heads
          ? {
              kind: "judged",
              responses: new Map<string, Part>([["R1", { kind: "whole", verdict: "wrong" }]]),
            }
          : { kind: "unjudged" },
        `coin-${String(index)}`,
      );
    }

    assert.strictEqual(seen.size, 2, "both faces drawn");
  });

  it("each run reads the attempt's numAttempts: a point for a first attempt is the key's in it", () => {
    const first = compiled(
      ownItemXml(
        "first-attempt",
        textDeclarationXml("R1", "a", ""),
        textEntriesXml(["R1"]),
        `${addOneXml(matchTextXml("R1", "a"))}${addOneXml(`<qti-match><qti-variable identifier="numAttempts"/><qti-base-value base-type="integer">1</qti-base-value></qti-match>`)}`,
        2,
        "",
        "",
      ),
    );
    const graded = gradedParts(first, typedValues(["x"]), ["R1"]);
    assert.deepStrictEqual(graded.credit, { earned: 1, kind: "partial", maximum: 2 });
    assert.deepStrictEqual(graded.parts, wholes(["wrong"]));
  });

  it("a response that states no correct response is keyed by its mapping's best answer, the highest mapped, before any other reading", () => {
    const mapped = compiled(
      ownItemXml(
        "mapped-fallback",
        textDeclarationXml(
          "R1",
          "a",
          `<qti-mapping default-value="0"><qti-map-entry map-key="q" mapped-value="1"/></qti-mapping>`,
        ) +
          textDeclarationXml(
            "R2",
            undefined,
            `<qti-mapping default-value="0"><qti-map-entry map-key="c" mapped-value="0.5"/><qti-map-entry map-key="b" mapped-value="1"/></qti-mapping>`,
          ),
        textEntriesXml(["R1", "R2"]),
        `${addOneXml(matchTextXml("R1", "a"))}<qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-map-response identifier="R2"/></qti-sum></qti-set-outcome-value>`,
        2,
        "",
        "",
      ),
    );
    assert.deepStrictEqual(
      gradedParts(mapped, typedValues(["x", "b"]), ["R1", "R2"]).parts,
      wholes(["wrong", "right"]),
    );
    assert.deepStrictEqual(
      gradedParts(mapped, typedValues(["a", "c"]), ["R1", "R2"]).parts,
      wholes(["right", "wrong"]),
    );
  });

  it("the correct responses are the key before the mappings' best answers, where both earn the maximum", () => {
    const twoKeys = compiled(
      ownItemXml(
        "two-keys",
        textDeclarationXml(
          "R1",
          "a",
          `<qti-mapping default-value="0"><qti-map-entry map-key="b" mapped-value="1"/></qti-mapping>`,
        ) +
          textDeclarationXml(
            "R2",
            "x",
            `<qti-mapping default-value="0"><qti-map-entry map-key="y" mapped-value="1"/></qti-mapping>`,
          ),
        textEntriesXml(["R1", "R2"]),
        `${addOneXml(`<qti-or>${matchTextXml("R1", "a")}${matchTextXml("R1", "b")}</qti-or>`)}${addOneXml(`<qti-or>${pairXml("a", "x")}${pairXml("b", "y")}</qti-or>`)}`,
        2,
        "",
        "",
      ),
    );
    assert.deepStrictEqual(
      gradedParts(twoKeys, typedValues(["z", "y"]), ["R1", "R2"]).parts,
      wholes(["wrong", "wrong"]),
      "y is right beside b, the mapping's key, but wrong beside a, the correct response",
    );
  });

  it("the mappings' best answers are the key where the correct responses fall short of the maximum and they earn it: a correct response the rules credit nothing is wrong, the mapping's best right", () => {
    const mappedInForce = compiled(
      ownItemXml(
        "mapped-in-force",
        textDeclarationXml(
          "R1",
          "a",
          `<qti-mapping default-value="0"><qti-map-entry map-key="b" mapped-value="1"/></qti-mapping>`,
        ) + textDeclarationXml("R2", "c", ""),
        textEntriesXml(["R1", "R2"]),
        `<qti-set-outcome-value identifier="SCORE"><qti-map-response identifier="R1"/></qti-set-outcome-value>${addOneXml(matchTextXml("R2", "c"))}`,
        2,
        "",
        "",
      ),
    );
    assert.deepStrictEqual(gradedParts(mappedInForce, typedValues(["a", "c"]), ["R1", "R2"]), {
      credit: { earned: 1, kind: "partial", maximum: 2 },
      parts: wholes(["wrong", "right"]),
    });
    assert.deepStrictEqual(
      gradedParts(mappedInForce, typedValues(["b", "x"]), ["R1", "R2"]).parts,
      wholes(["right", "wrong"]),
    );
  });

  it.effect(
    "an ordered part has as many places as its key, whatever the answer holds: longer at full credit, shorter, or none; a place judged by its own member alone, whatever the other places hold",
    (ctx) => {
      const at = (place: number, choices: readonly string[]) =>
        addOneXml(
          `<qti-or>${choices.map((choice) => `<qti-match><qti-index n="${String(place)}"><qti-variable identifier="RESPONSE"/></qti-index><qti-base-value base-type="identifier">${choice}</qti-base-value></qti-match>`).join("")}</qti-or>`,
        );
      const key = ["A", "B", "C"];
      const taken = [["A"], ["B", "D"], ["C"]];
      const order = compiled(
        ownItemXml(
          "order-places",
          `<qti-response-declaration identifier="RESPONSE" cardinality="ordered" base-type="identifier"><qti-correct-response>${valuesXml(key)}</qti-correct-response></qti-response-declaration>`,
          orderXml(["A", "B", "C", "D"]),
          taken.map((members, index) => at(index + 1, members)).join(""),
          3,
          "",
          "",
        ),
      );
      const orders = (left: readonly string[]): readonly (readonly string[])[] => [
        [],
        ...left.flatMap((choice) =>
          orders(left.filter((other) => other !== choice)).map((rest) => [choice, ...rest]),
        ),
      ];

      return everyMember(
        ctx,
        {
          box: "an order of A, B, C and D keyed A B C, a point a place by qti-index, the second B or D: every order of none to all four of them",
          members: nonEmpty(orders(["A", "B", "C", "D"])),
          oracle:
            "three places, the key's: the part right at full credit (its first three A, B or D, C) and then every place right; else a place right where the answer holds a member its point takes there (A; B or D; C), whatever the other places hold, wrong where it holds another or none",
          suite: "processing/parts/order-places",
        },
        (choices) => {
          const takes = taken.map((members, index) => {
            const own = choices[index];

            return own !== undefined && members.includes(own);
          });
          const full = takes.every(Boolean);
          const expected: Part = {
            kind: "places",
            places: takes.map((take) => (full || take ? "right" : "wrong")),
            verdict: full ? "right" : "wrong",
          };
          assert.deepStrictEqual(gradedParts(order, [orderOf(choices)], ["RESPONSE"]).parts, [
            expected,
          ]);
        },
      );
    },
  );

  it("an item that gives no credit has its parts unjudged", () => {
    assert.deepStrictEqual(
      partsOf({
        alike: () => () => assert.fail("no proof"),
        credit: undefined,
        earns: () => assert.fail("no run"),
        responses: [],
      }),
      { kind: "unjudged" },
    );
  });

  it("an order whose rules refuse a choice anywhere and forgive a place left out, given D, B, C for A, B, C: wrong at its first place (the key with D there earns nothing), unjudged at the others (the key without either still earns the point), and wrong whole", () => {
    const refusing = compiled(
      ownItemXml(
        "order-refusing",
        `<qti-response-declaration identifier="RESPONSE" cardinality="ordered" base-type="identifier"><qti-correct-response>${valuesXml(["A", "B", "C"])}</qti-correct-response></qti-response-declaration>`,
        orderXml(["A", "B", "C", "D"]),
        scoreWhereXml(
          `<qti-not><qti-contains><qti-variable identifier="RESPONSE"/><qti-ordered><qti-base-value base-type="identifier">D</qti-base-value></qti-ordered></qti-contains></qti-not>`,
          1,
        ),
        1,
        "",
        "",
      ),
    );
    assert.deepStrictEqual(gradedParts(refusing, [orderOf(["D", "B", "C"])], ["RESPONSE"]), {
      credit: { earned: 0, kind: "none", maximum: 1 },
      parts: [{ kind: "places", places: ["wrong", "unjudged", "unjudged"], verdict: "wrong" }],
    });
  });
});

describe("the parts never contradict the credit: unjudged whole at full credit with a part wrong, or short of it with none wrong (edu-maintenance #3519, rounds 2 and 4)", () => {
  it.effect(
    "the best of two parts, SCORE 2 where either is its key, else 1 where either is near: each part matters with the other NULL, so right at its key and wrong off it, near included; full credit with the other off its key is unjudged whole",
    (ctx) => {
      const best = threeSixItem(
        "best-of-two",
        `<qti-response-condition><qti-response-if><qti-or>${matchTextXml("R1", "3")}${matchTextXml("R2", "6")}</qti-or><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">2</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else-if><qti-or>${matchTextXml("R1", "4")}${matchTextXml("R2", "7")}</qti-or><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-else-if></qti-response-condition>`,
      );

      return everyMember(
        ctx,
        {
          box: "R1 keyed 3 and R2 keyed 6, SCORE 2 where R1 is 3 or R2 is 6, else 1 where R1 is 4 or R2 is 7: R1 given each of 3, 4 and 9, R2 each of 6, 7 and 9",
          members: nonEmpty(
            ["3", "4", "9"].flatMap((first) => ["6", "7", "9"].map((second) => [first, second])),
          ),
          oracle:
            "the key with either part NULL still earns 2, but with the other NULL each part earns 2 at its key, 1 near it and 0 at 9 or NULL: each part right at its key and wrong at every other value, whatever the other holds; at 2 with a part off its key the parts unjudged whole (the credit full, a part wrong), never right",
          suite: "processing/parts/best-of-two",
        },
        (typed) => {
          const [first, second] = typed;
          const graded = gradedParts(best, typedValues(typed), ["R1", "R2"]);
          const near = first === "4" || second === "7" ? 1 : 0;
          const earned = first === "3" || second === "6" ? 2 : near;
          const verdicts: readonly Verdict[] = [
            first === "3" ? "right" : "wrong",
            second === "6" ? "right" : "wrong",
          ];
          assert.strictEqual(graded.credit?.earned, earned);
          assert.deepStrictEqual(
            graded.parts,
            earned === 2 && verdicts.includes("wrong") ? "unjudged" : wholes(verdicts),
          );
        },
      );
    },
  );

  it("each part earning the key's on its own, the two together short: SCORE 2 for (3, 6), (4, 6) or (3, 8), so 4 and 8 each earn the key's with the other at its key or NULL, yet neither is proved alike to its key (qti-match tells it): unjudged, never right; (4, 8) at no credit has its parts unjudged whole, none wrong", () => {
    const pairs = threeSixItem(
      "pairs",
      scoreWhereXml(
        `<qti-or>${pairXml("3", "6")}${pairXml("4", "6")}${pairXml("3", "8")}</qti-or>`,
        2,
      ),
    );
    const graded = gradedParts(pairs, typedValues(["4", "8"]), ["R1", "R2"]);
    assert.strictEqual(graded.credit?.kind, "none");
    assert.strictEqual(graded.parts, "unjudged");
    assert.deepStrictEqual(gradedParts(pairs, typedValues(["4", "9"]), ["R1", "R2"]), {
      credit: { earned: 0, kind: "none", maximum: 2 },
      parts: wholes(["unjudged", "wrong"]),
    });
  });

  it("an order left blank where its rules forgive a blank, at full credit: its first place wrong (the key without it earns nothing) though the part is not, so the parts unjudged whole", () => {
    const blank = compiled(
      ownItemXml(
        "order-blank",
        `<qti-response-declaration identifier="RESPONSE" cardinality="ordered" base-type="identifier"><qti-correct-response>${valuesXml(["A", "B", "C"])}</qti-correct-response></qti-response-declaration>`,
        orderXml(["A", "B", "C", "D"]),
        scoreWhereXml(
          `<qti-or><qti-is-null><qti-variable identifier="RESPONSE"/></qti-is-null><qti-match><qti-index n="1"><qti-variable identifier="RESPONSE"/></qti-index><qti-base-value base-type="identifier">A</qti-base-value></qti-match></qti-or>`,
          1,
        ),
        1,
        "",
        "",
      ),
    );
    assert.deepStrictEqual(gradedParts(blank, [orderOf([])], ["RESPONSE"]), {
      credit: { earned: 1, kind: "full", maximum: 1 },
      parts: "unjudged",
    });
  });
});

/**
 * The keys of the text entries beside R1, in order: R2's b, R3's c, R4's d, R5's e, R6's f and R7's
 * g.
 */
const besideKeys = ["b", "c", "d", "e", "f", "g"] as const;

/**
 * R1 keyed a, mapped a to 1 and half to 0.5, beside text entries R2, R3, ... keyed b, c, ...: the
 * responses of the items edu-maintenance #3519's review read half credit over (round 4), R2 and R3
 * beside R1.
 *
 * @param beside - How many text entries beside R1.
 * @returns The declarations' text.
 */
const halfDeclarationsXml = (beside: number): string =>
  textDeclarationXml(
    "R1",
    "a",
    `<qti-mapping default-value="0"><qti-map-entry map-key="a" mapped-value="1"/><qti-map-entry map-key="half" mapped-value="0.5"/></qti-mapping>`,
  ) +
  besideKeys
    .slice(0, beside)
    .map((key, index) => textDeclarationXml(`R${String(index + 2)}`, key, ""))
    .join("");

/**
 * A rule setting an outcome to an expression.
 *
 * @param outcome - The outcome.
 * @param expression - The expression's text.
 * @returns The rule's text.
 */
const setXml = (outcome: string, expression: string): string =>
  `<qti-set-outcome-value identifier="${outcome}">${expression}</qti-set-outcome-value>`;

/**
 * A float's base value.
 *
 * @param value - The float.
 * @returns The expression's text.
 */
const floatXml = (value: number): string =>
  `<qti-base-value base-type="float">${String(value)}</qti-base-value>`;

/**
 * An outcome's variable.
 *
 * @param outcome - The outcome.
 * @returns The expression's text.
 */
const variableXml = (outcome: string): string => `<qti-variable identifier="${outcome}"/>`;

/**
 * Points added to an outcome where a condition holds, and others, if any, where it does not.
 *
 * @param outcome - The outcome.
 * @param condition - The condition's text.
 * @param points - The points where it holds.
 * @param otherwise - The points where it does not, or `nothing`.
 * @returns The rule's text.
 */
const pointsXml = (
  outcome: string,
  condition: string,
  points: number,
  otherwise: number | "nothing",
): string => {
  const add = (added: number) =>
    setXml(outcome, `<qti-sum>${variableXml(outcome)}${floatXml(added)}</qti-sum>`);

  return `<qti-response-condition><qti-response-if>${condition}${add(points)}</qti-response-if>${otherwise === "nothing" ? "" : `<qti-response-else>${add(otherwise)}</qti-response-else>`}</qti-response-condition>`;
};

/**
 * An item over R1, half credit at half, and text entries beside it: its name, SCORE's maximum, its
 * other outcomes, what each response beside R1 earns at its key, its rules, and its SCORE by its
 * own definition of what each response is given (NULL as no text).
 */
interface HalfItem {
  readonly maximum: number;
  readonly name: string;
  readonly outcomes: string;
  readonly points: readonly number[];
  readonly processing: string;
  readonly score: (typed: readonly string[]) => number;
}

/**
 * R1's mapped value (1 at a, 0.5 at half, else 0) and what each response beside it earns: its
 * points at its key, `off` where it is not.
 *
 * @param typed - What R1 and each response beside it are given.
 * @param points - What each response beside R1 earns at its key.
 * @param off - What one earns off its key.
 * @returns The sum.
 */
const halfSum = (
  [first, ...beside]: readonly string[],
  points: readonly number[],
  off: number,
): number =>
  (first === "a" ? 1 : first === "half" ? 0.5 : 0) +
  beside.reduce(
    (sum, given, index) =>
      sum + (given === besideKeys[index] ? (points[index] ?? assert.fail("points")) : off),
    0,
  );

/**
 * Rules setting an outcome to R1's mapped value, then adding each response beside it its points at
 * its key, and `off` or nothing where it is not.
 *
 * @param outcome - The outcome.
 * @param points - What each response beside R1 earns at its key.
 * @param off - What one earns off its key, or `nothing`.
 * @returns The rules' text.
 */
const halfRulesXml = (
  outcome: string,
  points: readonly number[],
  off: number | "nothing",
): string =>
  setXml(outcome, `<qti-map-response identifier="R1"/>`) +
  points
    .map((earned, index) =>
      pointsXml(
        outcome,
        matchTextXml(`R${String(index + 2)}`, besideKeys[index] ?? assert.fail("a key")),
        earned,
        off,
      ),
    )
    .join("");

/**
 * RAW, a float from 0, as the stepped items sum their responses before SCORE.
 */
const rawXml = `<qti-outcome-declaration identifier="RAW" cardinality="single" base-type="float"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>`;

/**
 * A rule setting SCORE to 2 where RAW reaches one step, else to 1 where it reaches another.
 *
 * @param top - The step for 2.
 * @param next - The step for 1.
 * @returns The rule's text.
 */
const stepsXml = (top: number, next: number): string =>
  `<qti-response-condition><qti-response-if><qti-gte>${variableXml("RAW")}${floatXml(top)}</qti-gte>${setXml("SCORE", floatXml(2))}</qti-response-if><qti-response-else-if><qti-gte>${variableXml("RAW")}${floatXml(next)}</qti-gte>${setXml("SCORE", floatXml(1))}</qti-response-else-if></qti-response-condition>`;

/**
 * A rule capping SCORE at a value.
 *
 * @param cap - The value.
 * @returns The rule's text.
 */
const capXml = (cap: number): string =>
  setXml("SCORE", `<qti-min>${variableXml("SCORE")}${floatXml(cap)}</qti-min>`);

/**
 * SCORE stepped, by its own definition: 2 where RAW reaches one step, 1 where it reaches another,
 * else 0.
 *
 * @param raw - RAW.
 * @param top - The step for 2.
 * @param next - The step for 1.
 * @returns SCORE.
 */
const stepped = (raw: number, top: number, next: number): number =>
  raw >= top ? 2 : raw >= next ? 1 : 0;

/**
 * A point each for R2 and R3, as the review's items give them.
 */
const twoPoints = [1, 1] as const;

/**
 * A point each for R2, R3 and R4, and 1.5 for R5.
 */
const fourPoints = [1, 1, 1, 1.5] as const;

/**
 * 1.5 for R2, and a point each for R3, R4, R5 and R6.
 */
const fivePoints = [1.5, 1, 1, 1, 1] as const;

/**
 * The items the review read half credit over, R2 and R3 beside R1: SCORE stepped (2 where R1's
 * mapped value and a point each for R2 and R3 reach 2.5, 1 where they reach 2), clamped (R2 and R3
 * a point off each off their keys, SCORE held to [0, 2.5]) and capped (at 2.5); and three more:
 * capped at 1.5, half earning less than a with every other response NULL; stepped over R2 to R5,
 * R5 worth 1.5 (2 where they reach 5, 1 where they reach 4), half earning less only with others
 * NULL, R5 alone among them; and stepped over R2 to R6, R2 worth 1.5 (2 where they reach 6, 1 where
 * they reach 5), half earning less only with others NULL, R2 alone among them. No site of their
 * rules reads two responses together: SCORE sums them through RAW or itself.
 */
const halfItems: readonly HalfItem[] = [
  {
    maximum: 2,
    name: "stepped",
    outcomes: rawXml,
    points: twoPoints,
    processing: halfRulesXml("RAW", twoPoints, "nothing") + stepsXml(2.5, 2),
    score: (typed) => stepped(halfSum(typed, twoPoints, 0), 2.5, 2),
  },
  {
    maximum: 2.5,
    name: "clamped",
    outcomes: "",
    points: twoPoints,
    processing:
      halfRulesXml("SCORE", twoPoints, -1) +
      setXml(
        "SCORE",
        `<qti-max>${floatXml(0)}<qti-min>${variableXml("SCORE")}${floatXml(2.5)}</qti-min></qti-max>`,
      ),
    score: (typed) => Math.max(0, Math.min(halfSum(typed, twoPoints, -1), 2.5)),
  },
  {
    maximum: 2.5,
    name: "capped",
    outcomes: "",
    points: twoPoints,
    processing: halfRulesXml("SCORE", twoPoints, "nothing") + capXml(2.5),
    score: (typed) => Math.min(halfSum(typed, twoPoints, 0), 2.5),
  },
  {
    maximum: 1.5,
    name: "capped-low",
    outcomes: "",
    points: twoPoints,
    processing: halfRulesXml("SCORE", twoPoints, "nothing") + capXml(1.5),
    score: (typed) => Math.min(halfSum(typed, twoPoints, 0), 1.5),
  },
  {
    maximum: 2,
    name: "stepped-five",
    outcomes: rawXml,
    points: fourPoints,
    processing: halfRulesXml("RAW", fourPoints, "nothing") + stepsXml(5, 4),
    score: (typed) => stepped(halfSum(typed, fourPoints, 0), 5, 4),
  },
  {
    maximum: 2,
    name: "stepped-six",
    outcomes: rawXml,
    points: fivePoints,
    processing: halfRulesXml("RAW", fivePoints, "nothing") + stepsXml(6, 5),
    score: (typed) => stepped(halfSum(typed, fivePoints, 0), 6, 5),
  },
];

/**
 * An item's SCORE by its own definition of what each response is given, NULL as no text.
 */
type Scored = (typed: readonly string[]) => number;

/**
 * A part's context: the other responses held NULL, by place in document order, every other at its
 * key.
 */
type Context = ReadonlySet<number>;

/**
 * SCORE in a context with one response given a value: each other response at its key but those
 * held NULL.
 *
 * @param score - SCORE by the item's own definition.
 * @param keys - Each response's key, in document order.
 * @param held - The responses held NULL.
 * @param index - The response given the value.
 * @param value - The value, NULL as no text.
 * @returns SCORE.
 */
const scoreIn = (
  score: Scored,
  keys: readonly string[],
  held: Context,
  index: number,
  value: string,
): number => score(keys.map((key, at) => (at === index ? value : held.has(at) ? "" : key)));

/**
 * The other responses than one, by place.
 *
 * @param count - How many responses.
 * @param index - The one.
 * @returns The others.
 */
const othersOf = (count: number, index: number): readonly number[] =>
  Array.from({ length: count }, (_, at) => at).filter((at) => at !== index);

/**
 * Every context of a part: each set of the other responses held NULL, 2^(n - 1) for n responses.
 *
 * @param count - How many responses.
 * @param index - The part's.
 * @returns The contexts.
 */
const everyContextOf = (count: number, index: number): readonly Context[] => {
  const others = othersOf(count, index);

  return Array.from(
    { length: 2 ** others.length },
    (_, mask) => new Set(others.filter((_other, bit) => (mask & (1 << bit)) !== 0)),
  );
};

/**
 * A part's contexts where no site of the rules reads another response beside it: every other
 * response at its key, and every other NULL.
 *
 * @param count - How many responses.
 * @param index - The part's.
 * @returns The contexts.
 */
const keyAndNoneOf = (count: number, index: number): readonly Context[] => {
  const others = othersOf(count, index);

  return others.length === 0 ? [new Set()] : [new Set(), new Set(others)];
};

/**
 * A part's verdict over contexts, by SCORE's own definition: given its key, right where NULL earns
 * less than the key in one of them; given another value, wrong where it earns less than the key in
 * one; else unjudged.
 *
 * @param score - SCORE by the item's own definition.
 * @param keys - Each response's key, in document order.
 * @param index - The part's response.
 * @param given - Its value, NULL as no text.
 * @param contexts - The contexts.
 * @returns The verdict.
 */
const verdictIn = (
  score: Scored,
  keys: readonly string[],
  index: number,
  given: string,
  contexts: readonly Context[],
): Verdict => {
  const key = keys[index] ?? assert.fail("a key");
  const tried = given === key ? "" : given;
  const told = contexts.some(
    (held) => scoreIn(score, keys, held, index, tried) < scoreIn(score, keys, held, index, key),
  );
  if (!told) {
    return "unjudged";
  }

  return given === key ? "right" : "wrong";
};

/**
 * Whether a response's value earns less than its key in any context, each set of the other
 * responses held NULL, by SCORE: known by the response's place and the value, since no other
 * response's value as given enters a context.
 */
const shortKnown = new WeakMap<Scored, Map<string, boolean>>();

/**
 * Whether a response's value earns less than its key in any context, each set of the other
 * responses held NULL: SCORE's own, worked once a value.
 *
 * @param score - SCORE by the item's own definition.
 * @param keys - Each response's key, in document order.
 * @param index - The response.
 * @param value - Its value, NULL as no text.
 * @returns Whether it does.
 */
const shortInSome = (
  score: Scored,
  keys: readonly string[],
  index: number,
  value: string,
): boolean => {
  const known = shortKnown.get(score) ?? new Map<string, boolean>();
  shortKnown.set(score, known);
  const at = `${String(index)}\u001F${value}`;
  const found = known.get(at);
  if (found !== undefined) {
    return found;
  }

  const key = keys[index] ?? assert.fail("a key");
  const short = everyContextOf(keys.length, index).some(
    (held) => scoreIn(score, keys, held, index, value) < scoreIn(score, keys, held, index, key),
  );
  known.set(at, short);

  return short;
};

/**
 * That no part is judged against SCORE's own definition in any context, each set of the other
 * responses held NULL: a part right only where it matters in one (NULL earns less than its key)
 * and its value earns less than its key in none; wrong only where its value earns less in one.
 *
 * @param score - SCORE by the item's own definition.
 * @param keys - Each response's key, in document order.
 * @param typed - Each response's value, NULL as no text.
 * @param parts - The parts as judged.
 */
const assertSound = (
  score: Scored,
  keys: readonly string[],
  typed: readonly string[],
  parts: readonly Part[] | "unjudged",
): void => {
  for (const [index, { verdict }] of (parts === "unjudged" ? [] : parts).entries()) {
    const shortAt = (value: string): boolean => shortInSome(score, keys, index, value);
    const given = typed[index] ?? assert.fail("a value");
    const at = `R${String(index + 1)} given ${given === "" ? "NULL" : given}`;
    if (verdict === "right") {
      assert.deepStrictEqual(
        { matters: shortAt(""), short: shortAt(given) },
        { matters: true, short: false },
        `${at}: right where it matters and short in no context`,
      );
    } else if (verdict === "wrong") {
      assert.isTrue(shortAt(given), `${at}: wrong where short in a context`);
    }
  }
};

/**
 * The parts at an answer: unjudged whole where they contradict the credit (a part wrong at full
 * credit, or none short of it), else each judged whole by its verdict.
 *
 * @param earned - SCORE.
 * @param maximum - The maximum.
 * @param verdicts - Each part's verdict.
 * @returns The parts.
 */
const wholesAt = (
  earned: number,
  maximum: number,
  verdicts: readonly Verdict[],
): readonly Part[] | "unjudged" =>
  (earned >= maximum ? verdicts.includes("wrong") : !verdicts.includes("wrong"))
    ? "unjudged"
    : wholes(verdicts);

/**
 * A text entry scored by points of its own: its identifier and key, what it earns there, given
 * half, and given anything else (NULL included).
 */
interface Points {
  readonly half: number;
  readonly identifier: string;
  readonly key: string;
  readonly off: number;
  readonly points: number;
}

/**
 * Two responses whose points SCORE sums and caps together, by identifier, or none.
 */
type Pair = { readonly cap: number; readonly first: string; readonly second: string } | "none";

/**
 * An item of text entries each scored by points into an outcome of its own, SCORE their sum (a
 * pair's capped together) held to [0, cap]: its name, how its responses are laid out, what each
 * response beside R1 is given off its key where its answers are exhausted, and its responses in
 * document order.
 */
interface PointsItem {
  readonly cap: number;
  readonly layout: string;
  readonly name: string;
  readonly offs: readonly string[];
  readonly pair: Pair;
  readonly responses: readonly Points[];
}

/**
 * What a response earns given a value: its points at its key, its half at half, else its off.
 *
 * @param points - The response's points.
 * @param given - The value, NULL as no text.
 * @returns What it earns.
 */
const earnedBy = ({ half, key, off, points }: Points, given: string): number => {
  if (given === key) {
    return points;
  }

  return given === "half" ? half : off;
};

/**
 * Each points item's SCORE, one function an item, so what is worked of it once is kept.
 */
const pointsScores = new WeakMap<PointsItem, Scored>();

/**
 * SCORE by a points item's own definition.
 *
 * @param item - The item.
 * @returns SCORE of what each response is given, in document order.
 */
const pointsScore = (item: PointsItem): Scored => {
  const known = pointsScores.get(item);
  if (known !== undefined) {
    return known;
  }

  const score: Scored = (typed) => {
    const earned = new Map(
      item.responses.map((points, index) => [
        points.identifier,
        earnedBy(points, typed[index] ?? assert.fail("a value")),
      ]),
    );
    const { pair } = item;
    const paired = pair === "none" ? [] : [pair.first, pair.second];
    const alone = [...earned]
      .filter(([identifier]) => !paired.includes(identifier))
      .reduce((sum, [_identifier, value]) => sum + value, 0);
    const together =
      pair === "none"
        ? 0
        : Math.min(
            (earned.get(pair.first) ?? assert.fail(pair.first)) +
              (earned.get(pair.second) ?? assert.fail(pair.second)),
            pair.cap,
          );

    return Math.max(0, Math.min(alone + together, item.cap));
  };
  pointsScores.set(item, score);

  return score;
};

/**
 * A response's points outcome.
 *
 * @param identifier - The response.
 * @returns The outcome.
 */
const pointsOutcome = (identifier: string): string => `P${identifier}`;

/**
 * A points item: each response's outcome set to its points where it matches its key, to its half
 * where it matches half, else to its off; SCORE their sum, a pair's capped together by `qti-min`,
 * held to [0, cap] by `qti-max` and `qti-min`, out of the key's SCORE.
 *
 * @param item - The item.
 * @returns The item's text.
 */
const pointsItemXml = (item: PointsItem): string => {
  const identifiers = item.responses.map(({ identifier }) => identifier);
  const set = (identifier: string, value: number) =>
    setXml(pointsOutcome(identifier), floatXml(value));
  const rules = item.responses
    .map(
      ({ half, identifier, key, off, points }) =>
        `<qti-response-condition><qti-response-if>${matchTextXml(identifier, key)}${set(identifier, points)}</qti-response-if><qti-response-else-if>${matchTextXml(identifier, "half")}${set(identifier, half)}</qti-response-else-if><qti-response-else>${set(identifier, off)}</qti-response-else></qti-response-condition>`,
    )
    .join("");
  const { pair } = item;
  const unpaired = identifiers
    .filter(
      (identifier) => pair === "none" || (identifier !== pair.first && identifier !== pair.second),
    )
    .map((identifier) => variableXml(pointsOutcome(identifier)))
    .join("");
  const terms =
    pair === "none"
      ? unpaired
      : `${unpaired}<qti-min><qti-sum>${variableXml(pointsOutcome(pair.first))}${variableXml(pointsOutcome(pair.second))}</qti-sum>${floatXml(pair.cap)}</qti-min>`;

  return ownItemXml(
    item.name,
    item.responses.map(({ identifier, key }) => textDeclarationXml(identifier, key, "")).join(""),
    textEntriesXml(identifiers),
    rules +
      setXml(
        "SCORE",
        `<qti-max>${floatXml(0)}<qti-min><qti-sum>${terms}</qti-sum>${floatXml(item.cap)}</qti-min></qti-max>`,
      ),
    pointsScore(item)(item.responses.map(({ key }) => key)),
    identifiers
      .map(
        (identifier) =>
          `<qti-outcome-declaration identifier="${pointsOutcome(identifier)}" cardinality="single" base-type="float"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>`,
      )
      .join(""),
    "",
  );
};

/**
 * R1 keyed a: a point there, half a point at half, and some points off both.
 *
 * @param off - What it earns off both.
 * @returns Its points.
 */
const halfPoints = (off: number): Points => ({
  half: 0.5,
  identifier: "R1",
  key: "a",
  off,
  points: 1,
});

/**
 * Text entries beside R1, R2 on keyed b on, each the same points at its key and off it, half
 * included.
 *
 * @param count - How many.
 * @param points - What each earns at its key.
 * @param off - What each earns off it.
 * @returns Their points.
 */
const besidePoints = (count: number, points: number, off: number): readonly Points[] =>
  besideKeys.slice(0, count).map((key, index): Points => ({
    half: off,
    identifier: `R${String(index + 2)}`,
    key,
    off,
    points,
  }));

/**
 * The seven-response item's five text entries between R1 and R7, a point each and a point off.
 */
const coldBeside = besidePoints(5, 1, -1);

/**
 * The seven-response item's R7 keyed g: three points there, three off.
 */
const sevenPoints: Points = { half: -3, identifier: "R7", key: "g", off: -3, points: 3 };

/**
 * The review's items whose half credit at R1 earns less than a only with some other responses NULL
 * and the rest at their keys (round 5), no site of their rules reading two responses together: K1,
 * five beside R1 a point each and a point off, SCORE capped at 3.5 (half earning less with two of
 * them NULL together); K2, R1 and R2 a point each summed and capped at 1.5 together, R2 nothing
 * off, four more a point each and a point off, SCORE capped at 5.5 (half earning less with R2 NULL
 * alone, through the pair's outcome); K3, three beside R1 a point each and half a point off, SCORE
 * capped at 2 (two NULL together); and the seven-response item, R1 a point off off a and half, five
 * beside it a point each and a point off, R7 three points and three off, SCORE capped at 6.5 (R7
 * NULL alone, six away, or two of the five together), laid out with R1 first and R7 last, R7 first
 * and R1 last, or the two together in the middle.
 */
const pointsItems: readonly PointsItem[] = [
  {
    cap: 3.5,
    layout: "R1 first",
    name: "K1",
    offs: ["x", ""],
    pair: "none",
    responses: [halfPoints(0), ...besidePoints(5, 1, -1)],
  },
  {
    cap: 5.5,
    layout: "R1 first",
    name: "K2",
    offs: ["x", ""],
    pair: { cap: 1.5, first: "R1", second: "R2" },
    responses: [halfPoints(0), ...besidePoints(1, 1, 0), ...besidePoints(5, 1, -1).slice(1)],
  },
  {
    cap: 2,
    layout: "R1 first",
    name: "K3",
    offs: ["x", ""],
    pair: "none",
    responses: [halfPoints(0), ...besidePoints(3, 1, -0.5)],
  },
  {
    cap: 6.5,
    layout: "R1 first, R7 last",
    name: "COLD",
    offs: ["x"],
    pair: "none",
    responses: [halfPoints(-1), ...coldBeside, sevenPoints],
  },
  {
    cap: 6.5,
    layout: "R7 first, R1 last",
    name: "COLD",
    offs: ["x"],
    pair: "none",
    responses: [sevenPoints, ...coldBeside, halfPoints(-1)],
  },
  {
    cap: 6.5,
    layout: "R1 and R7 together in the middle",
    name: "COLD",
    offs: ["x"],
    pair: "none",
    responses: [...coldBeside.slice(0, 2), halfPoints(-1), sevenPoints, ...coldBeside.slice(2)],
  },
];

/**
 * A points item's answers: R1 given its key, half, x or none, each other response its key or what
 * the item gives it off its key, in document order.
 *
 * @param item - The item.
 * @returns The answers.
 */
const pointsAnswers = (item: PointsItem): readonly (readonly string[])[] =>
  item.responses.reduce<readonly (readonly string[])[]>(
    (answers, { identifier, key }) =>
      answers.flatMap((answer) =>
        (identifier === "R1" ? [key, "half", "x", ""] : [key, ...item.offs]).map((given) => [
          ...answer,
          given,
        ]),
      ),
    [[]],
  );

/**
 * A points item's credit and parts at an answer, in document order.
 *
 * @param item - The item.
 * @param compiledItem - It compiled.
 * @param typed - Each response's value, in document order, NULL as no text.
 * @returns The credit and parts.
 */
const pointsParts = (
  item: PointsItem,
  compiledItem: CompiledItem,
  typed: readonly string[],
): ReturnType<typeof gradedParts> =>
  gradedParts(
    compiledItem,
    typedValues(typed),
    item.responses.map(({ identifier }) => identifier),
  );

/**
 * That a points item's credit and parts at an answer are its SCORE's own: the credit SCORE, each
 * part's verdict over the key and every other NULL, the parts unjudged whole where they contradict
 * the credit, and no part judged against SCORE in any context.
 *
 * @param item - The item.
 * @param graded - Its credit and parts at the answer.
 * @param typed - Each response's value, in document order, NULL as no text.
 */
const assertPointsParts = (
  item: PointsItem,
  graded: ReturnType<typeof gradedParts>,
  typed: readonly string[],
): void => {
  const score = pointsScore(item);
  const keys = item.responses.map(({ key }) => key);
  const earned = score(typed);
  assert.strictEqual(graded.credit?.earned ?? -1, earned);
  assert.deepStrictEqual(
    graded.parts,
    wholesAt(
      earned,
      score(keys),
      typed.map((given, index) =>
        verdictIn(score, keys, index, given, keyAndNoneOf(typed.length, index)),
      ),
    ),
  );
  assertSound(score, keys, typed, graded.parts);
};

/**
 * A drawn points item and an answer to it, each response given its key, half, x or none.
 */
interface DrawnPoints {
  readonly item: PointsItem;
  readonly typed: readonly string[];
}

/**
 * Four to six text entries keyed k, each a point or two at its key, nothing or half of them at
 * half, and nothing, half a point or a point off both; maybe two of them summed and capped
 * together at the larger's points and half the smaller's; SCORE capped between four tenths of the
 * key's sum and all of it, in halves; and an answer.
 */
const drawnPoints: Gen<DrawnPoints> = (source) => {
  const count = int(4, 6)(source);
  const responses = Array.from({ length: count }, (_, index): Points => {
    const points = int(1, 2)(source);

    return {
      half: (int(0, 1)(source) * points) / 2,
      identifier: `R${String(index + 1)}`,
      key: "k",
      off: int(-2, 0)(source) / 2,
      points,
    };
  });
  const pointsAt = (index: number): Points => responses[index] ?? assert.fail("a response");
  const first = int(0, count - 1)(source);
  const other = int(0, count - 2)(source);
  const second = other < first ? other : other + 1;
  const paired = int(0, 1)(source) === 1;
  const smaller = Math.min(pointsAt(first).points, pointsAt(second).points);
  const pair: Pair = paired
    ? {
        cap: Math.max(pointsAt(first).points, pointsAt(second).points) + smaller / 2,
        first: pointsAt(first).identifier,
        second: pointsAt(second).identifier,
      }
    : "none";
  const sum =
    responses.reduce((total, { points }) => total + points, 0) - (paired ? smaller / 2 : 0);
  const cap = int(Math.max(1, Math.ceil(sum * 0.8)), sum * 2)(source) / 2;

  return {
    item: { cap, layout: "drawn", name: "drawn", offs: ["x", ""], pair, responses },
    typed: responses.map(() => element(["k", "half", "x", ""])(source)),
  };
};

/**
 * What a drawn answer's parts reach: a part right, wrong or unjudged, half wrong or unjudged, or
 * the parts unjudged whole.
 */
const drawnSituations = [
  "half unjudged",
  "half wrong",
  "right",
  "unjudged",
  "unjudged whole",
  "wrong",
] as const;

/**
 * A situation a drawn answer's parts reach.
 */
type DrawnSituation = (typeof drawnSituations)[number];

/**
 * The situations an answer's parts reach.
 *
 * @param typed - Each response's value.
 * @param parts - The parts.
 * @returns The situations.
 */
const drawnSituationsOf = (
  typed: readonly string[],
  parts: readonly Part[] | "unjudged",
): readonly DrawnSituation[] =>
  parts === "unjudged"
    ? ["unjudged whole"]
    : parts.flatMap(({ verdict }, index): readonly DrawnSituation[] => {
        if (typed[index] !== "half" || verdict === "right") {
          return [verdict];
        }

        return [verdict, verdict === "wrong" ? "half wrong" : "half unjudged"];
      });

/**
 * The drawn search's floor stream: the cases its label fixes, beside its steered phase and
 * rotating stream.
 */
const drawnFloor = 100;

describe("a part is right only where proved and wrong only where a context shows it short (edu-maintenance #3519, rounds 4 and 5)", () => {
  it.effect(
    "half credit at R1, SCORE stepped, clamped or capped as in the review's items, capped low or stepped over five or six: each part's verdict SCORE's own over its contexts, every other response at its key and every other NULL, so half wrong under a cap that tells it short with every other NULL and unjudged where the steps or the clamp hide it in both, never right; one verdict a value at every answer",
    (ctx) => {
      const compiledItems = new Map(
        halfItems.map((item) => [
          item.name,
          compiled(
            ownItemXml(
              item.name,
              halfDeclarationsXml(item.points.length),
              textEntriesXml(responsesOf(item.points.length + 1)),
              item.processing,
              item.maximum,
              item.outcomes,
              "",
            ),
          ),
        ]),
      );
      const seen = new Map<string, Verdict>();

      return everyMember(
        ctx,
        {
          box: "R1 keyed a, mapped a to 1 and half to 0.5, beside text entries keyed b, c, d, e and f: R2 and R3 a point each, SCORE stepped (2 where they reach 2.5, 1 where they reach 2), clamped (R2 and R3 a point off each off their keys, SCORE held to [0, 2.5]) or capped at 2.5, the review's three, or capped at 1.5; R2, R3 and R4 a point each and R5 1.5, SCORE stepped (2 where they reach 5, 1 where they reach 4); R2 1.5 and R3 to R6 a point each, SCORE stepped (2 where they reach 6, 1 where they reach 5): R1 given a, half, x or none, each other its key, x or none",
          members: nonEmpty(
            halfItems.flatMap((item) =>
              item.points
                .reduce<readonly (readonly string[])[]>(
                  (answers, _points, index) =>
                    answers.flatMap((answer) =>
                      [besideKeys[index] ?? assert.fail("a key"), "x", ""].map((given) => [
                        ...answer,
                        given,
                      ]),
                    ),
                  [["a"], ["half"], ["x"], [""]],
                )
                .map((typed) => ({ item: item.name, typed })),
            ),
          ),
          oracle:
            "QTI's correct response, a response that earns the maximum, judged by each item's SCORE by its own definition: a part given its key right where NULL earns less than the key in a context, one given another value wrong where it earns less than the key in one, else unjudged, its contexts every other response at its key and every other NULL (no site of these rules reads two responses together); and over every context, each set of the other responses NULL, no part right where its value earns less in one or it matters in none, none wrong where it earns less in none; the parts unjudged whole at full credit with a part wrong or short of it with none; the credit each item's SCORE",
          suite: "processing/parts/own-value",
        },
        ({ item: name, typed }) => {
          const item = halfItems.find((candidate) => candidate.name === name) ?? assert.fail(name);
          const keys = ["a", ...besideKeys].slice(0, typed.length);
          const graded = gradedParts(
            compiledItems.get(name) ?? assert.fail(name),
            typedValues(typed),
            responsesOf(typed.length),
          );
          const earned = item.score(typed);
          assert.strictEqual(graded.credit?.earned ?? -1, earned);
          assert.deepStrictEqual(
            graded.parts,
            wholesAt(
              earned,
              item.maximum,
              typed.map((given, index) =>
                verdictIn(item.score, keys, index, given, keyAndNoneOf(typed.length, index)),
              ),
            ),
          );
          assertSound(item.score, keys, typed, graded.parts);
          for (const [index, part] of (graded.parts === "unjudged" ? [] : graded.parts).entries()) {
            const at = `${name}\u001F${String(index)}\u001F${typed[index] ?? ""}`;
            const earlier = seen.get(at) ?? part.verdict;
            seen.set(at, earlier);
            assert.strictEqual(part.verdict, earlier, `${at}: one verdict at every answer`);
          }
        },
      );
    },
  );

  it("the review's answer, half beside R2 and R3 at their keys, is credited in full with half unjudged where the steps or the clamp hide it, and wrong under the cap, so the parts there unjudged whole; beside x at R2, short of full credit, half and x wrong under the cap", () => {
    const [steppedItem, clampedItem, cappedItem] = halfItems;
    const answerAt = (item: HalfItem | undefined, typed: readonly string[]) => {
      const { maximum, name, outcomes, points, processing } = item ?? assert.fail("an item");

      return gradedParts(
        compiled(
          ownItemXml(
            name,
            halfDeclarationsXml(points.length),
            textEntriesXml(threeResponses),
            processing,
            maximum,
            outcomes,
            "",
          ),
        ),
        typedValues(typed),
        threeResponses,
      );
    };
    assert.deepStrictEqual(answerAt(steppedItem, ["half", "b", "c"]), {
      credit: { earned: 2, kind: "full", maximum: 2 },
      parts: wholes(["unjudged", "right", "right"]),
    });
    assert.deepStrictEqual(answerAt(clampedItem, ["half", "b", "c"]), {
      credit: { earned: 2.5, kind: "full", maximum: 2.5 },
      parts: wholes(["unjudged", "right", "right"]),
    });
    assert.deepStrictEqual(answerAt(cappedItem, ["half", "b", "c"]), {
      credit: { earned: 2.5, kind: "full", maximum: 2.5 },
      parts: "unjudged",
    });
    assert.deepStrictEqual(answerAt(cappedItem, ["half", "x", "c"]), {
      credit: { earned: 1.5, kind: "partial", maximum: 2.5 },
      parts: wholes(["wrong", "wrong", "right"]),
    });
  });

  it.effect(
    "half credit no context tells, as the review's K1, K2 and K3 and its seven-response item hold it (round 5): half unjudged, never right, every part's verdict SCORE's own over the key and every other NULL and one a value at every answer and in every layout of the seven, R1 and R7 first, last or together",
    (ctx) => {
      const compiledPoints = new Map(
        pointsItems.map((item) => [`${item.name} ${item.layout}`, compiled(pointsItemXml(item))]),
      );
      const seen = new Map<string, Verdict>();

      return everyMember(
        ctx,
        {
          box: "K1: R1 keyed a, a point there and half a point at half, beside R2 to R6 a point each and a point off, SCORE held to [0, 3.5]; K2: R1 and R2 a point each summed and capped at 1.5, R3 to R6 a point each and a point off, SCORE held to [0, 5.5]; K3: R1 beside R2 to R4 a point each and half a point off, SCORE held to [0, 2]; the seven-response item: R1 a point off, R2 to R6 a point each and a point off, R7 three points and three off, SCORE held to [0, 6.5], R1 first and R7 last, R7 first and R1 last, or the two together in the middle; each response's points into an outcome of its own, SCORE their sum: R1 given a, half, x or none, each other its key, x or none (in the seven, its key or x, NULL being x to SCORE)",
          members: nonEmpty(
            pointsItems.flatMap((item) =>
              pointsAnswers(item).map((typed) => ({
                layout: item.layout,
                name: item.name,
                typed,
              })),
            ),
          ),
          oracle:
            "QTI's correct response judged by each item's SCORE by its own definition: a part right given its key where NULL earns less than the key with every other response at its key or every other NULL, wrong given another value that earns less in one of those, else unjudged (SCORE reads the responses only through their outcomes, so no site reads two together); over every set of other responses NULL, none right where its value earns less in one, so half never right; the parts unjudged whole where they contradict the credit; the credit SCORE",
          suite: "processing/parts/half-unjudged",
        },
        ({ layout, name, typed }) => {
          const item =
            pointsItems.find(
              (candidate) => candidate.name === name && candidate.layout === layout,
            ) ?? assert.fail(name);
          const graded = pointsParts(
            item,
            compiledPoints.get(`${name} ${layout}`) ?? assert.fail(name),
            typed,
          );
          assertPointsParts(item, graded, typed);
          for (const [index, part] of (graded.parts === "unjudged" ? [] : graded.parts).entries()) {
            const at = `${name}\u001F${item.responses[index]?.identifier ?? ""}\u001F${typed[index] ?? ""}`;
            const earlier = seen.get(at) ?? part.verdict;
            seen.set(at, earlier);
            assert.strictEqual(part.verdict, earlier, `${at}: one verdict at every answer`);
          }
        },
      );
    },
  );

  it("the review's K1, K2, K3 and seven-response item, R1 given half beside every other response's key, are credited in full with half unjudged: no part told in K1 or K3, every other told right in K2, R7 alone in the seven", () => {
    const [k1, k2, k3, cold] = pointsItems;
    const atHalf = (item: PointsItem | undefined) => {
      const known = item ?? assert.fail("an item");

      return pointsParts(
        known,
        compiled(pointsItemXml(known)),
        known.responses.map(({ identifier, key }) => (identifier === "R1" ? "half" : key)),
      );
    };
    assert.deepStrictEqual(atHalf(k1), {
      credit: { earned: 3.5, kind: "full", maximum: 3.5 },
      parts: wholes(["unjudged", "unjudged", "unjudged", "unjudged", "unjudged", "unjudged"]),
    });
    assert.deepStrictEqual(atHalf(k2), {
      credit: { earned: 5.5, kind: "full", maximum: 5.5 },
      parts: wholes(["unjudged", "right", "right", "right", "right", "right"]),
    });
    assert.deepStrictEqual(atHalf(k3), {
      credit: { earned: 2, kind: "full", maximum: 2 },
      parts: wholes(["unjudged", "unjudged", "unjudged", "unjudged"]),
    });
    assert.deepStrictEqual(atHalf(cold), {
      credit: { earned: 6.5, kind: "full", maximum: 6.5 },
      parts: wholes([
        "unjudged",
        "unjudged",
        "unjudged",
        "unjudged",
        "unjudged",
        "unjudged",
        "right",
      ]),
    });
  });

  it.effect(
    "drawn points items, half credit at any response, a pair capped together, SCORE capped below the key's sum: no part right or wrong against SCORE's own definition over every set of other responses NULL, each verdict SCORE's own over the key and every other NULL",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang: Duration.seconds(30),
            coverage: required(drawnSituations, { cases: 200, sense: notesOnly }),
            draw: drawn(drawnPoints),
            floor: drawnFloor,
            kept: [],
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "QTI's correct response judged by the drawn item's SCORE by its own definition: right given the key where NULL earns less with every other response at its key or every other NULL, wrong given a value that earns less in one of those, else unjudged; over every set of other responses NULL, never right where the value earns less in one or the part matters in none, never wrong where it earns less in none",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "processing/parts/drawn-points",
          },
          ({ item, typed }, c) =>
            Effect.sync(() => {
              const graded = pointsParts(item, compiled(pointsItemXml(item)), typed);
              assertPointsParts(item, graded, typed);
              c.noteAll(drawnSituationsOf(typed, graded.parts));
            }),
        ),
      ),
  );

  it("a value the rules map as they map the key is right where it matters, proved alike though not the key: R1 mapped a and alt to 1 and half to 0.5, R2 and R3 a point each, SCORE capped at 2, so alt is right (R1 matters with every other NULL) and half wrong there; qti-or alternates, a tolerance and a case-insensitive match are proved alike likewise (the kinds and the operators above)", () => {
    const mapped = compiled(
      ownItemXml(
        "mapped-alike",
        textDeclarationXml(
          "R1",
          "a",
          `<qti-mapping default-value="0"><qti-map-entry map-key="a" mapped-value="1"/><qti-map-entry map-key="alt" mapped-value="1"/><qti-map-entry map-key="half" mapped-value="0.5"/></qti-mapping>`,
        ) +
          textDeclarationXml("R2", "b", "") +
          textDeclarationXml("R3", "c", ""),
        threeXml.body,
        `${setXml("SCORE", `<qti-map-response identifier="R1"/>`)}${addOneXml(matchTextXml("R2", "b"))}${addOneXml(matchTextXml("R3", "c"))}${capXml(2)}`,
        2,
        "",
        "",
      ),
    );
    assert.deepStrictEqual(gradedParts(mapped, typedValues(["alt", "x", "z"]), threeResponses), {
      credit: { earned: 1, kind: "partial", maximum: 2 },
      parts: wholes(["right", "wrong", "wrong"]),
    });
    assert.deepStrictEqual(gradedParts(mapped, typedValues(["half", "b", "z"]), threeResponses), {
      credit: { earned: 1.5, kind: "partial", maximum: 2 },
      parts: wholes(["wrong", "right", "wrong"]),
    });
  });

  it("a response read where no piece holds it is right only at its key: RESPONSE an order keyed A B C, N an integer keyed 1, a point where N is at least 1 and RESPONSE's Nth is A or C (qti-index's n names N, so the guard is a piece of N but the index none), so N given 3 earns the point beside A B C yet is unjudged, N given 1 right and 2 wrong; RESPONSE right whole and at its first place, unjudged at the places the Nth of the key never reads", () => {
    const key = ["A", "B", "C"];
    const indexed = compiled(
      ownItemXml(
        "opaque",
        `<qti-response-declaration identifier="RESPONSE" cardinality="ordered" base-type="identifier"><qti-correct-response>${valuesXml(key)}</qti-correct-response></qti-response-declaration><qti-response-declaration identifier="N" cardinality="single" base-type="integer"><qti-correct-response><qti-value>1</qti-value></qti-correct-response></qti-response-declaration>`,
        `${orderXml(key)}<qti-slider-interaction response-identifier="N" lower-bound="1" upper-bound="3" step="1"/>`,
        scoreWhereXml(
          `<qti-and><qti-gte><qti-variable identifier="N"/><qti-base-value base-type="integer">1</qti-base-value></qti-gte><qti-member><qti-index n="N"><qti-variable identifier="RESPONSE"/></qti-index><qti-multiple><qti-base-value base-type="identifier">A</qti-base-value><qti-base-value base-type="identifier">C</qti-base-value></qti-multiple></qti-member></qti-and>`,
          1,
        ),
        1,
        "",
        "",
      ),
    );
    const order: Part = {
      kind: "places",
      places: ["right", "unjudged", "unjudged"],
      verdict: "right",
    };
    const nth = (n: bigint) =>
      gradedParts(indexed, [orderOf(key), single("integer", n)], ["RESPONSE", "N"]);
    assert.deepStrictEqual(nth(3n), {
      credit: { earned: 1, kind: "full", maximum: 1 },
      parts: [order, { kind: "whole", verdict: "unjudged" }],
    });
    assert.deepStrictEqual(nth(1n), {
      credit: { earned: 1, kind: "full", maximum: 1 },
      parts: [order, { kind: "whole", verdict: "right" }],
    });
    assert.deepStrictEqual(nth(2n), {
      credit: { earned: 0, kind: "none", maximum: 1 },
      parts: [order, { kind: "whole", verdict: "wrong" }],
    });
  });

  it("an error carried forward is judged against the key, never against the answer's other part: R2 a point for agreeing with R1 as given (3 and 6, or 4 and 8), so (4, 8) earns 1 of 2 with both parts wrong (judging parts against one another is a follow-up)", () => {
    const carried = threeSixItem(
      "carried-forward",
      `${addOneXml(matchTextXml("R1", "3"))}${addOneXml(`<qti-or>${pairXml("3", "6")}${pairXml("4", "8")}</qti-or>`)}`,
    );
    const graded = gradedParts(carried, typedValues(["4", "8"]), ["R1", "R2"]);
    assert.deepStrictEqual(graded.credit, { earned: 1, kind: "partial", maximum: 2 });
    assert.deepStrictEqual(graded.parts, wholes(["wrong", "wrong"]));
  });

  it("a part credited only beside another at its key is judged with that one at its key or NULL, never as given: R1 a point at 3, R2 a point at 6 only where R1 is 3, so (4, 6) earns nothing with R1 wrong and R2 right (judging a gated part by the gate as given is a follow-up)", () => {
    const gated = threeSixItem(
      "gated",
      `${addOneXml(matchTextXml("R1", "3"))}${addOneXml(pairXml("3", "6"))}`,
    );
    assert.deepStrictEqual(gradedParts(gated, typedValues(["4", "6"]), ["R1", "R2"]), {
      credit: { earned: 0, kind: "none", maximum: 2 },
      parts: wholes(["wrong", "right"]),
    });
  });

  it("an order the rules credit at NULL and at its key is wrong where it earns less than its key: C B A, its second place the key's, is wrong whole and at its other places", () => {
    const key = ["A", "B", "C"];
    const order = compiled(
      ownItemXml(
        "null-or-key",
        `<qti-response-declaration identifier="RESPONSE" cardinality="ordered" base-type="identifier"><qti-correct-response>${valuesXml(key)}</qti-correct-response></qti-response-declaration>`,
        orderXml(key),
        scoreWhereXml(
          `<qti-or><qti-is-null><qti-variable identifier="RESPONSE"/></qti-is-null><qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match></qti-or>`,
          1,
        ),
        1,
        "",
        "",
      ),
    );
    const graded = gradedParts(order, [orderOf(["C", "B", "A"])], ["RESPONSE"]);
    assert.strictEqual(graded.credit?.kind, "none");
    assert.deepStrictEqual(graded.parts, [
      { kind: "places", places: ["wrong", "right", "wrong"], verdict: "wrong" },
    ]);
  });

  it("a part is never judged by a run of the other parts as given: R1 a point at a or alt, R2 at b, R3 at c, five more where R1 is a, R2 x and R3 z, so alt beside x and z is unjudged (the bonus's match tells alt from a, so alt is not proved alike, and no context shows it short), though a in its place there would leave SCORE above the maximum", () => {
    const bonus = compiled(
      ownItemXml(
        "over-at-key",
        threeXml.declarations,
        threeXml.body,
        `${addOneXml(`<qti-or>${matchTextXml("R1", "a")}${matchTextXml("R1", "alt")}</qti-or>`)}${addOneXml(matchTextXml("R2", "b"))}${addOneXml(matchTextXml("R3", "c"))}<qti-response-condition><qti-response-if><qti-and>${matchTextXml("R1", "a")}${matchTextXml("R2", "x")}${matchTextXml("R3", "z")}</qti-and><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-variable identifier="OVER"/></qti-sum></qti-set-outcome-value></qti-response-if></qti-response-condition>`,
        3,
        overXml,
        "",
      ),
    );
    assert.deepStrictEqual(gradedParts(bonus, typedValues(["alt", "x", "z"]), threeResponses), {
      credit: { earned: 1, kind: "partial", maximum: 3 },
      parts: wholes(["unjudged", "wrong", "wrong"]),
    });
  });

  it("an order given a prefix of its key is not its key: a point a place, A B given of A B C, is wrong whole and at its third place", () => {
    const key = ["A", "B", "C"];
    const place = (index: number, choice: string) =>
      addOneXml(
        `<qti-match><qti-index n="${String(index)}"><qti-variable identifier="RESPONSE"/></qti-index><qti-base-value base-type="identifier">${choice}</qti-base-value></qti-match>`,
      );
    const byPlace = compiled(
      ownItemXml(
        "prefix",
        `<qti-response-declaration identifier="RESPONSE" cardinality="ordered" base-type="identifier"><qti-correct-response>${valuesXml(key)}</qti-correct-response></qti-response-declaration>`,
        orderXml(key),
        place(1, "A") + place(2, "B") + place(3, "C"),
        3,
        "",
        "",
      ),
    );
    assert.deepStrictEqual(gradedParts(byPlace, [orderOf(["A", "B"])], ["RESPONSE"]), {
      credit: { earned: 2, kind: "partial", maximum: 3 },
      parts: [{ kind: "places", places: ["right", "right", "wrong"], verdict: "wrong" }],
    });
  });

  it("an order given past its key is not its key: a point a place of A B C, half a point off for a fourth, T a point, SCORE capped at 3.5, so A B C D is wrong whole, the cap forgiving it beside T at its key but not with T NULL", () => {
    const key = ["A", "B", "C"];
    const place = (index: number, choice: string) =>
      addOneXml(
        `<qti-match><qti-index n="${String(index)}"><qti-variable identifier="RESPONSE"/></qti-index><qti-base-value base-type="identifier">${choice}</qti-base-value></qti-match>`,
      );
    const past = compiled(
      ownItemXml(
        "past-the-key",
        `<qti-response-declaration identifier="RESPONSE" cardinality="ordered" base-type="identifier"><qti-correct-response>${valuesXml(key)}</qti-correct-response></qti-response-declaration>${textDeclarationXml("T", "t", "")}`,
        orderXml(["A", "B", "C", "D"]) + textEntriesXml(["T"]),
        `${place(1, "A")}${place(2, "B")}${place(3, "C")}${addOneXml(matchTextXml("T", "t"))}<qti-response-condition><qti-response-if><qti-not><qti-is-null><qti-index n="4"><qti-variable identifier="RESPONSE"/></qti-index></qti-is-null></qti-not><qti-set-outcome-value identifier="SCORE"><qti-subtract><qti-variable identifier="SCORE"/><qti-base-value base-type="float">0.5</qti-base-value></qti-subtract></qti-set-outcome-value></qti-response-if></qti-response-condition><qti-set-outcome-value identifier="SCORE"><qti-min><qti-variable identifier="SCORE"/><qti-base-value base-type="float">3.5</qti-base-value></qti-min></qti-set-outcome-value>`,
        3.5,
        "",
        "",
      ),
    );
    const graded = gradedParts(
      past,
      [orderOf(["A", "B", "C", "D"]), textValue("string", "x")],
      ["RESPONSE", "T"],
    );
    assert.deepStrictEqual(graded.credit, { earned: 2.5, kind: "partial", maximum: 3.5 });
    const [order, text] = graded.parts === "unjudged" ? assert.fail("judged") : graded.parts;
    assert.deepStrictEqual(order, {
      kind: "places",
      places: ["right", "right", "right"],
      verdict: "wrong",
    });
    assert.deepStrictEqual(text, { kind: "whole", verdict: "wrong" });
  });

  it("a place the key forgives is wrong where another context tells it short: an order a point a place, D half a point at the second, T a point, SCORE capped at 3.5, so A D C is wrong at its second place, the cap forgiving D beside T at its key but not with T NULL", () => {
    const key = ["A", "B", "C"];
    const at = (index: number, choice: string, points: string) =>
      `<qti-response-condition><qti-response-if><qti-match><qti-index n="${String(index)}"><qti-variable identifier="RESPONSE"/></qti-index><qti-base-value base-type="identifier">${choice}</qti-base-value></qti-match><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-base-value base-type="float">${points}</qti-base-value></qti-sum></qti-set-outcome-value></qti-response-if></qti-response-condition>`;
    const capped = compiled(
      ownItemXml(
        "half-a-place",
        `<qti-response-declaration identifier="RESPONSE" cardinality="ordered" base-type="identifier"><qti-correct-response>${valuesXml(key)}</qti-correct-response></qti-response-declaration>${textDeclarationXml("T", "t", "")}`,
        orderXml(["A", "B", "C", "D"]) + textEntriesXml(["T"]),
        `${at(1, "A", "1")}${at(2, "B", "1")}${at(2, "D", "0.5")}${at(3, "C", "1")}${addOneXml(matchTextXml("T", "t"))}<qti-set-outcome-value identifier="SCORE"><qti-min><qti-variable identifier="SCORE"/><qti-base-value base-type="float">3.5</qti-base-value></qti-min></qti-set-outcome-value>`,
        3.5,
        "",
        "",
      ),
    );
    const short = gradedParts(
      capped,
      [orderOf(["A", "D", "C"]), textValue("string", "x")],
      ["RESPONSE", "T"],
    );
    assert.deepStrictEqual(short.credit, { earned: 2.5, kind: "partial", maximum: 3.5 });
    const [order, text] = short.parts === "unjudged" ? assert.fail("judged") : short.parts;
    assert.deepStrictEqual(order, {
      kind: "places",
      places: ["right", "wrong", "right"],
      verdict: "wrong",
    });
    assert.deepStrictEqual(text, { kind: "whole", verdict: "wrong" });
    const full = gradedParts(
      capped,
      [orderOf(["A", "D", "C"]), textValue("string", "t")],
      ["RESPONSE", "T"],
    );
    assert.deepStrictEqual(full.credit, { earned: 3.5, kind: "full", maximum: 3.5 });
    assert.strictEqual(full.parts, "unjudged", "credited in full, D wrong at its place");
  });
});

/**
 * An item's response declarations, in document order.
 *
 * @param item - The item.
 * @returns Its response declarations.
 */
const responseDeclarations = (item: CompiledItem): readonly ResponseDeclaration[] =>
  declaredAs(item.declarations, "response");

/**
 * A bound case: k responses of a kind, each given its key or each its wrong value.
 */
interface Bound {
  readonly given: "key" | "wrong";
  readonly kind: string;
  readonly parts: number;
}

/**
 * A budget case: k text entries keyed `12`, and which of them are given a wrong value.
 */
interface Budget {
  readonly parts: number;
  readonly wrong: readonly boolean[];
}

/**
 * The 200 text entries the budget's long cases judge, R1 to R200 keyed 12.
 */
const twoHundred = responsesOf(200);

/**
 * SCORE of the 200 by the test's own definition: the maximum where each is 12, else a point for
 * each that is.
 *
 * @param responses - The responses run.
 * @returns What they earn.
 */
const keyedTwelve = (responses: ReadonlyMap<string, Value>): Earning => {
  const right = [...responses.values()].filter(
    (value) => value.kind === "single" && value.value === "12",
  ).length;

  return right === twoHundred.length ? { kind: "maximum" } : { earned: right, kind: "short" };
};

/**
 * SCORE of the 200 forgiving every value but NULL: the maximum where each is given, else a point
 * for each that is.
 *
 * @param responses - The responses run.
 * @returns What they earn.
 */
const forgivingNull = (responses: ReadonlyMap<string, Value>): Earning => {
  const given = [...responses.values()].filter((value) => value.kind !== "null").length;

  return given === twoHundred.length ? { kind: "maximum" } : { earned: given, kind: "short" };
};

/**
 * SCORE of the 200 forgiving every value but NULL, read a neighbouring pair at a time: a point for
 * each response that is given or whose next (the last's next the first) is, the maximum where each
 * point is earned.
 *
 * @param responses - The responses run.
 * @returns What they earn.
 */
const forgivingPairs = (responses: ReadonlyMap<string, Value>): Earning => {
  const values = twoHundred.map((response) => responses.get(response));
  const earned = values.filter(
    (value, index) =>
      value?.kind !== "null" || values[(index + 1) % values.length]?.kind !== "null",
  ).length;

  return earned === twoHundred.length ? { kind: "maximum" } : { earned, kind: "short" };
};

/**
 * The 200 judged, each given the same text, over a SCORE of the test's own whose runs are counted.
 *
 * @param typed - What each is given.
 * @param credit - The attempt's credit.
 * @param earns - SCORE over the responses run.
 * @returns How many runs, and the parts.
 */
const twoHundredParts = (
  typed: string,
  credit: Credit,
  earns: (responses: ReadonlyMap<string, Value>) => Earning,
): { readonly judged: Parts; readonly runs: number } => {
  const declarations = responseDeclarations(
    compiled(
      itemXml(
        kindsByName.get("text-entry") ?? assert.fail("text-entry"),
        "base-values",
        twoHundred,
      ),
    ),
  );
  let runs = 0;
  const judged = partsOf({
    alike: () => () => false,
    credit,
    earns: (responses) => {
      runs += 1;

      return earns(responses);
    },
    responses: declarations.map((declaration) => ({
      correct: declaration.correct,
      declaration,
      given: textValue("string", typed),
    })),
  });

  return { judged, runs };
};

/**
 * The 200's parts, each judged whole by one verdict.
 *
 * @param verdict - The verdict.
 * @returns The parts.
 */
const everyPartOf = (verdict: Verdict): Parts => ({
  kind: "judged",
  responses: new Map(
    twoHundred.map((response): readonly [string, Part] => [response, { kind: "whole", verdict }]),
  ),
});

/**
 * The stated bound on the runs judging an attempt's parts takes: 3k + 2p + 2 for k parts and
 * ordered keys of p places.
 *
 * @param parts - K.
 * @param places - P.
 * @returns The bound.
 */
const runBound = (parts: number, places: number): number => 3 * parts + 2 * places + 2;

/**
 * The 200 text entries keyed 12, each a point by a rule of its own.
 *
 * @param rule - The rule of a response and the next (the last's next the first).
 * @returns The item's text, SCORE out of 200.
 */
const twoHundredXml = (rule: (response: string, next: string) => string): string =>
  ownItemXml(
    "budget",
    twoHundred.map((response) => textDeclarationXml(response, "12", "")).join(""),
    textEntriesXml(twoHundred),
    twoHundred
      .map((response, index) =>
        rule(response, twoHundred[(index + 1) % twoHundred.length] ?? response),
      )
      .join(""),
    twoHundred.length,
    "",
    "",
  );

/**
 * A response given: not NULL.
 *
 * @param response - The response.
 * @returns The condition's text.
 */
const givenXml = (response: string): string =>
  `<qti-not><qti-is-null><qti-variable identifier="${response}"/></qti-is-null></qti-not>`;

/**
 * A point for a response at 12 by `qti-match`, else for a condition: a rule whose match tells every
 * other value from 12, so none is proved alike to it.
 *
 * @param response - The response.
 * @param otherwise - The condition.
 * @returns The rule's text.
 */
const pointXml = (response: string, otherwise: string): string =>
  `<qti-response-condition><qti-response-if>${matchTextXml(response, "12")}<qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-base-value base-type="float">1</qti-base-value></qti-sum></qti-set-outcome-value></qti-response-if><qti-response-else-if>${otherwise}<qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-base-value base-type="float">1</qti-base-value></qti-sum></qti-set-outcome-value></qti-response-else-if></qti-response-condition>`;

/**
 * The 200 text entries' items, each run by the item's own processing: a point for each at 12; a
 * point for each at 12, else given anything, and SCORE 0 where none is, a rule that reads every two
 * together; and a point for each at 12, else given anything or its next given, each rule reading a
 * pair.
 */
const twoHundredItems = {
  forgiven: twoHundredXml((response) => pointXml(response, givenXml(response))).replace(
    "</qti-response-processing>",
    `<qti-response-condition><qti-response-if><qti-and>${twoHundred.map((response) => `<qti-is-null><qti-variable identifier="${response}"/></qti-is-null>`).join("")}</qti-and><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing>`,
  ),
  keyed: twoHundredXml((response) => addOneXml(matchTextXml(response, "12"))),
  pairs: twoHundredXml((response, next) =>
    pointXml(response, `<qti-or>${givenXml(response)}${givenXml(next)}</qti-or>`),
  ),
} as const;

/**
 * One attempt of an item, its parts judged by the item's own processing, and the runs of it that
 * judging takes: every run of the processing draws under the attempt's seed, reading its key once,
 * and the attempt's own run is one of them; a response's walk draws nothing.
 *
 * @param item - The item.
 * @param responses - What each response is given.
 * @returns The runs judging takes, the attempt's credit and its parts.
 */
const runsOfGrade = (
  item: CompiledItem,
  responses: ReadonlyMap<string, Value>,
): { readonly credit: Credit | undefined; readonly parts: Parts; readonly runs: number } => {
  const seed = processingSeed("service", "item", item.identifier);
  const take = takeWith(operatorTable, item, seed, new Map(), new Map());
  if ("failure" in take) {
    return assert.fail("taken");
  }

  let reads = 0;
  const counted: Seed = {
    get key() {
      reads += 1;

      return seed.key;
    },
  };
  const result = attemptWith(operatorTable, {
    context: new Map(),
    duration: 0,
    evaluations: new Map(),
    item,
    numAttempts: 0n,
    prior: { kind: "none" },
    responses,
    seed: counted,
    take,
  });
  if (result.kind !== "done") {
    return assert.fail("done");
  }

  return { credit: result.credit, parts: result.parts, runs: reads - 1 };
};

/**
 * One attempt of an item, each of the 200 given the same text, its parts judged by the item's own
 * processing, and the runs of it that judging takes ({@link runsOfGrade}).
 *
 * @param xml - The item's text.
 * @param typed - What each is given.
 * @returns The runs judging takes, the attempt's credit and its parts.
 */
const runsOfAttempt = (
  xml: string,
  typed: string,
): { readonly credit: Credit | undefined; readonly parts: Parts; readonly runs: number } =>
  runsOfGrade(
    compiled(xml),
    new Map(twoHundred.map((response) => [response, textValue("string", typed)])),
  );

describe("judging a done attempt's parts", () => {
  it.effect(
    "takes one run of the item's processing for its key and one a part where every part is told in its first context, every other response at the key: k + 1 for k parts, each given its key (NULL earns less) or 13 (it earns less)",
    (ctx) => {
      const sizes = [1, 2, 3, 4, 5, 6, 7, 8];
      const members = nonEmpty(
        sizes.flatMap((parts) =>
          Array.from({ length: 2 ** parts }, (_, mask): Budget => ({
            parts,
            wrong: Array.from({ length: parts }, (_unused, index) => (mask & (1 << index)) !== 0),
          })),
        ),
      );
      const kind = kindsByName.get("text-entry") ?? assert.fail("text-entry");

      return everyMember(
        ctx,
        {
          box: "one to eight text entries keyed 12, scored by additive qti-match against base values, each subset of them given 13",
          members,
          oracle:
            "the budget: k + 1 runs for k parts, the key's and one a part (the key with it NULL, or with it as given); a part right where it is given its key, wrong where not",
          suite: "processing/parts/budget",
        },
        ({ parts, wrong }) => {
          const responses = responsesOf(parts);
          const declarations = responseDeclarations(
            compiled(itemXml(kind, "base-values", responses)),
          );
          const given = new Map(
            responses.map((response, index) => [
              response,
              textValue("string", wrong[index] === true ? "13" : "12"),
            ]),
          );
          const earned = wrong.filter((isWrong) => !isWrong).length;
          const credit: Credit =
            earned === parts
              ? { earned, kind: "full", maximum: parts }
              : { earned, kind: earned === 0 ? "none" : "partial", maximum: parts };
          let runs = 0;
          const keyed = textValue("string", "12");
          const judged: Parts = partsOf({
            alike: () => () => false,
            credit,
            earns: (responsesRun): Earning => {
              runs += 1;
              const right = [...responsesRun.values()].filter(
                (value) =>
                  value.kind === "single" && keyed.kind === "single" && value.value === keyed.value,
              ).length;
              return right === parts ? { kind: "maximum" } : { earned: right, kind: "short" };
            },
            responses: declarations.map((declaration) => ({
              correct: declaration.correct,
              declaration,
              given: given.get(declaration.identifier) ?? assert.fail(declaration.identifier),
            })),
          });
          assert.strictEqual(runs, parts + 1);
          assert.deepStrictEqual(judged, {
            kind: "judged",
            responses: new Map(
              responses.map((response, index): readonly [string, Part] => [
                response,
                { kind: "whole", verdict: wrong[index] === true ? "wrong" : "right" },
              ]),
            ),
          });
        },
      );
    },
  );

  it("takes k + 1 runs for 200 parts each given its key at full credit, or each given 13 at none: each part told with every other response at the key", () => {
    const full = twoHundredParts("12", { earned: 200, kind: "full", maximum: 200 }, keyedTwelve);
    assert.strictEqual(full.runs, 201);
    assert.deepStrictEqual(full.judged, everyPartOf("right"));
    const none = twoHundredParts("13", { earned: 0, kind: "none", maximum: 200 }, keyedTwelve);
    assert.strictEqual(none.runs, 201);
    assert.deepStrictEqual(none.judged, everyPartOf("wrong"));
  });

  it("takes 3k + 1 runs for 200 parts each given 13 where SCORE forgives every value but NULL, whatever it reads together: the key, and for each part the key with it as given, then the key with every other NULL and it with them, in neither of which it earns less; every part unjudged, under the bound 3k + 2", () => {
    const byNull = twoHundredParts(
      "13",
      { earned: 200, kind: "full", maximum: 200 },
      forgivingNull,
    );
    assert.strictEqual(byNull.runs, 601);
    assert.isAtMost(byNull.runs, runBound(200, 0));
    assert.deepStrictEqual(byNull.judged, everyPartOf("unjudged"));
    const byPairs = twoHundredParts(
      "13",
      { earned: 200, kind: "full", maximum: 200 },
      forgivingPairs,
    );
    assert.strictEqual(byPairs.runs, 601);
    assert.isAtMost(byPairs.runs, runBound(200, 0));
    assert.deepStrictEqual(byPairs.judged, everyPartOf("unjudged"));
  });

  it("takes the same runs of an item's own processing, an attempt's 200 text entries keyed 12: 201 at full credit and 201 each given 13 at none, each part told in its first context; 601 each given 13 where SCORE forgives every value but NULL, whether a rule reads every two together or each reads a pair; never more than 3k + 2 (O(k) walks of rules of O(k), so O(k^2) a grade)", () => {
    const full = runsOfAttempt(twoHundredItems.keyed, "12");
    assert.strictEqual(full.credit?.kind, "full");
    assert.strictEqual(full.runs, 201);
    assert.deepStrictEqual(full.parts, everyPartOf("right"));
    const none = runsOfAttempt(twoHundredItems.keyed, "13");
    assert.strictEqual(none.credit?.kind, "none");
    assert.strictEqual(none.runs, 201);
    assert.deepStrictEqual(none.parts, everyPartOf("wrong"));
    const forgiven = runsOfAttempt(twoHundredItems.forgiven, "13");
    assert.strictEqual(forgiven.credit?.kind, "full");
    assert.strictEqual(forgiven.runs, 601);
    assert.isAtMost(forgiven.runs, runBound(200, 0));
    assert.deepStrictEqual(forgiven.parts, everyPartOf("unjudged"));
    const pairs = runsOfAttempt(twoHundredItems.pairs, "13");
    assert.strictEqual(pairs.credit?.kind, "full");
    assert.strictEqual(pairs.runs, 601);
    assert.isAtMost(pairs.runs, runBound(200, 0));
    assert.deepStrictEqual(pairs.parts, everyPartOf("unjudged"));
  });

  it.effect(
    "takes two runs for any bag: the key, and the key with the bag NULL where it is given its key's members (in its order, or in another the rules prove alike, as qti-match with the correct response does) or none, else with it as given",
    (ctx) => {
      const key = ["A", "A", "B"];
      const [declaration] = responseDeclarations(
        compiled(
          ownItemXml(
            "bag",
            `<qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="identifier"><qti-correct-response>${valuesXml(["A", "B"])}</qti-correct-response></qti-response-declaration>`,
            `<qti-choice-interaction response-identifier="RESPONSE" max-choices="0">${["A", "B", "C"].map((choice) => `<qti-simple-choice identifier="${choice}">${choice}</qti-simple-choice>`).join("")}</qti-choice-interaction>`,
            scoreWhereXml(matchXml("RESPONSE", `<qti-correct identifier="RESPONSE"/>`), 1),
            1,
            "",
            "",
          ),
        ),
      );
      const bagOf = (members: readonly string[]): Value =>
        members.length === 0
          ? nullOf({ base: "identifier", cardinality: "multiple" })
          : containerOfSingles(
              "multiple",
              "identifier",
              members.flatMap((member) => {
                const read = textValue("identifier", member);

                return read.kind === "single" ? [read] : [];
              }),
            );
      const sameBag = (members: readonly string[]): boolean =>
        members.toSorted().join(" ") === key.toSorted().join(" ");
      const bags = (length: number): readonly (readonly string[])[] =>
        length === 0
          ? [[]]
          : bags(length - 1).flatMap((bag) => ["A", "B", "C"].map((member) => [...bag, member]));

      return everyMember(
        ctx,
        {
          box: "a multiple identifier response whose correct response in force is A A B (as template processing may set it), given every sequence of none to four of A, B and C, each run earning the maximum where the response holds A A B in any order, else nothing",
          members: nonEmpty([0, 1, 2, 3, 4].flatMap((length) => bags(length))),
          oracle:
            "QTI's multiple cardinality is a bag (qti-match: the same members as many times each, in any order), so a bag of the key's members is proved alike to the key where the rules read it through qti-match alone (the proof a stand-in for the walk's): right, the key with it NULL earning less; none wrong there; any other bag wrong, the key with it as given earning less; one run of the key and one of the part, its only context every other response at the key",
          suite: "processing/parts/bag",
        },
        (members) => {
          let runs = 0;
          const isKey = sameBag(members);
          const judged = partsOf({
            alike: () => (value) =>
              value.kind === "multiple" &&
              value.base === "identifier" &&
              value.values.toSorted().join(" ") === key.toSorted().join(" "),
            credit: isKey
              ? { earned: 1, kind: "full", maximum: 1 }
              : { earned: 0, kind: "none", maximum: 1 },
            earns: (responsesRun): Earning => {
              runs += 1;
              const value = responsesRun.get("RESPONSE");
              const held =
                value?.kind === "multiple" && value.base === "identifier"
                  ? value.values.toSorted()
                  : [];

              return held.join(" ") === key.toSorted().join(" ")
                ? { kind: "maximum" }
                : { earned: 0, kind: "short" };
            },
            responses: [
              {
                correct: bagOf(key),
                declaration: declaration ?? assert.fail("a declaration"),
                given: bagOf(members),
              },
            ],
          });
          assert.strictEqual(runs, 2);
          assert.deepStrictEqual(judged, {
            kind: "judged",
            responses: new Map<string, Part>([
              ["RESPONSE", { kind: "whole", verdict: isKey ? "right" : "wrong" }],
            ]),
          });
        },
      );
    },
  );

  it.effect(
    "never takes more than 3k + 2p + 2 runs for k parts and ordered keys of p places, whatever the rules read together: where every run earns the maximum, no part matters in any context and both contexts are run, one fewer than the bound given another value, since the first key reading earns; given the key, each set of responses held NULL run once however many parts ask",
    (ctx) => {
      const sizes = (kind: string, least: number, most: number): readonly Bound[] =>
        Array.from({ length: most - least + 1 }, (_, index) => least + index).flatMap((parts) =>
          (["key", "wrong"] as const).map((given) => ({ given, kind, parts })),
        );

      return everyMember(
        ctx,
        {
          box: "two to eight text entries keyed 12 given 13 or each its key, and two to five orders keyed A B C given C B A or each its key, each scored by additive qti-match against base values, every run of the item's processing earning the maximum",
          members: nonEmpty([...sizes("text-entry", 2, 8), ...sizes("order", 2, 5)]),
          oracle:
            "the stated bound: at most 3k + 2p + 2 runs for k parts and ordered keys of p places; given another value, met but for its second key reading, 3k + 2p + 1: the key, and for each part its run as given in both contexts and the key with every other NULL, and each place's run in both; given the key, one run of the key as read and one for each set of responses held NULL however many parts ask (each one, each all but one, and all), and each place's two runs; every part and place unjudged, since none matters in any context",
          suite: "processing/parts/bound",
        },
        ({ given, kind: name, parts }) => {
          const kind = kindsByName.get(name) ?? assert.fail(name);
          const responses = responsesOf(parts);
          const declarations = responseDeclarations(
            compiled(itemXml(kind, "base-values", responses)),
          );
          let runs = 0;
          const judged = partsOf({
            alike: () => () => false,
            credit: { earned: parts, kind: "full", maximum: parts },
            earns: (): Earning => {
              runs += 1;

              return { kind: "maximum" };
            },
            responses: declarations.map((declaration) => ({
              correct: declaration.correct,
              declaration,
              given: valueOf(kind, declaration.identifier, given === "key" ? kind.key : kind.wrong),
            })),
          });
          const places = kind.cardinality === "ordered" ? parts * kind.key.length : 0;
          const heldSets = new Set(
            [
              ...responses.map((response) => [response]),
              ...responses.map((response) => responses.filter((other) => other !== response)),
              responses,
            ].map((held) => held.join(" ")),
          );
          const unjudgedPart: Part =
            kind.cardinality === "ordered"
              ? {
                  kind: "places",
                  places: kind.key.map((): Verdict => "unjudged"),
                  verdict: "unjudged",
                }
              : { kind: "whole", verdict: "unjudged" };
          assert.strictEqual(
            runs,
            given === "key" ? 1 + heldSets.size + 2 * places : runBound(parts, places) - 1,
          );
          assert.isAtMost(runs, runBound(parts, places));
          assert.deepStrictEqual(judged, {
            kind: "judged",
            responses: new Map(
              responses.map((response): readonly [string, Part] => [response, unjudgedPart]),
            ),
          });
        },
      );
    },
  );
});

/**
 * A drop-down's declaration, keyed its K, and its body, its K or its W (K2 or W2 for D2).
 *
 * @param response - The response.
 * @returns The declaration's and the body's text.
 */
const dropDownXml = (
  response: string,
): { readonly body: string; readonly declaration: string } => ({
  body: `<p><qti-inline-choice-interaction response-identifier="${response}"><qti-inline-choice identifier="K${response.slice(1)}">K</qti-inline-choice><qti-inline-choice identifier="W${response.slice(1)}">W</qti-inline-choice></qti-inline-choice-interaction></p>`,
  declaration: `<qti-response-declaration identifier="${response}" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>K${response.slice(1)}</qti-value></qti-correct-response></qti-response-declaration>`,
});

/**
 * The rules of an item beside drop-downs: those before the points, if any, R1's condition, and the
 * declarations of any outcomes they set but NORM, which is declared.
 */
interface BesideRules {
  readonly before: string;
  readonly condition: string;
  readonly outcomes?: string;
}

/**
 * An item of R1, as declared, beside drop-downs D2 and D3: a point where R1's condition holds, and
 * one where each drop-down is at its key, so 3 at most.
 *
 * @param identifier - The item's identifier.
 * @param declaration - R1's declaration's text.
 * @param body - R1's interaction's text.
 * @param processing - The rules before the points, if any, R1's condition and any outcomes.
 * @returns The item's text.
 */
const besideDropDownsXml = (
  identifier: string,
  declaration: string,
  body: string,
  processing: BesideRules,
): string => {
  const second = dropDownXml("D2");
  const third = dropDownXml("D3");

  return ownItemXml(
    identifier,
    declaration + second.declaration + third.declaration,
    body + second.body + third.body,
    `${processing.before}${addOneXml(processing.condition)}${addOneXml(matchXml("D2", `<qti-base-value base-type="identifier">K2</qti-base-value>`))}${addOneXml(matchXml("D3", `<qti-base-value base-type="identifier">K3</qti-base-value>`))}`,
    3,
    `<qti-outcome-declaration identifier="NORM" cardinality="single" base-type="string"/>${processing.outcomes ?? ""}`,
    "",
  );
};

/**
 * An item of R1 beside drop-downs D2 and D3 (`besideDropDownsXml`), compiled.
 *
 * @param identifier - The item's identifier.
 * @param declaration - R1's declaration's text.
 * @param body - R1's interaction's text.
 * @param processing - The rules before the points, if any, R1's condition and any outcomes.
 * @returns The item.
 */
const besideDropDowns = (
  identifier: string,
  declaration: string,
  body: string,
  processing: BesideRules,
): CompiledItem => compiled(besideDropDownsXml(identifier, declaration, body, processing));

/**
 * R1 given a value beside D2 at its key and D3 not, graded.
 *
 * @param item - The item.
 * @param given - R1's value.
 * @returns The credit and the parts, R1's, D2's and D3's.
 */
const besideKAndW = (
  item: CompiledItem,
  given: Value,
): { readonly credit: Credit | undefined; readonly parts: readonly Part[] | "unjudged" } =>
  gradedParts(
    item,
    [given, textValue("identifier", "K2"), textValue("identifier", "W3")],
    ["R1", "D2", "D3"],
  );

/**
 * Floats, as a multiple float value.
 *
 * @param members - The floats.
 * @returns The value.
 */
const floatsOf = (members: readonly number[]): Value =>
  containerOfSingles(
    "multiple",
    "float",
    members.map((member) => ({ base: "float", kind: "single", value: member }) as const),
  );

describe("a part given its key's value is right only where it is that value to every reader, and one normalised through outcomes is proved alike by its walk (edu-maintenance #3519, round 7)", () => {
  it("a float −0 against a key of 0 is not its key where the rules tell the sign: R1 a point where atan2(0, R1) is under 1, so −0 beside D2 at its key and D3 not is wrong (atan2 gives π), 0 right", () => {
    const signed = besideDropDowns(
      "signed-zero",
      `<qti-response-declaration identifier="R1" cardinality="single" base-type="float"><qti-correct-response><qti-value>0</qti-value></qti-correct-response></qti-response-declaration>`,
      `<p><qti-text-entry-interaction response-identifier="R1"/></p>`,
      {
        before: "",
        condition: `<qti-lt><qti-math-operator name="atan2"><qti-base-value base-type="float">0</qti-base-value><qti-variable identifier="R1"/></qti-math-operator><qti-base-value base-type="float">1</qti-base-value></qti-lt>`,
      },
    );
    assert.deepStrictEqual(besideKAndW(signed, single("float", -0)), {
      credit: { earned: 1, kind: "partial", maximum: 3 },
      parts: wholes(["wrong", "right", "wrong"]),
    });
    assert.deepStrictEqual(besideKAndW(signed, single("float", 0)), {
      credit: { earned: 2, kind: "partial", maximum: 3 },
      parts: wholes(["right", "right", "wrong"]),
    });
  });

  it("a bag of floats given its key's members in another order is not its key where the rules take their product exactly: R1 keyed 0.3, 0.2, 0.1, a point where the product is 0.006, so 0.1, 0.2, 0.3 (a product of 0.006000000000000001) is wrong, the key's order right", () => {
    const product = besideDropDowns(
      "float-product",
      `<qti-response-declaration identifier="R1" cardinality="multiple" base-type="float"><qti-correct-response><qti-value>0.3</qti-value><qti-value>0.2</qti-value><qti-value>0.1</qti-value></qti-correct-response></qti-response-declaration>`,
      `<qti-extended-text-interaction response-identifier="R1" max-strings="3"/>`,
      {
        before: "",
        condition: `<qti-equal tolerance-mode="exact"><qti-product><qti-variable identifier="R1"/></qti-product><qti-base-value base-type="float">0.006</qti-base-value></qti-equal>`,
      },
    );
    assert.deepStrictEqual(besideKAndW(product, floatsOf([0.1, 0.2, 0.3])), {
      credit: { earned: 1, kind: "partial", maximum: 3 },
      parts: wholes(["wrong", "right", "wrong"]),
    });
    assert.deepStrictEqual(besideKAndW(product, floatsOf([0.3, 0.2, 0.1])), {
      credit: { earned: 2, kind: "partial", maximum: 3 },
      parts: wholes(["right", "right", "wrong"]),
    });
  });

  it("a bag given its key's members in another order is not its key where the rules draw a member of it: R1 keyed A, B, a point where a random member of R1 is the one the key's run draws (the item whose key earns the maximum, the other refused), so B, A, the same draw landing on the other member, is wrong", () => {
    const drawnItem = (want: string): CompiledItem | undefined => {
      const item = compiledFrom(
        besideDropDownsXml(
          `drawn-member-${want}`,
          `<qti-response-declaration identifier="R1" cardinality="multiple" base-type="identifier"><qti-correct-response><qti-value>A</qti-value><qti-value>B</qti-value></qti-correct-response></qti-response-declaration>`,
          `<qti-choice-interaction response-identifier="R1" max-choices="2"><qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice></qti-choice-interaction>`,
          {
            before: "",
            condition: `<qti-match><qti-random><qti-variable identifier="R1"/></qti-random><qti-base-value base-type="identifier">${want}</qti-base-value></qti-match>`,
          },
        ),
      );

      return item.ok ? item.value : undefined;
    };
    const bagOf = (members: readonly string[]): Value =>
      containerOfSingles(
        "multiple",
        "identifier",
        members.flatMap((member) => {
          const read = textValue("identifier", member);

          return read.kind === "single" ? [read] : [];
        }),
      );
    const keyDrawn = ["A", "B"]
      .map((want) => drawnItem(want))
      .find(
        (item) =>
          item !== undefined &&
          gradedParts(
            item,
            [bagOf(["A", "B"]), textValue("identifier", "K2"), textValue("identifier", "K3")],
            ["R1", "D2", "D3"],
          ).credit?.kind === "full",
      );
    assert.deepStrictEqual(
      besideKAndW(keyDrawn ?? assert.fail("the key's draw"), bagOf(["B", "A"])),
      {
        credit: { earned: 1, kind: "partial", maximum: 3 },
        parts: wholes(["wrong", "right", "wrong"]),
      },
    );
  });

  it("a text normalised through an outcome before it is compared is proved alike by its walk, as the bank's items normalise: NORM set to R1, then to 13 where it matches the pattern \\s*13\\s*, a point where NORM is R1's correct response, so ' 13 ' beside D2 at its key and D3 not is right and 14 wrong; NORM read where SCORE's condition tests it", () => {
    const normalised = besideDropDowns(
      "normalised",
      textDeclarationXml("R1", "13", ""),
      textEntriesXml(["R1"]),
      {
        before: `<qti-set-outcome-value identifier="NORM"><qti-variable identifier="R1"/></qti-set-outcome-value><qti-response-condition><qti-response-if><qti-pattern-match pattern="\\s*13\\s*"><qti-variable identifier="NORM"/></qti-pattern-match><qti-set-outcome-value identifier="NORM"><qti-base-value base-type="string">13</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition>`,
        condition: `<qti-match><qti-variable identifier="NORM"/><qti-correct identifier="R1"/></qti-match>`,
      },
    );
    assert.deepStrictEqual(besideKAndW(normalised, textValue("string", " 13 ")), {
      credit: { earned: 2, kind: "partial", maximum: 3 },
      parts: wholes(["right", "right", "wrong"]),
    });
    assert.deepStrictEqual(besideKAndW(normalised, textValue("string", "14")), {
      credit: { earned: 1, kind: "partial", maximum: 3 },
      parts: wholes(["wrong", "right", "wrong"]),
    });
  });

  it("a place given its key's member is right by that member alone, though no value of its order is proved alike: RESPONSE keyed A B C a point a place, P its size, R2 an order keyed X Y Z a point where its P-th is Z (qti-index's n names P, kept of RESPONSE, on an expression that reads R2, so RESPONSE opaque), so A B D beside R2's key is wrong whole and at its third place, right at its first two (the key without either earns less)", () => {
    const placeXml = (place: number, member: string) =>
      addOneXml(
        `<qti-match><qti-index n="${String(place)}"><qti-variable identifier="RESPONSE"/></qti-index><qti-base-value base-type="identifier">${member}</qti-base-value></qti-match>`,
      );
    const sized = compiled(
      ownItemXml(
        "opaque-order",
        `<qti-response-declaration identifier="RESPONSE" cardinality="ordered" base-type="identifier"><qti-correct-response>${valuesXml(["A", "B", "C"])}</qti-correct-response></qti-response-declaration><qti-response-declaration identifier="R2" cardinality="ordered" base-type="identifier"><qti-correct-response>${valuesXml(["X", "Y", "Z"])}</qti-correct-response></qti-response-declaration>`,
        `${orderXml(["A", "B", "C", "D"])}<qti-order-interaction response-identifier="R2" min-choices="1">${["X", "Y", "Z"].map((choice) => `<qti-simple-choice identifier="${choice}">${choice}</qti-simple-choice>`).join("")}</qti-order-interaction>`,
        `<qti-set-outcome-value identifier="P"><qti-container-size><qti-variable identifier="RESPONSE"/></qti-container-size></qti-set-outcome-value>${placeXml(1, "A")}${placeXml(2, "B")}${placeXml(3, "C")}${addOneXml(`<qti-match><qti-index n="P"><qti-variable identifier="R2"/></qti-index><qti-base-value base-type="identifier">Z</qti-base-value></qti-match>`)}`,
        4,
        `<qti-outcome-declaration identifier="P" cardinality="single" base-type="integer"/>`,
        "",
      ),
    );
    const graded = gradedParts(
      sized,
      [orderOf(["A", "B", "D"]), orderOf(["X", "Y", "Z"])],
      ["RESPONSE", "R2"],
    );
    assert.deepStrictEqual(graded.credit, { earned: 3, kind: "partial", maximum: 4 });
    const [order, other] = graded.parts === "unjudged" ? assert.fail("judged") : graded.parts;
    assert.deepStrictEqual(
      order,
      { kind: "places", places: ["right", "right", "wrong"], verdict: "wrong" },
      "RESPONSE right at each place given the key's member, wrong at its third and whole",
    );
    assert.deepStrictEqual(
      other,
      { kind: "places", places: ["right", "right", "right"], verdict: "right" },
      "R2 at its key",
    );
  });
});

/**
 * A single of a base type, read from its text.
 *
 * @param base - The base type.
 * @param text - The text.
 * @returns The single.
 */
const singleRead = (base: BaseType, text: string): Value =>
  readSingle(base, text) ?? assert.fail(`${text} is no ${base}`);

/**
 * The shapes of the items grading's cost is measured over: `plain`, each response's outcomes set
 * from literals; `chain`, each set from the one before, the first from the response.
 */
type CostShape = "chain" | "plain";

/**
 * Every shape grading's cost is measured over.
 */
const costShapes: readonly CostShape[] = ["chain", "plain"];

/**
 * The sizes grading's cost is measured at, k text entries beside d outcomes each: 50 beside 50,
 * round 7's 40 s; 20 beside 100; 5 beside 200.
 */
const costSizes: readonly (readonly [number, number])[] = [
  [50, 50],
  [20, 100],
  [5, 200],
];

/**
 * An item of k text entries T0, T1, ..., each keyed ans and its identifier, and d string outcomes
 * of each set before a point where it matches its key case-blind: `plain`, each outcome a literal
 * and the point for the entry; `chain`, the first outcome the entry, each after the one before, and
 * the point for the last (as the bank's items normalise a response through outcomes).
 *
 * @param shape - The shape.
 * @param k - The text entries.
 * @param d - The outcomes of each.
 * @returns The entries and the item.
 */
const costItem = (
  shape: CostShape,
  k: number,
  d: number,
): { readonly entries: readonly string[]; readonly item: CompiledItem } => {
  const entries = Array.from({ length: k }, (_, index) => `T${String(index)}`);
  const depths = Array.from({ length: d }, (_, index) => index + 1);
  const outcome = (entry: string, depth: number): string => `N_${entry}_${String(depth)}`;
  const setsXml = (entry: string): string =>
    depths
      .map((depth) =>
        setXml(
          outcome(entry, depth),
          shape === "plain"
            ? `<qti-base-value base-type="string">q</qti-base-value>`
            : variableXml(depth === 1 ? entry : outcome(entry, depth - 1)),
        ),
      )
      .join("");
  const scoredXml = (entry: string): string =>
    addOneXml(
      `<qti-string-match case-sensitive="false">${variableXml(shape === "plain" ? entry : outcome(entry, d))}<qti-base-value base-type="string">ans${entry}</qti-base-value></qti-string-match>`,
    );

  return {
    entries,
    item: compiled(
      ownItemXml(
        `cost-${shape}-${String(k)}-${String(d)}`,
        entries.map((entry) => textDeclarationXml(entry, `ans${entry}`, "")).join(""),
        textEntriesXml(entries),
        entries.map((entry) => setsXml(entry) + scoredXml(entry)).join(""),
        k,
        entries
          .flatMap((entry) =>
            depths.map(
              (depth) =>
                `<qti-outcome-declaration identifier="${outcome(entry, depth)}" cardinality="single" base-type="string"/>`,
            ),
          )
          .join(""),
        "",
      ),
    ),
  };
};

/**
 * A point added to SCORE.
 */
const plusOneXml = setXml("SCORE", `<qti-sum>${variableXml("SCORE")}${floatXml(1)}</qti-sum>`);

/**
 * An item of R1, a text keyed a, beside drop-down D2: R1's rules, then a point where D2 is at its
 * key, so 2 at most.
 *
 * @param identifier - The item's identifier.
 * @param processing - R1's rules.
 * @param outcomes - The declarations of the outcomes they set.
 * @returns The item.
 */
const keyedBesideD2 = (identifier: string, processing: string, outcomes: string): CompiledItem => {
  const second = dropDownXml("D2");

  return compiled(
    ownItemXml(
      identifier,
      textDeclarationXml("R1", "a", "") + second.declaration,
      textEntriesXml(["R1"]) + second.body,
      `${processing}${addOneXml(matchXml("D2", `<qti-base-value base-type="identifier">K2</qti-base-value>`))}`,
      2,
      outcomes,
      "",
    ),
  );
};

/**
 * R1 given a text beside D2 at a choice, graded.
 *
 * @param item - The item.
 * @param given - R1's text.
 * @param choice - D2's choice.
 * @returns The credit and the parts, R1's and D2's.
 */
const besideD2 = (
  item: CompiledItem,
  given: string,
  choice: string,
): { readonly credit: Credit | undefined; readonly parts: readonly Part[] | "unjudged" } =>
  gradedParts(item, [textValue("string", given), textValue("identifier", choice)], ["R1", "D2"]);

describe("a part given its key's members the other way round, or read in a draw's bounds, is not its key; a walk decides no test of what a run changes, runs the fixed outcomes it needs, proves nothing where it fails, and costs a step a piece or set (edu-maintenance #3519, round 8)", () => {
  it("a pair given its key's members the other way round is not its key where an operator reads them in order: R1 a pair keyed x-1 y, a point where AlgebraicEquivalence holds it equivalent to x-y, so y x-1 (y·x − 1) beside D2 at its key and D3 not is wrong, x-1 y (x − 1·y) right", () => {
    const algebraic = besideDropDowns(
      "pair-order",
      `<qti-response-declaration identifier="R1" cardinality="single" base-type="pair"><qti-correct-response><qti-value>x-1 y</qti-value></qti-correct-response></qti-response-declaration>`,
      `<qti-associate-interaction response-identifier="R1" max-associations="1"><qti-simple-associable-choice identifier="x-1" match-max="1">x-1</qti-simple-associable-choice><qti-simple-associable-choice identifier="y" match-max="1">y</qti-simple-associable-choice></qti-associate-interaction>`,
      {
        before: "",
        condition: `<qti-custom-operator class="com.alpha-1edtech.AlgebraicEquivalence"><qti-variable identifier="R1"/><qti-base-value base-type="string">x-y</qti-base-value></qti-custom-operator>`,
      },
    );
    assert.deepStrictEqual(besideKAndW(algebraic, singleRead("pair", "y x-1")), {
      credit: { earned: 1, kind: "partial", maximum: 3 },
      parts: wholes(["wrong", "right", "wrong"]),
    });
    assert.deepStrictEqual(besideKAndW(algebraic, singleRead("pair", "x-1 y")), {
      credit: { earned: 2, kind: "partial", maximum: 3 },
      parts: wholes(["right", "right", "wrong"]),
    });
  });

  it("a response read in a draw's bounds is right only at its key, though a piece reads it too: R1 an integer keyed 5, SCORE 0 where it is NULL, a point where a draw from R1 to R1 is 5, so 3 beside D2 at its key and D3 not is wrong, 5 right", () => {
    const bounded = besideDropDowns(
      "drawn-bounds",
      `<qti-response-declaration identifier="R1" cardinality="single" base-type="integer"><qti-correct-response><qti-value>5</qti-value></qti-correct-response></qti-response-declaration>`,
      textEntriesXml(["R1"]),
      {
        before: `<qti-response-condition><qti-response-if><qti-is-null>${variableXml("R1")}</qti-is-null>${setXml("SCORE", floatXml(0))}</qti-response-if></qti-response-condition>`,
        condition: `<qti-match><qti-random-integer min="R1" max="R1"/><qti-base-value base-type="integer">5</qti-base-value></qti-match>`,
      },
    );
    assert.deepStrictEqual(besideKAndW(bounded, single("integer", 3n)), {
      credit: { earned: 1, kind: "partial", maximum: 3 },
      parts: wholes(["wrong", "right", "wrong"]),
    });
    assert.deepStrictEqual(besideKAndW(bounded, single("integer", 5n)), {
      credit: { earned: 2, kind: "partial", maximum: 3 },
      parts: wholes(["right", "right", "wrong"]),
    });
  });

  it("a test that reads SCORE besides the response is no test its walk decides, as SCORE before it is no start's: R1 keyed a, D2 a point at its key, then a point where R1 matches a case-blind, SCORE is at least 1 and R1 is a, so A beside D2 at its key earns 1 of 2 and is wrong (its walk reads the inner match, which tells A from a), D2 right", () => {
    const gated = compiled(
      ownItemXml(
        "score-gated",
        textDeclarationXml("R1", "a", "") + dropDownXml("D2").declaration,
        textEntriesXml(["R1"]) + dropDownXml("D2").body,
        `${addOneXml(matchXml("D2", `<qti-base-value base-type="identifier">K2</qti-base-value>`))}<qti-response-condition><qti-response-if><qti-and><qti-string-match case-sensitive="false">${variableXml("R1")}<qti-base-value base-type="string">a</qti-base-value></qti-string-match><qti-gte>${variableXml("SCORE")}${floatXml(1)}</qti-gte></qti-and>${addOneXml(matchTextXml("R1", "a"))}</qti-response-if></qti-response-condition>`,
        2,
        "",
        "",
      ),
    );
    assert.deepStrictEqual(
      gradedParts(gated, [textValue("string", "A"), textValue("identifier", "K2")], ["R1", "D2"]),
      { credit: { earned: 1, kind: "partial", maximum: 2 }, parts: wholes(["wrong", "right"]) },
    );
  });

  it("a fixed outcome a piece reads is set in the walk as in the run, under the guards its walk decides: G set true, FB set to b where G holds, a point where R1 matches FB case-blind, so B beside D2 at its key and D3 not is right (alike to b), c wrong (FB NULL would hold it alike)", () => {
    const fed = besideDropDowns(
      "fixed-feedback",
      textDeclarationXml("R1", "b", ""),
      textEntriesXml(["R1"]),
      {
        before: `${setXml("G", `<qti-base-value base-type="boolean">true</qti-base-value>`)}<qti-response-condition><qti-response-if>${variableXml("G")}${setXml("FB", `<qti-base-value base-type="string">b</qti-base-value>`)}</qti-response-if></qti-response-condition>`,
        condition: `<qti-string-match case-sensitive="false">${variableXml("R1")}${variableXml("FB")}</qti-string-match>`,
        outcomes: `<qti-outcome-declaration identifier="G" cardinality="single" base-type="boolean"/><qti-outcome-declaration identifier="FB" cardinality="single" base-type="string"/>`,
      },
    );
    assert.deepStrictEqual(besideKAndW(fed, textValue("string", "B")), {
      credit: { earned: 2, kind: "partial", maximum: 3 },
      parts: wholes(["right", "right", "wrong"]),
    });
    assert.deepStrictEqual(besideKAndW(fed, textValue("string", "c")), {
      credit: { earned: 1, kind: "partial", maximum: 3 },
      parts: wholes(["wrong", "right", "wrong"]),
    });
  });

  it("a walk that fails proves nothing: R1 keyed b, a point where it matches b case-blind, after a rule no run here takes (D2 at W2) adding to SCORE the size of R1 repeated 1,000,001 times, past the computation bound, so B beside D2 at its key and D3 not earns 2 of 3 and is unjudged (its walk fails at the repeat, and no context tells it short), b right", () => {
    const failing = besideDropDowns(
      "failing-walk",
      textDeclarationXml("R1", "b", ""),
      textEntriesXml(["R1"]),
      {
        before: `<qti-response-condition><qti-response-if>${matchXml("D2", `<qti-base-value base-type="identifier">W2</qti-base-value>`)}${setXml("SCORE", `<qti-sum>${variableXml("SCORE")}<qti-container-size><qti-repeat number-repeats="1000001">${variableXml("R1")}</qti-repeat></qti-container-size></qti-sum>`)}</qti-response-if></qti-response-condition>`,
        condition: `<qti-string-match case-sensitive="false">${variableXml("R1")}<qti-base-value base-type="string">b</qti-base-value></qti-string-match>`,
      },
    );
    assert.deepStrictEqual(besideKAndW(failing, textValue("string", "B")), {
      credit: { earned: 2, kind: "partial", maximum: 3 },
      parts: wholes(["unjudged", "right", "wrong"]),
    });
    assert.deepStrictEqual(besideKAndW(failing, textValue("string", "b")), {
      credit: { earned: 2, kind: "partial", maximum: 3 },
      parts: wholes(["right", "right", "wrong"]),
    });
  });

  it("a fixed outcome only a test its walk decides reads is set in the walk as in the run: F set to 1 (0 by default), then a point where F is 1 and R1 is its correct response, or where F is not 1, and D2 a point at its key, so x is wrong beside D2 at W2 or K2 (its walk takes F's set, so the branch whose match tells x from a), a right", () => {
    const decided = keyedBesideD2(
      "fixed-test",
      `${setXml("F", floatXml(1))}<qti-response-condition><qti-response-if><qti-equal tolerance-mode="exact">${variableXml("F")}${floatXml(1)}</qti-equal>${addOneXml(matchXml("R1", `<qti-correct identifier="R1"/>`))}</qti-response-if><qti-response-else>${plusOneXml}</qti-response-else></qti-response-condition>`,
      `<qti-outcome-declaration identifier="F" cardinality="single" base-type="float"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>`,
    );
    assert.deepStrictEqual(besideD2(decided, "x", "W2"), {
      credit: { earned: 0, kind: "none", maximum: 2 },
      parts: wholes(["wrong", "wrong"]),
    });
    assert.deepStrictEqual(besideD2(decided, "x", "K2"), {
      credit: { earned: 1, kind: "partial", maximum: 2 },
      parts: wholes(["wrong", "right"]),
    });
    assert.deepStrictEqual(besideD2(decided, "a", "W2"), {
      credit: { earned: 1, kind: "partial", maximum: 2 },
      parts: wholes(["right", "wrong"]),
    });
  });

  it("a fixed outcome only the set of one kept of the response reads is set in the walk as in the run: K set to a (z by default), O set to whether R1 matches K, a point where O holds, and D2 a point at its key, so x is wrong beside D2 at W2 or K2 (its walk takes K's set, so O tells x from a), a right", () => {
    const kept = keyedBesideD2(
      "fixed-kept",
      `${setXml("K", `<qti-base-value base-type="string">a</qti-base-value>`)}${setXml("O", `<qti-match>${variableXml("R1")}${variableXml("K")}</qti-match>`)}${addOneXml(variableXml("O"))}`,
      `<qti-outcome-declaration identifier="K" cardinality="single" base-type="string"><qti-default-value><qti-value>z</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="O" cardinality="single" base-type="boolean"><qti-default-value><qti-value>false</qti-value></qti-default-value></qti-outcome-declaration>`,
    );
    assert.deepStrictEqual(besideD2(kept, "x", "W2"), {
      credit: { earned: 0, kind: "none", maximum: 2 },
      parts: wholes(["wrong", "wrong"]),
    });
    assert.deepStrictEqual(besideD2(kept, "x", "K2"), {
      credit: { earned: 1, kind: "partial", maximum: 2 },
      parts: wholes(["wrong", "right"]),
    });
    assert.deepStrictEqual(besideD2(kept, "a", "W2"), {
      credit: { earned: 1, kind: "partial", maximum: 2 },
      parts: wholes(["right", "wrong"]),
    });
  });

  it.effect(
    "walks each response a step a piece it reads or set it runs, and runs the item's processing k + 1 times however long the walks: an entry beside d outcomes set from literals walks one look and runs none (it reads none); one chained through d runs the d and looks once; 50 entries beside 50 outcomes of either kind, 20 beside 100 and 5 beside 200, each given its key upper-cased, every part right, each case inside the search's hang guard (round 7's settling took 40 s for 50 beside 50)",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "k text entries, each keyed its own text and beside d string outcomes set before a point where it matches its key case-blind, the outcomes set from literals or chained from the entry, k beside d 50 beside 50, 20 beside 100 or 5 beside 200, each entry given its key upper-cased",
          members: nonEmpty(
            costShapes.flatMap((shape) => costSizes.map(([k, d]) => ({ d, k, shape }))),
          ),
          oracle:
            "the stated cost: a walk of one look for an entry beside literals, of d runs and one look for one chained through d; k + 1 runs of the item's processing for k parts, the key's and one a part (the key with it NULL), each part right (alike to its key, and it matters)",
          suite: "processing/parts/walk-cost",
        },
        ({ d, k, shape }) => {
          const { entries, item } = costItem(shape, k, d);
          const graded = runsOfGrade(
            item,
            new Map(entries.map((entry) => [entry, textValue("string", `ANS${entry}`)])),
          );
          assert.deepStrictEqual(graded, {
            credit: { earned: k, kind: "full", maximum: k },
            parts: {
              kind: "judged",
              responses: new Map(
                entries.map((entry): readonly [string, Part] => [
                  entry,
                  { kind: "whole", verdict: "right" },
                ]),
              ),
            },
            runs: k + 1,
          });
          const { walks } = ownReadsOf(item.responseProcessing);
          for (const entry of entries) {
            const steps = walks.get(entry);
            assert.deepStrictEqual(
              steps === undefined || steps === "opaque"
                ? steps
                : steps.map((step): string => step.kind),
              shape === "plain" ? ["look"] : [...Array.from({ length: d }, () => "run"), "look"],
              `${entry}'s walk`,
            );
          }
        },
      ),
  );
});
