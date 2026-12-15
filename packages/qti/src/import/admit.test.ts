/**
 * Admission (`#qti/import/admit.ts`), held to independent oracles: Unicode's NFC
 * (`String.prototype.normalize`, the Unicode Standard Annex #15 algorithm the runtime ships), a
 * preorder count of the stored text's nodes written here by recursion over crust's tree of that
 * text, and the strict-subset rules as design T states them, each on a package made to break it
 * and one made to keep it.
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage, requiredInSpace } from "@bjornpagen/testing/features";
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import { array, element as oneOf } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Exit, Formatter, Option } from "effect";

import { readXml } from "@qti-pie/crust/read.ts";
import { openAdmitted } from "@qti-pie/plate";
import type { Child, Element } from "@qti-pie/crust/tree.ts";
import { elementOfText } from "#qti/export/text.ts";
import type { RowElement } from "#qti/export/text.ts";
import { visitedOf } from "#qti/grammar/judge.ts";
import { admitEntries, canonicalOf, heldEntriesOf } from "#qti/import/admit.ts";
import { factsOf, packageNameOf } from "#qti/import/extract.ts";
import type { QtiPackage } from "#qti/import/admit.ts";
import { PackageLocation, readEntries } from "#qti/package/read.ts";
import {
  materializeCorpus,
  materializeSpec,
  oracleAgreedNames,
  specOf,
} from "#qti/test/fixtures.ts";
import {
  admitInMemory,
  base,
  item,
  itemResource,
  manifestOf,
  packageOf,
  test,
} from "#qti/test/probe.ts";
import { PackagePath } from "#qti/qti/limits.ts";
import { digestOf, MediaStore, memoryMediaStore } from "#qti/package/media.ts";
import { boxHolds } from "#qti/test/box.ts";
import { searchWidth } from "#qti/test/settings.ts";

/**
 * A package's rows under the name its content gives it (`packageNameOf`).
 *
 * @param pkg - The package, as admission kept it.
 * @returns Its rows and foreign item refs.
 */
const namedFactsOf = (pkg: QtiPackage) => factsOf(pkg, packageNameOf(pkg));

/**
 * Admit a package built from its files' texts.
 *
 * @param files - Each file's text by path.
 * @returns The admission's exit.
 */
const admitted = (files: Readonly<Record<string, string>>) =>
  Effect.exit(admitInMemory(packageOf(files)));

/**
 * Each kind of content a rubric block's `qti-content-body` may hold, as the rubric content law
 * reads it (`@qti-pie/processing` rubricContentMisfit), written as XML: text, white space, a bare
 * `pre` of text, and each kind of more: an attribute on the `pre`, an element in it, an element
 * beside it, an empty element, a comment, a processing instruction.
 */
const rubricPartXml = {
  "attributed-pre": '<pre class="x">Grade it.</pre>',
  "bare-pre": "<pre>Grade it.\n  {{response}}</pre>",
  comment: "<!-- hidden -->",
  "line-break": "<br/>",
  pi: "<?note hidden?>",
  "pre-holding-element": "<pre>Grade <b>it</b>.</pre>",
  span: "<span>the ideas</span>",
  text: "Judge the ideas.\n\nThen the form.",
  white: "\n  ",
} as const;

/**
 * The content kinds, by name.
 */
const rubricParts = [
  "attributed-pre",
  "bare-pre",
  "comment",
  "line-break",
  "pi",
  "pre-holding-element",
  "span",
  "text",
  "white",
] as const satisfies readonly (keyof typeof rubricPartXml)[];

/**
 * The uses a rubric block may carry: both rubric texts' and one the law leaves alone.
 */
const rubricUses = ["ext:criteria", "ext:grading-prompt", "ext:notes"] as const;

/**
 * The rules a refused admission names, `[]` for one admitted.
 *
 * @param exit - The admission's exit.
 * @returns Its rules.
 */
const rulesOf = (
  exit: Exit.Exit<QtiPackage, { readonly rules: readonly string[] }>,
): readonly string[] =>
  Exit.isSuccess(exit)
    ? []
    : Exit.match(exit, {
        onFailure: (cause) => {
          const failure = cause.reasons.find((reason) => reason._tag === "Fail");

          return failure?._tag === "Fail" ? failure.error.rules : ["defect"];
        },
        onSuccess: () => [],
      });

/**
 * The base item with a passage replaced.
 *
 * @param passage - The text to replace, which the base item holds once.
 * @param replacement - Its replacement.
 * @returns The item's text.
 */
const itemWith = (passage: string, replacement: string): string => {
  assert.isTrue(item.includes(passage), `the base item holds ${passage}`);

  return item.replace(passage, replacement);
};

/**
 * Number a text's elements in preorder by recursion, independently of the walk: the document node
 * 0, each prolog node, then the root and every node below it, character data and comments each one
 * node.
 *
 * @param text - A stored text.
 * @returns Each element's local name at its position.
 */
const preorderOf = (text: string) =>
  Effect.map(Effect.orDie(readXml(new TextEncoder().encode(text))), (document) => {
    const elements: string[] = [];
    let next = 1 + document.prolog.length;
    const count = (node: Child | Element): void => {
      const at = next;
      next += 1;
      if (node.kind === "element") {
        elements.push(`${String(at)} ${node.local}`);
        for (const child of node.children) {
          count(child);
        }
      }
    };
    count(document.root);

    return elements;
  });

/**
 * Each element of a row tree in preorder, as `start local`.
 *
 * @param root - The root element.
 * @returns Its elements.
 */
const rowElementsOf = (root: RowElement): readonly string[] => {
  const out: string[] = [];
  const visit = (element: RowElement): void => {
    out.push(`${String(element.start)} ${element.local}`);
    for (const child of element.children) {
      if (child.kind === "element") {
        visit(child);
      }
    }
  };
  visit(root);

  return out;
};

