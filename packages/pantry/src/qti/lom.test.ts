/**
 * The LOM level's checks (`#pantry/qti/lom.ts`), each judged by grizzle's evaluator of the level
 * over a whole row (`rowEvaluator`), a row breaking a check where its predicate is false or NULL:
 * the vocabulary over a term of LOM's own vocabulary (`LomTerm`) and the vCard form over a record
 * document's node (`RecordNode`): a check over a derived relation holds over each row its query
 * delivers, so the evaluator judges it over a row of that query's heading. The typed views of what
 * a package may state hold no check of their own, and the level asks a package for nothing: it
 * states no containment and no key. The importer's rows of a manifest written as the producers
 * write theirs show the string value's fold reaching every LOM leaf a view reads, and no check
 * refusing it. Which documents a record is read from, and which terms name another vocabulary, are
 * queries only the database evaluates, so the database is their judge, as it is the media level's
 * (`policyLaws` of `#pantry/test/oracle-laws.ts`).
 */
import { regex } from "arkregex";
import * as gCompile from "@bjornpagen/grizzle/compile";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it, layer } from "@effect/vitest";
import {
  Array as Arr,
  Duration,
  Effect,
  FileSystem,
  Formatter,
  Option,
  Record as Rec,
  Result,
} from "effect";
import { lawNameOf } from "#pantry/import/refusal.ts";
import { readProgram } from "#pantry/import/program.ts";
import {
  ClassificationPurpose,
  ContributeRole,
  LomTerm,
  lomLawsByName,
  PackageClassification,
  PackageCredit,
  PackageRelation,
  packageScheme,
  QtiLom,
  QtiLomVocabulary,
  RelationKind,
  TaxonEntry,
  LomKeyTextBytes,
} from "#pantry/qti/lom.ts";
import { lomTextBytes, StoredName } from "#pantry/qti/limits.ts";
import { RecordNode } from "#pantry/qti/names.ts";
import { previewRowsOf } from "#pantry/test/host-judge.ts";
import { evaluatorOf, insideDomains } from "#pantry/test/row-evaluation.ts";
import { boxHolds } from "#pantry/test/box.ts";
import { scratchDirectory } from "#pantry/test/scratch.ts";
import { searchWidth } from "#pantry/test/settings.ts";
import { PackageLocation } from "#pantry/package/read.ts";

/**
 * Grizzle's evaluator of the LOM level's rows.
 */
const evaluate = evaluatorOf(QtiLom);

/**
 * A row of `RecordNode`, a node of a document records are read from, as the level's checks over it
 * read one.
 */
type RecordRow = gCompile.EvaluatedRow<typeof RecordNode>;

/**
 * A node of a manifest's record as `RecordNode` delivers it: a `lom:value` of a `lom:status`, its
 * text empty. A test that holds a row of `RecordNode` to a check builds it from this one, with the
 * fields it varies in place, so grizzle's evaluator reads a whole row inside its domains.
 */
const recordNode: RecordRow = {
  kind: "lom:value",
  package: "p",
  parent: 7n,
  parentKind: "lom:status",
  path: "imsmanifest.xml",
  start: 8n,
  stringValue: "",
};

/**
 * Read a check's verdict over a row as a test reads it.
 *
 * @param verdict - The verdict, as grizzle's evaluator gives it.
 * @param what - The check and the row, for a failure's words.
 * @returns Whether the row holds the check; the case fails where the host does not evaluate it.
 */
const heldBy = (
  verdict: Result.Result<gCompile.CheckVerdict, gCompile.Unevaluated>,
  what: string,
): boolean =>
  Result.isSuccess(verdict)
    ? verdict.success === "holds"
    : assert.fail(`${what}: ${verdict.failure.why}`);

/**
 * Whether a row of `RecordNode` holds LOM vCard, as the check's rule over the query holds it.
 *
 * @param row - The row.
 * @returns Whether it holds the check.
 */
const vcardHolds = (row: RecordRow): boolean =>
  heldBy(
    insideDomains(
      Result.map(evaluate.admit(RecordNode, row), (admitted) => evaluate(RecordNode, admitted)),
      "LOM_vCard",
    ).checks.LOM_vCard,
    "LOM_vCard",
  );

/**
 * A row of `LomTerm`, a value of a term of LOM's own vocabulary, as LOM vocabulary reads one.
 */
type TermRow = gCompile.EvaluatedRow<typeof LomTerm>;

/**
 * Whether a value of a term of LOM's own vocabulary holds LOM vocabulary, as the check's rule over
 * the query holds it.
 *
 * @param parentKind - Its term's element.
 * @param text - Its folded text, collapsed.
 * @returns Whether it holds the check.
 */
const termHolds = (parentKind: TermRow["parentKind"], text: string): boolean => {
  const row: TermRow = {
    package: "p",
    parentKind,
    path: "imsmanifest.xml",
    start: 8n,
    text,
  };

  return heldBy(
    insideDomains(
      Result.map(evaluate.admit(LomTerm, row), (admitted) => evaluate(LomTerm, admitted)),
      "LOM_vocabulary",
    ).checks.LOM_vocabulary,
    "LOM_vocabulary",
  );
};

/**
 * A run of XML Schema's white space, tab, line feed, carriage return and space.
 */
