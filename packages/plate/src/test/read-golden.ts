/**
 * The read-aloud golden's cases, their pin and their grading: the cases of the read-aloud bench
 * (2026-12-02) whose text reaches {@link read}, each that text and the spans a right reading of
 * it holds and does not, from the reading a K-12 test needs, written before any reading was heard;
 * one grading for the suite (`src/speech/read.golden.test.ts`) and for this module run as a
 * script, which freezes the cases.
 *
 * The bench's other cases are not the reading's to decide from its text: formulas the LaTeX reader
 * refuses before any text reaches it, verse (where its lines end is the said parts' split) and
 * items whose reading depends on their question (punctuation choices, a ratio written as a time);
 * the bench's own end-to-end judge holds those.
 *
 * Most texts are the bank's secure content, so the cases live outside the repository, in the
 * cache, and only their digest is committed: the SHA-256 of their `SHA256SUMS`, which lists every
 * file of the freeze with its own SHA-256. A freeze that changes any byte changes the digest, so
 * the pin names exactly one freeze, and a commit that accepts a changed reading changes the pin.
 *
 * Each frozen case holds its floor: its reading when it was frozen, what read got wrong of it and
 * its lock, an HMAC of its id and its script (or its refusal) keyed by the freeze's `secret`, 32
 * random bytes only the cache holds, so no committed value tells anything of a text. The suite
 * holds today's reading of every case to its floor exactly.
 *
 * A case's reading is right when read says each of its texts, each script keeps read's form (it
 * ends at one `.`, `?` or `!`, or an ellipsis's three periods; no two or four periods run
 * together), every critical span occurs in the joined script (any one of its alternatives) and no
 * absent span does. Spans match on words: case folded, hyphens and dashes as spaces, every other
 * mark dropped; a span written `raw:` matches the script's characters, case folded, with every
 * dash one hyphen and every space one space, so a mark can be required or forbidden.
 *
 * Run as a script, `node src/test/read-golden.ts freeze [<cases.jsonl>] [--rekey <id,...>]`
 * freezes the pinned cases again under today's read (or the cases of the file, one JSON line each:
 * id, group, cls, texts, needed, critical, absent), keeping the pinned freeze's secret, and prints
 * the digests to pin and every change, for the commit's message: by id and by place in a key
 * (`c2 changed`, `a0 removed`) only, never a key's words: those it writes to a file in the cache,
 * whose path it prints first, for review on the machine and never for a commit. It refuses, naming
 * each refused case by its line when its id is one the bench does not name:
 *
 * - A line of the cases file that is no case ({@link casesOf}: empty, blank, invisible or not a
 *   case), by its physical line;
 * - A case whose id, group or class is none the bench names, so no text reaches a change's line;
 * - A case given twice;
 * - A pinned case the cases leave out, so no case is dropped or renamed away;
 * - A case whose texts, needed reading or key changed, unless `--rekey` names it;
 * - A case that reads worse than its pinned floor ({@link worseOf}: right, then a principled refusal,
 *   then wrong), under its new key and, when rekeyed, as pinned too;
 * - A case whose needed reading fails its own key or read's form.
 *
 * So a freeze accepts only readings that are no worse, and every key it changes shows in the
 * commit, as a new {@link readGoldenKeysDigest}. `node src/test/read-golden.ts start <cases.jsonl>`
 * begins a golden from nothing, with a new secret, under the same refusals of lines, names, repeats
 * and needed readings, and refuses a file that holds no case; it refuses while a golden is pinned,
 * and its new secret changes {@link readGoldenSecretDigest}, so a restart is a deliberate commit.
 * The pinned cases cannot be rebuilt from the repository: a machine without them copies the three
 * files of the pinned freeze from one that holds them.
 *
 * @module
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { regex } from "arkregex";
import type { Config } from "effect";
import { Effect, Option, Schema } from "effect";
import { keyedDigest, sha256Hex } from "#plate/digest.ts";
import { read } from "#plate/speech/read.ts";
import type { Read } from "#plate/speech/read.ts";
import { qtiPieCache } from "#plate/test/qti-pie.ts";

/**
 * The SHA-256 of the cases' `SHA256SUMS`, as the freeze printed it for the cases the reading is
 * held to.
 */
