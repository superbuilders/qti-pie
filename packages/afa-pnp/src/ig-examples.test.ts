/**
 * The implementation guide's own PNP examples, judged. QTI 3.0.1's Best Practices and
 * Implementation Guide gives forty-odd AfA PNP documents in §5 (cached at
 * `~/.cache/qti-pie/qti301/docs/impl.txt`, the page's rendering pinned by SHA-256, which the
 * suite's global setup fetches before the first test: `#afa-pnp/test/inputs.ts`). Every one is
 * written in a namespace the XSD does not declare, and many carry other typos (an unclosed
 * `<additional-testing-time>`, `<color-theme/>` for `</color-theme>`, `fixed-time`,
 * `ext:iowa-reading`). Each is judged as written, and again with its namespace corrected to the
 * XSD's, so the verdict file says which are invalid beyond their namespace and why; the reader
 * never reads one silently.
 *
 * An extension's element is judged by its own schema under the PNP XSD's strict wildcard; the
 * guide's custom-support example names a schema at a URL no cache holds, so its XSD verdict is
 * `extension-schema-absent`, and the reader, which reads an extension as written, may accept it.
 *
 * The verdict file `src/fixtures/ig-examples.tsv` holds, for each example, the guide's line, the
 * SHA-256 of its text, and both pairs of verdicts (the XSD's, and the reader's rule), and no
 * 1EdTech text. When the guide is re-pinned or the reader changes, the test's failure prints the
 * file to adopt.
 *
 * @module
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { regex } from "arkregex";
import { assert, describe, it } from "@effect/vitest";
import { Effect, Result } from "effect";
import { inCache } from "@qti-pie/inputs/cache.ts";
import { pnpNamespace } from "#afa-pnp/model.ts";
import { readPnpDocument } from "#afa-pnp/read.ts";
import { implementationGuide } from "#afa-pnp/test/inputs.ts";
import { cacheProblem, inputsCommand, sha256, validate, writeOracle } from "#afa-pnp/test/xsd.ts";

/**
 * The cached guide, as text.
 */
const guide = Effect.runSync(inCache(implementationGuide.rendering.path));

/**
 * The SHA-256 of the cached guide's text the verdict file was derived from.
 */
const guidePin = implementationGuide.rendering.sha256;

/**
 * The committed verdict file.
 */
const verdictFile = path.join(import.meta.dirname, "fixtures", "ig-examples.tsv");

/**
 * The scratch folder of this file's run.
 */
const scratch = path.join(import.meta.dirname, "..", "work", "ig-examples");

/**
 * Find the guide's PNP examples: each run of lines from one opening an `access-for-all-pnp` or
 * `access-for-all-pnp-records` root to the line closing it. The guide's HTML indents its code with
 * no-break spaces, which its text copy keeps; each is a space here, as the code's indentation is,
 * so no example is refused for a character its page only displays.
 *
 * @param lines The guide's lines.
 * @returns Each example's first line, from 1, and its text.
 */
const examplesOf = (
  lines: readonly string[],
): readonly { readonly line: number; readonly text: string }[] => {
  const found: { line: number; text: string }[] = [];
  let open:
    | { readonly closing: string; readonly line: number; readonly lines: string[] }
    | undefined;

  lines.forEach((line, at) => {
    if (open === undefined) {
      const records = line.includes("<access-for-all-pnp-records");
      const single = !records && regex("<access-for-all-pnp(?:[\\s>]|$)", "u").test(line);

      if (records || single) {
        open = {
          closing: records ? "</access-for-all-pnp-records>" : "</access-for-all-pnp>",
          line: at + 1,
          lines: [],
        };
      }
    }

    if (open !== undefined) {
      open.lines.push(line);

      if (line.includes(open.closing)) {
        found.push({
          line: open.line,
          text: `${open.lines.join("\n").replaceAll("\u00A0", " ").trim()}\n`,
        });
        open = undefined;
      }
    }
  });

  return found;
};

/**
 * The text with each namespace declaration that names an AfA PNP namespace corrected to the
 * XSD's.
 *
 * @param text The example.
 * @returns The corrected text.
 */
const corrected = (text: string): string =>
  text
    .split('xmlns="')
    .map((part, at) => {
      const end = part.indexOf('"');
      const value = part.slice(0, end);

      return at > 0 &&
        value.startsWith("http://www.imsglobal.org/xsd/") &&
        value.endsWith("imsafa3p0pnp_v1p0")
        ? `${pnpNamespace}${part.slice(end)}`
        : part;
    })
    .join('xmlns="');

/**
 * The reader's verdict, `valid` or its rule.
 *
 * @param text The document.
 * @returns The verdict.
 */
const readerVerdict = (text: string): string =>
  Result.match(Effect.runSync(Effect.result(readPnpDocument(new TextEncoder().encode(text)))), {
    onFailure: (error) => error.rule,
    onSuccess: () => "valid",
  });

describe("the implementation guide's PNP examples", () => {
  it("are each judged as the verdict file says, the reader accepting none the XSD refuses", () => {
    const problem = cacheProblem();

    assert.isUndefined(problem, problem);
    assert.isTrue(
      existsSync(guide),
      `${guide} is missing, though the suite's global setup fetches it before the first test; run \`${inputsCommand}\` to fetch it`,
    );

    const text = readFileSync(guide, "utf-8");

    assert.strictEqual(
      sha256(text),
      guidePin,
      `${guide} is not the guide the verdict file was derived from`,
    );

    const examples = examplesOf(text.split("\n"));
    const texts = examples.flatMap((example) => [example.text, corrected(example.text)]);

    rmSync(scratch, { force: true, recursive: true });
    mkdirSync(scratch, { recursive: true });

    const files = texts.map((held, at) => {
      const file = path.join(scratch, `${String(at)}.xml`);

      writeFileSync(file, held);

      return file;
    });
    const verdicts = validate(writeOracle(path.join(scratch, "oracle")), files);

    assert.notStrictEqual(typeof verdicts, "string", typeof verdicts === "string" ? verdicts : "");

    const xsdOf = (at: number): string => {
      const verdict = typeof verdicts === "string" ? undefined : verdicts[at];

      if (verdict === undefined) {
        return "?";
      }

      if (verdict.valid) {
        return "valid";
      }

      return verdict.message.includes("demanded by the strict wildcard")
        ? "extension-schema-absent"
        : "invalid";
    };
    const rows = examples.map((example, at) => {
      const asWritten = readerVerdict(example.text);
      const fixed = readerVerdict(corrected(example.text));

      const admits = (index: number): boolean =>
        ["valid", "extension-schema-absent"].includes(xsdOf(index));

      assert.isTrue(
        asWritten !== "valid" || admits(2 * at),
        `the reader accepts the example at line ${String(example.line)}, which the XSD refuses`,
      );
      assert.isTrue(
        fixed !== "valid" || admits(2 * at + 1),
        `the reader accepts the example at line ${String(example.line)} with its namespace corrected, which the XSD refuses`,
      );

      return [
        String(example.line),
        sha256(example.text),
        xsdOf(2 * at),
        asWritten,
        xsdOf(2 * at + 1),
        fixed,
      ].join("\t");
    });
    const derived = `line\tsha256\txsd\treader\txsd-namespace-corrected\treader-namespace-corrected\n${rows.join("\n")}\n`;

    assert.isAbove(examples.length, 40);
    assert.strictEqual(
      existsSync(verdictFile) ? readFileSync(verdictFile, "utf-8") : "",
      derived,
      `the verdict file differs from what the guide and the reader give; adopt this as src/fixtures/ig-examples.tsv after checking each change:\n${derived}`,
    );
  });
});