const whiteSpaceRun = regex("[\\t\\n\\r ]+", "g");

/**
 * A space at either end of a text.
 */
const edgeSpace = regex("^ | $", "g");

/**
 * A text as XML Schema's whiteSpace collapse leaves it (XML Schema 1.0 Part 2, §4.3.6, "after the
 * processing implied by replace, contiguous sequences of #x20's are collapsed to a single #x20, and
 * leading and trailing #x20's are removed"), the form LOM vocabulary compares a term's value in, as
 * it compares its source.
 *
 * @param text - The text as written.
 * @returns It collapsed.
 */
const collapsed = (text: string): string => text.replace(whiteSpaceRun, " ").replace(edgeSpace, "");

/**
 * LOM's vocabularies as the standard lists them, the oracle the narrowing is held to: IEEE
 * 1484.12.1-2002 2.2 (status), 2.3.1 (a lifeCycle contribute's role), 3.2.1 (a metaMetadata
 * contribute's role), 7.1 with QTI 3.0 Metadata §2.7.7.1's `precludes` (a relation's kind) and 9.1
 * (a classification's purpose), each by the element that holds its terms.
 */
const vocabularies = {
  "lom:kind": [
    "ispartof",
    "haspart",
    "isversionof",
    "hasversion",
    "isformatof",
    "hasformat",
    "references",
    "isreferencedby",
    "isbasedon",
    "isbasisfor",
    "requires",
    "isrequiredby",
    "precludes",
  ],
  "lom:purpose": [
    "discipline",
    "idea",
    "prerequisite",
    "educational objective",
    "accessibility restrictions",
    "educational level",
    "skill level",
    "security level",
    "competency",
  ],
  "lom:role": [
    "author",
    "publisher",
    "unknown",
    "initiator",
    "terminator",
    "validator",
    "editor",
    "graphical designer",
    "technical implementer",
    "content provider",
    "technical validator",
    "educational validator",
    "script writer",
    "instructional designer",
    "subject matter expert",
  ],
  "lom:role.metaMetadata": ["creator", "validator"],
  "lom:status": ["draft", "final", "revised", "unavailable"],
} as const;

/**
 * Every value the vocabulary box writes in each element: each term of every vocabulary, so a term
 * of one is written in the others, and 1EdTech's own spellings under `LOMv1.0` (`Creator`, `Final`,
 * `Discipline`, `Educational Level`), a term written padded (` author`, a tab and a line feed in
 * `educational level`), and a term of no vocabulary.
 */
const writtenValues = [
  ...new Set([
    ...Object.values(vocabularies).flat(),
    "Creator",
    "Final",
    "Discipline",
    "Educational Level",
    " author",
    "educational\t level\n",
    "replaces",
  ]),
] as const;

/**
 * Whether a node's parent is a term of a vocabulary LOM vocabulary reads.
 *
 * @param kind - The parent's kind.
 * @returns Whether it is a status, a role, a kind or a purpose.
 */
const isVocabularyKind = (kind: string): kind is keyof typeof vocabularies =>
  Object.hasOwn(vocabularies, kind);

describe("LOM vocabulary", () => {
  it.effect(
    "holds a status, a role of each category to its own category's terms, a kind and a purpose of LOM's own vocabulary to exactly LOM's terms, over every vocabulary by every value the box writes",
    (ctx) =>
      Effect.gen(function* everyTerm() {
        const kinds = Rec.keys(vocabularies);
        const values = writtenValues;

        if (!Arr.isReadonlyArrayNonEmpty(kinds) || !Arr.isReadonlyArrayNonEmpty(values)) {
          return assert.fail("the box writes no vocabulary or no value");
        }

        const termCase: Gen<readonly [keyof typeof vocabularies, string]> = (source) => [
          source.draw(element(kinds)),
          source.draw(element(values)),
        ];

        yield* boxHolds(termCase, kinds.length * values.length);

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "every vocabulary LOM vocabulary reads (a status, a role, a kind, a purpose) by every value of writtenValues: each term of every vocabulary, 1EdTech's own spellings under LOMv1.0 and a term of none",
              caseHang: Duration.seconds(10),
              coverage: requiredInSpace<"a term" | "no term">(["a term", "no term"]),
              generator: termCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: 'IEEE 1484.12.1-2002 §4.4 ("If the source is "LOMv1.0", then the value space is described by this edition of this Standard") over the vocabularies of 2.2, 2.3.1, 3.2.1, 7.1 and 9.1, transcribed here, and QTI 3.0 Metadata §2.7.7.1\'s precludes; a term of another source is no row of LomTerm, the loose binding enforcing no default vocabulary (§3.6), so no source is judged here: which terms name another vocabulary is LomTerm\'s query, the database\'s to evaluate',
              },
              suite: "qti/lom/vocabulary",
            },
            ([parent, value], c) =>
              Effect.sync(() => {
                const terms: readonly string[] = vocabularies[parent];
                const held = terms.includes(collapsed(value));

                c.note(held ? "a term" : "no term");
                assert.strictEqual(
                  termHolds(parent, collapsed(value)),
                  held,
                  `${JSON.stringify(value)} in ${parent}`,
                );
              }),
          ),
        );
      }),
  );
});