describe("import/admit.ts, a document's text", () => {
  it.effect("stores every text in NFC, a decomposed character composed", () =>
    Effect.gen(function* nfc() {
      const decomposed = "é";
      const exit = yield* admitted({
        ...base,
        "item.xml": itemWith(
          '<p id="intro">Pick one.</p>',
          `<p id="intro" class="caf${decomposed}">Caf${decomposed}.</p>`,
        ),
      });
      if (Exit.isFailure(exit)) {
        return assert.fail(String(exit));
      }

      const [document] = exit.value.documents;
      assert.isDefined(document);
      const { text } = document;
      assert.strictEqual(text, text.normalize("NFC"));
      assert.notInclude(text, decomposed);
      assert.include(text, 'class="caf\u00E9"');
      assert.include(text, "Caf\u00E9.");
    }),
  );
});

layer(NodeServices.layer, { excludeTestServices: true })(
  "import/admit.ts, the fixture corpus",
  (suite) => {
    suite.effect(
      "numbers every element as its preorder position in the stored text, the tree admission judged the stored text's own",
      () =>
        Effect.gen(function* numbered() {
          let documents = 0;
          const corpus = yield* materializeCorpus();
          const fixtures = yield* Effect.forEach(oracleAgreedNames, (fixture) =>
            Effect.map(materializeSpec(specOf(fixture)), (dir) => ({ dir, name: fixture })),
          );
          for (const { dir, name: fixture } of corpus
            .map(({ dir: held, name: named }) => ({ dir: held, name: named }))
            .concat(fixtures)) {
            const entries = yield* readEntries(PackageLocation.Directory({ path: dir }));
            for (const entry of entries.filter(({ path }) => path.endsWith(".xml"))) {
              const read = yield* Effect.exit(canonicalOf(entry));
              if (Exit.isFailure(read)) {
                continue;
              }

              const document = read.value;
              const expected = yield* preorderOf(document.text);
              assert.deepStrictEqual(
                visitedOf(document.tree).map(({ start }) => String(start)),
                expected.map((held) => held.slice(0, held.indexOf(" "))),
                `${fixture}/${document.path}: the walk's positions`,
              );
              assert.deepStrictEqual(
                rowElementsOf(yield* elementOfText(document.text)),
                expected,
                `${fixture}/${document.path}: the stored text's elements`,
              );
              documents += 1;
            }
          }

          assert.isAbove(documents, 300, "the corpus holds documents to number");
        }),
    );
  },
);

layer(NodeServices.layer, { excludeTestServices: true })(
  "import/admit.ts, an adaptive section's engine",
  (suite) => {
    suite.effect(
      "reads the engine ref's href as the engine's identity, no file reference, and keeps the engine's file withheld with no media reference",
      () =>
        Effect.gen(function* engine() {
          const dir = yield* materializeSpec(specOf("test-adaptive"));
          const pkg = yield* admitInMemory(
            yield* readEntries(PackageLocation.Directory({ path: dir })),
          );
          const { insert } = namedFactsOf(pkg);
          assert.deepStrictEqual(
            insert.AdaptiveSection.map(({ engine: href }) => href),
            ["adaptive/engine.xml"],
            "CAT 1.0: the engine ref's href is the engine's identity, compared as text",
          );
          assertThat(
            pkg.media
              .filter(({ path }) => path.startsWith("adaptive/"))
              .map(({ mediaType, path }) => `${path} ${mediaType}`),
            multisetOf([
              "adaptive/engine.xml withheld",
              "adaptive/metadata.xml withheld",
              "adaptive/settings.xml withheld",
              "adaptive/usagedata.xml withheld",
            ]),
          );
          assert.deepStrictEqual(
            insert.MediaReference.filter(({ target }) => target.startsWith("adaptive/")),
            [],
          );
        }),
    );
  },
);

describe("import/admit.ts, Structure identifier", () => {
  it.effect(
    "refuses a test whose part, section, section ref or item ref repeats another's identifier, whatever their kinds (QTI 3.0.1 §4.2.1, §5.159.1)",
    () =>
      Effect.gen(function* structure() {
        const packaged = (text: string) => ({
          ...base,
          "imsmanifest.xml": manifestOf(
            `${itemResource}<resource identifier="RT" type="imsqti_test_xmlv3p0" href="test.xml"><file href="test.xml"/></resource>`,
          ),
          "test.xml": text,
        });
        assert.deepStrictEqual(rulesOf(yield* admitted(packaged(test))), []);
        assert.deepStrictEqual(
          rulesOf(yield* admitted(packaged(test.replace('identifier="item"', 'identifier="P"')))),
          ["structure-identifier"],
          "an item ref named as its test part",
        );
        assert.deepStrictEqual(
          rulesOf(yield* admitted(packaged(test.replace('identifier="S"', 'identifier=" item "')))),
          ["structure-identifier"],
          "a section named, collapsed, as an item ref",
        );
        assert.include(
          rulesOf(
            yield* admitted(
              packaged(
                test.replace(
                  "</qti-assessment-section>",
                  '<qti-assessment-section-ref identifier="S" href="s.xml"/></qti-assessment-section>',
                ),
              ),
            ),
          ),
          "structure-identifier",
          "a section ref named as its section; no stored row holds a section ref, so admission judges it",
        );
      }),
  );
});

describe("import/admit.ts, the media policy", () => {
  it.effect(
    "serves an AVIF and a BMP picture an img names as image/avif and image/bmp (QTI-service, 2026-12-11)",
    () =>
      Effect.gen(function* pictures() {
        const text = itemWith(
          '<p id="intro">Pick one.</p>',
          '<p id="intro">Pick one.<img src="a.avif" alt="A"/><img src="b.bmp" alt="B"/></p>',
        );
        const exit = yield* admitted({
          ...base,
          "a.avif": "avif",
          "b.bmp": "bmp",
          "item.xml": text,
        });
        assert.deepStrictEqual(rulesOf(exit), []);
        if (Exit.isSuccess(exit)) {
          assertThat(
            exit.value.media.map(({ mediaType, path }) => `${path} ${mediaType}`),
            multisetOf(["a.avif image/avif", "b.bmp image/bmp"]),
          );
        }
      }),
  );
});

