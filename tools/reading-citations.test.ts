/**
 * The spec readings are cited by slug alone. Each reading of `docs/spec-readings.md` bears a
 * permanent slug, and its list number is only its position: two lanes that add a reading at once
 * once took the same number, and a ruling a lane or a host had cited by number was renumbered under
 * them. So no file git tracks cites a reading by a number, and every slug a citation's own form
 * names is one the register holds.
 *
 * A citation is the word, singular or plural and in either case, then what it names, past spaces,
 * tabs, and a line break with the next line's comment leader. A digit there is a citation by
 * number, refused wherever it stands. A slug in backticks (escaped inside a template literal) after
 * `spec reading`, `(reading` or the plural, and each slug the plural's list joins by commas, `and`
 * or `or`, is one the register holds; the word alone before one slug is also the verb ("a relation
 * reading `value`"), held only to cite no number. A legacy label there (`R`, then a digit, as
 * `R15-k`) is refused as a number is, and a formal citation names no reading the register holds
 * withdrawn (its headline **Withdrawn.**).
 *
 * The register is held to its own form: every entry past its section's first reading is a reading
 * its slug names, so no rule stands under a label the citations cannot name, and every path it
 * names in backticks, from the root (`packages/...`) or through a package's alias
 * (`#<package>/...`), is one the tree holds. pantry's census holds the rest of the register's
 * shape (`packages/pantry/src/test/alignment.test.ts`): each reading named once, by a slug no
 * other bears.
 *
 * @module
 */
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { execFileSync } from "node:child_process";
import { isUtf8 } from "node:buffer";
import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmdirSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { assert, describe, it, onTestFinished } from "@effect/vitest";

/**
 * The repository's root, from which git lists the files it tracks.
 */
const root = path.resolve(import.meta.dirname, "..");

/**
 * What the walk reads of a text, and all it reads: a string is one, and the budget's counting
 * reader ({@link counted}) is another, so no character reaches the walk but through these.
 */
interface Text {
  readonly charAt: (at: number) => string;
  readonly indexOf: (sought: string, from: number) => number;
  readonly slice: (from: number, to: number) => string;
  readonly startsWith: (sought: string, at: number) => boolean;
}

/**
 * Whether a character is a word's: an ASCII letter, a digit or an underscore.
 *
 * @param character - The character, empty past either end.
 * @returns Whether it is.
 */
const wordCharacter = (character: string): boolean =>
  (character >= "a" && character <= "z") ||
  (character >= "A" && character <= "Z") ||
  (character >= "0" && character <= "9") ||
  character === "_";

/**
 * Whether a character is a digit.
 *
 * @param character - The character, empty past either end.
 * @returns Whether it is.
 */
const digit = (character: string): boolean => character >= "0" && character <= "9";

/**
 * The length of a comment's leader at a place: `//`, `--`, `#`, or a star that ends no comment; 0
 * where none stands.
 *
 * @param text - The text.
 * @param at - The place.
 * @returns The leader's length.
 */
const leaderAt = (text: Text, at: number): number =>
  ["//", "--", "#", "*"].find(
    (written) => text.startsWith(written, at) && !text.startsWith("*/", at),
  )?.length ?? 0;

/**
 * Skip what may stand between a citation's word and what it names, or between two of its slugs:
 * spaces and tabs, and a line break with the next line's comment leader (a star that ends no
 * comment, `//`, `--` or `#`).
 *
 * @param text - The text.
 * @param from - Where the gap may start.
 * @returns Where it ends, `from` itself where there is none.
 */
const pastGap = (text: Text, from: number): number => {
  let at = from;
  for (;;) {
    const blank = text.charAt(at);
    if (blank === " " || blank === "\t") {
      at += 1;
    } else if (blank === "\n") {
      at += 1;
      while (text.charAt(at) === " " || text.charAt(at) === "\t") {
        at += 1;
      }

      at += leaderAt(text, at);
    } else {
      return at;
    }
  }
};

/**
 * A slug read in backticks, and where its closing backtick ends.
 */
interface Ticked {
  readonly end: number;
  readonly slug: string;
}

/**
 * Read a slug in backticks, each backtick escaped or not, at a place in a text.
 *
 * @param text - The text.
 * @param from - Where the slug's opening backtick, or its escape, stands.
 * @returns The slug and where its closing backtick ends, or none.
 */
const tickedAt = (text: Text, from: number): Ticked | undefined => {
  const open = text.startsWith("\\`", from) ? from + 2 : from + 1;
  if (text.charAt(open - 1) !== "`") {
    return undefined;
  }

  let at = open;
  while (wordCharacter(text.charAt(at)) || text.charAt(at) === "-") {
    at += 1;
  }

  const close = text.startsWith("\\`", at) ? at + 2 : at + 1;

  return at > open && text.charAt(close - 1) === "`"
    ? { end: close, slug: text.slice(open, at) }
    : undefined;
};

/**
 * One citation: whether a digit follows its word, whether a legacy label (`R`, then a digit, as
 * `R15-k`) does, whether its form is a citation's alone, and the slugs it names in order.
 */
interface Citation {
  readonly byLabel: boolean;
  readonly byNumber: boolean;
  readonly formal: boolean;
  readonly slugs: readonly string[];
}

/**
 * Read the slugs a plural citation's list names after its first: each joined by a comma, `and` or
 * `or`.
 *
 * @param text - The text.
 * @param from - Where the first slug ends.
 * @returns The slugs that follow, in order.
 */
