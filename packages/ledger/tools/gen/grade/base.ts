import type { Fragments } from "#tools/gen/grade/fragments.ts";
import {
  byCodeUnits,
  capitalized,
  count,
  endOf,
  groupOf,
  indexOf,
  indented,
  lastIndexBefore,
  lastIndexOf,
  matchesOf,
  matchOf,
  must,
  replaceAll,
} from "#tools/gen/grade/text.ts";
import { walked, withWalkBinds, withWalkReturns } from "#tools/gen/grade/walk.ts";

/**
 * The base stage of grade.ts: the item's grading statement over the ledger's values, one block
 * per cardinality, each value a cell (`QtiValue`) whatever its base type, from the one table of
 * the machine's value headings below.
 */

/**
 * A cardinality the ledger holds a value of, by its relations' name: `Snapshot<Cardinality>`,
 * `ItemSessionValue<Cardinality>`, `Start<Cardinality>`; a record's is `Record`.
 */
type Cardinality = "Single" | "Multiple" | "Ordered" | "Record";

/**
 * One of the machine's value headings (grading.ts's `Doc*`), each fed by the ledger's relations of
 * one cardinality: its argument, its reader (`<reader>Of`, named apart from `fields`, the level's
 * relations every builder holds), the cardinality, and the columns a relation's row and the
 * heading's hold past its key, its variable and its value.
 */
interface ValueHead {
  readonly cardinality: Cardinality;
  readonly columns: string;
  readonly head: string;
  readonly reader: string;
}

/**
 * The machine's value headings, in the order their readers are written: a single, a multiple's
 * distinct values with their counts, an ordered value's at their places, and a record's fields.
 */
export const VALUE_HEADS: readonly ValueHead[] = [
  { cardinality: "Single", columns: "", head: "singles", reader: "singles" },
  {
    cardinality: "Multiple",
    columns: ", count",
    head: "multiples",
    reader: "multiples",
  },
  {
    cardinality: "Ordered",
    columns: ", place",
    head: "ordereds",
    reader: "ordereds",
  },
  {
    cardinality: "Record",
    columns: ", field",
    head: "fields",
    reader: "records",
  },
];

/**
 * The machine's value headings' arguments, in the order their readers are written.
 */
export const DOC_HEADS = VALUE_HEADS.map(({ head }) => head);

/**
 * A value heading, by its argument.
 *
 * @param head The argument.
 * @returns Its heading.
 */
export const valueHead = (head: string): ValueHead => {
  const found = VALUE_HEADS.find((each) => each.head === head);
  must(found !== undefined, `a value heading ${head}`);

  return found;
};

/**
 * What a session value of each kind is held as, in the order their rules are written.
 */
const HOLDS = [
  ["template", "value"],
  ["correct", "correct"],
  ["default", "default"],
] as const;

/**
 * The cardinalities the ledger holds beside a record's.
 */
export const CARDINALITIES = ["Single", "Multiple", "Ordered"] as const;

/**
 * The holds a rule gives its rows.
 *
 * @param holds The holds.
 * @returns The find's `holds`.
 */
const holdsAs = (holds: string): string => `holds: Type.literal(DocGiven.fields.holds, "${holds}")`;

/**
 * The rules filling value heading `head` from the attempt's snapshot and the session's template
 * values: each a cardinality's relation read as it stands, its value a cell.
 *
 * @param head The value heading.
 * @returns Its rules.
 */
export const valueRules = (head: string): string[] => {
  const { cardinality, columns } = valueHead(head);
  const rel = `fields.Snapshot${cardinality}`;
  const rules = [
    `\t\t.rule((r) => {
\t\t\tconst attempt = gradableOf(session).bind(bySession(session))
\t\t\tconst { child, package: pkg, path, n, stage, at } = v(attempt, "attempt")
\t\t\tconst { variable, value${columns} } = v(${rel}, "value")
\t\t\treturn r
\t\t\t\t.match(attempt, { child, package: pkg, path, n, stage, at })
\t\t\t\t.match(${rel}, { child, package: pkg, path, n, at, variable, value${columns} })
\t\t\t\t.find({ child, package: pkg, path, stage, ${holdsAs("value")}, identifier: variable${columns}, value })
\t\t})`,
  ];
  if (cardinality !== "Record") {
    // the session's template values, correct responses and defaults
    for (const [kind, holds] of HOLDS) {
      rules.push(`\t\t.rule((r) => {
\t\t\tconst attempt = gradableOf(session).bind(bySession(session))
\t\t\tconst { child, package: pkg, path, stage } = v(attempt, "attempt")
\t\t\tconst { variable, value${columns} } = v(fields.ItemSessionValue${cardinality}, "value")
\t\t\treturn r
\t\t\t\t.match(attempt, { child, package: pkg, path, stage })
\t\t\t\t.match(fields.ItemSessionValue${cardinality}, { child, stage, package: pkg, path, kind: "${kind}", variable, value${columns} })
\t\t\t\t.find({ child, package: pkg, path, stage, ${holdsAs(holds)}, identifier: variable${columns}, value })
\t\t})`);
    }
  }

  return rules;
};