/**
 * Whether a LOM text of some UTF-8 bytes holds "Key text bound", as the check's rule over the query
 * holds the row of its length. Its bound is `lomTextBytes` (`#pantry/qti/limits.ts`), the bound
 * `LomText` declares, which a view casts a LOM text into under grizzle's byte guard: IEEE
 * 1484.12.1-2002 bounds no CharacterString, so one past it is refused at import, a stated limit of
 * the representation.
 *
 * @param bytes - The text's bytes.
 * @returns Whether it holds the check.
 */
const lomTextHolds = (bytes: number): boolean =>
  heldBy(
    insideDomains(
      Result.map(evaluate.admit(LomKeyTextBytes, { bytes, package: "p" }), (admitted) =>
        evaluate(LomKeyTextBytes, admitted),
      ),
      "Key_text_bound",
    ).checks.Key_text_bound,
    "Key_text_bound",
  );

describe("the LOM texts' bound", () => {
  it("holds a keyed LOM text (a catalog, an entry, an earlier package's name, a taxon's source, id or entry) of lomTextBytes, the most its views' keys hold, and refuses one a byte longer", () => {
    assert.isTrue(lomTextHolds(0), "the empty text");
    assert.isTrue(lomTextHolds(lomTextBytes), "a text of lomTextBytes");
    assert.isFalse(lomTextHolds(lomTextBytes + 1), "a text a byte past lomTextBytes");
  });
});

/**
 * One content line of RFC 2425 §5.8.2, `[group "."] name *(";" param) ":" value`, as
 * {@link contentLineOf} reads it: its name in upper case, whether it writes a parameter, and its
 * value.
 */
interface ContentLine {
  readonly name: string;
  readonly parameters: boolean;
  readonly value: string;
}

/**
 * Whether a character is a control RFC 2425 §5.8.2 admits in no content line, `CTL`, but the tab,
 * its `WSP`.
 *
 * @param c - The character.
 * @returns Whether it is one.
 */
const isControl = (c: string): boolean => {
  const code = c.codePointAt(0) ?? 0;

  return (code <= 0x1f && c !== "\t") || code === 0x7f;
};

/**
 * Whether a character is a name's, `ALPHA / DIGIT / "-"`.
 *
 * @param c - The character.
 * @returns Whether it is one.
 */
const isNameChar = (c: string): boolean =>
  (c >= "A" && c <= "Z") || (c >= "a" && c <= "z") || (c >= "0" && c <= "9") || c === "-";

/**
 * Read one unfolded line by RFC 2425 §5.8.2's grammar, character by character: a group and a dot,
 * optionally, a name, each parameter a `;`, a name, `=` and values a comma apart (a `ptext` of
 * `SAFE-CHAR`s, no control, DQUOTE, `;`, `:` or `,`, or a `quoted-string` of `QSAFE-CHAR`s, no
 * control or DQUOTE, between DQUOTEs), a colon, and a value of `VALUE-CHAR`s, no control.
 *
 * @param line - The line.
 * @returns The line read, or none where it is no content line.
 */
const contentLineOf = (line: string): Option.Option<ContentLine> => {
  const chars = Array.from(line);
  let at = 0;
  const nameAt = (): string => {
    const from = at;
    while (at < chars.length && isNameChar(chars[at] ?? "")) {
      at += 1;
    }

    return chars.slice(from, at).join("");
  };

  let name = nameAt();
  if (chars[at] === ".") {
    at += 1;
    name = nameAt();
  }

  if (name === "") {
    return Option.none();
  }

  let parameters = false;
  while (chars[at] === ";") {
    at += 1;
    parameters = true;
    if (nameAt() === "" || chars[at] !== "=") {
      return Option.none();
    }

    do {
      at += 1;
      if (chars[at] === '"') {
        at += 1;
        while (at < chars.length && chars[at] !== '"' && !isControl(chars[at] ?? "")) {
          at += 1;
        }

        if (chars[at] !== '"') {
          return Option.none();
        }

        at += 1;
      } else {
        while (
          at < chars.length &&
          !';:,"'.includes(chars[at] ?? "") &&
          !isControl(chars[at] ?? "")
        ) {
          at += 1;
        }
      }
    } while (chars[at] === ",");
  }

  if (chars[at] !== ":") {
    return Option.none();
  }

  const value = chars.slice(at + 1);

  return value.some(isControl)
    ? Option.none()
    : Option.some({ name: name.toUpperCase(), parameters, value: value.join("") });
};

/**
 * RFC 2426's properties a vCard 3.0 "MUST" hold (§3.1.1 FN, §3.1.2 N, §3.6.9 VERSION), read the way
 * RFC 2425 reads a directory entity, the oracle the patterns are held to: the text unfolded
 * (§5.8.1, a line break followed by a space or a tab is no character), its lines each a content
 * line (§5.8.2), the first `BEGIN:VCARD` and the last `END:VCARD` (RFC 2426 §5) and no line between
 * them a `BEGIN` or an `END`, each name compared without regard to case.
 */
interface ReadVcard {
  readonly framed: boolean;
  readonly properties: ReadonlyMap<string, readonly ContentLine[]>;
}

/**
 * Read a vCard's lines as {@link ReadVcard} says.
 *
 * @param text - The entity's text.
 * @returns What it holds.
 */
