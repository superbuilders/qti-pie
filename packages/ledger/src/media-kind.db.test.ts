/**
 * A WebM file's served type, on the run's result database: pantry's package-media level serves a
 * `.webm` file as `audio/webm` or `video/webm` by the kind its references fix, and refuses a
 * package where they fix none, fix both, or declare a type the policy does not serve a `.webm`
 * as, under its laws Media kind fixed, Media kind one and Media type declared.
 *
 * The oracle is the specifications as a table, apart from the SQL ({@link kindsOf},
 * {@link verdictOf}): HTML's media elements (`<audio>` "represents a sound or audio stream",
 * `<video>` plays "videos or movies"; a `source` gives "alternative media resources for media
 * elements", so its parent's kind); QTI 3.0.1's declared types, each a `MimeTypeDType` (a
 * `source`'s and an `object`'s `type`, a card file's `mime-type`), compared in ASCII lower case
 * (RFC 2045 §5.1: "matching of media type and subtype is ALWAYS case-insensitive"); and the
 * policy's two WebM types, whose top-level type is the kind (RFC 6838 §4.2.2, §4.2.5). An `img`, an
 * `a` and no reference at all fix no kind. Every case of the space, each file named from one or two
 * sites or from none, is run.
 *
 * @module
 */
import { createHash, randomBytes } from "node:crypto";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import type * as g from "@bjornpagen/grizzle";
import { exhaust } from "@bjornpagen/testing/explore";
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { finite } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, layer } from "@effect/vitest";
import { readPackage } from "@qti-pie/pantry/import/read.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { StoredName } from "@qti-pie/pantry/qti/limits.ts";
import { Array as Arr, Duration, Effect, FileSystem, Formatter, Option, Result } from "effect";
import { publishedOf, suiteLayerOf, SuiteLogin } from "#ledger/test/result-suite.ts";

/**
 * This run's package names' stem, so a replay of the file meets no package of an earlier run.
 */
const name = `media-kind-${randomBytes(6).toString("hex")}`;

/**
 * The item's document, at the package's root.
 */
const ITEM = "item.xml";

/**
 * The WebM file's bytes, as the package holds them.
 */
const clipText = "a WebM recording";

/**
 * The WebM file's path, named by the SHA-256 of its bytes as a recording is
 * (`media/<sha256>.webm`).
 */
const CLIP = `media/${createHash("sha256").update(clipText, "utf-8").digest("hex")}.webm`;

/**
 * A kind a reference fixes a file as.
 */
type Kind = "audio" | "video";

/**
 * The declared types a site writes: the policy's two WebM types, one in mixed case, and a type it
 * does not serve a `.webm` as.
 */
const declaredTypes = ["audio/webm", "Video/WebM", "audio/ogg"] as const;

/**
 * One way the item names the file.
 */
type Site =
  | { readonly at: "media"; readonly element: Kind }
  | { readonly at: "source"; readonly parent: Kind; readonly type: string | undefined }
  | { readonly at: "object"; readonly type: string }
  | { readonly at: "card"; readonly support: "sign-language" | "spoken"; readonly type: string }
  | { readonly at: "img" }
  | { readonly at: "a" };

/**
 * Every site the space draws from.
 */
const sites: readonly Site[] = [
  { at: "media", element: "audio" },
  { at: "media", element: "video" },
  { at: "source", parent: "audio", type: undefined },
  { at: "source", parent: "video", type: undefined },
  ...declaredTypes.flatMap((type) =>
    (["audio", "video"] as const).map((parent): Site => ({ at: "source", parent, type })),
  ),
  ...declaredTypes.map((type): Site => ({ at: "object", type })),
  ...declaredTypes.map((type): Site => ({ at: "card", support: "sign-language", type })),
  { at: "card", support: "spoken", type: "audio/webm" },
  { at: "img" },
  { at: "a" },
];

/**
 * A site's own words, for a case's literal and its failure messages.
 *
 * @param site The site.
 * @returns Its words.
 */
const siteText = (site: Site): string => {
  switch (site.at) {
    case "media":
      return `<${site.element} src>`;
    case "source":
      return `<${site.parent}><source src${site.type === undefined ? "" : ` type="${site.type}"`}>`;
    case "object":
      return `<object data type="${site.type}">`;
    case "card":
      return `${site.support} card mime-type="${site.type}"`;
    case "img":
      return "<img src>";
    case "a":
      return "<a href>";
  }
};

/**
 * The cases: the file named by no site, by each site, and by each two sites.
 */
const cases = dictionary<readonly Site[]>([
  [],
  ...sites.map((site) => [site]),
  ...sites.flatMap((site, at) => sites.slice(at + 1).map((other) => [site, other])),
]);

/**
 * The kind a declared type fixes, none where it is no type the policy serves a `.webm` as.
 *
 * @param type The declared type.
 * @returns Its kind, or none.
 */
const declaredKindOf = (type: string): Option.Option<Kind> => {
  const lower = type.toLowerCase();

  return lower === "audio/webm"
    ? Option.some("audio")
    : lower === "video/webm"
      ? Option.some("video")
      : Option.none();
};