describe("import/admit.ts, JSON and Ogg video", () => {
  it.effect(
    "serves an Ogg video a video names as video/ogg, refuses a JSON file an img names, and withholds one no document names",
    () =>
      Effect.gen(function* oggAndJson() {
        const video = yield* admitted({
          ...base,
          "a.ogv": "ogv",
          "item.xml": itemWith(
            '<p id="intro">Pick one.</p>',
            '<p id="intro">Pick one.</p><video src="a.ogv"/>',
          ),
        });
        assert.deepStrictEqual(rulesOf(video), []);
        if (Exit.isSuccess(video)) {
          assert.deepStrictEqual(
            video.value.media.map(({ mediaType }) => mediaType),
            ["video/ogg"],
          );
        }

        assert.deepStrictEqual(
          rulesOf(
            yield* admitted({
              ...base,
              "a.json": "{}",
              "item.xml": itemWith(
                '<p id="intro">Pick one.</p>',
                '<p id="intro">Pick one.<img src="a.json" alt="A"/></p>',
              ),
            }),
          ),
          ["media-policy-type"],
          "a JSON file is served only as a PCI's configuration",
        );
        const unreferenced = yield* admitted({ ...base, "a.json": "{}" });
        if (Exit.isSuccess(unreferenced)) {
          assert.deepStrictEqual(
            unreferenced.value.media.map(({ mediaType }) => mediaType),
            ["withheld"],
          );
        } else {
          assert.fail(String(unreferenced));
        }
      }),
  );
});

describe("import/admit.ts, media by digest", () => {
  it.effect(
    "puts every entry but the manifest and the documents in the store, and admits each by the digest the store returns",
    () =>
      Effect.gen(function* byDigest() {
        const files = { ...base, "a.png": "png", "notes.txt": "notes" };
        const entries = yield* heldEntriesOf(packageOf(files));
        const store = yield* MediaStore;
        assertThat(
          entries.map((entry) => `${entry.path} ${entry.kind}`),
          multisetOf([
            "a.png media",
            "imsmanifest.xml manifest",
            "item.xml file",
            "notes.txt media",
          ]),
          "the manifest and the item keep their bytes, every other entry is a media entry",
        );
        for (const entry of entries) {
          if (entry.kind !== "media") {
            continue;
          }

          const text = new TextDecoder().decode(yield* store.get(entry.digest));
          assert.strictEqual(text, files[entry.path === "a.png" ? "a.png" : "notes.txt"]);
          assert.strictEqual(
            entry.digest.toHex(),
            digestOf(new TextEncoder().encode(text)).toHex(),
          );
        }

        const pkg = yield* admitEntries(entries);
        assertThat(
          pkg.media.map(({ digest, path }) => `${path} ${digest.toHex()}`),
          multisetOf(
            entries.flatMap((entry) =>
              entry.kind === "media" ? [`${entry.path} ${entry.digest.toHex()}`] : [],
            ),
          ),
        );
      }).pipe(Effect.provide(memoryMediaStore)),
  );

  it.effect(
    "takes a media entry's digest as given, reading no bytes, and dies on a non-document held whole",
    () =>
      Effect.gen(function* given() {
        const held = packageOf(base);
        const digest = digestOf(new TextEncoder().encode("bytes no caller gave"));
        const pkg = yield* admitEntries([
          ...held,
          {
            configuration: Option.none(),
            digest,
            kind: "media",
            path: PackagePath.make("a.png"),
            root: Option.none(),
          },
        ]);
        assert.deepStrictEqual(
          pkg.media.map((entry) => entry.digest.toHex()),
          [digest.toHex()],
        );

        const exit = yield* Effect.exit(admitEntries(packageOf({ ...base, "a.png": "png" })));
        assert.isTrue(
          Exit.hasDies(exit),
          "a media file held whole is its caller's defect: admission takes media by digest",
        );
      }),
  );
});

describe("import/admit.ts, File exists", () => {
  it.effect(
    "refuses a document's reference to no entry of its package, as IMS CP 1.2 InterchangePackage (d) asks",
    () =>
      Effect.gen(function* fileExists() {
        const imaged = (src: string) =>
          itemWith(
            '<p id="intro">Pick one.</p>',
            `<p id="intro">Pick one.<img src="${src}" alt="A"/></p>`,
          );
        assert.deepStrictEqual(
          rulesOf(yield* admitted({ ...base, "a.png": "png", "item.xml": imaged("a.png") })),
          [],
        );
        assert.deepStrictEqual(rulesOf(yield* admitted({ ...base, "item.xml": imaged("a.png") })), [
          "file-exists",
        ]);
        assert.deepStrictEqual(
          rulesOf(yield* admitted({ ...base, "item.xml": imaged("https://example.org/a.png") })),
          ["media-external"],
          "an external reference names no entry, so File exists asks for none (reading `absolute-hrefs`); a medium named outside is media-external's",
        );
      }),
  );
});

describe("import/admit.ts, a stimulus ref outside its package", () => {
  it.effect(
    "admits a stimulus ref by an absolute URI as an external reference, whatever the store holds, and refuses one by a path no entry holds",
    () =>
      Effect.gen(function* external() {
        const referring = (href: string) =>
          itemWith(
            "<qti-item-body>",
            `<qti-assessment-stimulus-ref identifier="S" href="${href}"/><qti-item-body>`,
          );
        const href = "urn:timeback:stimulus:c6fd919e-d43a-4cee-acb6-76f223f50c51";
        const exit = yield* admitted({ ...base, "item.xml": referring(href) });
        assert.deepStrictEqual(rulesOf(exit), []);
        if (Exit.isSuccess(exit)) {
          assert.deepStrictEqual(
            namedFactsOf(exit.value).insert.DocumentReference.map(
              ({ kind, scope }) => `${kind} ${scope}`,
            ),
            ["stimulusRef external"],
            "design T: a one-document package's stimulus ref is external, resolved by Timeback's ReferenceTarget",
          );
        }

        assert.deepStrictEqual(
          rulesOf(yield* admitted({ ...base, "item.xml": referring(`stimuli/${href.slice(22)}`) })),
          ["file-exists"],
          "a relative href names an entry of the package (RFC 3986 §5.2), and this package holds none there",
        );
      }),
  );
});

