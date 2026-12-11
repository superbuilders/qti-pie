/**
 * Publication and grading compile one program of each document: the input a publication's compile
 * reads of an item or a test, from the canonical text pantry's admission gave it before any row of
 * it is stored (`#ledger/grading/programs.ts` textInputOf, which `#ledger/publication.ts`
 * verdictsOf compiles the stored `CompileVerdict` from), is the input every grade's compile reads
 * of it from the text it is stored as (storedInputOf, over the text an application's read attaches,
 * pantry's `documentTextOf`): the same root, each element at the same `start`, and the same digest.
 * The delivery serves an item for credit by the publication's verdict (`#ledger/servable.ts`) and
 * grades it by the stored text's program, whose proof names its digest; were the two inputs to
 * differ, a verdict of `compiled` could stand over a text the grade's compile refuses, or the other
 * way round, and a proof could name a digest no publication compiled.
 *
 * The oracle is a second implementation of the text's path: one side reads the admitted text in
 * memory; the other reads what PostgreSQL returns of it, through pantry's write program, the
 * `Content` row its generated SHA-256 keys, its compressed storage and the read's two key probes.
 *
 * The content is pantry's named fixtures (`@qti-pie/pantry/test/fixtures.ts`), real QTI 3.0.1
 * packages cut and edited from 1EdTech's examples, each published as an application publishes it,
 * through the publisher's login (`publishedOf`): every fixture the result composition admits whole,
 * each manifest's LOM terms written in LOM's own tokens ({@link lomWritten}). They hold every
 * interaction but the slider and the portable custom interaction, a custom interaction, the
 * declared encodings, a document type, padded attributes and text, HTML's
 * elements, feedback, rubric and template blocks, response processing and its templates, tests with
 * selection, ordering, branching and adaptive items, shared stimuli, catalogs, companion materials,
 * custom operators and foreign content, SSML and custom `data-*` attributes.
 *
 * @module
 */
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, layer } from "@effect/vitest";
import { readPackageInMemory } from "@qti-pie/pantry/test/admission.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { StoredName } from "@qti-pie/pantry/qti/limits.ts";
import { materialize } from "@qti-pie/pantry/test/fixtures.ts";
import type { FixtureName } from "@qti-pie/pantry/test/fixtures.ts";
import { Duration, Effect, FileSystem } from "effect";
import { textInputOf } from "#ledger/grading/programs.ts";
import { storedInputOf } from "#ledger/test/graded-calls.ts";
import { publishedOf, suiteLayerOf, SuiteLogin } from "#ledger/test/result-suite.ts";

/**
 * The file's copy of the result database (`#ledger/test/result-suite.ts` ResultFile).
 */
const copy = "programs";

/**
 * The documents a grade compiles, by their root's kind.
 */
type Compiled = "item" | "test";

/**
 * The fixtures, each published under its own name: every one of pantry's named fixtures the result
 * composition publishes whole once its manifest's LOM terms are LOM's own tokens, 130 of its 301.
 * Admission refuses 13 of the 143 it published before design T, each under a strict-subset rule
 * (`reader-refusal` for an external entity, `media-policy-type`, `xi-include`,
 * `digital-material-mime-type`), so none is listed.
 */
const fixtures = dictionary<FixtureName>([
  "simple",
  "doctype",
  "latin1",
  "utf16",
  "windows-1252",
  "padded-attributes",
  "padded-text",
  "padded-identifier-value",
  "comment-in-element",
  "sharedMedia",
  "end-attempt",
  "cut-associate",
  "cut-choice",
  "cut-drawing",
  "cut-extended-text",
  "cut-gap-match",
  "cut-graphic-associate",
  "cut-graphic-gap-match",
  "cut-graphic-order",
  "cut-hotspot",
  "cut-hottext",
  "cut-match",
  "cut-order",
  "cut-position-object",
  "cut-select-point",
  "cut-text-entry",
  "cut-upload",
  "html-abbr",
  "html-acronym",
  "html-address",
  "html-article",
  "html-aside",
  "html-audio",
  "html-bdi",
  "html-big",
  "html-caption",
  "html-cite",
  "html-code",
  "html-col",
  "html-colgroup",
  "html-dd",
  "html-details",
  "html-dfn",
  "html-dl",
  "html-dt",
  "html-footer",
  "html-h4",
  "html-h6",
  "html-header",
  "html-kbd",
  "html-label",
  "html-nav",
  "html-ol",
  "html-param",
  "html-pre",
  "html-q",
  "html-rp",
  "html-rtc",
  "html-samp",
  "html-small",
  "html-sub",
  "html-summary",
  "html-tfoot",
  "html-th",
  "html-thead",
  "html-tt",
  "html-var",
  "padded-m1-attributes",
  "empty-class",
  "hottext-in-prompt",
  "manifest-xml-lang",
  "item-lang-en",
  "item-lang-no-general",
  "adaptive-one-feedback",
  "feedback-block-kinds",
  "rubric-template-kinds",
  "test-linear",
  "test-selection",
  "test-adaptive",
  "lang-case-mismatch",
  "pattern-unresolved-item",
  "pattern-unresolved-test",
  "branch-backward-shuffled",
  "select-two-required",
  "cut-catalog-supports",
  "cut-catalog-multiple",
  "cut-catalog-nodes",
  "cut-catalog-reference",
  "catalog-hosts",
  "card-files",
  "catalog-padded",
  "catalog-lang",
  "card-qti-content",
  "card-gap-inside",
  "card-empty",
  "entry-empty",
  "custom-3-0-1",
  "csm",
  "filelom",
  "filelom-qmd",
  "nestedqmd",
  "nestedqmd-manifest-lom",
  "nestedqmd-both",
  "extmeta-hrefless",
  "outcome",
  "lti-link",
  "bytes",
  "bytes-webcontent-item",
  "resproc",
  "resproc-webcontent",
  "usage3",
  "usage3-typed",
  "usage3-padded",
  "usage3-integer-float",
  "usage3-float-padded",
  "cut-custom-operator",
  "test-selection-foreign",
  "ssml-corpus-sub",
  "ssml-hooks",
  "ssml-speak",
  "ssml-voice",
  "ssml-prosody",
  "ssml-nested",
  "ssml-two-speaks",
  "data-ssml",
  "data-ssml-custom",
  "cut-data-dash",
  "cut-data-attributes",
  "data-custom",
  "data-entity",
]);