const readVcard = (text: string): ReadVcard => {
  const lines = text
    .replace(regex("(?:\r\n|\n|\r)[ \t]", "gu"), "")
    .split(regex("[\r\n]+", "u"))
    .filter((line, at, all) => line !== "" || at < all.length - 1);
  const parsed = lines.map(contentLineOf);
  const properties = new Map<string, ContentLine[]>();
  for (const line of parsed) {
    if (Option.isSome(line)) {
      properties.set(line.value.name, [...(properties.get(line.value.name) ?? []), line.value]);
    }
  }

  const frame = (line: Option.Option<ContentLine>, name: string): boolean =>
    Option.exists(
      line,
      ({ name: held, parameters, value }) =>
        held === name && !parameters && value.toUpperCase() === "VCARD",
    );
  const inner = parsed.slice(1, -1);

  return {
    framed:
      parsed.length >= 2 &&
      parsed.every(Option.isSome) &&
      frame(parsed[0] ?? Option.none(), "BEGIN") &&
      frame(parsed.at(-1) ?? Option.none(), "END") &&
      !inner.some((line) => Option.exists(line, ({ name }) => name === "BEGIN" || name === "END")),
    properties,
  };
};

/**
 * Whether a vCard holds a property with a value of some test.
 *
 * @param vcard - The read vCard.
 * @param name - The property's name.
 * @param value - The value's test.
 * @returns Whether one holds.
 */
const has = (vcard: ReadVcard, name: string, value: (line: ContentLine) => boolean): boolean =>
  (vcard.properties.get(name) ?? []).some(value);

/**
 * The vCards a record of the level's searches holds: the producers' own (RAM's author and
 * publisher, decision 12), LOM's own example (IEEE 1484.12.1 2.3.2, which writes no N and no
 * VERSION), and each one property away from them, in case, group, line ending and frame.
 */
const vcards = [
  "BEGIN:VCARD\nVERSION:3.0\nN:Family;Given;;;\nFN:Given Family\nEMAIL;TYPE=INTERNET:given@example.org\nORG:Alpha School\nEND:VCARD",
  "BEGIN:VCARD\nVERSION:3.0\nN:;;;;\nFN:Alpha School\nORG:Alpha School\nEND:VCARD",
  "BEGIN:VCARD\nFN:Joe Friday\nTEL:+1-919-555-7878\nTITLE:Area Administrator, Assistant\nEMAIL;TYPE=INTERNET:jfriday@host.com\nEND:VCARD\n",
  "begin:vcard\r\nversion:3.0\r\nn:Family;Given\r\nfn:Given Family\r\nemail:given@example.org\r\nend:vcard\r\n",
  "BEGIN:VCARD\nVERSION:3.0\nitem1.N:Family;Given\nitem1.FN:Given Family\nitem2.EMAIL;TYPE=INTERNET,PREF:given@example.org\nEND:VCARD",
  "BEGIN:VCARD\nVERSION:3.0\nNOTE:no name\nNICKNAME:nobody\nFN:Given Family\nEMAIL:given@example.org\nEND:VCARD",
  "BEGIN:VCARD\nVERSION:3.0\nN:Family;Given\nFN: \nEMAIL:given@example.org\nEND:VCARD",
  "BEGIN:VCARD\nVERSION:2.1\nN:Family;Given\nFN:Given Family\nEMAIL:given@example.org\nEND:VCARD",
  "BEGIN:VCARD\nVERSION:3.0\nN:Family;Given\nFN:Given Family\nEMAIL:given.example.org\nORG: \nEND:VCARD",
  "BEGIN:VCARD\nVERSION:3.0\nN:Family;Given\nFN:Given Family\nEMAIL;TYPE=INTERNET:\nEND:VCARD",
  "  BEGIN:VCARD\nVERSION:3.0\nN:Family;Given\nFN:Given Family\nEND:VCARD",
  "BEGIN:VCARD\nVERSION:3.0\nN:Family;Given\nFN:Given Family\nEMAIL:given@example.org",
  "BEGIN:VCARD\nVERSION:3.0\nN:Family;Given\nFN:Given Family\nEND:VCARD\nNOTE:after the end",
  "Given Family <given@example.org>",
] as const;

/**
 * The parts a vCard of the box is written from, each one of its forms, the empty form none: the
 * frame's BEGIN as RFC 2426 writes it, in lower case (a name is case-insensitive, §5), in a group
 * (RFC 2425 §5.8.2) and led by spaces, which no content line is; a VERSION of 3.0, in lower case,
 * of 2.1, of a parameter (its grammar is `"VERSION" ":" version-value`) and folded (RFC 2425
 * §5.8.1); an N as the producers write it (RAM's author and publisher, decision 12), empty in every
 * component, in a group and in lower case; an FN as written, blank, in a group, in lower case and
 * of a quoted parameter holding a colon; another property, an EMAIL with a parameter or a NOTE, a
 * line of no content line's grammar, and a second frame's END and BEGIN; and the frame's END, in
 * lower case, in a group and followed by a property after it. LOM's own example (IEEE 1484.12.1
 * 2.3.2) writes no N and no VERSION.
 */