/**
 * The kinds a site fixes the file as, and whether it declares a type that disagrees with every
 * type the policy serves a `.webm` as.
 *
 * @param site The site.
 * @returns Its kinds and whether its declaration disagrees.
 */
const kindsOf = (site: Site): { readonly disagrees: boolean; readonly kinds: readonly Kind[] } => {
  switch (site.at) {
    case "media":
      return { disagrees: false, kinds: [site.element] };
    case "source":
      return site.type === undefined
        ? { disagrees: false, kinds: [site.parent] }
        : {
            disagrees: Option.isNone(declaredKindOf(site.type)),
            kinds: [site.parent, ...Option.toArray(declaredKindOf(site.type))],
          };
    case "object":
    case "card":
      return {
        disagrees: Option.isNone(declaredKindOf(site.type)),
        kinds: Option.toArray(declaredKindOf(site.type)),
      };
    case "img":
    case "a":
      return { disagrees: false, kinds: [] };
  }
};

/**
 * What the policy does with a case: serves the file as one type, or refuses the package naming
 * the laws it breaks.
 */
type Verdict =
  | { readonly kind: "served"; readonly type: string }
  | { readonly kind: "refused"; readonly laws: readonly string[] };

/**
 * The oracle's verdict on a case.
 *
 * @param named The sites that name the file.
 * @returns The verdict.
 */
const verdictOf = (named: readonly Site[]): Verdict => {
  const read = named.map(kindsOf);
  const kinds = Arr.dedupe(read.flatMap(({ kinds: each }) => each));
  const laws = [
    ...(kinds.length === 0 ? ["Media kind fixed"] : []),
    ...(kinds.length > 1 ? ["Media kind one"] : []),
    ...(read.some(({ disagrees }) => disagrees) ? ["Media type declared"] : []),
  ];
  const [kind] = kinds;

  return laws.length === 0 && kind !== undefined
    ? { kind: "served", type: `${kind}/webm` }
    : { kind: "refused", laws };
};

/**
 * What the oracle reads of a case, each a situation the space must reach.
 */
const situations = [
  "served as audio/webm",
  "served as video/webm",
  "refused, no kind",
  "refused, two kinds",
  "refused, a declaration that disagrees",
] as const;

type Situation = (typeof situations)[number];

/**
 * The situations a case's verdict is.
 *
 * @param verdict The verdict.
 * @returns Its situations.
 */
const situationsOf = (verdict: Verdict): readonly Situation[] =>
  verdict.kind === "served"
    ? [verdict.type === "audio/webm" ? "served as audio/webm" : "served as video/webm"]
    : verdict.laws.map((law): Situation =>
        law === "Media kind fixed"
          ? "refused, no kind"
          : law === "Media kind one"
            ? "refused, two kinds"
            : "refused, a declaration that disagrees",
      );

/**
 * A site's markup in the item's body, and the card its catalog holds, where it is a card.
 *
 * @param site The site.
 * @param at Its place among the case's sites.
 * @returns Its body markup and its card.
 */
const markupOf = (site: Site, at: number): { readonly body: string; readonly card: string } => {
  switch (site.at) {
    case "media":
      return { body: `<${site.element} src="${CLIP}"/>`, card: "" };
    case "source":
      return {
        body: `<${site.parent}><source src="${CLIP}"${site.type === undefined ? "" : ` type="${site.type}"`}/></${site.parent}>`,
        card: "",
      };
    case "object":
      return { body: `<p><object data="${CLIP}" type="${site.type}"/></p>`, card: "" };
    case "card":
      return {
        body: `<p data-catalog-idref="card${String(at)}">Listen.</p>`,
        card:
          site.support === "spoken"
            ? `<qti-catalog id="card${String(at)}"><qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud"><qti-file-href mime-type="${site.type}">${CLIP}</qti-file-href></qti-card-entry></qti-card></qti-catalog>`
            : `<qti-catalog id="card${String(at)}"><qti-card support="${site.support}"><qti-file-href mime-type="${site.type}">${CLIP}</qti-file-href></qti-card></qti-catalog>`,
      };
    case "img":
      return { body: `<p><img src="${CLIP}" alt="A clip"/></p>`, card: "" };
    case "a":
      return { body: `<p><a href="${CLIP}">The clip</a></p>`, card: "" };
  }
};

/**
 * The item naming the file from a case's sites.
 *
 * @param named The sites.
 * @returns Its XML.
 */
