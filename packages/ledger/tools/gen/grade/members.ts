import type { Fragments } from "#tools/gen/grade/fragments.ts";
import {
  arrows,
  byCodeUnits,
  count,
  indexOf,
  lastIndexBefore,
  matchesOf,
  must,
  readerOf,
  replaceAll,
  replaceFirst,
} from "#tools/gen/grade/text.ts";
import { walkedTest } from "#tools/gen/grade/walk.ts";

/**
 * The members stage of grade.ts: the test run's readers, `testTreeOf` and
 * `memberValuesOf` (P4-TEST's spec), appended to the base stage. The member values' doc readers
 * are attemptArgumentsOf's own snapshot readers, read out of the base stage's text and kept rule
 * by rule: a rule over a session's template values (ItemSessionValue*) or the previous attempt's
 * status is dropped, and a single is read through its value in force over the latest attempt's
 * session alone (`valuesInForceOf`, SnapshotSingle's heading). That definition is
 * `#ledger/assertion-views.ts`'s `valuesInForceOf`, whose text this stage writes into grade.ts over
 * the Delivery level: a grizzle query is written over one level, and grade.ts's builders hold the
 * Delivery level alone.
 */

/**
 * Each value argument of the test run, with attemptArgumentsOf's reader, its doc relation and the
 * local memberValuesOf reads it as (a record's apart from `fields`, the level's relations).
 */
const READERS = [
  { doc: "doc_singles", key: "singles", local: "singles", name: "singlesOf" },
  { doc: "doc_multiples", key: "multiples", local: "multiples", name: "multiplesOf" },
  { doc: "doc_ordereds", key: "ordereds", local: "ordereds", name: "orderedsOf" },
  { doc: "doc_fields", key: "fields", local: "records", name: "recordsOf" },
] as const;

/**
 * A rule over the attempt's snapshot: none over the session's template values, the previous
 * attempt's status or the attempt's ordinal (numAttempts, which the test run states itself).
 *
 * @param rule The rule's text.
 * @returns Whether the member values keep it.
 */
const kept = (rule: string): boolean =>
  ["ItemSessionValue", "boundPrevious", "boundOrdinals"].every((name) => !rule.includes(name));

/**
 * The rule with a single's snapshot read as its value in force, over the latest attempt's item
 * session alone (`latestSession`): the in-force query bound to it, matched in SnapshotSingle's
 * place.
 *
 * @param rule The rule's text.
 * @returns The rule over the values in force.
 */
const inForce = (rule: string): string => {
  const reads = count(rule, "fields.SnapshotSingle,");
  if (reads === 0) {
    return rule;
  }

  must(reads === 2, `a single's rule reads SnapshotSingle once: ${rule}`);

  const read = 'v(fields.SnapshotSingle, "value")';
  must(count(rule, read) === 1, `the single's read: ${rule}`);

  const statement = lastIndexBefore(rule, "const {", indexOf(rule, read));
  must(statement !== -1, `the single's destructuring: ${rule}`);

  const bound = "const inForce = valuesInForce.Single.bind({ sessions: latestSession });\n";

  return replaceFirst(
    replaceFirst(
      `${rule.slice(0, statement)}${bound}${rule.slice(statement)}`,
      read,
      'v(inForce, "value")',
    ),
    ".match(fields.SnapshotSingle, {",
    ".match(inForce, {",
  );
};

/**
 * Grade.ts's copy of `#ledger/assertion-views.ts`'s `valuesInForceOf`, over the Delivery level: its
 * text whole, written over `delivery`, the level grade.ts's builders hold.
 *
 * @param views The text of `#ledger/assertion-views.ts`.
 * @returns The copy's text.
 */