const listedAfter = (text: Text, from: number): readonly string[] => {
  const comma = text.charAt(from) === ",";
  const afterComma = pastGap(text, comma ? from + 1 : from);
  const conjunction = ["and", "or"].find(
    (word) =>
      text.startsWith(word, afterComma) && !wordCharacter(text.charAt(afterComma + word.length)),
  );
  if (!comma && (conjunction === undefined || afterComma === from)) {
    return [];
  }

  const next =
    conjunction === undefined ? afterComma : pastGap(text, afterComma + conjunction.length);
  const named = tickedAt(text, next);

  return named === undefined ? [] : [named.slug, ...listedAfter(text, named.end)];
};

/**
 * Where the spaces before a place start: the place itself where none stands before it.
 *
 * @param text - The text.
 * @param before - The place.
 * @returns Where the spaces start.
 */
const pastGapBackwards = (text: Text, before: number): number => {
  let at = before;
  while (text.charAt(at - 1) === " " || text.charAt(at - 1) === "\t") {
    at -= 1;
  }

  return at;
};

/**
 * Read the citation whose word's tail, `eading`, stands at a place, none where no word of a
 * citation stands there.
 *
 * @param text - The text.
 * @param at - Where `eading` stands.
 * @returns The citation, or none.
 */
const citationAt = (text: Text, at: number): Citation | undefined => {
  const word = at - 1;
  const plural = text.charAt(at + 6) === "s";
  const end = at + (plural ? 7 : 6);
  if (
    !"Rr".includes(text.charAt(word)) ||
    wordCharacter(text.charAt(word - 1)) ||
    wordCharacter(text.charAt(end))
  ) {
    return undefined;
  }

  const next = pastGap(text, end);
  const named = next > end ? tickedAt(text, next) : undefined;
  const before = pastGapBackwards(text, word);

  return {
    byLabel: next > end && text.charAt(next) === "R" && digit(text.charAt(next + 1)),
    byNumber: next > end && digit(text.charAt(next)),
    formal:
      plural ||
      text.charAt(word - 1) === "(" ||
      (before >= 4 && text.slice(before - 4, before).toLowerCase() === "spec"),
    slugs: named === undefined ? [] : [named.slug, ...(plural ? listedAfter(text, named.end) : [])],
  };
};

/**
 * A citation and the line, from 1, it stands on.
 */
interface Located {
  readonly citation: Citation;
  readonly line: number;
}

/**
 * Every citation of a text, in order, with its line: one forward walk, which finds each word's tail
 * (`eading`, from the second character on) once and passes each line break before the last of them
 * once, so its two searches pass each character once each, and the five after each tail found
 * once more; what reads around a tail reads the citation there and the gaps beside it.
 *
 * @param text - The text.
 * @returns The citations with their lines.
 */
const citationsIn = (text: Text): readonly Located[] => {
  const found: Located[] = [];
  let line = 1;
  let lineEnd = text.indexOf("\n", 0);
  for (let at = text.indexOf("eading", 1); at >= 1; at = text.indexOf("eading", at + 1)) {
    while (lineEnd !== -1 && lineEnd < at) {
      line += 1;
      lineEnd = text.indexOf("\n", lineEnd + 1);
    }

    const cited = citationAt(text, at);
    if (cited !== undefined) {
      found.push({ citation: cited, line });
    }
  }

  return found;
};

/**
 * What the register's own lines say of its readings: the slugs they bear, the ones whose headline
 * is **Withdrawn.**, and the lines, from 1, that start an entry no slug names.
 *
 * A reading is a line `N. [`slug`] **`, its headline the bold text there; a withdrawn one's is
 * `**Withdrawn.**`, and no citation may name it. An entry is a paragraph that starts at a line's
 * first column after a blank line, past its section's first reading: each is a reading, or a `## `
 * heading that opens the next section. A section's introduction, before its first reading, is
 * prose; a reading's further paragraphs are indented beneath it.
 */
interface Register {
  readonly slugs: ReadonlySet<string>;
  readonly unslugged: readonly number[];
  readonly withdrawn: ReadonlySet<string>;
}

/**
 * Read the register line by line, in one forward walk.
 *
 * @param register - The register's text.
 * @returns What its lines say ({@link Register}).
 */
const registerOf = (register: Text): Register => {
  const slugs = new Set<string>();
  const withdrawn = new Set<string>();
  const unslugged: number[] = [];
  let blankBefore = false;
  let inReadings = false;
  for (let start = 0, line = 1; start !== -1; line += 1) {
    const first = register.charAt(start);
    let digits = 0;
    while (digit(register.charAt(start + digits))) {
      digits += 1;
    }

    const named =
      digits > 0 && register.startsWith(". [", start + digits)
        ? tickedAt(register, start + digits + 3)
        : undefined;
    const reading = named !== undefined && register.startsWith("] **", named.end);
    if (reading) {
      slugs.add(named.slug);
      if (register.startsWith("Withdrawn.**", named.end + 4)) {
        withdrawn.add(named.slug);
      }

      inReadings = true;
    } else if (register.startsWith("## ", start)) {
      inReadings = false;
    } else if (blankBefore && inReadings && first !== " " && first !== "\n" && first !== "") {
      unslugged.push(line);
    }

    blankBefore = first === "\n";
    const lineEnd = register.indexOf("\n", start);
    start = lineEnd === -1 ? -1 : lineEnd + 1;
  }

  return { slugs, unslugged, withdrawn };
};

/**
 * Whether a character may stand in a package's name: a lowercase ASCII letter or a hyphen.
 *
 * @param character - The character, empty past either end.
 * @returns Whether it may.
 */
const nameCharacter = (character: string): boolean =>
  (character >= "a" && character <= "z") || character === "-";

/**
 * A repository path the register names, and the line, from 1, it stands on.
 */
interface Named {
  readonly line: number;
  readonly path: string;
}