const VCARD_PARTS = [
  ["BEGIN:VCARD", "begin:vcard", "g.BEGIN:VCARD", "  BEGIN:VCARD", ""],
  ["VERSION:3.0", "version:3.0", "VERSION:2.1", "VERSION;X=1:3.0", "VERSION:3\n .0", ""],
  ["N:Family;Given;;;", "N:;;;;", "item1.N:Family;Given", "n:Family;Given", ""],
  ["FN:Given Family", "FN: ", "item1.FN:Given Family", "fn:Given Family", 'FN;X-A="1:2":Jane', ""],
  [
    "EMAIL;TYPE=INTERNET:given@example.org",
    "NOTE:no name",
    "garbage",
    "END:VCARD\nBEGIN:VCARD",
    "",
  ],
  ["END:VCARD", "end:vcard", "g.END:VCARD", "END:VCARD\nNOTE:after the end", ""],
] as const;

/**
 * The line endings a vCard of the box is written with: RFC 2425's CRLF, and the LF a producer
 * writes.
 */
const VCARD_LINE_ENDS = ["\n", "\r\n"] as const;

/**
 * Draw a vCard of the box: one form of each of {@link VCARD_PARTS}, in order, the empty ones left
 * out, joined by one of {@link VCARD_LINE_ENDS}.
 */
const vcardText: Gen<string> = (source) => {
  const lineEnd = source.draw(element(VCARD_LINE_ENDS));

  return VCARD_PARTS.map((forms) => source.draw(element(forms)))
    .filter((part) => part !== "")
    .join(lineEnd);
};

/**
 * How many vCards {@link vcardText} draws: 5 by 6 by 5 by 6 by 5 by 5 forms of its parts, by 2
 * line endings.
 */
const VCARD_TEXTS = 5 * 6 * 5 * 6 * 5 * 5 * 2;

describe("LOM vCard", () => {
  it.effect(
    `holds every contribute's entity to a vCard 3.0 with its N, its FN and its frame, each of any value, over every vCard of the box: ${String(VCARD_TEXTS)} vCards`,
    (ctx) =>
      Effect.andThen(
        boxHolds(vcardText, VCARD_TEXTS),
        searched(
          ctx,
          exhaust(
            {
              box: "every vCard of one form of each part (the frame's BEGIN, a VERSION, an N, an FN, another property, the frame's END, each or none, in case, group, parameter, folding, grammar and frame) under LF or CRLF",
              caseHang: Duration.seconds(10),
              concurrency: searchWidth,
              coverage: requiredInSpace<"held" | "refused">(["held", "refused"]),
              generator: vcardText,
              literal: (text) => JSON.stringify(text),
              oracle: {
                kind: "specification",
                name: "RFC 2426 §3.1.1, §3.1.2 and §3.6.9 (\"MUST be present\"; VERSION of no parameter) and §5's one BEGIN and one END, read by readVcard after RFC 2425 §5.8.1's unfolding, each line parsed by contentLineOf as RFC 2425 §5.8.2's content line; an FN's and an N's value is a text-value, *(SAFE-CHAR / \":\" / DQUOTE / ESCAPED-CHAR) (§4), the blank one among them",
              },
              suite: "qti/lom/vcard",
            },
            (text, c) =>
              Effect.sync(() => {
                const vcard = readVcard(text);
                const held =
                  vcard.framed &&
                  has(vcard, "VERSION", (line) => !line.parameters && line.value === "3.0") &&
                  has(vcard, "N", () => true) &&
                  has(vcard, "FN", () => true);

                c.note(held ? "held" : "refused");
                assert.strictEqual(
                  vcardHolds({
                    ...recordNode,
                    kind: "lom:entity",
                    parentKind: "lom:contribute",
                    stringValue: text,
                  }),
                  held,
                  JSON.stringify(text),
                );
              }),
          ),
        ),
      ),
  );
});

/**
 * The typed views of what a package may state: its classifications (its grades and subjects among
 * them) with their taxa's names, its credits and its relations (its sources among them).
 */
const statedViews: ReadonlySet<unknown> = new Set([
  PackageClassification,
  TaxonEntry,
  PackageCredit,
  PackageRelation,
]);

/**
 * The whole heading of each term view a key of the level orders, written apart from the views:
 * a classification's purpose, taxon path source and taxon id, and a taxon's names, each by package.
 */
const wholeHeadings: ReadonlyMap<unknown, readonly string[]> = new Map<unknown, readonly string[]>([
  [PackageClassification, ["id", "package", "purpose", "source"]],
  [TaxonEntry, ["entry", "id", "package", "source"]],
]);

/**
 * The relations the level's checks judge: a term of LOM's own vocabulary, a record document's node,
 * and the LOM texts its views key as written, which "Key text bound" holds to the bound their
 * views' keys hold them to, a stated limit of the representation.
 */
const judgedRelations: ReadonlySet<unknown> = new Set([LomTerm, RecordNode, LomKeyTextBytes]);