/**
 * The terms of LOM's own vocabularies, a status's, a role's and a purpose's, that 1EdTech's
 * examples capitalize, where LOMv1.0's tokens are lower case (IEEE 1484.12.1-2002 §4.4), as the
 * result composition's LOM level holds them ("LOM vocabulary", `@qti-pie/pantry/qti/lom.ts`).
 */
const capitalizedTerms = ["Creator", "Discipline", "Draft", "Editor", "Final"] as const;

/**
 * A manifest with each of {@link capitalizedTerms} written as the element text it is in LOM's own
 * token, and nothing else of it changed.
 *
 * @param manifest - The manifest's text.
 * @returns It, each such term lower case.
 */
const lomWritten = (manifest: string) =>
  capitalizedTerms.reduce(
    (text, term) => text.replaceAll(`>${term}<`, `>${term.toLowerCase()}<`),
    manifest,
  );

/**
 * A fixture as the import reads it under its name, from a copy of its directory whose manifest is
 * {@link lomWritten}, read and written byte for byte as latin1, so no byte of a document changes.
 *
 * @param name - The fixture.
 * @returns The package.
 */
const packageOf = (name: FixtureName) =>
  Effect.scoped(
    Effect.gen(function* readFixture() {
      const fs = yield* FileSystem.FileSystem;
      const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${name}-` });
      yield* fs.copy(yield* materialize(name), dir, { overwrite: true });
      const manifest = `${dir}/imsmanifest.xml`;
      const written = Buffer.from(yield* fs.readFile(manifest)).toString("latin1");
      yield* fs.writeFile(manifest, Buffer.from(lomWritten(written), "latin1"));

      return yield* readPackageInMemory(
        PackageLocation.Directory({ path: dir }),
        StoredName.make(name),
      );
    }),
  );

describe("one program of a document, published and graded", () => {
  layer(suiteLayerOf(copy), { excludeTestServices: true })(
    "a document's compile reads one input from its admitted text and from its stored text",
    (it) => {
      it.effect(
        "reads each item and test of every fixture published to the root and digest it read from its admitted text",
        (ctx) =>
          Effect.gen(function* holdPrograms() {
            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "every item and test of each of pantry's named fixtures the result composition publishes",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<Compiled>(["item", "test"]),
                  generator: word<FixtureName>(fixtures),
                  literal: (name) => name,
                  oracle: {
                    kind: "second-implementation",
                    name: "each document's canonical text as admission gave it, before any row of it is stored (textInputOf), against the text PostgreSQL stores of it (storedInputOf over documentTextOf)",
                  },
                  suite: "ledger/programs",
                },
                (name, c) =>
                  Effect.gen(function* holdFixture() {
                    const listed = yield* packageOf(name);
                    const published = yield* publishedOf(listed, []);
                    assert.include(["accepted", "unchanged"], published._tag, `${name}: published`);

                    for (const document of listed.documents) {
                      const kind = document.root;

                      if (kind !== "item" && kind !== "test") {
                        continue;
                      }

                      c.note(kind);
                      const { bytes, digest, root, rubrics } = yield* storedInputOf(db, {
                        package: name,
                        path: document.path,
                      });
                      assert.strictEqual(rubrics.size, 0, `${name}: carries no rubric version`);
                      assert.deepStrictEqual(
                        { bytes, digest, root },
                        yield* textInputOf(document.text),
                        `${name} ${document.path}: the grade's compile reads the root and digest the publication's compiled`,
                      );
                    }
                  }).pipe(Effect.orDie, bounded),
              ),
            );
          }),
      );
    },
  );
});
