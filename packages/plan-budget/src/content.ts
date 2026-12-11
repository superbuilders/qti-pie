/**
 * The content a composition's student actions are measured over where its installation holds none
 * of its own: one package of twenty choice items, each with its own match-correct response
 * processing, and two tests over them, `std.xml` (nonlinear, simultaneous) and `rate.xml` (linear,
 * individual, the rate test's shape). It is AlphaTest's commonest shape, and small enough to
 * publish in seconds through any composition's own publish path; content is not the population's
 * axis, the children are. Beside them, `drill.xml`: a FastMath drill's shape, one linear,
 * individual part whose one section shuffles 210 items of the same kind (QTI 3.0.1 §5.98.1), each
 * sitting presenting them in a draw of its own; and two tests of two parts over the same twenty
 * items, the first ten in the first part and the rest in the second, each part one invisible
 * section: `parts.xml`, both parts linear and individual under the session control a Grades 6-8
 * gate form writes on each part (one attempt, no review, may skip), and `parts-sim.xml`, its first
 * part nonlinear and simultaneous, its second linear and individual.
 *
 * @module
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Array as Arr } from "effect";

/**
 * QTI 3.0.1's assessment namespace.
 */
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * How many items the package holds: a test's length, as AlphaTest's shorter tests run.
 *
 * @limitKind provisional
 * @owner the planning budget's measured content (#plan-budget/content.ts)
 * @unit items per test
 * @scope the one package every measured composition publishes where it holds no content of its own
 * @guards a test so short that an action over its members (a submit's every member) costs nothing
 * @measure the member counts of AlphaTest's tests in metis's converted corpus, and take their median
 * @origin PERF-COMMIT's package, 2026-11-22, with no evidence
 * @recorded 2026-11-23
 */
const itemCount = 20;

/**
 * The package's label: its manifest's identifier and its folder's prefix. Its name is its content's
 * digest, which the store computes (`packageNameOf` of `@qti-pie/pantry/import/extract.ts`).
 */
export const choiceLabel = "plan-budget";

/**
 * The package's items' identifiers, in their order in both tests.
 */
export const choiceItems: readonly string[] = Array.from(
  { length: itemCount },
  (_, k) => `q${String(k + 1).padStart(2, "0")}`,
);

/**
 * How many items the drill shuffles: a FastMath form's facts, whose sitting draws an order of its
 * own at its take, so the take's ranks and places grow with it.
 *
 * @limitKind provisional
 * @owner the planning budget's measured content (#plan-budget/content.ts)
 * @unit items per test
 * @scope the drill every measured composition publishes beside the choice tests
 * @guards a drill so short that the take's ranks and places, and the reads of its order, cost nothing
 * @measure the member counts of the converted FastMath forms (the rate-paced forms), and take the largest
 * @origin the shuffle's first review, 2026-11-25: "a 210-member form", with no count of the corpus
 * @recorded 2026-11-25
 */
const drillCount = 210;

/**
 * The drill's items' identifiers, in its document's order.
 */
export const drillItems: readonly string[] = Array.from(
  { length: drillCount },
  (_, k) => `d${String(k + 1).padStart(3, "0")}`,
);

/**
 * The drill's path.
 */
export const drillTest = "drill.xml";

/**
 * The nonlinear, simultaneous test's path.
 */
export const stdTest = "std.xml";

/**
 * The linear, individual test's path.
 */
export const rateTest = "rate.xml";

/**
 * The two-part test's path: both parts linear and individual.
 */
export const partsTest = "parts.xml";

/**
 * The two-part test's path whose first part is nonlinear and simultaneous, its second linear and
 * individual.
 */
export const partsSimTest = "parts-sim.xml";

/**
 * The identifier of a one-part test's part, which its end names.
 */
export const onePartId = "P";

/**
 * The identifiers of a two-part test's parts, in its document's order.
 */
export const partIds = ["P1", "P2"] as const;

/**
 * How many of the twenty items a two-part test's first part holds; the second holds the rest.
 */
const firstPartCount = 10;

/**
 * The items of a two-part test's first part and of its second, in its document's order.
 */
export const partItems: readonly [readonly string[], readonly string[]] = [
  choiceItems.slice(0, firstPartCount),
  choiceItems.slice(firstPartCount),
];

/**
 * The session control a gate form writes on each part: one attempt, no review, no feedback, no
 * solution, no comment, may skip, no validation.
 */
const gateControl =
  '<qti-item-session-control max-attempts="1" show-feedback="false" allow-review="false" show-solution="false" allow-comment="false" allow-skipping="true" validate-responses="false"/>';

/**
 * An item's path in the package.
 *
 * @param item - Its identifier.
 * @returns Its path.
 */
export const itemPathOf = (item: string): string => `items/${item}.xml`;

/**
 * Each choice item's successor in both tests: every item but the last, paired with the one after
 * it.
 */
const successors: ReadonlyMap<string, string> = new Map(Arr.zip(choiceItems, choiceItems.slice(1)));

/**
 * The item after `item` in both tests, as an answer's `next` names it (the ledger's
 * `NextMember`): `next`, the one after it, or `last`, after the last item and for an item neither
 * test holds.
 *
 * @param item - The item.
 * @returns The one after it, or `last`.
 */
export const nextOf = (
  item: string,
): { readonly kind: "next"; readonly item: string } | { readonly kind: "last" } => {
  const following = successors.get(item);

  return following === undefined ? { kind: "last" } : { item: following, kind: "next" };
};

/**
 * An item's document: one choice of three, C correct, its SCORE set by its own match-correct
 * processing.
 *
 * @param id - Its identifier.
 * @returns Its XML.
 */
const itemXml = (id: string) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${id}" title="${id}" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>C</qti-value></qti-correct-response></qti-response-declaration>
<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>
<qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>1</qti-value></qti-default-value></qti-outcome-declaration>
<qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-prompt>${id}: which is even?</qti-prompt><qti-simple-choice identifier="A">7</qti-simple-choice><qti-simple-choice identifier="B">9</qti-simple-choice><qti-simple-choice identifier="C">10</qti-simple-choice></qti-choice-interaction></qti-item-body>
<qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing>
</qti-assessment-item>`;

/**
 * A test's document over `items`, in one section, which `ordering` heads: its SCORE and MAXSCORE
 * the sums of its items'.
 *
 * @param id - Its identifier.
 * @param navigation - Its part's navigation mode.
 * @param submission - Its part's submission mode.
 * @param items - Its items, in its document's order.
 * @param ordering - Its section's `qti-ordering`, or nothing.
 * @returns Its XML.
 */
const testXml = (
  id: string,
  navigation: string,
  submission: string,
  items: readonly string[],
  ordering: string,
) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${id}" title="${id}"><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"/><qti-test-part identifier="${onePartId}" navigation-mode="${navigation}" submission-mode="${submission}"><qti-assessment-section identifier="S" title="S" visible="true">${ordering}${items.map((q) => `<qti-assessment-item-ref identifier="${q}" href="${itemPathOf(q)}"/>`).join("")}</qti-assessment-section></qti-test-part><qti-outcome-processing><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-test-variables variable-identifier="SCORE"/></qti-sum></qti-set-outcome-value><qti-set-outcome-value identifier="MAXSCORE"><qti-sum><qti-test-variables variable-identifier="MAXSCORE"/></qti-sum></qti-set-outcome-value></qti-outcome-processing>
</qti-assessment-test>`;

/**
 * One part of a two-part test: its modes, the gate control, and one invisible section of its items.
 *
 * @param id - The test's identifier, its sections' title.
 * @param part - The part's identifier.
 * @param section - The section's identifier.
 * @param modes - The part's navigation and submission modes.
 * @param items - The part's items, in its document's order.
 * @returns Its XML.
 */
const partXml = (
  id: string,
  part: string,
  section: string,
  [navigation, submission]: readonly [string, string],
  items: readonly string[],
) =>
  `<qti-test-part identifier="${part}" navigation-mode="${navigation}" submission-mode="${submission}">${gateControl}<qti-assessment-section identifier="${section}" title="${id}" visible="false">${items.map((q) => `<qti-assessment-item-ref identifier="${q}" href="${itemPathOf(q)}"/>`).join("")}</qti-assessment-section></qti-test-part>`;

/**
 * A two-part test's document: its first part of the modes given, its second linear and individual,
 * each a part of its own items ({@link partItems}); its SCORE and MAXSCORE the sums of every
 * item's, across both parts.
 *
 * @param id - Its identifier.
 * @param first - Its first part's navigation and submission modes.
 * @returns Its XML.
 */
const twoPartXml = (id: string, first: readonly [string, string]) => {
  const [firstPart, secondPart] = partIds;
  const [firstItems, secondItems] = partItems;

  return `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${id}" title="${id}"><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"/>${partXml(id, firstPart, "S1", first, firstItems)}${partXml(id, secondPart, "S2", ["linear", "individual"], secondItems)}<qti-outcome-processing><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-test-variables variable-identifier="SCORE"/></qti-sum></qti-set-outcome-value><qti-set-outcome-value identifier="MAXSCORE"><qti-sum><qti-test-variables variable-identifier="MAXSCORE"/></qti-sum></qti-set-outcome-value></qti-outcome-processing>
</qti-assessment-test>`;
};

/**
 * A test resource's dependencies: one on each of its items.
 *
 * @param items - Its items.
 * @returns Their dependency elements.
 */
const dependenciesOf = (items: readonly string[]) =>
  items.map((q) => `<dependency identifierref="${q}"/>`).join("");

/**
 * The package's manifest: the choice tests, each depending on every choice item, the drill on every
 * drill item, and the items.
 */
const manifest = () => {
  const tests = (
    [
      ["std", stdTest, choiceItems],
      ["rate", rateTest, choiceItems],
      ["parts", partsTest, choiceItems],
      ["parts-sim", partsSimTest, choiceItems],
      ["drill", drillTest, drillItems],
    ] as const
  )
    .map(
      ([id, href, items]) =>
        `<resource identifier="${id}" type="imsqti_test_xmlv3p0" href="${href}"><file href="${href}"/>${dependenciesOf(items)}</resource>`,
    )
    .join("");
  const resources = [...choiceItems, ...drillItems]
    .map(
      (q) =>
        `<resource identifier="${q}" type="imsqti_item_xmlv3p0" href="${itemPathOf(q)}"><file href="${itemPathOf(q)}"/></resource>`,
    )
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${choiceLabel}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources>${tests}${resources}</resources></manifest>`;
};

/**
 * The package's files, written into `dir`, which pantry's `readPackage` then reads as any package
 * folder.
 *
 * @param dir - An empty folder.
 */
export const writeChoicePackage = (dir: string): void => {
  mkdirSync(path.join(dir, "items"), { recursive: true });
  writeFileSync(path.join(dir, "imsmanifest.xml"), manifest());
  writeFileSync(
    path.join(dir, stdTest),
    testXml("std", "nonlinear", "simultaneous", choiceItems, ""),
  );
  writeFileSync(path.join(dir, rateTest), testXml("rate", "linear", "individual", choiceItems, ""));
  writeFileSync(path.join(dir, partsTest), twoPartXml("parts", ["linear", "individual"]));
  writeFileSync(
    path.join(dir, partsSimTest),
    twoPartXml("parts-sim", ["nonlinear", "simultaneous"]),
  );
  writeFileSync(
    path.join(dir, drillTest),
    testXml("drill", "linear", "individual", drillItems, '<qti-ordering shuffle="true"/>'),
  );

  for (const q of [...choiceItems, ...drillItems]) {
    writeFileSync(path.join(dir, itemPathOf(q)), itemXml(q));
  }
};