describe("the LOM level", () => {
  it("states each law of lomLawsByName and no other, each law named by its group's entry", () => {
    /**
     * Oracle: the level's own grouping, and grizzle's laws of each statement as an
     * `invariant-rejected` outcome names them (`lawsByStatement`), each named by the entry its
     * group declares. Bound: every statement of the level.
     */
    const own = QtiLom.statements.slice(QtiLomVocabulary.statements.length);
    assert.deepStrictEqual(own, Object.values(lomLawsByName).flat());

    const lawsOf = gCompile.lawsByStatement(QtiLom);
    for (const [law, statements] of Object.entries(lomLawsByName)) {
      for (const statement of statements) {
        for (const { law: stated } of lawsOf(statement)) {
          assert.deepStrictEqual(lawNameOf(stated), Option.some(law), Formatter.format(stated));
        }
      }
    }
  });

  it("asks a package for nothing, judges only a record's terms, its vCards and its keyed texts' bound, and keys a term view only by its whole heading", () => {
    for (const statement of Object.values(lomLawsByName).flat()) {
      if (statement.kind === "key") {
        const heading = wholeHeadings.get(statement.side.source);
        assert.isDefined(heading, "a key over a term view");
        assert.sameMembers(
          [...statement.side.terms],
          [...heading],
          "a key only over a term view's whole heading, which a set of rows holds always and which orders the view's stored index for the readers that bind a term's texts",
        );
        continue;
      }

      assert.strictEqual(
        statement.kind,
        "check",
        `${statement.name}: IEEE 1484.12.1-2002 §4.2 ("All data elements are optional"), QTI 3.0 Metadata §2.7.2.3, §2.7.7.2 and §2.7.9 ("Usage as defined by [LOM, 02]"; "There may be multiple instances of the classification category"), and QTI 3.0 Conformance §3 ("the applications must be able to ignore or remove the unsupported data"): no identity, grade, subject, credit, source or version is required, counted or held to a chain, so the level states no containment`,
      );
      assert.isTrue(
        judgedRelations.has(statement.relation),
        `${statement.name}: a check reads a term of LOM's own vocabulary, a record's node or a keyed LOM text as written alone`,
      );
      assert.isFalse(
        statedViews.has(statement.relation),
        `${statement.name}: never a view of what a package may state`,
      );
    }
  });
});

/**
 * One row of a view of what a package may state, as the view delivers it: a credit, of a role
 * and a vCard; a classification, of a purpose and a taxon; or a relation, of a kind and an entry.
 */
type StatedRow =
  | {
      readonly role: (typeof ContributeRole.handles)[number];
      readonly vcard: (typeof vcards)[number];
      readonly view: "credit";
    }
  | {
      readonly id: string;
      readonly purpose: (typeof ClassificationPurpose.handles)[number];
      readonly view: "classification";
    }
  | {
      readonly entry: string;
      readonly kind: (typeof RelationKind.handles)[number];
      readonly view: "relation";
    };

/**
 * A SHA-256 as the producers name a source file by one: 64 lowercase hex digits.
 */
const digest = "0123456789abcdef".repeat(4);

/**
 * Every row of the box: each role of LOM 2.3.1 with each vCard of {@link vcards}, each purpose of
 * LOM 9.1 with a taxon id of the shared grade scheme, of Ram's topics and of none of ours, and
 * each relation kind of LOM 7.1 with QTI's `precludes`, its entry a SHA-256, one a case away, a
 * URL and a name.
 */
const statedRows: Gen<StatedRow> = (source) => {
  const view = source.draw(element(["credit", "classification", "relation"] as const));
  switch (view) {
    case "credit": {
      return {
        role: source.draw(element(ContributeRole.handles)),
        vcard: source.draw(element(vcards)),
        view,
      };
    }

    case "classification": {
      return {
        id: source.draw(element(["03", "t01", "Grade 3"] as const)),
        purpose: source.draw(element(ClassificationPurpose.handles)),
        view,
      };
    }

    case "relation": {
      return {
        entry: source.draw(
          element([digest, digest.toUpperCase(), "https://example.org/source.json", "e"] as const),
        ),
        kind: source.draw(element(RelationKind.handles)),
        view,
      };
    }
  }
};

/**
 * A situation the box must reach: a credit, a grade, a subject or a source that a law of the level
 * once refused or required, each now a row no check reads.
 */
type StatedSituation =
  | "an author whose vCard writes no EMAIL"
  | "a publisher whose vCard writes no ORG"
  | "a grade"
  | "a subject"
  | "a source named by no SHA-256";

/**
 * The situations a row reaches.
 *
 * @param row - The row.
 * @returns Each situation of {@link StatedSituation} it is.
 */
const situationsOf = (row: StatedRow): readonly StatedSituation[] => {
  const reached: readonly (readonly [StatedSituation, boolean])[] = [
    [
      "an author whose vCard writes no EMAIL",
      row.view === "credit" &&
        row.role === "author" &&
        !readVcard(row.vcard).properties.has("EMAIL"),
    ],
    [
      "a publisher whose vCard writes no ORG",
      row.view === "credit" &&
        row.role === "publisher" &&
        !readVcard(row.vcard).properties.has("ORG"),
    ],
    ["a grade", row.view === "classification" && row.purpose === "educational level"],
    ["a subject", row.view === "classification" && row.purpose === "discipline"],
    [
      "a source named by no SHA-256",
      row.view === "relation" && row.kind === "isbasedon" && row.entry !== digest,
    ],
  ];

  return reached.flatMap(([situation, holds]) => (holds ? [situation] : []));
};