const itemXmlOf = (named: readonly Site[]): string => {
  const markups = named.map(markupOf);
  const cards = markups.map(({ card }) => card).join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="clip" title="Clip" adaptive="false" time-dependent="false" xml:lang="en"><qti-item-body><p>A clip.</p>${markups.map(({ body }) => body).join("")}</qti-item-body>${cards === "" ? "" : `<qti-catalog-info>${cards}</qti-catalog-info>`}</qti-assessment-item>`;
};

/**
 * The manifest: the item's resource, listing the item and the file.
 *
 * @param pkg The package's name, its manifest's identifier.
 * @returns Its XML.
 */
const manifestXmlOf = (pkg: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${pkg}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="item" type="imsqti_item_xmlv3p0" href="${ITEM}"><file href="${ITEM}"/><file href="${CLIP}"/></resource></resources></manifest>`;

/**
 * The laws a refusal names, each once. The suite's login is over the composition's top level, so
 * every law its writes break is its own.
 *
 * @param broken The refusal.
 * @returns The names.
 */
const lawNamesOf = (broken: g.BrokenLaws): readonly string[] =>
  broken.kind === "above"
    ? assert.fail(`a refusal by a level above the suite's: ${Formatter.format(broken)}`)
    : Arr.dedupe(broken.laws.map(({ law }) => law.entry.name));

/**
 * Publish a case's package through the suite's login, and read its item as opening reads it.
 *
 * @param pkg The package's name.
 * @param named The sites that name the file.
 * @returns What the publish did: the types the item's files are served as, or the laws its refusal
 *   names.
 */
const publishCase = (pkg: StoredName, named: readonly Site[]) =>
  Effect.scoped(
    Effect.gen(function* publishMediaKindCase() {
      const fs = yield* FileSystem.FileSystem;
      const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${pkg}-` });
      yield* fs.makeDirectory(`${dir}/media`, { recursive: true });
      yield* fs.writeFileString(`${dir}/imsmanifest.xml`, manifestXmlOf(pkg));
      yield* fs.writeFileString(`${dir}/${ITEM}`, itemXmlOf(named));
      yield* fs.writeFileString(`${dir}/${CLIP}`, clipText);

      const outcome = yield* Effect.result(
        publishedOf(yield* readPackage(PackageLocation.Directory({ path: dir }), pkg), []),
      );

      if (Result.isFailure(outcome)) {
        assert.strictEqual(
          outcome.failure._tag,
          "refused",
          `${pkg}: a refusal, got ${Formatter.format(outcome.failure)}`,
        );

        return {
          kind: "refused",
          laws: outcome.failure._tag === "refused" ? lawNamesOf(outcome.failure.refused) : [],
        } as const;
      }

      assert.include(["accepted", "unchanged"], outcome.success._tag, `${pkg}: published`);

      const { suite } = yield* SuiteLogin;
      const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
      const found = yield* db.workload.servedItemOf.once({
        facts: {},
        params: { package: pkg, path: ITEM },
      });
      const item = Option.getOrThrowWith(
        Option.fromUndefinedOr(Arr.fromIterable(found)[0]?.item[0]),
        () => new Error(`${pkg}: no item read`),
      );

      return {
        kind: "served",
        types: Arr.dedupe(item.files.filter(({ path }) => path === CLIP).map(({ type }) => type)),
      } as const;
    }),
  );

describe("a WebM file's served type", () => {
  layer(suiteLayerOf("media_kind"), { excludeTestServices: true })(
    "is the kind its references fix, and a package whose references fix none, both, or a type the policy does not serve is refused",
    (it) => {
      it.effect(
        "serves each WebM file as audio/webm or video/webm by its references, refusing every other case under the laws it breaks",
        (ctx) =>
          searched(
            ctx,
            exhaust(
              {
                box: "one WebM file of an item, named from no site, from each site, or from each two sites of the drawn sites",
                caseHang: Duration.minutes(2),
                coverage: requiredInSpace<Situation>(situations),
                generator: finite(word(cases)),
                literal: (named) => JSON.stringify(named.map(siteText)),
                oracle: {
                  kind: "specification",
                  name: "verdictOf: HTML's media elements and source element, QTI 3.0.1's MimeTypeDType declarations compared in ASCII lower case (RFC 2045 §5.1), and the policy's audio/webm and video/webm (RFC 6838 §4.2.2, §4.2.5)",
                },
                suite: "ledger/media-kind",
              },
              (named, c) =>
                Effect.gen(function* oneCase() {
                  const pkg = StoredName.make(
                    `${name}-${createHash("sha256").update(JSON.stringify(named)).digest("hex").slice(0, 16)}`,
                  );
                  const expected = verdictOf(named);
                  const got = yield* publishCase(pkg, named);
                  const shown = JSON.stringify(named.map(siteText));

                  for (const situation of situationsOf(expected)) {
                    c.note(situation);
                  }

                  if (expected.kind === "served") {
                    assert.deepStrictEqual(
                      got,
                      { kind: "served", types: [expected.type] },
                      `${shown}: served as ${expected.type}`,
                    );
                  } else {
                    assert.strictEqual(got.kind, "refused", `${shown}: refused`);
                    const laws = got.kind === "refused" ? got.laws : [];
                    assert.isNotEmpty(laws, `${shown}: refused naming a law`);
                    assert.includeMembers(
                      [...expected.laws],
                      [...laws],
                      `${shown}: refused naming only laws it breaks, ${expected.laws.join(", ")}`,
                    );
                  }
                }).pipe(Effect.orDie),
            ),
          ),
      );
    },
  );
});