const valuesInForceText = (views: string): string => {
  const head = "export const valuesInForceOf = (ledger: LedgerLevel) => {\n";
  const start = indexOf(views, head);
  const end = indexOf(views, "\n};\n", start) + "\n};\n".length;
  const body = views.slice(start + head.length, end);
  const level = /\}\s*=\s*ledger\.relations;/gu;
  must(matchesOf(body, level).length === 1, "valuesInForceOf's one read of its level");

  const written = replaceAll(
    body.replaceAll(level, "} = delivery.relations;"),
    "query(ledger)",
    "query(delivery)",
  );
  must(
    !/\bledger\b/u.test(written.replaceAll(/\/\*\*[\s\S]*?\*\//gu, "")),
    "no other read of the level",
  );

  return `/**
 * The values in force of the item sessions \`sessions\` names, each over that relation parameter
 * alone: \`#ledger/assertion-views.ts\`'s \`valuesInForceOf\`, its text as the members stage reads it,
 * written over the Delivery level, since a grizzle query is written over one level and grade.ts's
 * builders hold the Delivery level alone.
 */
const valuesInForceOf = (delivery: DeliveryLevel) => {
${written}
`;
};

/**
 * The rule giving a processed latest attempt's completion status, a single identifier cell, its
 * token's (`CompletionStatusToken`).
 */
const STATUS = `(r) => {
        const attempt = boundLatest;
        const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
        const { completionStatus } = v(fields.ProcessedAttempt, "latestStatus");
        const { token } = v(fields.CompletionStatusToken, "latestToken");

        return r
          .match(attempt, { at, child, n, package: pkg, path, stage })
          .match(fields.ProcessedAttempt, { at, child, completionStatus, n, package: pkg, path })
          .match(fields.CompletionStatusToken, { status: completionStatus, token })
          .find({
            child,
            holds: Type.literal(DocGiven.fields.holds, "value"),
            identifier: Type.literal(DocGiven.fields.identifier, "completionStatus"),
            package: pkg,
            path,
            stage,
            value: QtiValue.make("identifier", { value: token }),
          });
      }`;

/**
 * The grading module's import's line the test tree's variable kinds' heading (`DocVarKind`) is
 * added after, which the formatting that settles each stage sorts into place.
 */
const GRADING_ANCHOR = "  DocReply,\n";

/**
 * The members stage: testTreeOf and memberValuesOf appended to the base stage's formatted text.
 *
 * @param src The base stage's text, formatted.
 * @param fragment The generator's fragments.
 * @param views The text of `#ledger/assertion-views.ts`, whose `valuesInForceOf` the stage copies.
 * @returns The stage's text.
 */
export const membersStage = (src: string, fragment: Fragments, views: string): string => {
  const start = indexOf(src, "export const attemptArgumentsOf = ");
  const block = src.slice(start, indexOf(src, "\nexport const gradeAttemptOf = ", start));
  const readers = READERS.map(({ doc, key, local, name }) => {
    const rules = [
      ...arrows(readerOf(block, `  const ${name} = (_session: GradedSession) =>\n`))
        .filter(kept)
        .map((rule) => replaceAll(inForce(rule), "boundGradable", "boundLatest")),
      ...(key === "singles" ? [STATUS] : []),
    ];
    must(rules.length > 0, `${name}'s kept rules`);

    return `
  /**
   * The attempt's values that cross as \`${doc}\` rows.
   */
  const ${local} = query(delivery)${rules.map((rule) => `\n    .rule(${rule})`).join("")};\n`;
  });
  const entries = [
    ["vars", "vars"],
    ...READERS.map(({ key, local }) => [key, local] as const),
  ].toSorted(([a], [b]) => byCodeUnits(a, b));
  const ret = entries.map(([key, local]) => (key === local ? key : `${key}: ${local}`)).join(", ");
  const builders = indexOf(src, "export const gradeArgumentsOf = ");
  const doc = lastIndexBefore(src, "/**", builders);
  must(doc !== -1, "gradeArgumentsOf's doc comment");

  const withViews = `${src.slice(0, doc)}${valuesInForceText(views)}\n${src.slice(doc)}`;

  const out = `${withViews.replace(/\n+$/u, "")}\n${walkedTest(fragment("members/test-tree-and-member-values"))}${readers.join("")}\n  return { ${ret} } as const;\n};\n`;
  must(count(out, GRADING_ANCHOR) === 1, "the grading module's one import of DocReply");

  return replaceFirst(out, GRADING_ANCHOR, `${GRADING_ANCHOR}  DocVarKind,\n`);
};