/**
 * The shared grade scheme a classification's taxon path names as its source.
 */
const gradeScheme = "https://qti.edullm.ai/grade";

/**
 * The names of the checks the level judges a stated view's row by.
 *
 * @param row - The row.
 * @returns Each check's name.
 */
const checksOver = (row: StatedRow): readonly string[] => {
  const what = JSON.stringify(row);
  switch (row.view) {
    case "credit": {
      return Object.keys(
        insideDomains(
          Result.map(
            evaluate.admit(PackageCredit, {
              entity: 1n,
              package: "p",
              role: row.role,
              vcard: row.vcard,
            }),
            (admitted) => evaluate(PackageCredit, admitted),
          ),
          what,
        ).checks,
      );
    }

    case "classification": {
      return Object.keys(
        insideDomains(
          Result.map(
            evaluate.admit(PackageClassification, {
              id: row.id,
              package: "p",
              purpose: row.purpose,
              source: gradeScheme,
            }),
            (admitted) => evaluate(PackageClassification, admitted),
          ),
          what,
        ).checks,
      );
    }

    case "relation": {
      return Object.keys(
        insideDomains(
          Result.map(
            evaluate.admit(PackageRelation, {
              catalog: "c",
              entry: row.entry,
              kind: row.kind,
              package: "p",
              relation: 1n,
            }),
            (admitted) => evaluate(PackageRelation, admitted),
          ),
          what,
        ).checks,
      );
    }
  }
};

describe("what a package may state", () => {
  it.effect(
    "holds no credit, classification or relation to a check of its own, whatever its role, purpose, kind, vCard or entry",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every role with every vCard, every purpose with 3 ids, every relation kind with 4 entries: 15 × 14, 9 × 3 and 13 × 4, 289 rows",
            caseHang: Duration.seconds(10),
            coverage: requiredInSpace<StatedSituation>([
              "an author whose vCard writes no EMAIL",
              "a publisher whose vCard writes no ORG",
              "a grade",
              "a subject",
              "a source named by no SHA-256",
            ]),
            generator: statedRows,
            literal: (row) => JSON.stringify(row),
            oracle: {
              kind: "specification",
              name: 'IEEE 1484.12.1-2002 §4.2 ("All data elements are optional"), 2.3.2 (an entity\'s value space is a vCard 3.0, which LOM vCard judges at its node; RFC 2426 asks it for no EMAIL, §3.3.2, and no ORG, §3.5.5), 7.2.1.2 (an entry is any CharacterString) and 9, with QTI 3.0 Metadata §2.7.2.3, §2.7.7.2 and §2.7.9 ("Usage as defined by [LOM, 02]")',
            },
            suite: "pantry/qti/lom-stated-views",
          },
          (row: StatedRow, c) =>
            Effect.sync(() => {
              for (const situation of situationsOf(row)) {
                c.note(situation);
              }

              assert.deepStrictEqual(checksOver(row), [], JSON.stringify(row));
            }),
        ),
      ),
  );
});

/**
 * A package's manifest written as the producers write theirs (decisions 12 to 17 and 26,
 * `out/collections/xml-examples/ram-after.xml`), with a resource whose record states a bank's
 * statement (decision 9) and a metaMetadata contribute of LOM 3.2.1's `creator`.
 */
const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" xmlns:imsmd="http://ltsc.ieee.org/xsd/LOM" identifier="as-g3-t01-l01-say-where-it-is">
  <metadata>
    <schema>QTI Package</schema>
    <schemaversion>3.0.1</schemaversion>
    <imsmd:lom>
      <imsmd:general>
        <imsmd:identifier><imsmd:catalog>https://alphascience-grade-3.alpha-beta.app</imsmd:catalog><imsmd:entry>as-g3-t01-l01-say-where-it-is</imsmd:entry></imsmd:identifier>
        <imsmd:title><imsmd:string language="en">Say Where It Is</imsmd:string></imsmd:title>
        <imsmd:language>en</imsmd:language>
      </imsmd:general>
      <imsmd:lifeCycle>
        <imsmd:contribute>
          <imsmd:role><imsmd:source>LOMv1.0</imsmd:source><imsmd:value>author</imsmd:value></imsmd:role>
          <imsmd:entity>${vcards[0]}</imsmd:entity>
        </imsmd:contribute>
        <imsmd:contribute>
          <imsmd:role><imsmd:source>LOMv1.0</imsmd:source><imsmd:value>publisher</imsmd:value></imsmd:role>
          <imsmd:entity>${vcards[1]}</imsmd:entity>
        </imsmd:contribute>
      </imsmd:lifeCycle>
      <imsmd:metaMetadata>
        <imsmd:contribute>
          <imsmd:role><imsmd:source>LOMv1.0</imsmd:source><imsmd:value>creator</imsmd:value></imsmd:role>
          <imsmd:entity>${vcards[1]}</imsmd:entity>
        </imsmd:contribute>
      </imsmd:metaMetadata>
      <imsmd:relation>
        <imsmd:kind><imsmd:source>LOMv1.0</imsmd:source><imsmd:value>isbasedon</imsmd:value></imsmd:kind>
        <imsmd:resource><imsmd:identifier><imsmd:catalog>https://alphascience-grade-3.alpha-beta.app/sha256</imsmd:catalog><imsmd:entry>${"0123456789abcdef".repeat(4)}</imsmd:entry></imsmd:identifier></imsmd:resource>
      </imsmd:relation>
      <imsmd:relation>
        <imsmd:kind><imsmd:source>LOMv1.0</imsmd:source><imsmd:value>isversionof</imsmd:value></imsmd:kind>
        <imsmd:resource><imsmd:identifier><imsmd:catalog>${packageScheme}</imsmd:catalog><imsmd:entry>as-g3-t01-l01-say-where-it-is-aa0d3ff1d085</imsmd:entry></imsmd:identifier></imsmd:resource>
      </imsmd:relation>
      <imsmd:classification>
        <imsmd:purpose><imsmd:source>LOMv1.0</imsmd:source><imsmd:value>educational level</imsmd:value></imsmd:purpose>
        <imsmd:taxonPath>
          <imsmd:source><imsmd:string language="en">https://qti.edullm.ai/grade</imsmd:string></imsmd:source>
          <imsmd:taxon><imsmd:id>03</imsmd:id><imsmd:entry><imsmd:string language="en">Grade 3</imsmd:string></imsmd:entry></imsmd:taxon>
        </imsmd:taxonPath>
      </imsmd:classification>
    </imsmd:lom>
  </metadata>
  <organizations/>
  <resources>
    <resource identifier="pool" type="imsqti_section_xmlv3p0" href="pool.xml">
      <metadata><imsmd:lom><imsmd:educational><imsmd:description><imsmd:string language="en">A statement of what the pool asks.</imsmd:string></imsmd:description></imsmd:educational></imsmd:lom></metadata>
      <file href="pool.xml"/>
    </resource>
  </resources>