/**
 * Every path the register names in backticks, in order, with its line: one written from the
 * repository's root (`packages/...`), and one through a package's own alias (`#<package>/...`),
 * which every package of this repository maps to its `src/` folder, read as that path. One forward
 * walk: a search for each backtick and one for each line break before it, each passing each
 * character once, and each path's characters read once to its closing backtick.
 *
 * @param register - The register's text.
 * @returns The paths with their lines.
 */
const pathsIn = (register: Text): readonly Named[] => {
  const found: Named[] = [];
  let line = 1;
  let lineEnd = register.indexOf("\n", 0);
  for (let at = register.indexOf("`", 0); at !== -1;) {
    while (lineEnd !== -1 && lineEnd < at) {
      line += 1;
      lineEnd = register.indexOf("\n", lineEnd + 1);
    }

    const open = at + 1;
    let end = open;
    let name = open;
    if (register.charAt(open) === "#") {
      name = open + 1;
      while (nameCharacter(register.charAt(name))) {
        name += 1;
      }

      end = name > open + 1 && register.charAt(name) === "/" ? name + 1 : open;
    } else if (register.startsWith("packages/", open)) {
      end = open + 9;
    }

    if (end > open) {
      for (
        let next = register.charAt(end);
        next !== "`" && next !== "" && next !== "\n" && next !== " ";
      ) {
        end += 1;
        next = register.charAt(end);
      }

      if (register.charAt(end) === "`") {
        found.push({
          line,
          path:
            register.charAt(open) === "#"
              ? `packages/${register.slice(open + 1, name)}/src/${register.slice(name + 1, end)}`
              : register.slice(open, end),
        });
      }
    }

    at = register.indexOf("`", end > open ? end + 1 : open);
  }

  return found;
};

/**
 * The paths a repository's tree holds: each path `git ls-files -z --stage` lists, of any mode, less
 * the ones the working tree deleted, and each folder above one, written with its closing `/`.
 *
 * @param staged - The listing: entries `mode object stage<TAB>path`, each ended by NUL.
 * @param deleted - The deleted paths, each ended by NUL.
 * @returns The paths and folders.
 */
const treeOf = (staged: string, deleted: string): ReadonlySet<string> => {
  const gone = new Set(deleted.split("\0"));
  const held = new Set<string>();
  for (const entry of staged.split("\0")) {
    const file = entry.slice(entry.indexOf("\t") + 1);
    if (entry.includes("\t") && !gone.has(file)) {
      held.add(file);
      for (let slash = file.indexOf("/"); slash !== -1; slash = file.indexOf("/", slash + 1)) {
        held.add(file.slice(0, slash + 1));
      }
    }
  }

  return held;
};

/**
 * Files vendored byte for byte and pinned by their SHA-256, which a test of their own holds: their
 * text is their upstream's, changed only by a new build and a new pin, so they are no citations of
 * this repository's register.
 */
const vendored: ReadonlySet<string> = new Set([
  "packages/processing/src/alpha/timeback-codemod.js",
]);

/**
 * The paths `git ls-files -z --stage` lists as regular files (mode 100644 or 100755), never a link
 * (120000) or a submodule's commit (160000), each once (an unmerged path is listed once a stage),
 * less the vendored files and the ones the working tree deleted (`git ls-files -z --deleted`: a jj
 * working copy deletes a file before the index does). One the working tree made a directory is no
 * deletion: its read fails the law, loudly, until the index follows.
 *
 * @param staged - The listing: entries `mode object stage<TAB>path`, each ended by NUL.
 * @param deleted - The deleted paths, each ended by NUL.
 * @returns The paths, as listed.
 */
const regularFilesOf = (staged: string, deleted: string): readonly string[] => {
  const passed = new Set(deleted.split("\0"));

  return staged.split("\0").flatMap((entry): readonly string[] => {
    const tab = entry.indexOf("\t");
    const mode = entry.slice(0, 6);
    const file = entry.slice(tab + 1);
    if (
      tab <= 0 ||
      (mode !== "100644" && mode !== "100755") ||
      vendored.has(file) ||
      passed.has(file)
    ) {
      return [];
    }

    passed.add(file);

    return [file];
  });
};

/**
 * Git's environment for the law: a process's, less every `GIT_` setting (a hook's `GIT_DIR` or
 * `GIT_INDEX_FILE` would point another repository's), and with no system or global configuration
 * (a global `core.excludesFile` or `core.fsmonitor` would change what is listed or start a daemon).
 *
 * @param environment - The process's environment.
 * @returns Git's.
 */
const gitEnvironmentOf = (
  environment: Readonly<Record<string, string | undefined>>,
): Readonly<Record<string, string | undefined>> => ({
  ...Object.fromEntries(Object.entries(environment).filter(([name]) => !name.startsWith("GIT_"))),
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1",
});

/**
 * Run git in a repository and read what it writes.
 *
 * @param repository - The repository's root.
 * @param args - Its arguments.
 * @returns Its output.
 */
const git = (repository: string, args: readonly string[]): string =>
  execFileSync("git", args, {
    cwd: repository,
    encoding: "utf-8",
    env: gitEnvironmentOf(process.env),
    maxBuffer: Number.POSITIVE_INFINITY,
  });

/**
 * A file's text: its bytes as UTF-8, none where they hold a NUL or are not UTF-8 (such a file is no
 * text and cites nothing). A U+FFFD written as UTF-8 is a character of a text like any other.
 *
 * @param bytes - The file's bytes.
 * @returns The text, or none.
 */
const textOf = (bytes: Uint8Array): string | undefined =>
  bytes.includes(0) || !isUtf8(bytes) ? undefined : new TextDecoder("utf-8").decode(bytes);