/**
 * The rules filling value heading `head` with an adaptive item's outcomes after its session's
 * previous processed attempt (`retainedOf`, info §2.2.2.3): each declared outcome's values in that
 * attempt's snapshot, never a response of it, which the attempt graded gives itself.
 * gradeArgumentsOf's alone: a review's marks run no response processing.
 *
 * @param head The value heading.
 * @returns Its rules.
 */
const retainedRules = (head: string): string[] => {
  const { cardinality, columns } = valueHead(head);
  const rel = `fields.Snapshot${cardinality}`;
  const declared = cardinality === "Record" ? "ItemRecordVariable" : "ItemVariable";

  return [
    `\t\t.rule((r) => {
\t\t\tconst retained = retainedOf(session).bind(bySession(session))
\t\t\tconst { child, package: pkg, path, n, stage, previous: at } = v(retained, "retained")
\t\t\tconst { variable, value${columns} } = v(${rel}, "value")
\t\t\treturn r
\t\t\t\t.match(retained, { child, package: pkg, path, n, stage, previous: at })
\t\t\t\t.match(fields.${declared}, { package: pkg, path, identifier: variable, declarationKind: "qti-outcome-declaration" })
\t\t\t\t.match(${rel}, { child, package: pkg, path, n, at, variable, value${columns} })
\t\t\t\t.find({ child, package: pkg, path, stage, ${holdsAs("value")}, identifier: variable${columns}, value })
\t\t})`,
  ];
};

/**
 * The end of varsOf's completionStatus rule, after which its retained outcomes' rules stand.
 */
const STATUS_VAR_END = `\t\t\t\t\tidentifier: Type.literal(DocGiven.fields.identifier, "completionStatus")
\t\t\t\t})
\t\t})
`;

/**
 * Readers.ts as gradeArgumentsOf reads it: retainedOf after previousOf, and varsOf's retained
 * outcomes after its completionStatus.
 *
 * @param body The readers' fragment.
 * @param fragment The generator's fragments.
 * @returns The readers of gradeArgumentsOf.
 */
const gradedBody = (body: string, fragment: Fragments): string => {
  const ordinals = indexOf(body, "/** The attempt's ordinal among its session's attempts");
  const retained = body.slice(0, ordinals) + fragment("base/retained") + body.slice(ordinals);
  must(count(retained, STATUS_VAR_END) === 1, "one completionStatus variable rule");

  const at = indexOf(retained, STATUS_VAR_END) + STATUS_VAR_END.length;

  return (
    retained.slice(0, at) +
    fragment("base/retained-vars") +
    retained.slice(at) +
    fragment("base/run-inputs")
  );
};

/**
 * The machine's run inputs beside the documents' values: each by its argument and its reader, and
 * whether the reader reads the sitting's attempts (each machine's reply) or none (the registry's
 * tables, content the same for every run).
 */
export const RUN_INPUTS = [
  ["replies", "repliesOf", "attempts"],
  ["table_bindings", "tableBindingsOf", "content"],
  ["table_entries", "tableEntriesOf", "content"],
  ["table_values", "tableValuesOf", "content"],
] as const;

/**
 * A document's content its run reads beside its declarations, as the package's publication stores
 * it (`#ledger/stored-content.ts`), each argument by its reader in the readers' fragment: its
 * mappings, area mappings and lookup tables, parsed, each base-typed value they hold by its base
 * type, and its variables' kinds.
 */