</manifest>`;

/**
 * A bank of no item, the resource the manifest lists.
 */
const pool = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-section xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="pool" title="Pool" visible="false"/>`;

/**
 * The text each folded LOM leaf of {@link manifest} holds, by its kind, its parent's kind where it
 * is a string: what the views read.
 */
const folded: readonly (readonly [string, string, string])[] = [
  ["lom:catalog", "lom:identifier", "https://alphascience-grade-3.alpha-beta.app"],
  ["lom:entry", "lom:identifier", "as-g3-t01-l01-say-where-it-is"],
  ["lom:string", "lom:title", "Say Where It Is"],
  ["lom:value", "lom:role", "author"],
  ["lom:source", "lom:role", "LOMv1.0"],
  ["lom:entity", "lom:contribute", vcards[0]],
  ["lom:value", "lom:kind", "isversionof"],
  ["lom:entry", "lom:identifier", "as-g3-t01-l01-say-where-it-is-aa0d3ff1d085"],
  ["lom:value", "lom:purpose", "educational level"],
  ["lom:string", "lom:source.langString", "https://qti.edullm.ai/grade"],
  ["lom:id", "lom:taxon", "03"],
  ["lom:string", "lom:entry.langString", "Grade 3"],
];

layer(NodeServices.layer, { excludeTestServices: true })("the producers' manifest", (scoped) => {
  scoped.effect(
    "folds every LOM leaf a view reads, leaves a description unfolded, and breaks no check",
    () =>
      Effect.gen(function* foldedManifest() {
        /**
         * Oracle: the manifest's own text, each leaf's characters as written, and the producers'
         * shapes the decisions approve. Bound: one package, every Node row of its manifest.
         */
        const fs = yield* FileSystem.FileSystem;
        const dir = yield* scratchDirectory("lom-");
        yield* fs.writeFileString(`${dir}/imsmanifest.xml`, manifest);
        yield* fs.writeFileString(`${dir}/pool.xml`, pool);

        const program = yield* readProgram(
          PackageLocation.Directory({ path: dir }),
          StoredName.make("lom-probe"),
        );
        const nodes = previewRowsOf(program.inputs).Node.filter(
          (row) => row.path === "imsmanifest.xml",
        );
        const values = nodes.map((row) => [row.kind, row.parentKind, row.stringValue] as const);

        for (const [kind, parentKind, text] of folded) {
          assert.isTrue(
            values.some(
              (value) => value[0] === kind && value[1] === parentKind && value[2] === text,
            ),
            `${kind} under ${parentKind} folds ${JSON.stringify(text)}`,
          );
        }

        assert.isTrue(
          nodes.some(
            (row) =>
              row.kind === "lom:string" &&
              row.parentKind === "lom:description" &&
              row.stringValue === "",
          ),
          "a description's string is not folded",
        );
        for (const { kind, package: pkg, parent, parentKind, path, start, stringValue } of nodes) {
          const row = { kind, package: pkg, parent, parentKind, path, start, stringValue };
          assert.isTrue(
            vcardHolds(row),
            `LOM vCard at ${String(start)}, a node of the manifest, a document records are read from, so RecordNode delivers it`,
          );
          if (kind === "lom:value" && isVocabularyKind(parentKind)) {
            assert.isTrue(
              termHolds(parentKind, collapsed(stringValue)),
              `LOM vocabulary at ${String(start)}`,
            );
          }
        }
      }).pipe(Effect.scoped),
  );
});