/**
 * The characters a walk touches through a reader, by kind: its searches, and what it reads besides;
 * and the tails it examined, each tail (`eading` from the second character on) whose citation's
 * first check, the character after its word, it read.
 */
interface Touched {
  readonly examined: number;
  readonly reads: number;
  readonly searches: number;
}

/**
 * A reader of a text that counts the characters the walk touches through it: for a search, every
 * character from where it starts to the end of what it finds, or to the text's end; for the rest,
 * one a character read, the sought string's length a prefix compared, and a slice's length. It
 * marks a tail examined when the character six past it is read, as {@link citationAt} reads first.
 *
 * @param text - The text.
 * @returns The reader, and the counts so far.
 */
const counted = (text: string): readonly [Text, () => Touched] => {
  let reads = 0;
  let searches = 0;
  const examined = new Set<number>();
  const reader: Text = {
    charAt: (at) => {
      reads += 1;
      if (at >= 7 && text.startsWith("eading", at - 6)) {
        examined.add(at - 6);
      }

      return text.charAt(at);
    },
    indexOf: (sought, from) => {
      const found = text.indexOf(sought, from);
      searches += Math.max(0, (found === -1 ? text.length : found + sought.length) - from);

      return found;
    },
    slice: (from, to) => {
      const part = text.slice(from, to);
      reads += part.length;

      return part;
    },
    startsWith: (sought, at) => {
      reads += sought.length;

      return text.startsWith(sought, at);
    },
  };

  return [reader, () => ({ examined: examined.size, reads, searches })];
};

/**
 * A text the law read, with what it touched of it.
 */
interface Read {
  readonly file: string;
  readonly text: string;
  readonly touched: () => Touched;
}

/**
 * What the law may read of a repository: a file's text, by its path, as a counted reader
 * ({@link counted}), none where it is no text ({@link textOf}). The law is handed this alone, so it
 * holds no file's bytes or string, and touches none of its characters uncounted.
 */
type TextAt = (file: string) => Text | undefined;

/**
 * A reading of a repository's working tree, for the test: the law's {@link TextAt}, each path it
 * read, as often as it read it, and each text it was handed with what it touched of it.
 */
interface Reading {
  readonly files: readonly string[];
  readonly read: readonly Read[];
  readonly textAt: TextAt;
}

/**
 * A reading of a repository's working tree.
 *
 * @param repository - The repository's root.
 * @returns The reading.
 */
const readingOf = (repository: string): Reading => {
  const files: string[] = [];
  const read: Read[] = [];
  const walked = (file: string, text: string): Text => {
    const [reader, touched] = counted(text);
    read.push({ file, text, touched });

    return reader;
  };

  return {
    files,
    read,
    textAt: (file) => {
      files.push(file);
      const text = textOf(readFileSync(path.join(repository, file)));

      return text === undefined ? text : walked(file, text);
    },
  };
};

/**
 * Where a citation stands, as the law reports it.
 *
 * @param file - The file's path.
 * @param line - The citation's line.
 * @returns `file:line`.
 */
const placeOf = (file: string, line: number): string => `${file}:${String(line)}`;

/**
 * What the law finds wrong in a repository, and the slugs its register holds.
 */
interface Breaches {
  readonly dangling: readonly string[];
  readonly dead: readonly string[];
  readonly labelled: readonly string[];
  readonly numbered: readonly string[];
  readonly slugs: ReadonlySet<string>;
  readonly unslugged: readonly string[];
  readonly withdrawn: readonly string[];
}

/**
 * The law over a repository: every regular file its index lists ({@link regularFilesOf}) read once
 * as text ({@link TextAt}), and each citation found in it ({@link citationsIn}); the ones that name
 * a number or a legacy label, each slug a formal citation names that the repository's
 * `docs/spec-readings.md` does not hold or holds withdrawn, each where it stands; and of the
 * register itself ({@link registerOf}, {@link pathsIn}), each entry no slug names and each path it
 * names that the tree does not hold ({@link treeOf}).
 *
 * @param repository - The repository's root.
 * @param textAt - How it reads the repository's files.
 * @returns What it finds.
 */
const breachesOf = (repository: string, textAt: TextAt): Breaches => {
  const staged = git(repository, ["ls-files", "-z", "--stage"]);
  const deleted = git(repository, ["ls-files", "-z", "--deleted"]);
  const files = regularFilesOf(staged, deleted).flatMap(
    (file): readonly (readonly [string, Text])[] => {
      const text = textAt(file);

      return text === undefined ? [] : [[file, text]];
    },
  );
  const registerFile = "docs/spec-readings.md";
  const register = files.find(([file]) => file === registerFile)?.[1];
  const { slugs, unslugged, withdrawn } =
    register === undefined
      ? { slugs: new Set<string>(), unslugged: [], withdrawn: new Set<string>() }
      : registerOf(register);
  const tree = treeOf(staged, deleted);
  const cited = files.flatMap(([file, text]) =>
    citationsIn(text).map(({ citation, line }) => ({ citation, where: placeOf(file, line) })),
  );
  const formally = (held: (slug: string) => boolean): readonly string[] =>
    cited.flatMap(({ citation, where }) =>
      citation.formal ? citation.slugs.filter(held).map((slug) => `${where} ${slug}`) : [],
    );

  return {
    dangling: formally((slug) => !slugs.has(slug)),
    dead: (register === undefined ? [] : pathsIn(register))
      .filter(({ path: named }) => !tree.has(named))
      .map(({ line, path: named }) => `${placeOf(registerFile, line)} ${named}`),
    labelled: cited.filter(({ citation }) => citation.byLabel).map(({ where }) => where),
    numbered: cited.filter(({ citation }) => citation.byNumber).map(({ where }) => where),
    slugs,
    unslugged: unslugged.map((line) => placeOf(registerFile, line)),
    withdrawn: formally((slug) => withdrawn.has(slug)),
  };
};