export const readGoldenDigest = "c72c96a688052783133d3b3d0095d6e273b11d43bbb115b738a3a639c15b7e2f";

/**
 * The SHA-256 of the pinned cases' keys alone ({@link keysDigestOf}): any change to a case's
 * texts, needed reading or spans changes it, so every key a freeze changes shows in the commit.
 */
export const readGoldenKeysDigest =
  "2bc973f69d2ed81bf4d8baf9c266152bc880eeffd41061f9204ae5e33eb7e03d";

/**
 * The SHA-256 of the pinned freeze's secret: a golden begun anew (`start`) has a new secret, so a
 * restart shows in the commit.
 */
export const readGoldenSecretDigest =
  "96259159382e97aa42eb16766417efb6d421ea4d5fbd67e5bc942100e017a412";

/**
 * The directory of the cases of a freeze, `.cache/qti-pie/read-aloud-golden` and then its digest
 * under `HOME`.
 *
 * @param digest The freeze's digest.
 * @returns The setting.
 */
const freezeDirectory = (digest: string): Config.Config<string> =>
  qtiPieCache("read-aloud-golden", digest);

/**
 * The directory the cases {@link readGoldenDigest} pins are read from.
 */
export const readGoldenDirectory: Config.Config<string> = freezeDirectory(readGoldenDigest);

/**
 * The bench's groups: a case's group is one of them, so no text can reach a change's line.
 */
const GROUPS: ReadonlySet<string> = new Set(["corner", "equations", "latex", "poetry"]);

/**
 * The bench's classes: a case's class is one of them, so no text can reach a change's line.
 */
const CLASSES: ReadonlySet<string> = new Set([
  "abbreviation",
  "algebra/absolute-value",
  "algebra/compound-inequality",
  "algebra/mixed-number",
  "algebra/multi-step-equation",
  "algebra/negative-exponent-of-power",
  "algebra/nested-grouping",
  "algebra/plus-minus-complex",
  "algebra/quadratic-formula",
  "algebra/quadratic-with-parameter",
  "algebra/radical-with-variables",
  "algebra/rational-exponent",
  "algebra/rational-expression",
  "algebra/recursive-sequence",
  "algebra/system-of-equations",
  "algebra/variable-exponent",
  "blank",
  "caps",
  "chemical-formula",
  "chemistry/parenthesized-group",
  "chemistry/polyatomic-ion-charge",
  "chemistry/reaction-arrow",
  "chemistry/simple-formula",
  "chemistry/states-of-matter",
  "date",
  "decimal",
  "degree-angle",
  "degree-temperature",
  "ellipsis",
  "exponent",
  "footnote",
  "fraction",
  "function-notation",
  "functions/composition",
  "functions/end-behavior",
  "functions/interval-notation",
  "functions/inverse-function",
  "functions/log-with-base",
  "functions/natural-log",
  "functions/rational-function",
  "functions/trig-degrees",
  "functions/trig-fraction",
  "functions/trig-squared",
  "geometry",
  "geometry/angle-measure",
  "geometry/circle-area",
  "geometry/congruence",
  "geometry/delta-as-triangle",
  "geometry/prime-notation",
  "geometry/pythagorean",
  "geometry/segment-bar",
  "geometry/similar-triangles",
  "geometry/three-letter-angle",
  "geometry/transformation-rule",
  "geometry/volume-units",
  "inequality",
  "interval",
  "latex/brace-comma-thousands",
  "latex/cdot-inverse",
  "latex/circ-degree",
  "latex/cup-interval",
  "latex/dfrac",
  "latex/div",
  "latex/frac",
  "latex/greek-pi",
  "latex/html-entity",
  "latex/le-glued",
  "latex/left-right",
  "latex/log-subscript",
  "latex/mathrm-chemistry",
  "latex/mathrm-unit",
  "latex/mixed-number-frac",
  "latex/neq",
  "latex/nth-root",
  "latex/overline-repeating",
  "latex/pm",
  "latex/rightarrow",
  "latex/sqrt",
  "latex/superscript-braces",
  "latex/text-and-spacing",
  "latex/times-unbraced-exponent",
  "latex/to-infty",
  "latex/triangle-prime",
  "mixed-number",
  "money",
  "negative",
  "ordinal",
  "paragraph-number",
  "percent",
  "physics/acceleration-units",
  "physics/delta-quantities",
  "physics/kinetic-energy",
  "physics/momentum-units",
  "physics/newtons-second-law",
  "physics/ohm-unit",
  "physics/scientific-notation",
  "physics/scientific-notation-negative",
  "physics/significant-figures",
  "range",
  "ratio",
  "refused/trig-fraction",
  "roman-numeral",
  "root",
  "set",
  "slash",
  "statistics/conditional-probability",
  "statistics/margin-of-error",
  "statistics/range-dash",
  "time",
  "unit",
  "year",
]);