describe("import/admit.ts, a kinded medium", () => {
  it.effect(
    "serves a .webm a card plays as audio, withholds one no document references, and refuses one no element plays",
    () =>
      Effect.gen(function* kinded() {
        const carded = item.replace(
          "</qti-item-body>",
          '</qti-item-body><qti-catalog-info><qti-catalog id="c"><qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud"><qti-file-href mime-type="audio/webm">said.webm</qti-file-href></qti-card-entry></qti-card></qti-catalog></qti-catalog-info>',
        );
        const exit = yield* admitted({
          ...base,
          "item.xml": carded,
          "listed.webm": "listed",
          "said.webm": "said",
        });
        assert.deepStrictEqual(rulesOf(exit), []);
        if (Exit.isSuccess(exit)) {
          assertThat(
            exit.value.media.map(({ mediaType, path }) => `${path} ${mediaType}`),
            multisetOf(["listed.webm withheld", "said.webm audio/webm"]),
          );
        }

        assert.deepStrictEqual(
          rulesOf(
            yield* admitted({
              ...base,
              "item.xml": item.replace("Pick one.", 'Pick one. <a href="said.webm">Listen</a>'),
              "said.webm": "said",
            }),
          ),
          ["media-kind"],
          "a hyperlink plays no medium, so a .webm it names has no kind",
        );
      }),
  );
});

describe("import/admit.ts, media-external", () => {
  /**
   * The base item with a fragment after its prompt.
   */
  const withFragment = (fragment: string) =>
    itemWith('<p id="intro">Pick one.</p>', `<p id="intro">Pick one.</p>${fragment}`);
  /**
   * The rules admission refuses the base item under with a fragment after its prompt.
   *
   * @param fragment - The fragment.
   * @returns The rules.
   */
  const refusedWith = (fragment: string) =>
    Effect.map(admitted({ ...base, "item.xml": withFragment(fragment) }), rulesOf);

  it.effect("refuses an img src by a host's URL", () =>
    Effect.gen(function* anImgSrcByAHostS() {
      assert.include(
        yield* refusedWith('<p><img src="https://cdn.example.org/a.png" alt="A"/></p>'),
        "media-external",
      );
    }),
  );

  it.effect("refuses an img src by a data: URI", () =>
    Effect.gen(function* anImgSrcByAData() {
      assert.include(
        yield* refusedWith('<p><img src="data:image/png;base64,AAAA" alt="A"/></p>'),
        "media-external",
      );
    }),
  );

  it.effect("refuses an img src by a host path", () =>
    Effect.gen(function* anImgSrcByAHostPath() {
      assert.include(yield* refusedWith('<p><img src="/a.png" alt="A"/></p>'), "media-external");
    }),
  );

  it.effect("refuses an audio src", () =>
    Effect.gen(function* anAudioSrc() {
      assert.include(
        yield* refusedWith('<audio src="https://cdn.example.org/a.webm"/>'),
        "media-external",
      );
    }),
  );

  it.effect("refuses a video src", () =>
    Effect.gen(function* aVideoSrc() {
      assert.include(
        yield* refusedWith('<video src="https://cdn.example.org/a.webm"/>'),
        "media-external",
      );
    }),
  );

  it.effect("refuses a video poster", () =>
    Effect.gen(function* aVideoPoster() {
      assert.include(
        yield* refusedWith('<video poster="https://cdn.example.org/a.png"/>'),
        "media-external",
      );
    }),
  );

  it.effect("refuses a source src", () =>
    Effect.gen(function* aSourceSrc() {
      assert.include(
        yield* refusedWith('<audio><source src="https://cdn.example.org/a.webm"/></audio>'),
        "media-external",
      );
    }),
  );

  it.effect("refuses a source srcset", () =>
    Effect.gen(function* aSourceSrcset() {
      assert.include(
        yield* refusedWith('<audio><source srcset="https://cdn.example.org/a.png 2x"/></audio>'),
        "media-external",
      );
    }),
  );

  it.effect(
    "admits an object that declares a page's type, outside a media interaction, by its https address as written",
    () =>
      Effect.gen(function* anEmbeddedPage() {
        assert.deepStrictEqual(
          yield* refusedWith(
            '<p><object data="https://player.example.org/lesson?id=1" type="text/html">A lesson</object></p>',
          ),
          [],
          "the ASI XSD requires object@type, and text/html is no medium the policy serves: an embedded page (EMBEDDED-WEB-PAGE)",
        );
      }),
  );

  it.effect("refuses an object that declares a medium's type by a host's URL", () =>
    Effect.gen(function* aMediumObject() {
      assert.include(
        yield* refusedWith(
          '<p><object data="https://cdn.example.org/a.svg" type="image/svg+xml">An SVG</object></p>',
        ),
        "media-external",
      );
    }),
  );

  it.effect("refuses an embedded page named by http, protocol-relative or data: address", () =>
    Effect.gen(function* aPageNotByHttps() {
      const page = (address: string) =>
        refusedWith(`<p><object data="${address}" type="text/html">A lesson</object></p>`);
      assert.include(yield* page("http://player.example.org/lesson"), "media-external", "http");
      assert.include(
        yield* page("//player.example.org/lesson"),
        "media-external",
        "protocol-relative",
      );
      assert.include(yield* page("data:text/html,%3Cp%3EA%3C%2Fp%3E"), "media-external", "data:");
    }),
  );

  it.effect(
    "refuses a page-typed object in a media interaction, whose object is the medium played (§5.92)",
    () =>
      Effect.gen(function* aMediaInteractionObject() {
        assert.include(
          yield* refusedWith(
            '<qti-media-interaction response-identifier="RESPONSE"><object data="https://player.example.org/lesson" type="text/html">A lesson</object></qti-media-interaction>',
          ),
          "media-external",
        );
      }),
  );

  it.effect("refuses an object data", () =>
    Effect.gen(function* anObjectData() {
      assert.include(
        yield* refusedWith('<p><object data="https://cdn.example.org/a.svg">An SVG</object></p>'),
        "media-external",
      );
    }),
  );

  it.effect("refuses a PCI's module and configuration named outside the package", () =>
    Effect.gen(function* pci() {
      const rules = rulesOf(
        yield* admitted({
          ...base,
          "item.xml": withFragment(
            '<qti-portable-custom-interaction response-identifier="RESPONSE" custom-interaction-type-identifier="urn:x:pci" module="m"><qti-interaction-modules primary-configuration="https://cdn.example.org/cfg.json"><qti-interaction-module id="m" primary-path="https://cdn.example.org/m"/></qti-interaction-modules><qti-interaction-markup/></qti-portable-custom-interaction>',
          ),
        }),
      );
      assert.include(rules, "media-external", rules.join(", "));
    }),
  );

  it.effect(
    "admits a hyperlink, an external stimulus ref and a package-local medium: none is media named outside",
    () =>
      Effect.gen(function* admittedForms() {
        assert.deepStrictEqual(
          rulesOf(
            yield* admitted({
              ...base,
              "a.png": "png",
              "item.xml": itemWith(
                "<qti-item-body>",
                '<qti-assessment-stimulus-ref identifier="S" href="urn:timeback:stimulus:s1"/><qti-item-body>',
              ).replace(
                '<p id="intro">Pick one.</p>',
                '<p id="intro">Pick one. <a href="https://example.org/video">Watch</a><img src="a.png" alt="A"/></p>',
              ),
            }),
          ),
          [],
        );
      }),
  );
});