/**
 * What a text's bounds count of it: its tails, `eading` from the second character on, and its
 * lines, counted apart from the walk.
 */
interface Shape {
  readonly lines: number;
  readonly tails: number;
}

/**
 * A text's tails and lines, in one pass, a place at a time.
 *
 * @param text - The text.
 * @returns Its shape.
 */
const shapeOf = (text: string): Shape => {
  let lines = 1;
  let tails = 0;
  for (let at = 0; at < text.length; at += 1) {
    if (text.charAt(at) === "\n") {
      lines += 1;
    } else if (at >= 1 && text.startsWith("eading", at)) {
      tails += 1;
    }
  }

  return { lines, tails };
};

/**
 * The most characters the law's searches touch in a text. The walk's two searches pass each
 * character once each, plus what a found tail's search and the next overlap (5 a tail, as `eading`
 * cannot overlap itself): twice the length and 5 a tail. The register is read in three more
 * searches, each passing each character once: its lines' for their breaks ({@link registerOf}),
 * and its paths' for their backticks and for the line breaks before them ({@link pathsIn}).
 *
 * @param text - The text.
 * @param shape - Its tails and lines ({@link shapeOf}).
 * @param register - Whether it is the register.
 * @returns The bound.
 * @limitKind derived
 * @owner the walk ({@link citationsIn}) and the register's readings ({@link registerOf},
 *   {@link pathsIn})
 * @unit characters
 * @scope each text the law reads
 * @derivation from the code's own searches, as above: 2 a character and 5 a tail, and 3 a
 *   character more for the register
 */
const searchesBound = (text: string, shape: Shape, register: boolean): number =>
  2 * text.length + 5 * shape.tails + (register ? 3 * text.length : 0);

/**
 * The most characters the law reads in a text besides its searches. Around a tail the walk reads
 * its citation's word, the gaps beside it and the slugs it names; a character there costs at most
 * 11 reads, and each tail at most 35 besides. Each count is the most the code can read there.
 *
 * A character: a line break in a gap 11 (its own read, the blanks' stop, 2, and a comment leader's
 * tries, `//` 2, `--` 2, `#` 1 and `*` 1, with the star's closing check, 2); a blank 4 (2 in the
 * gap before it is read past, 2 by the next tail's look back); a slug's character 3 (its two class
 * checks and its slice), and in a plural list each slug after the first 17 more (its separator's
 * read, the gaps' stops, 2, the conjunction's tries, 6: `and` 3 or, failing, `or` 2, and the word
 * check after the one that matches, the backticks and stops, 8) over its at least four characters.
 * No other character is read but by the tail it stands in, whose reads are its own.
 *
 * A tail: its word's four checks, the gap's stop 1, the first slug's backticks and stops 8, the
 * look back's stop 2, the digit's check 1 and the label's 2 (an `R`, then a digit), 18; then a
 * singular word's place before it and
 * `spec`, 5, or a plural one's first look at its list, 17 (the separator 1, the gap's stop 1, the
 * conjunction's tries 6, the next gap's stop 1 and a slug that fails after its opening backtick 8:
 * the backtick's two checks 3, the slug's stop 2 and the closing checks 3, its characters charged
 * as a slug's), as a plural word is formal without either: at most 35.
 *
 * The register's lines cost 3 a character (its digits' and slug's checks) and 32 a line (its first
 * character 1, the digits' stop 1, `. [` 3, the backticks and stops 8, `] **` 4, `Withdrawn.**`
 * 12 and `## ` 3). Its paths cost 13 a backtick (the character after it 1, `packages/` 9 or an
 * alias's stop and slash 2, the path's first and last checks 2 and its form's 1) and 2 a character
 * of a path (its check and its slice), and no character is both: at most 13 a character.
 *
 * It is the worst case of any text, so it holds the law to reads linear in each text: work that
 * grows with a line or a file breaks it, while a fixed amount more at each tail stays under it.
 * Prose holds few tails, so texts read far less than it allows. Its searches, the walk's one pass,
 * are held both ways: at least the text's length less one and at most {@link searchesBound}.
 *
 * @param text - The text.
 * @param shape - Its tails and lines ({@link shapeOf}).
 * @param register - Whether it is the register.
 * @returns The bound.
 * @limitKind derived
 * @owner the walk ({@link citationsIn}) and the register's readings ({@link registerOf},
 *   {@link pathsIn})
 * @unit characters
 * @scope each text the law reads
 * @derivation from the code's own reads, itemized above: 11 a character and 35 a tail, and 16 a
 *   character and 32 a line more for the register
 */
const readsBound = (text: string, shape: Shape, register: boolean): number =>
  11 * text.length + 35 * shape.tails + (register ? 16 * text.length + 32 * shape.lines : 0);

/**
 * Where each citation of a text stands, as the law reports it.
 *
 * @param file - The file's path.
 * @param text - Its text.
 * @returns Each citation's `file:line`, its slugs or `#` where it names a number, and `!` where its
 *   form is a citation's alone.
 */
const reportOf = (file: string, text: string): readonly string[] =>
  citationsIn(text).map(
    ({ citation, line }) =>
      `${placeOf(file, line)} ${citation.byNumber ? "#" : citation.slugs.join(",")}${citation.formal ? " !" : ""}`,
  );