/**
 * A case's id: a group's letter and three digits.
 */
const CASE_ID = regex("^[a-z][0-9]{3}$", "u");

/**
 * One case as the bench gives it: the texts read is given, in order, and its key.
 */
const Given = Schema.Struct({
  absent: Schema.Array(Schema.String),
  cls: Schema.String,
  critical: Schema.Array(Schema.String),
  group: Schema.String,
  id: Schema.String,
  needed: Schema.String,
  texts: Schema.Array(Schema.String),
});

/**
 * A case's reading: its lock and what it gets wrong.
 */
const Reading = Schema.Struct({ lock: Schema.String, misses: Schema.Array(Schema.String) });

/**
 * One frozen case: as given, with its floor, its reading when it was frozen.
 */
const Case = Schema.Struct({ ...Given.fields, floor: Reading });

/**
 * {@link Case}'s type.
 */
export type Case = typeof Case.Type;

/**
 * A hyphen or a dash.
 */
const DASH = regex("[‐-―-]", "gu");

/**
 * A hyphen, a dash or the minus sign.
 */
const MINUS_OR_DASH = regex("[‐-―−-]", "gu");

/**
 * A run of anything but a word's letters, digits and apostrophe.
 */
const NOT_WORD = regex("[^a-z0-9' ]+", "gu");

/**
 * A run of spaces.
 */
const SPACES = regex("\\s+", "gu");

/**
 * A script's end at exactly one `.`, `?` or `!`, or at an ellipsis's three periods.
 */
const ONE_END = regex("(?<![.?!])[.?!]$|(?<!\\.)\\.\\.\\.$", "u");

/**
 * Two periods together, or four or more: never an ellipsis's three.
 */
const STRAY_PERIODS = regex("(?<!\\.)\\.\\.(?!\\.)|\\.{4,}", "u");

/**
 * The two spaces between a digest and its file's name in `SHA256SUMS`.
 */
const SUMS_GAP = regex(" {2}", "u");

/**
 * A text's words for matching: compatibility-normalized, case folded, the right single quote as
 * an apostrophe, hyphens and dashes as spaces, every other mark dropped, spaces collapsed, with a
 * space at each end so a span matches whole words.
 *
 * @param text The text.
 * @returns Its words.
 */
const wordsOf = (text: string): string =>
  ` ${text
    .normalize("NFKC")
    .toLowerCase()
    .replaceAll("’", "'")
    .replaceAll(DASH, " ")
    .replaceAll(NOT_WORD, " ")
    .replaceAll(SPACES, " ")
    .trim()} `;

/**
 * A text's characters for a `raw:` span: compatibility-normalized, case folded, the right single
 * quote as an apostrophe, every hyphen or dash one hyphen, every run of spaces one space.
 *
 * @param text The text.
 * @returns Its characters.
 */
const charactersOf = (text: string): string =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replaceAll("’", "'")
    .replaceAll(DASH, "-")
    .replaceAll(SPACES, " ");

/**
 * A text's signs for finding a refused character in it: every hyphen (U+002D, U+2010 to U+2015)
 * and the minus sign (U+2212) one hyphen, so a refusal that names the minus read hears in a hyphen
 * is found in the text that holds the hyphen.
 *
 * @param text The text.
 * @returns Its signs.
 */
const signsOf = (text: string): string => text.replaceAll(MINUS_OR_DASH, "-");

/**
 * Tell whether a refusal is principled: one of the case's texts, as written or in its compatibility
 * form (NFKC), holds the character it names as named (never normalized itself, so a compatibility
 * character such as ① is found only where it is written), with every hyphen, dash and minus sign as
 * one. A refusal that names no character (read refuses a script that fails its own form) is held by
 * every text.
 *
 * @param character The character the refusal names.
 * @param texts The case's texts.
 * @returns Whether a text holds it.
 */