export const CONTENT_INPUTS = [
  ["mappings", "mappingsOf"],
  ["area_mappings", "areaMappingsOf"],
  ["map_entries", "mapEntriesOf"],
  ["area_entries", "areaMapEntriesOf"],
  ["area_coords", "areaCoordsOf"],
  ["lookups", "lookupsOf"],
  ["match_entries", "matchEntriesOf"],
  ["interpolation_entries", "interpolationEntriesOf"],
  ["value_texts", "valueTextsOf"],
  ["value_integers", "valueIntegersOf"],
  ["value_floats", "valueFloatsOf"],
  ["value_booleans", "valueBooleansOf"],
  ["value_pairs", "valuePairsOf"],
  ["value_directed_pairs", "valueDirectedPairsOf"],
  ["value_points", "valuePointsOf"],
  ["kinds", "variableKindsOf"],
] as const;

/**
 * The text with each content input after a document's declaration texts, as `line` writes one: a
 * readers' return's entry or a run's bind.
 *
 * @param text The text, which names `declaration_texts` once as `line` writes it.
 * @param line One input's line, by its argument and its reader.
 * @returns The text with the content inputs.
 */
export const withContentInputs = (
  text: string,
  line: (arg: string, reader: string) => string,
): string => {
  const after = line("declaration_texts", "declarationTextsOf");
  must(count(text, after) === 1, `one ${after.trim()}`);

  return replaceAll(
    text,
    after,
    after + CONTENT_INPUTS.map(([arg, reader]) => line(arg, reader)).join(""),
  );
};

/**
 * Response processing's own run inputs beside {@link RUN_INPUTS}: the attempt's evaluated
 * applications, which the grader reads so that it demands none twice, and the person's value in
 * force of each rubric group and its feedback, which it reads in place of the group's draws.
 * Template processing demands nothing and reads no person's value, so the take passes none.
 */
export const RESPONSE_INPUTS = [
  ["evaluations", "evaluationsOf", "attempts"],
  ["human_feedbacks", "humanFeedbacksOf", "attempts"],
  ["humans", "humansOf", "attempts"],
] as const;

/**
 * A readers' return with the run inputs' readers beside the documents' values.
 *
 * @param readersReturn The readers' return.
 * @returns The return with the run inputs.
 */
export const withRunInputs = (readersReturn: string): string => {
  const end = "\t} as const";
  must(count(readersReturn, end) === 1, "the readers' one return");

  return replaceAll(
    readersReturn,
    end,
    [...RESPONSE_INPUTS, ...RUN_INPUTS]
      .map(([arg, reader]) => `\t\t${arg}: ${reader}(gradedSitting),\n`)
      .join("") + end,
  );
};

/**
 * The rule filling `singles` with the previous attempt's completion status, a single identifier
 * cell, its token's (`CompletionStatusToken`).
 */
export const STATUS = `
\t\t.rule((r) => {
\t\t\tconst previous = previousOf(session).bind(bySession(session))
\t\t\tconst { child, package: pkg, path, n, stage, previous: at } = v(previous, "previous")
\t\t\tconst { completionStatus } = v(fields.ProcessedAttempt, "previousStatus")
\t\t\tconst { token } = v(fields.CompletionStatusToken, "previousToken")
\t\t\treturn r
\t\t\t\t.match(previous, { child, package: pkg, path, n, stage, previous: at })
\t\t\t\t.match(fields.ProcessedAttempt, { child, package: pkg, path, n, at, completionStatus })
\t\t\t\t.match(fields.CompletionStatusToken, { status: completionStatus, token })
\t\t\t\t.find({
\t\t\t\t\tchild,
\t\t\t\t\tpackage: pkg,
\t\t\t\t\tpath,
\t\t\t\t\tstage,
\t\t\t\t\t${holdsAs("value")},
\t\t\t\t\tidentifier: Type.literal(DocGiven.fields.identifier, "completionStatus"),
\t\t\t\t\tvalue: QtiValue.make("identifier", { value: token })
\t\t\t\t})
\t\t})`;

/**
 * A cardinality's token, the machine heading its outcomes are read from, and the place or field a
 * write of it reads and keys by.
 */
const CARDINALITY_WRITE = {
  Multiple: { card: "multiple", head: "values", key: "", pos: "place", posv: ", place" },
  Ordered: { card: "ordered", head: "values", key: ", place", pos: "place", posv: ", place" },
  Record: { card: "record", head: "fields", key: ", field", pos: "field", posv: ", field" },
  Single: { card: "single", head: "values", key: "", pos: "place: 0n", posv: "" },
} as const;