/**
 * Where a typed value stands in the box: RESPONSE's correct response, a map key of RESPONSE's
 * mapping (both identifiers, as the choice it binds needs), the default value of an outcome of any
 * base type, or a field of a record response's default value, of any base type.
 */
interface TypedCase {
  readonly baseType: string;
  readonly place: "correct" | "default" | "map-key" | "record";
  readonly text: string;
}

/**
 * The texts the value readers branch on: empty, blank, padded, a word, an integer, a float, a
 * boolean, two tokens and an inner tab.
 */
const typedTexts = dictionary(["", " ", "A", " A ", "7", "-1.5e3", "true", "1 2", "a\tb"]);

/**
 * Every base type a document writes a value of: processing's, but `file`, which has no lexical
 * form.
 */
const writtenBaseTypes = [
  "boolean",
  "directedPair",
  "duration",
  "float",
  "identifier",
  "integer",
  "pair",
  "point",
  "string",
  "uri",
] as const;

/**
 * Draw a typed case: a place, its base type (an identifier, but at an outcome's default value)
 * and a text.
 */
const typedCase: Gen<TypedCase> = (source) => {
  const place = source.draw(oneOf(["correct", "default", "map-key", "record"] as const));

  return {
    baseType:
      place === "default" || place === "record"
        ? source.draw(oneOf(writtenBaseTypes))
        : "identifier",
    place,
    text: source.draw(word(typedTexts)),
  };
};

/**
 * How many cases {@link typedCase} draws: 9 texts at each identifier place, and at each base type's
 * default value and record field.
 */
const TYPED_CASES = 9 * (2 + 2 * writtenBaseTypes.length);

/**
 * The item a typed case writes.
 *
 * @param typed - The case.
 * @returns Its text.
 */
const typedItem = ({ baseType, place, text }: TypedCase): string => {
  const correct = "<qti-correct-response><qti-value>A</qti-value></qti-correct-response>";
  const outcome =
    '<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>';
  switch (place) {
    case "correct": {
      return itemWith(
        correct,
        `<qti-correct-response><qti-value>${text}</qti-value></qti-correct-response>`,
      );
    }
    case "map-key": {
      return itemWith(
        correct,
        `${correct}<qti-mapping default-value="0"><qti-map-entry map-key="${text}" mapped-value="1"/></qti-mapping>`,
      );
    }
    case "record": {
      return itemWith(
        outcome,
        `<qti-response-declaration identifier="R" cardinality="record"><qti-default-value><qti-value field-identifier="f" base-type="${baseType}">${text}</qti-value></qti-default-value></qti-response-declaration>${outcome}`,
      );
    }
    case "default": {
      return itemWith(
        outcome,
        `${outcome}<qti-outcome-declaration identifier="D" cardinality="single" base-type="${baseType}"><qti-default-value><qti-value>${text}</qti-value></qti-default-value></qti-outcome-declaration>`,
      );
    }
  }
};