export const isSourced = (character: string, texts: readonly string[]): boolean =>
  texts.some(
    (one) =>
      signsOf(one).includes(signsOf(character)) ||
      signsOf(one.normalize("NFKC")).includes(signsOf(character)),
  );

/**
 * Tell whether a script holds a span: by words, or by characters for a `raw:` span.
 *
 * @param script The script.
 * @param span The span.
 * @returns Whether it occurs.
 */
const holds = (script: string, span: string): boolean =>
  span.startsWith("raw:")
    ? charactersOf(script).includes(charactersOf(span.slice(4)))
    : wordsOf(script).includes(wordsOf(span));

/**
 * What a reading gets wrong of a case's key: `c<i>` for each critical span none of whose
 * alternatives occurs, `a<i>` for each absent span that does.
 *
 * @param c The case.
 * @param script The reading.
 * @returns The misses.
 */
export const keyMissesOf = (
  c: Pick<Case, "absent" | "critical">,
  script: string,
): readonly string[] => [
  ...c.critical.flatMap((span, at) =>
    span.split("|").some((one) => one.trim() !== "" && holds(script, one)) ? [] : [`c${at}`],
  ),
  ...c.absent.flatMap((span, at) => (holds(script, span) ? [`a${at}`] : [])),
];

/**
 * The form a script breaks: `end` when it does not end at exactly one `.`, `?` or `!` or an
 * ellipsis, `dots` for periods run together that are no ellipsis.
 *
 * @param script The script.
 * @returns The breaks.
 */
export const formMissesOf = (script: string): readonly string[] => [
  ...(ONE_END.test(script) ? [] : ["end"]),
  ...(STRAY_PERIODS.test(script) ? ["dots"] : []),
];

/**
 * A case's reading by today's read: its lock, an HMAC of the case's id and its joined script (or
 * its refusal) keyed by the secret, and what it gets wrong: `refused U+…` when read refuses one of
 * its texts by a character a text holds ({@link isSourced}: a principled refusal), with `unsourced`
 * too when no text holds it (so it ranks as wrong), none when it is right; with the script or the
 * refusal, for a failure's message.
 *
 * @param c The case.
 * @param secret The lock's key: the freeze's secret, which only the cache holds.
 * @param say The reading: read, wherever a case is frozen or held to its floor.
 * @returns The reading.
 */
export const readingOf = (
  c: Pick<Case, "absent" | "critical" | "id" | "texts">,
  secret: string,
  say: (text: string) => Read,
): { readonly lock: string; readonly misses: readonly string[]; readonly script: string } => {
  const scripts: string[] = [];
  for (const text of c.texts) {
    const said = say(text);
    if (!said.ok) {
      const point = said.character.codePointAt(0) ?? 0;
      const refused = `refused U+${point.toString(16).toUpperCase().padStart(4, "0")}`;
      const sourced = isSourced(said.character, c.texts);
      return {
        lock: keyedDigest(secret, [c.id, refused]).toString("hex").slice(0, 16),
        misses: sourced ? [refused] : [refused, "unsourced"],
        script: `(${refused}: ${JSON.stringify(said.character)})`,
      };
    }
    scripts.push(said.script);
  }
  const script = scripts.join(" ");
  const broken = new Set(scripts.flatMap((one) => formMissesOf(one)));
  return {
    lock: keyedDigest(secret, [c.id, script]).toString("hex").slice(0, 16),
    misses: [...keyMissesOf(c, script), ...["end", "dots"].filter((kind) => broken.has(kind))],
    script,
  };
};

/**
 * Tell whether a reading's misses are a refusal.
 *
 * @param misses The misses.
 * @returns Whether read refused the case.
 */
const isRefusal = (misses: readonly string[]): boolean =>
  misses.length === 1 && misses[0]?.startsWith("refused ") === true;

/**
 * What makes a reading worse than a floor, in the order right, then a refusal, then wrong: wrong
 * audio is the harm, a refusal costs only a recording (read refuses what no rule of it says). A
 * right floor is worsened by any miss, a refusal among them; a refused floor only by a wrong
 * reading; a wrong floor by a miss it did not have, never by a refusal.
 *
 * @param misses Today's misses.
 * @param floor The floor's misses.
 * @returns The misses that make it worse: none when it is no worse.
 */