describe("reading citations", () => {
  it("cite each reading by a slug the register holds, and none by a number, reading each regular file once in one forward walk", () => {
    const reading = readingOf(root);
    const { dangling, dead, labelled, numbered, slugs, unslugged, withdrawn } = breachesOf(
      root,
      reading.textAt,
    );
    assert.isAbove(slugs.size, 0, "docs/spec-readings.md names its readings by slug");
    assert.deepStrictEqual(numbered, [], "a reading is cited by its slug, never by a number");
    assert.deepStrictEqual(
      labelled,
      [],
      "a reading is cited by its slug, never by a legacy label such as R15-k",
    );
    assert.deepStrictEqual(
      dangling,
      [],
      "every slug a citation's own form names is one docs/spec-readings.md holds",
    );
    assert.deepStrictEqual(
      withdrawn,
      [],
      "no citation's own form names a reading docs/spec-readings.md holds withdrawn",
    );
    assert.deepStrictEqual(
      unslugged,
      [],
      "every entry of docs/spec-readings.md past its section's first reading is a reading its slug names",
    );
    assert.deepStrictEqual(
      dead,
      [],
      "every path docs/spec-readings.md names is one the tree holds",
    );

    const regular = git(root, ["ls-files", "-z", "--format=%(objectmode) %(path)"])
      .split("\0")
      .flatMap((entry): readonly string[] => {
        const file = entry.slice(entry.indexOf(" ") + 1);

        return (entry.startsWith("100644 ") || entry.startsWith("100755 ")) &&
          !vendored.has(file) &&
          lstatSync(path.join(root, file), { throwIfNoEntry: false }) !== undefined
          ? [file]
          : [];
      });
    assertThat(
      reading.files,
      setOf([...new Set(regular)]),
      "every regular file git tracks is read, once",
    );
    assert.deepStrictEqual(
      reading.read.map(({ file, text }): readonly [string, string] => [file, text]),
      reading.files.flatMap((file): readonly (readonly [string, string])[] => {
        const text = textOf(readFileSync(path.join(root, file)));

        return text === undefined ? [] : [[file, text]];
      }),
      "every file whose bytes, read again apart from the law, are text is handed to it whole",
    );

    const over = reading.read.flatMap(({ file, text, touched }) => {
      const { examined, reads, searches } = touched();
      const register = file === "docs/spec-readings.md";
      const shape = shapeOf(text);

      return examined !== shape.tails ||
        searches < text.length - 1 ||
        searches > searchesBound(text, shape, register) ||
        reads > readsBound(text, shape, register)
        ? [
            `${file}: ${String(examined)} of ${String(shape.tails)} tails examined, ${String(searches)} searched, ${String(reads)} read`,
          ]
        : [];
    });
    assert.deepStrictEqual(
      over,
      [],
      "each text is walked once, every tail examined, within its derived bounds",
    );
  });

  it("finds, in a repository, the citations of every regular text its index lists, and no other file's", () => {
    const made = mkdirSync(path.join(root, "work"), { recursive: true });
    const repository = mkdtempSync(path.join(root, "work", "reading-citations-"));
    const outer = {
      GIT_DIR: process.env["GIT_DIR"],
      GIT_INDEX_FILE: process.env["GIT_INDEX_FILE"],
    };
    process.env["GIT_DIR"] = path.join(repository, "no-such-git");
    process.env["GIT_INDEX_FILE"] = path.join(repository, "no-such-index");
    onTestFinished(() => {
      for (const [name, value] of Object.entries(outer)) {
        if (value === undefined) {
          Reflect.deleteProperty(process.env, name);
        } else {
          process.env[name] = value;
        }
      }

      rmSync(repository, { force: true, recursive: true });
      if (made !== undefined && readdirSync(made).length === 0) {
        rmdirSync(made);
      }
    });
    const tail = "eading";
    const write = (file: string, text: string): void => {
      mkdirSync(path.dirname(path.join(repository, file)), { recursive: true });
      writeFileSync(path.join(repository, file), text);
    };
    write(
      "docs/spec-readings.md",
      [
        "1. [`kept`] **Kept.**",
        "2. [`two-words`] **Two words.**",
        "- [`near`] **Near.**",
        "3. [`almost`] Almost.",
        ". [`no-number`] **No number.**",
        "",
        "## Withdrawn and unslugged",
        "",
        "Prose before the section's first reading.",
        "",
        "4. [`gone-away`] **Withdrawn.** It read `packages/real/src/a.ts`, `#real/a.ts`, `packages/real/`.",
        "   Its paths: `#real/missing.ts`, `packages/none.ts`, `#FFF`, `#real`, `packages/real/src/a.ts::x`.",
        "",
        "R9-a. **A label.**",
        "",
        "**Bold alone.**",
        "   An indented line.",
        "",
        "   An indented paragraph.",
        "",
        "## Next",
        "",
        "Prose before the next section's first reading.",
        "",
      ].join("\n"),
    );
    write("packages/real/src/a.ts", "export {};\n");
    write("docs/start.md", `spec r${tail} \`start-gone\`\n`);
    write("forms.sql", `-- (r${tail}\n-- 7)\n`);
    write("run.sh", `#!/bin/sh\n# spec r${tail} 4\n`);
    chmodSync(path.join(repository, "run.sh"), 0o755);
    write("odd.ts", `const x = "�";\n// (r${tail} \`gone\`)\n`);
    write(
      "fine.ts",
      `// (r${tail} \`kept\`) and spec r${tail} \`two-words\`, a relation r${tail} \`free\`\n`,
    );
    write(
      "forms.ts",
      [
        `// (r${tail}s \`kept\` and \`lost-later\`)`,
        `// Spec r${tail} \`cap-gone\``,
        `// (r${tail} \\\`esc-gone\\\`)`,
        `// spec r${tail}`,
        "// 7",
        `# (r${tail}`,
        "#   8)",
        `// spec r${tail}\t9`,
        `// a relation r${tail} 4`,
        `// (r${tail}s \`near\` and \`almost\`)`,
        `// (r${tail} \`no-number\`)`,
        `// (r${tail} \`Kept\`)`,
        `// (r${tail} \`gone-away\`)`,
        `// spec r${tail} R15-k, and a relation r${tail} R2`,
        "",
      ].join("\n"),
    );
    write("binary.bin", `\0spec r${tail} 9`);
    write("packages/processing/src/alpha/timeback-codemod.js", `// spec r${tail} 5\n`);
    write("deleted.md", `(r${tail} \`deleted\`)\n`);
    symlinkSync("run.sh", path.join(repository, "link.sh"));
    git(repository, ["init", "-q", "--template=", "-b", "main"]);
    git(repository, ["add", "-A"]);
    unlinkSync(path.join(repository, "deleted.md"));
    write("untracked.md", `spec r${tail} 3\n`);

    assert.deepStrictEqual(
      git(repository, ["ls-files", "-z", "--format=%(objectmode) %(path)"]).split("\0"),
      [
        "100644 binary.bin",
        "100644 deleted.md",
        "100644 docs/spec-readings.md",
        "100644 docs/start.md",
        "100644 fine.ts",
        "100644 forms.sql",
        "100644 forms.ts",
        "120000 link.sh",
        "100644 odd.ts",
        "100644 packages/processing/src/alpha/timeback-codemod.js",
        "100644 packages/real/src/a.ts",
        "100755 run.sh",
        "",
      ],
      "each plant but the untracked file reaches the index, as its kind",
    );

    const reading = readingOf(repository);
    const { dangling, dead, labelled, numbered, unslugged, withdrawn } = breachesOf(
      repository,
      reading.textAt,
    );
    assert.deepStrictEqual(
      reading.files,
      [
        "binary.bin",
        "docs/spec-readings.md",
        "docs/start.md",
        "fine.ts",
        "forms.sql",
        "forms.ts",
        "odd.ts",
        "packages/real/src/a.ts",
        "run.sh",
      ],
      "the regular files of the index the working tree holds, the vendored file aside",
    );
    assert.deepStrictEqual(
      numbered,
      ["forms.sql:1", "forms.ts:4", "forms.ts:6", "forms.ts:8", "forms.ts:9", "run.sh:2"],
      "numbered citations: past each comment leader and a tab, in the verb's form, and in the executable",
    );
    assert.deepStrictEqual(
      dangling,
      [
        "docs/start.md:1 start-gone",
        "forms.ts:1 lost-later",
        "forms.ts:2 cap-gone",
        "forms.ts:3 esc-gone",
        "forms.ts:10 near",
        "forms.ts:10 almost",
        "forms.ts:11 no-number",
        "forms.ts:12 Kept",
        "odd.ts:2 gone",
      ],
      "dangling slugs: after `spec` at a text's start, a plural list's later one, after `Spec`, escaped, two the register's near-miss lines name, and in the text that writes U+FFFD",
    );
    assert.deepStrictEqual(
      labelled,
      ["forms.ts:14", "forms.ts:14"],
      "label citations: in a citation's own form and in the verb's",
    );
    assert.deepStrictEqual(
      withdrawn,
      ["forms.ts:13 gone-away"],
      "a citation of a reading whose headline is **Withdrawn.**",
    );
    assert.deepStrictEqual(
      unslugged,
      ["docs/spec-readings.md:14", "docs/spec-readings.md:16"],
      "entries past a section's first reading that no slug names; a section's prose before it, and indented paragraphs, are none",
    );
    assert.deepStrictEqual(
      dead,
      [
        "docs/spec-readings.md:12 packages/real/src/missing.ts",
        "docs/spec-readings.md:12 packages/none.ts",
        "docs/spec-readings.md:12 packages/real/src/a.ts::x",
      ],
      "paths the tree does not hold, by the root or a package's alias; a file and a folder it holds, and a `#` span that names no package, are none",
    );
    assert.isFalse(
      existsSync(path.join(repository, ".git", "hooks")),
      "the repository is made from no template",
    );
  });

  it("holds its bounds over a single long line of tails, where a walk back to each line's start would not", () => {
    const tail = "eading";
    const line = Array.from(
      { length: 2000 },
      () => `x (r${tail} \`a\`) and r${tail}s \`b\`, \`c\` y`,
    ).join("");
    const [reader, touched] = counted(line);
    const shape = shapeOf(line);
    assert.strictEqual(citationsIn(reader).length, 4000, "every citation of the line is found");

    const { examined, reads, searches } = touched();
    assert.strictEqual(examined, shape.tails, "every tail of the line is examined");
    assert.isAtLeast(searches, line.length - 1, "the tail's search passes the whole line");
    assert.isAtMost(searches, searchesBound(line, shape, false), "the searches pass it once");
    assert.isAtMost(reads, readsBound(line, shape, false), "the reads stay around the tails");
  });

  it("counts each character the walk touches, by kind", () => {
    const [reader, touched] = counted("abcabc");
    assert.strictEqual(reader.charAt(2), "c");
    assert.isTrue(reader.startsWith("ab", 3));
    assert.strictEqual(reader.slice(1, 4), "bca");
    assert.deepStrictEqual(touched(), { examined: 0, reads: 1 + 2 + 3, searches: 0 });
    assert.strictEqual(reader.indexOf("ca", 1), 2);
    assert.strictEqual(reader.indexOf("x", 4), -1);
    assert.strictEqual(reader.indexOf("x", 9), -1);
    assert.deepStrictEqual(touched(), { examined: 0, reads: 6, searches: 3 + 2 + 0 });

    const tail = "eading";
    const [walker, walked] = counted(`r${tail} r${tail}x`);
    walker.charAt(7);
    walker.charAt(7);
    walker.charAt(8);
    walker.charAt(15);
    assert.strictEqual(walked().examined, 2, "a tail is examined once, by the read six past it");
  });

  it("reports each citation on the line it stands on, formal where its form is a citation's alone", () => {
    const tail = "eading";
    const text = [
      `r${tail} \`zero\` from the first character`,
      `A (r${tail} \`one\`)`,
      "",
      `  and spec R${tail} 3`,
      `  * (r${tail}s \`four\`,`,
      "  * `five` and `six`)",
      `a relation r${tail} \`seven\``,
      `Spec r${tail} \`eight-and-a-half\``,
      `the r${tail}s \`nine\` or \`ten\``,
      `r${tail} at the start of a line`,
      `(r${tail} \\\`escaped\\\`)`,
    ].join("\n");
    assert.deepStrictEqual(reportOf("f", text), [
      "f:1 zero",
      "f:2 one !",
      "f:4 # !",
      "f:5 four,five,six !",
      "f:7 seven",
      "f:8 eight-and-a-half !",
      "f:9 nine,ten !",
      "f:10 ",
      "f:11 escaped !",
    ]);
    assert.deepStrictEqual(reportOf("g", `\n(r${tail} \`a\`)`), ["g:2 a !"]);
  });

  it("finds no citation inside another word, and reads each gap and list as the law defines them", () => {
    const tail = "eading";
    const text = [
      `threading 1, spreading \`x\`, r${tail}3, r${tail}_x 4, r${tail}X 5`,
      `spec r${tail}\n\t* 6`,
      `spec r${tail}\n7`,
      `spec\tr${tail} \`tabbed\``,
      `( r${tail} \`spaced\`)`,
      `(r${tail} \`\`)`,
      `(r${tail}\`glued\`)`,
      `r${tail} r${tail} 8`,
      `r${tail}s \`a\`and \`b\``,
      `r${tail}s \`c\`, and \`d\``,
      `r${tail}s \`e\` and\`f\``,
      `r${tail}s \`g\` andy \`h\``,
      `r${tail}s \`i\` and  \`j\` or\n// \`k\``,
      `(r${tail} \`a_b\`) (r${tail} \`float-64\`)`,
      `spec r${tail}\n//\n// 9`,
      `spec  r${tail} \`two-blanks\``,
    ].join("\n");
    assert.deepStrictEqual(reportOf("f", text), [
      "f:2 # !",
      "f:4 # !",
      "f:6 tabbed !",
      "f:7 spaced",
      "f:8  !",
      "f:9  !",
      "f:10 ",
      "f:10 #",
      "f:11 a !",
      "f:12 c,d !",
      "f:13 e,f !",
      "f:14 g !",
      "f:15 i,j,k !",
      "f:17 a_b !",
      "f:17 float-64 !",
      "f:18 # !",
      "f:21 two-blanks !",
    ]);
    assert.deepStrictEqual(
      citationsIn(`(r${tail} \`\`)`).map(({ citation }) => citation.slugs),
      [[]],
      "a pair of backticks with nothing between names no slug",
    );
  });

  it("reads git's regular files, executables among them, each once, and no link, submodule or deleted file", () => {
    const staged = [
      "100644 0000000000000000000000000000000000000000 0\tdocs/a.md",
      "100755 0000000000000000000000000000000000000000 0\tscripts/run.sh",
      "120000 0000000000000000000000000000000000000000 0\t.claude/skills/x",
      "160000 0000000000000000000000000000000000000000 0\tvendor/grizzle",
      "100644 0000000000000000000000000000000000000000 0\tpackages/processing/src/alpha/timeback-codemod.js",
      "100644 0000000000000000000000000000000000000000 0\twith space\tand tab.md",
      "100644 0000000000000000000000000000000000000000 0\tdocs/gone.md",
      "100644 0000000000000000000000000000000000000000 1\tdocs/merging.md",
      "100644 0000000000000000000000000000000000000000 2\tdocs/merging.md",
      "100644 0000000000000000000000000000000000000000 0\tdocs/b.md",
      "",
    ].join("\0");
    assert.deepStrictEqual(regularFilesOf(staged, "docs/gone.md\0"), [
      "docs/a.md",
      "scripts/run.sh",
      "with space\tand tab.md",
      "docs/merging.md",
      "docs/b.md",
    ]);
  });

  it("runs git with no GIT_ setting of the process and no system or global configuration", () => {
    assert.deepStrictEqual(
      gitEnvironmentOf({
        GIT_CONFIG_GLOBAL: "/home/someone/.gitconfig",
        GIT_DIR: "/elsewhere/.git",
        GIT_INDEX_FILE: "/elsewhere/index",
        HOME: "/home/someone",
        PATH: "/usr/bin",
      }),
      {
        GIT_CONFIG_GLOBAL: "/dev/null",
        GIT_CONFIG_NOSYSTEM: "1",
        HOME: "/home/someone",
        PATH: "/usr/bin",
      },
    );
  });

  it("reads a file's bytes as its text, none where they hold a NUL or are not UTF-8", () => {
    const encode = (text: string): Uint8Array => new TextEncoder().encode(text);
    const long = "x".repeat(1 << 22);
    assert.strictEqual(textOf(encode(long)), long, "a text of any length");
    assert.strictEqual(textOf(encode("a � b")), "a � b");
    assert.strictEqual(textOf(encode("a\0b")), undefined);
    assert.strictEqual(textOf(Uint8Array.of(0x61, 0xff, 0x62)), undefined);
  });
});