describe("import/admit.ts, Typed value", () => {
  it.effect(
    "admits the keys QTI-service's census found admission refusing, each as written: a directedPair of one token, of three, joined by a comma, and a point of a decimal or joined by a comma (A1, 466 TimeBack items)",
    () =>
      Effect.gen(function* censusKeys() {
        const keyed = (
          baseType: "directedPair" | "point",
          cardinality: "multiple" | "single",
          values: readonly string[],
        ) =>
          item.replace(
            '<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier">\n    <qti-correct-response><qti-value>A</qti-value></qti-correct-response>\n  </qti-response-declaration>',
            `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="KEYED" cardinality="${cardinality}" base-type="${baseType}"><qti-correct-response>${values.map((value) => `<qti-value>${value}</qti-value>`).join("")}</qti-correct-response></qti-response-declaration>`,
          );
        const admitsKeyed = (
          baseType: "directedPair" | "point",
          cardinality: "multiple" | "single",
          values: readonly string[],
        ) =>
          Effect.gen(function* admitsKey() {
            const text = keyed(baseType, cardinality, values);
            assert.notStrictEqual(text, item, "the base item's response declaration is replaced");
            assert.deepStrictEqual(
              rulesOf(yield* admitted({ ...base, "item.xml": text })),
              [],
              `${baseType} ${JSON.stringify(values)}`,
            );
          });
        yield* admitsKeyed("directedPair", "multiple", [" pos1", " pos2"]);
        yield* admitsKeyed("directedPair", "multiple", ["item_1 Explicitly Stated"]);
        yield* admitsKeyed("directedPair", "multiple", ["_jxgBoard29069L109,_jxgBoard29069L109"]);
        yield* admitsKeyed("point", "single", ["96.6667 40"]);
        yield* admitsKeyed("point", "single", ["350,40"]);
      }),
  );

  it.effect("refuses a record's field that writes no base-type (§8.17, §7.46)", () =>
    Effect.gen(function* untypedField() {
      const text = typedItem({ baseType: "string", place: "record", text: "a" }).replace(
        ' base-type="string">a',
        ">a",
      );
      assert.deepStrictEqual(rulesOf(yield* admitted({ ...base, "item.xml": text })), [
        "value-cardinality",
      ]);
      assert.strictEqual(
        (yield* Effect.exit(openAdmitted("item.xml", new TextEncoder().encode(text))))._tag,
        "Failure",
        "plate's model refuses a record field with no base-type",
      );
    }),
  );

  it.effect("admits exactly the default values plate opens, and every key as written", (ctx) =>
    Effect.gen(function* agreesWithPlate() {
      const generator = typedCase;
      yield* boxHolds(generator, TYPED_CASES);
      yield* searched(
        ctx,
        exhaust(
          {
            box: "a qti-value of RESPONSE's correct response and a map key of its mapping, identifiers both, and an outcome's default value and a record response's field of each base type but file, each holding an empty, blank, padded, word, numeric, boolean, two-token or tabbed text",
            caseHang: Duration.seconds(10),
            concurrency: searchWidth,
            coverage: requiredInSpace<"admitted" | "refused">(["admitted", "refused"]),
            generator,
            literal: (typed) => JSON.stringify(typed),
            oracle: {
              kind: "second-implementation",
              name: "plate's openAdmitted, the judge every admitted item is rendered by: it opens an item exactly when admission keeps it (reading `typed-value-one-reader`), a default value's; and a key, a correct response or a map key, admitted as written, by the ruling that the compile refuses an ungradeable key",
            },
            suite: "import/admit/typed-values",
          },
          (typed, c) =>
            Effect.gen(function* agreement() {
              const text = typedItem(typed);
              const kept = rulesOf(yield* admitted({ ...base, "item.xml": text })).length === 0;
              c.note(kept ? "admitted" : "refused");
              if (typed.place === "correct" || typed.place === "map-key") {
                assert.isTrue(kept, `a key is admitted as written: ${JSON.stringify(typed)}`);
                return;
              }

              const opened = yield* Effect.exit(
                openAdmitted("item.xml", new TextEncoder().encode(text)),
              );
              assert.strictEqual(Exit.isSuccess(opened), kept, JSON.stringify(typed));
            }),
        ),
      );
    }),
  );
});

/**
 * Where a disclosure pair stands in the box: a paragraph of the body, a feedback block's content,
 * the choice interaction's prompt, or one of its choices.
 */
const pairPlaces = ["body", "feedback", "prompt", "choice"] as const;

/**
 * The pairs the box writes: lawful, a summary standing alone, a pair with no summary, a pair whose
 * div carries a role, and a summary holding a link.
 */
const pairForms = dictionary([
  '<div class="plate-details"><div class="plate-summary">Hint</div><p>Count the tens.</p></div>',
  '<div class="plate-summary">Hint</div>',
  '<div class="plate-details"><p>Count the tens.</p></div>',
  '<div class="plate-details" role="group"><div class="plate-summary">Hint</div><p>Count the tens.</p></div>',
  '<div class="plate-details"><div class="plate-summary">See <a href="https://example.org/">why</a></div><p>Count the tens.</p></div>',
]);

/**
 * Draw a pair of the box: its place and its form.
 */
const pairCase: Gen<{ readonly form: string; readonly place: (typeof pairPlaces)[number] }> = (
  source,
) => ({ form: source.draw(word(pairForms)), place: source.draw(oneOf(pairPlaces)) });

/**
 * The item a pair of the box stands in: the base item with a feedback block after its choice
 * interaction, the pair at its place.
 *
 * @param drawn - The pair.
 * @param drawn.form - The pair as written.
 * @param drawn.place - Where it stands.
 * @returns The item's text.
 */
const pairItem = ({ form, place }: { readonly form: string; readonly place: string }): string =>
  itemWith(
    '<p id="intro">Pick one.</p>',
    `<p id="intro">Pick one.</p>${place === "body" ? form : ""}`,
  )
    .replace(
      '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1">',
      `<qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-prompt>${place === "prompt" ? form : "Which?"}</qti-prompt>`,
    )
    .replace(
      '<qti-simple-choice identifier="B">B</qti-simple-choice>',
      `<qti-simple-choice identifier="B">${place === "choice" ? form : "B"}</qti-simple-choice>`,
    )
    .replace(
      "</qti-choice-interaction>",
      `</qti-choice-interaction><qti-feedback-block identifier="F" outcome-identifier="SCORE" show-hide="show"><qti-content-body>${place === "feedback" ? form : "<p>Done.</p>"}</qti-content-body></qti-feedback-block>`,
    );

describe("import/admit.ts, plate-details", () => {
  it.effect("refuses a pair in an interaction's prompt and admits it in a feedback block", () =>
    Effect.gen(function* prompt() {
      const [lawful] = pairForms;
      assert.deepStrictEqual(
        rulesOf(
          yield* admitted({ ...base, "item.xml": pairItem({ form: lawful, place: "prompt" }) }),
        ),
        ["plate-details"],
      );
      assert.deepStrictEqual(
        rulesOf(
          yield* admitted({ ...base, "item.xml": pairItem({ form: lawful, place: "feedback" }) }),
        ),
        [],
      );
    }),
  );

  it.effect("refuses exactly the documents plate leaves unchecked for their pairs", (ctx) =>
    Effect.gen(function* agreesWithPlate() {
      yield* boxHolds(pairCase, pairPlaces.length * pairForms.length);
      yield* searched(
        ctx,
        exhaust(
          {
            box: "a lawful pair, a lone summary, a pair with no summary, a pair whose div carries a role, and a summary holding a link, each in the body, a feedback block, the prompt and a choice",
            caseHang: Duration.seconds(10),
            concurrency: searchWidth,
            coverage: requiredInSpace<"admitted" | "refused">(["admitted", "refused"]),
            generator: pairCase,
            literal: (drawn) => JSON.stringify(drawn),
            oracle: {
              kind: "second-implementation",
              name: "plate's openAdmitted, whose verdict leaves a document unchecked (reason plate-details) where it reads no lawful pair",
            },
            suite: "import/admit/plate-details",
          },
          (drawn, c) =>
            Effect.gen(function* pairAgreement() {
              const text = pairItem(drawn);
              const refused = rulesOf(yield* admitted({ ...base, "item.xml": text })).includes(
                "plate-details",
              );
              const verdict = yield* openAdmitted("item.xml", new TextEncoder().encode(text));
              c.note(refused ? "refused" : "admitted");
              assert.strictEqual(
                verdict.kind === "unchecked" &&
                  verdict.reasons.some(({ reason }) => reason === "plate-details"),
                refused,
                JSON.stringify(drawn),
              );
            }),
        ),
      );
    }),
  );
});