export const worseOf = (misses: readonly string[], floor: readonly string[]): readonly string[] => {
  if (floor.length === 0) {
    return misses;
  }
  if (misses.length === 0 || isRefusal(misses)) {
    return [];
  }
  return isRefusal(floor) ? misses : misses.filter((miss) => !floor.includes(miss));
};

/**
 * A file's bytes.
 *
 * @param file The file.
 * @returns Its bytes.
 */
const bytesOf = (file: string): Effect.Effect<Uint8Array, Error> =>
  Effect.tryPromise({
    catch: (cause) => new Error(`reading ${file}`, { cause }),
    try: () => readFile(file),
  });

/**
 * The lines of a JSON Lines file's bytes, each decoded.
 *
 * @param bytes The bytes.
 * @param decode A line's decoder.
 * @returns The values.
 */
const linesOf = <A>(bytes: Uint8Array, decode: (line: string) => A): readonly A[] =>
  new TextDecoder()
    .decode(bytes)
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => decode(line));

/**
 * A freeze's cases and its secret: it fails unless `SHA256SUMS` hashes to the digest and lists
 * `cases.jsonl` and `secret` with the SHA-256 their bytes have, so nothing reads unpinned cases.
 *
 * @param digest The freeze's digest.
 * @returns The cases and the secret.
 */
const frozenAt = (digest: string) =>
  Effect.gen(function* () {
    const root = yield* freezeDirectory(digest);
    const sums = yield* bytesOf(path.join(root, "SHA256SUMS"));
    const file = yield* bytesOf(path.join(root, "cases.jsonl"));
    const secret = yield* bytesOf(path.join(root, "secret"));
    const listed = new Map(
      linesOf(sums, (line) => {
        const [hash = "", name = ""] = line.split(SUMS_GAP);
        return [name, hash] as const;
      }),
    );
    if (
      sha256Hex(sums) !== digest ||
      listed.get("cases.jsonl") !== sha256Hex(file) ||
      listed.get("secret") !== sha256Hex(secret)
    ) {
      return yield* Effect.fail(
        new Error(`${root} is not the freeze ${digest}: its digests differ`),
      );
    }
    return {
      cases: linesOf(file, Schema.decodeUnknownSync(Schema.fromJsonString(Case))),
      secret: new TextDecoder().decode(secret).trim(),
      secretDigest: sha256Hex(secret),
    };
  });

/**
 * The pinned cases and their secret.
 */
export const pinnedCases: Effect.Effect<
  { readonly cases: readonly Case[]; readonly secret: string; readonly secretDigest: string },
  Error | Config.ConfigError
> = frozenAt(readGoldenDigest);

/**
 * The SHA-256 of cases' keys: one line per case, by id, of its id, texts, needed reading and spans.
 *
 * @param cases The cases.
 * @returns The digest.
 */