/**
 * The insert of the run's outcomes of one cardinality into its relation, each value a cell.
 *
 * @param cardinality The cardinality.
 * @returns The insert.
 */
export const outcomeMember = (cardinality: keyof typeof CARDINALITY_WRITE): string => {
  const { card, head, key, pos, posv } = CARDINALITY_WRITE[cardinality];
  const rel = `mine.Snapshot${cardinality}`;
  if (cardinality === "Multiple") {
    // A bag's count is a fold, which reads each fact once by a key: the copies are a query of
    // distinct rows, each copy at its place, and the fold counts them by value, a cell grouped by
    // its identity.

    return `\t.insert(
\t\t${rel},
\t\tquery(Learner).rule((r) => {
\t\t\tconst bag = query(Learner)
\t\t\t\t.rule((q) => {
\t\t\t\t\tconst out = runOf(session)
\t\t\t\t\tconst attempt = gradableOf(session).bind(bySession(session))
\t\t\t\t\tconst { child, package: pkg, path, n, stage, at } = v(attempt, "attempt")
\t\t\t\t\tconst { identifier } = v(out.vars, "outcome")
\t\t\t\t\tconst { value, place } = v(out.${head}, "value")
\t\t\t\t\treturn q
\t\t\t\t\t\t.match(attempt, { child, package: pkg, path, n, stage, at })
\t\t\t\t\t\t.match(out.vars, { child, package: pkg, path, stage, holds: "value", kind: "outcome", identifier, card: "${card}" })
\t\t\t\t\t\t.match(out.${head}, { child, package: pkg, path, stage, holds: "value", identifier, place, value })
\t\t\t\t\t\t.where(q.ne(identifier, "completionStatus"))
\t\t\t\t\t\t.find({ child, package: pkg, path, n, at, identifier, place, value })
\t\t\t\t})
\t\t\t\t.bind(bySession(session))
\t\t\tconst { child, package: pkg, path, n, at, identifier, place, value } = v(bag, "copy")
\t\t\treturn r
\t\t\t\t.match(bag, { child, package: pkg, path, n, at, identifier, place, value })
\t\t\t\t.find({ child, package: pkg, path, n, at, variable: identifier, value, count: r.count() })
\t\t})
\t)`;
  }

  return `\t.insert(
\t\t${rel},
\t\tquery(Learner).rule((r) => {
\t\t\tconst out = runOf(session)
\t\t\tconst attempt = gradableOf(session).bind(bySession(session))
\t\t\tconst { child, package: pkg, path, n, stage, at } = v(attempt, "attempt")
\t\t\tconst { identifier } = v(out.vars, "outcome")
\t\t\tconst { value${posv} } = v(out.${head}, "value")
\t\t\treturn r
\t\t\t\t.match(attempt, { child, package: pkg, path, n, stage, at })
\t\t\t\t.match(out.vars, { child, package: pkg, path, stage, holds: "value", kind: "outcome", identifier, card: "${card}" })
\t\t\t\t.match(out.${head}, { child, package: pkg, path, stage, holds: "value", identifier, ${pos}, value })
\t\t\t\t.where(r.ne(identifier, "completionStatus"))
\t\t\t\t.find({ child, package: pkg, path, n, at, variable: identifier${key}, value })
\t\t})
\t)`;
};

/**
 * The doc readers, gradeArgumentsOf's (`retained`) with an adaptive item's outcomes after its
 * previous attempt.
 *
 * @param retained Whether the readers are gradeArgumentsOf's.
 * @param fragment The generator's fragments.
 * @returns The readers.
 */
const valuesText = (retained: boolean, fragment: Fragments): string =>
  VALUE_HEADS.flatMap(({ head, reader }) => {
    const rules = [
      ...valueRules(head),
      ...(head === "singles" ? [fragment("base/num-attempts"), STATUS.replace(/^\n+/u, "")] : []),
      ...(retained ? retainedRules(head) : []),
    ];
    const what = retained
      ? "its snapshot's, its session's template values and an adaptive item's outcomes after its previous attempt"
      : "its snapshot's and its session's template values";

    return [
      `\n/** The attempt's values that cross as \`doc_${head}\` rows: ${what}. */`,
      `const ${reader}Of = (session: GradedSession) =>\n\tquery(Installed)`,
      rules.join("\n"),
    ];
  }).join("\n");

/**
 * What a definition ends at: the next statement of the closure, a line at most one tab deep (the
 * pieces indent the closure's own statements by none or one) that starts one, or the closure's
 * closing brace.
 */