describe("import/admit.ts, the strict subset", () => {
  it.effect(
    "refuses an xi:include element and admits XInclude's namespace declared with none",
    () =>
      Effect.gen(function* include() {
        const declared = itemWith(
          'identifier="item"',
          'identifier="item" xmlns:xi="http://www.w3.org/2001/XInclude"',
        );
        assert.deepStrictEqual(rulesOf(yield* admitted({ ...base, "item.xml": declared })), []);
        assert.deepStrictEqual(
          rulesOf(
            yield* admitted({
              ...base,
              "item.xml": declared.replace(
                '<p id="intro">Pick one.</p>',
                '<p id="intro">Pick one.</p><xi:include href="part.xml"/>',
              ),
            }),
          ),
          ["file-exists", "xi-include"],
          "the include names part.xml, which the package does not hold",
        );
      }),
  );

  it.effect(
    "refuses a referenced file the media policy serves no type of, and stores an unreferenced one withheld",
    () =>
      Effect.gen(function* media() {
        const files = (extension: string, referenced: boolean) => ({
          "imsmanifest.xml": manifestOf(
            `<resource identifier="R" type="imsqti_item_xmlv3p0" href="item.xml"><file href="item.xml"/><file href="a.${extension}"/></resource>`,
          ),
          [`a.${extension}`]: "bytes",
          "item.xml": referenced
            ? itemWith(
                '<p id="intro">Pick one.</p>',
                `<p id="intro"><img src="a.${extension}" alt="A"/></p>`,
              )
            : item,
        });
        assert.deepStrictEqual(rulesOf(yield* admitted(files("tiff", true))), [
          "media-policy-type",
        ]);
        const withheld = yield* admitted(files("css", false));
        assert.isTrue(Exit.isSuccess(withheld), String(withheld));
        if (Exit.isSuccess(withheld)) {
          assert.deepStrictEqual(
            withheld.value.media.map(({ mediaType, path }) => [path, mediaType]),
            [["a.css", "withheld"]],
          );
        }

        const served = yield* admitted(files("png", true));
        assert.isTrue(Exit.isSuccess(served), String(served));
        if (Exit.isSuccess(served)) {
          assert.deepStrictEqual(
            served.value.media.map(({ mediaType }) => mediaType),
            ["image/png"],
          );
        }
      }),
  );

  it.effect(
    "holds a PCI to the entry module it names, its module's location and its configuration",
    () =>
      Effect.gen(function* pci() {
        const pciItem = (modules: string, moduleName: string) =>
          itemWith(
            '<p id="intro">Pick one.</p>',
            `<p id="intro">Pick one.</p><qti-portable-custom-interaction response-identifier="RESPONSE" custom-interaction-type-identifier="urn:x:pci"${moduleName === "" ? "" : ` module="${moduleName}"`}>${modules}<qti-interaction-markup/></qti-portable-custom-interaction>`,
          );
        const files = (
          modules: string,
          moduleName: string,
          held: Readonly<Record<string, string>>,
        ) => ({
          "imsmanifest.xml": manifestOf(
            `<resource identifier="R" type="imsqti_item_xmlv3p0" href="item.xml"><file href="item.xml"/>${Object.keys(
              held,
            )
              .map((path) => `<file href="${path}"/>`)
              .join("")}</resource>`,
          ),
          ...held,
          "item.xml": pciItem(modules, moduleName),
        });
        const listed =
          '<qti-interaction-modules><qti-interaction-module id="m" primary-path="modules/m"/></qti-interaction-modules>';
        assert.deepStrictEqual(
          rulesOf(
            yield* admitted(files(listed, "m", { "modules/m.js": "define([], () => ({}));" })),
          ),
          [],
        );
        assert.deepStrictEqual(
          rulesOf(
            yield* admitted(files(listed, "other", { "modules/m.js": "define([], () => ({}));" })),
          ),
          ["pci-entry-module"],
        );
        assert.deepStrictEqual(
          rulesOf(
            yield* admitted(files(listed, "", { "modules/m.js": "define([], () => ({}));" })),
          ),
          [],
          "the XSD's module is optional: a PCI that names no entry loads every module it lists",
        );
        assert.deepStrictEqual(
          rulesOf(yield* admitted(files(listed, "m", {}))),
          ["file-exists", "pci-module-location"],
          "a module the package does not hold is also a reference to no entry (File exists)",
        );
        assert.deepStrictEqual(
          rulesOf(
            yield* admitted(
              files(
                '<qti-interaction-modules><qti-interaction-module id="m" primary-path="https://pci.example.org/modules/m"/></qti-interaction-modules>',
                "m",
                {},
              ),
            ),
          ),
          [],
          "an absolute https module location is a URI the module is fetched from (QTI 3.0.1 IG §3.7.12.2), admitted as written",
        );
        assert.deepStrictEqual(
          rulesOf(
            yield* admitted(
              files(
                '<qti-interaction-modules><qti-interaction-module id="m" primary-path="http://pci.example.org/modules/m"/></qti-interaction-modules>',
                "m",
                {},
              ),
            ),
          ),
          ["pci-module-location", "media-external"],
          "an http module location is held as before",
        );
        assert.deepStrictEqual(
          rulesOf(
            yield* admitted(
              files(
                '<qti-interaction-modules primary-configuration="modules/config.json"><qti-interaction-module id="m"/></qti-interaction-modules>',
                "m",
                { "modules/config.json": '{"paths":{"m":"https://pci.example.org/modules/m"}}' },
              ),
            ),
          ),
          [],
          "a module that writes no location is resolved by its id through its configuration's paths (QTI 3.0.1 IG §3.7.12.2), admitted as written",
        );
        assert.deepStrictEqual(
          rulesOf(
            yield* admitted(
              files(
                '<qti-interaction-modules primary-configuration="modules/config.json"><qti-interaction-module id="m"/></qti-interaction-modules>',
                "m",
                {},
              ),
            ),
          ),
          ["file-exists", "pci-configuration-location"],
          "a configuration it writes still names a file of the package",
        );
        const configured = (configuration: string, held: Readonly<Record<string, string>>) =>
          admitted(
            files(
              `<qti-interaction-modules primary-configuration="${configuration}"><qti-interaction-module id="m" primary-path="modules/m"/></qti-interaction-modules>`,
              "m",
              { ...held, "modules/m.js": "define([], () => ({}));" },
            ),
          );
        const json = yield* configured("modules/module_resolution.json", {
          "modules/module_resolution.json": "{}",
        });
        assert.deepStrictEqual(
          rulesOf(json),
          [],
          "a PCI's module resolution file is part of its package",
        );
        if (Exit.isSuccess(json)) {
          assertThat(
            json.value.media.map(({ mediaType, path }) => `${path} ${mediaType}`),
            multisetOf([
              "modules/m.js text/javascript",
              "modules/module_resolution.json application/json",
            ]),
          );
        }

        const secondary = yield* admitted(
          files(
            '<qti-interaction-modules secondary-configuration="modules/module_resolution.json"><qti-interaction-module id="m" primary-path="modules/m"/></qti-interaction-modules>',
            "m",
            {
              "modules/m.js": "define([], () => ({}));",
              "modules/module_resolution.json": "{}",
            },
          ),
        );
        assert.deepStrictEqual(
          rulesOf(secondary),
          [],
          "a secondary-configuration's module resolution file",
        );
        if (Exit.isSuccess(secondary)) {
          assertThat(
            secondary.value.media.map(({ mediaType, path }) => `${path} ${mediaType}`),
            multisetOf([
              "modules/m.js text/javascript",
              "modules/module_resolution.json application/json",
            ]),
          );
        }

        const implicit = yield* admitted(
          files(
            '<qti-interaction-modules><qti-interaction-module id="m" primary-path="modules/m"/></qti-interaction-modules>',
            "m",
            {
              "modules/m.js": "define([], () => ({}));",
              "modules/module_resolution.json": "{}",
            },
          ),
        );
        assert.deepStrictEqual(
          rulesOf(implicit),
          [],
          "a PCI that names no primary-configuration reads modules/module_resolution.json as its configuration",
        );
        if (Exit.isSuccess(implicit)) {
          assertThat(
            implicit.value.media.map(({ mediaType, path }) => `${path} ${mediaType}`),
            multisetOf([
              "modules/m.js text/javascript",
              "modules/module_resolution.json application/json",
            ]),
          );
        }

        assert.deepStrictEqual(
          rulesOf(yield* configured("modules/cfg.yaml", { "modules/cfg.yaml": "a: 1" })),
          ["media-policy-type", "pci-configuration-location"],
          "a configuration of a type the policy serves no file as",
        );
      }),
  );

  it.effect(
    "holds a rubric block of a rubric text's use to text alone, or one bare pre of text alone, and leaves any other block's content to the grammar",
    (ctx) => {
      const rubricOf = (use: string, content: string) => ({
        ...base,
        "item.xml": itemWith(
          '<p id="intro">Pick one.</p>',
          `<qti-rubric-block use="${use}" view="scorer"><qti-content-body>${content}</qti-content-body></qti-rubric-block><p id="intro">Pick one.</p>`,
        ),
      });

      return searched(
        ctx,
        exhaust(
          {
            box: "every use of three (both rubric texts' and another) and every content of one or two parts, each part one of the content kinds the law reads",
            caseHang: Duration.minutes(1),
            coverage: noCoverage,
            generator: (source) => ({
              parts: array(oneOf(rubricParts), { max: 2, min: 1 })(source),
              use: oneOf(rubricUses)(source),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "the rule of 2026-12-11: a rubric text block's content is text alone, or one bare pre of text alone with white space around it",
            },
            suite: "import/admit/rubric-text-block",
          },
          ({ parts, use }) =>
            Effect.map(
              admitted(rubricOf(use, parts.map((part) => rubricPartXml[part]).join(""))),
              (exit) => {
                const textAlone = parts.every((part) => part === "text" || part === "white");
                const barePre =
                  parts.filter((part) => part === "bare-pre").length === 1 &&
                  parts.every((part) => part === "bare-pre" || part === "white");
                const holds = use === "ext:notes" || textAlone || barePre;
                assert.deepStrictEqual(
                  rulesOf(exit),
                  holds ? [] : ["rubric-text-block"],
                  `${use}: ${parts.join(", ")}`,
                );
              },
            ),
        ),
      );
    },
  );

  it.effect("refuses a markup breach under the rule its law keeps, the judge its origin", () =>
    Effect.gen(function* judged() {
      const exit = yield* Effect.exit(
        admitInMemory(
          packageOf({ ...base, "item.xml": itemWith('max-choices="1"', 'max-choices="many"') }),
        ),
      );
      if (Exit.isSuccess(exit)) {
        return assert.fail("the breach was admitted");
      }

      const failure = exit.cause.reasons.find((reason) => reason._tag === "Fail");
      if (failure?._tag !== "Fail") {
        return assert.fail(String(exit));
      }

      assert.deepStrictEqual(failure.error.rules, ["attribute-lexical"]);
      assert.strictEqual(failure.error.origin._tag, "Judge");
    }),
  );
});