export const keysDigestOf = (
  cases: readonly Pick<Case, "absent" | "critical" | "id" | "needed" | "texts">[],
): string =>
  sha256Hex(
    new TextEncoder().encode(
      cases
        .toSorted((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
        .map((c) => `${JSON.stringify([c.id, c.texts, c.needed, c.critical, c.absent])}\n`)
        .join(""),
    ),
  );

/**
 * Tell whether two cases have the same key: texts, needed reading and spans.
 *
 * @param a A case.
 * @param b Another.
 * @returns Whether they do.
 */
const sameKey = (a: typeof Given.Type, b: typeof Given.Type): boolean =>
  keysDigestOf([{ ...a, id: "" }]) === keysDigestOf([{ ...b, id: "" }]);

/**
 * Write a freeze into the cache and print its three digests and its changes.
 *
 * @param cases The frozen cases.
 * @param secret The secret.
 * @param changes Every change, for the commit's message.
 * @returns Nothing.
 */
const written = (
  cases: readonly Case[],
  secret: string,
  changes: readonly string[],
  review: readonly string[],
) =>
  Effect.gen(function* () {
    const file = new TextEncoder().encode(
      cases.map((c) => `${JSON.stringify(Schema.encodeSync(Case)(c))}\n`).join(""),
    );
    const secretBytes = new TextEncoder().encode(`${secret}\n`);
    const sums = new TextEncoder().encode(
      `${sha256Hex(file)}  cases.jsonl\n${sha256Hex(secretBytes)}  secret\n`,
    );
    const digest = sha256Hex(sums);
    const root = yield* freezeDirectory(digest);
    yield* Effect.tryPromise({
      catch: (cause) => new Error(`writing ${root}`, { cause }),
      try: async () => {
        await mkdir(root, { recursive: true });
        await writeFile(path.join(root, "cases.jsonl"), file);
        await writeFile(path.join(root, "secret"), secretBytes);
        await writeFile(path.join(root, "SHA256SUMS"), sums);
      },
    });
    const reviewFile = path.join(path.dirname(root), "review", `${digest}.txt`);
    if (review.length > 0) {
      yield* Effect.tryPromise({
        catch: (cause) => new Error(`writing ${reviewFile}`, { cause }),
        try: async () => {
          await mkdir(path.dirname(reviewFile), { recursive: true });
          await writeFile(reviewFile, `${review.join("\n")}\n`);
        },
      });
    }
    const shown = (where: string): string => `~/${path.relative(homedir(), where)}`;
    yield* Effect.log(
      [
        ...(review.length > 0
          ? [
              `the bank's secure words of each rekeyed case, for review on this machine only and NEVER for a commit, are in ${shown(reviewFile)}`,
            ]
          : []),
        `froze ${cases.length} cases at ${shown(root)}`,
        `pin readGoldenDigest = "${digest}"`,
        `pin readGoldenKeysDigest = "${keysDigestOf(cases)}"`,
        `pin readGoldenSecretDigest = "${sha256Hex(secretBytes)}"`,
        `changes (${changes.length}), for the commit's message:`,
        ...changes.map((change) => `- ${change}`),
      ].join("\n"),
    );
  });

/**
 * A line that holds only spaces.
 */
const BLANK = regex("^\\s+$", "u");

/**
 * A line that holds only spaces and invisible format characters, one at least.
 */
const INVISIBLE = regex("^[\\s\\p{Cf}]+$", "u");

/**
 * Why a line of a cases file is no case: empty, blank (spaces only), invisible (format characters,
 * with or without spaces), or not a case (anything else that does not decode as one).
 */
export type NoCase = "blank" | "empty" | "invisible" | "not a case";

/**
 * A cases file's cases, each line one, its last line ended by a newline or not; or each physical
 * line that is no case, by its number counted from one, and why.
 *
 * @param text The file's text.
 * @returns The cases, or the lines that are none.
 */
export const casesOf = (
  text: string,
):
  | { readonly ok: true; readonly cases: readonly (typeof Given.Type)[] }
  | {
      readonly ok: false;
      readonly lines: readonly { readonly line: number; readonly why: NoCase }[];
    } => {
  const lines = text.split("\n");
  const body = lines.at(-1) === "" ? lines.slice(0, -1) : lines;
  const decoded = body.map((line) =>
    Schema.decodeUnknownOption(Schema.fromJsonString(Given))(line),
  );
  const whyOf = (line: string): NoCase =>
    line === ""
      ? "empty"
      : BLANK.test(line)
        ? "blank"
        : INVISIBLE.test(line)
          ? "invisible"
          : "not a case";
  const bad = decoded.flatMap((one, at) =>
    Option.isSome(one) ? [] : [{ line: at + 1, why: whyOf(body[at] ?? "") }],
  );
  return bad.length > 0
    ? { lines: bad, ok: false }
    : { cases: decoded.flatMap((one) => (Option.isSome(one) ? [one.value] : [])), ok: true };
};

/**
 * The cases a file holds: its bytes read by {@link casesOf}, which the suite proves, so a case's
 * place in the file is its physical line.
 *
 * @param input The file, one JSON line each.
 * @returns The cases; it fails naming each line that is no case.
 */
const givenIn = (input: string) =>
  Effect.gen(function* () {
    const found = casesOf(new TextDecoder().decode(yield* bytesOf(input)));
    if (!found.ok) {
      return yield* Effect.fail(
        new Error(
          `refused: ${found.lines.map(({ line, why }) => `line ${String(line)} is ${why}`).join("; ")}: a case is one line, and every line is one`,
        ),
      );
    }
    return found.cases;
  });

/**
 * Each case whose id, group or class is none the bench names.
 *
 * @param given The cases.
 * @returns One line each, by its physical line in the input, never its words.
 */
const unnamedOf = (given: readonly (typeof Given.Type)[]): readonly string[] =>
  given.flatMap((c, at) =>
    CASE_ID.test(c.id) && GROUPS.has(c.group) && CLASSES.has(c.cls)
      ? []
      : [`the case at line ${at + 1} has an id, group or class the bench does not name`],
  );

/**
 * Refuse cases unless each has a name the bench gives and none is given twice: an unnamed case by
 * its line alone, before any other refusal names a case.
 *
 * @param given The cases.
 * @returns Nothing; it fails on an unnamed or repeated case.
 */
const namedOnce = (given: readonly (typeof Given.Type)[]) =>
  Effect.gen(function* () {
    const unnamed = unnamedOf(given);
    if (unnamed.length > 0) {
      return yield* Effect.fail(new Error(`refused: ${unnamed.join("; ")}`));
    }
    const repeated = [...new Set(given.map((c) => c.id))].filter(
      (id) => given.filter((c) => c.id === id).length > 1,
    );
    if (repeated.length > 0) {
      return yield* Effect.fail(new Error(`refused: given more than once: ${repeated.join(", ")}`));
    }
  });

/**
 * Each case whose needed reading fails its own key or read's form.
 *
 * @param given The cases, each with a name the bench gives.
 * @returns One line each, by id.
 */
const unsoundOf = (given: readonly (typeof Given.Type)[]): readonly string[] =>
  given.flatMap((c) => {
    const misses = [...keyMissesOf(c, c.needed), ...formMissesOf(c.needed)];
    return misses.length === 0 ? [] : [`${c.id}: ${JSON.stringify(misses)}`];
  });

/**
 * Freeze the pinned cases again, or a file's, under today's read, keeping the pinned secret.
 *
 * @param input The cases' file; the pinned cases when absent.
 * @param rekeyed The ids whose key may change.
 * @returns Nothing; it fails on each refusal the module states.
 */
const freeze = (input: string | undefined, rekeyed: ReadonlySet<string>) =>
  Effect.gen(function* () {
    const pinned = yield* pinnedCases;
    const decodeGiven = Schema.decodeUnknownSync(Schema.fromJsonString(Given));
    const given =
      input === undefined
        ? pinned.cases.map((c) => decodeGiven(JSON.stringify(c)))
        : yield* givenIn(input);
    yield* namedOnce(given);
    const ids = new Set(given.map((c) => c.id));
    const before = new Map(pinned.cases.map((c) => [c.id, c] as const));
    const refusals = [
      ...unsoundOf(given).map((line) => `needed reading fails its key or form: ${line}`),
      ...pinned.cases.flatMap((c) => (ids.has(c.id) ? [] : [`left out: ${c.id}`])),
      ...given.flatMap((c) => {
        const was = before.get(c.id);
        return was !== undefined && !sameKey(was, c) && !rekeyed.has(c.id)
          ? [`key changed without --rekey: ${c.id}`]
          : [];
      }),
    ];
    const cases: Case[] = given.map((c) => {
      const { lock, misses } = readingOf(c, pinned.secret, read);
      return { ...c, floor: { lock, misses } };
    });
    for (const c of cases) {
      const was = before.get(c.id);
      if (was === undefined) {
        continue;
      }
      const added = worseOf(c.floor.misses, was.floor.misses);
      const underPinned = [
        ...worseOf(readingOf(was, pinned.secret, read).misses, was.floor.misses),
        ...worseOf(
          readingOf({ ...was, texts: c.texts }, pinned.secret, read).misses,
          was.floor.misses,
        ),
      ].filter((miss, at, all) => all.indexOf(miss) === at);
      if (added.length > 0) {
        refusals.push(`reads worse than its floor: ${c.id} ${JSON.stringify(added)}`);
      }
      if (underPinned.length > 0) {
        refusals.push(
          `reads worse than its floor under its pinned key: ${c.id} ${JSON.stringify(underPinned)}`,
        );
      }
    }
    if (refusals.length > 0) {
      return yield* Effect.fail(new Error(`refused: ${refusals.join("; ")}`));
    }
    const placesOf = (
      was: readonly string[],
      now: readonly string[],
      kind: string,
    ): readonly string[] =>
      Array.from({ length: Math.max(was.length, now.length) }, (_, at) =>
        was[at] === now[at]
          ? []
          : [
              `${kind}${at} ${was[at] === undefined ? "added" : now[at] === undefined ? "removed" : "changed"}`,
            ],
      ).flat();
    const review: string[] = [];
    const changes = [
      ...(given
        .filter((c) => before.has(c.id))
        .map((c) => c.id)
        .join("\n") ===
      pinned.cases
        .filter((c) => ids.has(c.id))
        .map((c) => c.id)
        .join("\n")
        ? []
        : ["the cases are in a new order"]),
      ...cases.flatMap((c) => {
        const was = before.get(c.id);
        if (was === undefined) {
          return [`${c.id} added, misses ${JSON.stringify(c.floor.misses)}`];
        }
        if (!sameKey(was, c)) {
          review.push(
            `${c.id} was ${JSON.stringify([was.texts, was.needed, was.critical, was.absent])}`,
          );
          review.push(`${c.id} now ${JSON.stringify([c.texts, c.needed, c.critical, c.absent])}`);
        }
        return [
          ...(was.group === c.group && was.cls === c.cls
            ? []
            : [`${c.id} moved from ${was.group} ${was.cls} to ${c.group} ${c.cls}`]),
          ...(sameKey(was, c)
            ? []
            : [
                `${c.id} rekeyed: texts ${was.texts.join("\n") === c.texts.join("\n") ? "kept" : "changed"}, needed ${was.needed === c.needed ? "kept" : "changed"}, spans ${JSON.stringify([...placesOf(was.critical, c.critical, "c"), ...placesOf(was.absent, c.absent, "a")])}, misses ${JSON.stringify(was.floor.misses)} -> ${JSON.stringify(c.floor.misses)}`,
              ]),
          ...(was.floor.lock === c.floor.lock
            ? []
            : [
                `${c.id} reads anew, misses ${JSON.stringify(was.floor.misses)} -> ${JSON.stringify(c.floor.misses)}`,
              ]),
        ];
      }),
    ];
    yield* written(cases, pinned.secret, changes, review);
  });

/**
 * Tell whether a digest pins a golden: every digest but the empty one a restart's commit writes.
 *
 * @param digest The digest.
 * @returns Whether it pins one.
 */
const isPinned = (digest: string): boolean => digest !== "";

/**
 * Begin a golden from nothing: a file's cases under today's read, with a new secret.
 *
 * @param input The cases' file.
 * @returns Nothing; it fails while a golden is pinned, on an unnamed or repeated case, and on a
 *   needed reading that fails its key or read's form.
 */
const start = (input: string) =>
  Effect.gen(function* () {
    if (isPinned(readGoldenDigest)) {
      return yield* Effect.fail(
        new Error(
          "a golden is pinned: to begin anew, a commit first empties readGoldenDigest, readGoldenKeysDigest and readGoldenSecretDigest",
        ),
      );
    }
    const given = yield* givenIn(input);
    if (given.length === 0) {
      return yield* Effect.fail(new Error("refused: the cases file holds no case"));
    }
    yield* namedOnce(given);
    const unsound = unsoundOf(given);
    if (unsound.length > 0) {
      return yield* Effect.fail(
        new Error(`needed readings that fail their key or form: ${unsound.join("; ")}`),
      );
    }
    const secret = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("hex");
    const cases: Case[] = given.map((c) => {
      const { lock, misses } = readingOf(c, secret, read);
      return { ...c, floor: { lock, misses } };
    });
    yield* written(cases, secret, [`started with ${cases.length} cases`], []);
  });

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [mode, ...rest] = process.argv.slice(2);
  const at = rest.indexOf("--rekey");
  const rekeyed = new Set(
    at === -1 ? [] : (rest[at + 1] ?? "").split(",").filter((id) => id !== ""),
  );
  const files = at === -1 ? rest : [...rest.slice(0, at), ...rest.slice(at + 2)];
  await Effect.runPromise(
    mode === "freeze" && files.length <= 1
      ? freeze(files[0], rekeyed)
      : mode === "start" && files.length === 1 && files[0] !== undefined && at === -1
        ? start(files[0])
        : Effect.fail(
            new Error(
              "usage: node src/test/read-golden.ts freeze [<cases.jsonl>] [--rekey <id,...>] | start <cases.jsonl>",
            ),
          ),
  );
}