const NEXT_STATEMENT = /\n(?<tabs>\t*)(?=(?<next>\/\*\*|const |export |return |type |\}))/gu;

/**
 * The blank line before a reader's next statement, where its bound reader stands.
 */
const BLANK_BEFORE_STATEMENT = /\n\n(?=\t*(?:\/\*\*|const |export |return |type ))/gu;

/**
 * A reader or writer that now reads its key only through bound readers names its parameter
 * unread.
 *
 * @param region A builder's text, hoisted.
 * @returns The text with each unread parameter named so.
 */
const unreadSessions = (region: string): string => {
  const definitionEnd = (start: number): number => {
    const lineStart = lastIndexBefore(region, "\n", start) + 1;
    const indent = /^\t*/u.exec(region.slice(lineStart, start))?.[0].length ?? 0;
    const after = region.slice(start + 1);
    const next = matchesOf(after, NEXT_STATEMENT).find((match) => {
      const tabs = groupOf(match, "tabs").length;

      return tabs <= Math.max(indent, 1) && (groupOf(match, "next") !== "}" || tabs === 0);
    });

    return next === undefined ? region.length : start + 1 + next.index;
  };
  const pieces: string[] = [];
  let last = 0;
  for (const match of matchesOf(region, /const (?<reader>\w+) = \(session: GradedSession/gu)) {
    const reader = groupOf(match, "reader");
    if (reader !== "runOf") {
      const body = region.slice(endOf(match), definitionEnd(match.index));
      if (!/(?<!["\w])session(?!["\w])/u.test(body)) {
        pieces.push(`${region.slice(last, match.index)}const ${reader} = (_session: GradedSession`);
        last = endOf(match);
      }
    }
  }

  return pieces.join("") + region.slice(last);
};

/**
 * One exported builder's text with its readers hoisted.
 *
 * @param text The builder's text, to the next one's.
 * @returns The text hoisted.
 */
const hoistRegion = (text: string): string => {
  const name = groupOf(matchOf(text, /^export const (?<name>\w+)/u), "name");
  const session = "gradedSitting";
  const used = [
    ...new Set(
      matchesOf(text, /(?<reader>\w+)Of\(session\)\.bind\(bySession\(session\)\)/gu).map((match) =>
        groupOf(match, "reader"),
      ),
    ),
  ].toSorted(byCodeUnits);
  if (used.length === 0) {
    return text;
  }

  const defs = matchesOf(text, /const (?<reader>\w+)Of = \(_?session: GradedSession\) =>/gu).map(
    (match) => [groupOf(match, "reader"), match.index] as const,
  );
  const gradableLine = "\tconst gradableOf = (_session: GradedSession) => args.gradable\n";
  const at =
    name === "gradeAttemptOf"
      ? indexOf(text, gradableLine) + gradableLine.length
      : lastIndexOf(text, "\treturn {");
  // Each bound reader stands right after its reader's definition, which ends at the blank line
  // before the next statement of the closure; a reader reads only readers defined before it, so
  // each bound one is defined before use.
  const ends = new Map<string, number>();
  if (name === "gradeAttemptOf") {
    ends.set("gradable", at);
  } else {
    for (const [reader, start] of defs.filter(([defined]) => used.includes(defined))) {
      const blank = new RegExp(BLANK_BEFORE_STATEMENT.source, "gu");
      blank.lastIndex = start;
      const match = blank.exec(text);
      ends.set(reader, match !== null && match.index < at ? match.index + 1 : at);
    }
  }

  const inserts = used
    .map((reader) => {
      const end = ends.get(reader);
      must(end !== undefined, `${reader}Of's definition in ${name}`);

      return [
        end,
        `\tconst bound${capitalized(reader)} = ${reader}Of(${session}).bind(bySession(${session}))\n`,
      ] as const;
    })
    .toSorted(([a, lineA], [b, lineB]) => b - a || byCodeUnits(lineB, lineA));
  let region = text;
  for (const [pos, line] of inserts) {
    region = region.slice(0, pos) + line + region.slice(pos);
  }
  for (const reader of used) {
    region = replaceAll(
      region,
      `${reader}Of(session).bind(bySession(session))`,
      `bound${capitalized(reader)}`,
    );
  }
  const runHead = "const runOf = (session: GradedSession) =>";
  if (region.includes(runHead)) {
    const r0 = indexOf(region, runHead);
    const r1 = indexOf(region, "\t\t})\n", r0) + "\t\t})\n".length;
    const body = replaceAll(
      replaceAll(region.slice(r0, r1), runHead, "const run ="),
      "bySession(session)",
      `bySession(${session})`,
    );
    region = replaceAll(region.slice(0, r0) + body + region.slice(r1), "runOf(session)", "run");
  }

  return unreadSessions(region);
};

/**
 * Each reader a closure binds is bound once, and the run is one call: every rule that reads a
 * reader reads one query object, so grizzle builds each query once per program, where a call per
 * rule built a fresh tree of queries each time.
 *
 * @param text The statement's text.
 * @returns The text with its readers hoisted.
 */
export const hoist = (text: string): string => {
  const starts = matchesOf(text, /^export const \w+ = \(delivery: DeliveryLevel\) => \{$/gmu).map(
    (match) => match.index,
  );
  const [first] = starts;
  must(first !== undefined, "an exported builder");

  const parts = [text.slice(0, first)];
  for (const [i, a] of starts.entries()) {
    parts.push(hoistRegion(text.slice(a, starts[i + 1] ?? text.length)));
  }

  return parts.join("");
};

/**
 * The base stage's spellings of the levels a builder reads, each as every builder reads it, by
 * `delivery`.
 */
const DELIVERY_SPELLINGS = [
  ["query(Installed)", "query(delivery)"],
  ["query(Learner)", "query(delivery)"],
  ["ChangeSet.empty(Learner)", "ChangeSet.empty(delivery)"],
  ["mine.", "fields."],
] as const;

/**
 * The text with every builder reading `delivery`.
 *
 * @param text The text.
 * @returns The text over `delivery`.
 */
export const overDelivery = (text: string): string => {
  let over = text;
  for (const [from, to] of DELIVERY_SPELLINGS) {
    over = replaceAll(over, from, to);
  }

  return over;
};

/**
 * The base stage: grade.ts's text from the table and the fragments, before its first format.
 *
 * @param fragment The generator's fragments.
 * @returns The stage's text.
 */
export const baseStage = (fragment: Fragments): string => {
  const body = walked(fragment("base/readers"));
  const sitting = indented(fragment("base/sitting"), "\t");
  const readersReturn = withContentInputs(
    withWalkReturns(fragment("base/readers-return")),
    (arg, reader) => `\t\t${arg}: ${reader}(gradedSitting),\n`,
  );
  const latestFrom = indexOf(body, "/** Each item session of the sitting with an attempt");
  const latestTo = indexOf(body, "/** The subtree the item's response processing runs");
  const latest = replaceAll(
    body,
    body.slice(latestFrom, latestTo),
    fragment("base/latest-readers"),
  );
  const tables = [
    '/** Every relation the grading statement writes, by name and by the mode a role that composes it writes each by: each is closed, so its insert list names it. */\nexport const gradeAttemptWrites = {\n\tinsert: [\n\t"ApplicationDemand",\n\t"ApplicationMaximum",\n\t"HumanDemand",\n\t"HumanDemandMaximum",\n\t"ProcessedAttempt",\n',
    ...[...CARDINALITIES, "Record"].map((cardinality) => `\t"Snapshot${cardinality}",\n`),
    fragment("base/grade-attempt-head"),
  ].join("");
  const graded = [...CARDINALITIES, "Record" as const].flatMap((cardinality) => [
    `\n/** The run's ${cardinality.toLowerCase()} outcomes. */`,
    `const graded${cardinality}s = (session: GradedSession) =>\n\tChangeSet.empty(Learner)`,
    outcomeMember(cardinality),
  ]);
  const out = [
    fragment("base/pre-ledger-head"),
    fragment("base/grade-arguments-head"),
    sitting,
    gradedBody(body, fragment),
    valuesText(true, fragment),
    withRunInputs(readersReturn),
    fragment("base/attempt-arguments-head"),
    sitting,
    latest,
    valuesText(false, fragment),
    readersReturn,
    tables,
    sitting,
    withContentInputs(
      withWalkBinds(fragment("base/post-head")),
      (arg) => `\t\t\t${arg}: args.${arg}.bind(bySession(session)),\n`,
    ),
    ...graded,
    fragment("base/post-tail"),
  ];

  return hoist(overDelivery(`${out.join("\n")}\n`));
};
