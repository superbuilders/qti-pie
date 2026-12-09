/**
 * A site names a document a resource names, never the manifest, which is no resource's document
 * (spec reading `include-target`: "Fragments are packaged as separate resources"; reading
 * `manifest-document`): an include whose href resolves to `imsmanifest.xml` names no document,
 * holds no `xi:fallback`, and is refused under "Include target" (`include-target`) on the import's
 * rows as in the law oracle, never under "Include root" as an include of a `cp:manifest` root.
 * GEN-A's differential found the import taking the manifest as the target
 * (`#pantry/import/write.ts` `targetAt`), so its rows broke "Include root", which the oracle does
 * not raise, and held "Include target", which it does. An include that names an entry is held to
 * its target through the query `PlacedIncludePath`, which leaves out one that holds a fallback
 * (spec reading `include-target`), so the law is the database's, which the host leaves unjudged,
 * and it is restated over the rows (`#pantry/test/placed-includes.ts`).
 *
 * Oracle: a second implementation, the law oracle (`#pantry/test/oracle.ts` `judge`), against the
 * laws the import's rows break on the host (`#pantry/test/gen/genetic/judge.ts` `judgeOne`), and
 * "Include target"'s restatement over them.
 *
 * Bound: the every-relation package with one include added beside each of its empty includes
 * ({@link sites}: the second item's under `qti-item-body` and the third's under
 * `qti-response-processing`, both in `items/`), its href each spelling that climbs from the site's
 * directory to the package's root by parent steps, a dot step before them or not, a step down into
 * the site's directory and back or not, and the manifest's name with one of its characters
 * percent-encoded or none: 2 × 2 × 2 × 16 = 128 cases, exhausted ({@link includeCase}).
 */
import { regex } from "arkregex";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { boolean, int, option } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Duration, Effect, Option } from "effect";
import { grammar } from "#pantry/grammar/production.ts";
import { readProgram } from "#pantry/import/program.ts";
import { boxHolds } from "#pantry/test/box.ts";
import { everyRelationPackage, scopedPackage } from "#pantry/test/gen/every-relation.ts";
import type { PackageEntries } from "#pantry/test/gen/every-relation.ts";
import { genomeOf } from "#pantry/test/gen/genetic/genome.ts";
import { judgeOne, shownDisagreement } from "#pantry/test/gen/genetic/judge.ts";
import { previewRowsOf } from "#pantry/test/host-judge.ts";
import { lawsOf } from "#pantry/test/oracle.ts";
import { nameOf } from "#pantry/test/package-name.ts";
import { breaksIncludeTarget } from "#pantry/test/placed-includes.ts";
import { scratchDirectory } from "#pantry/test/scratch.ts";
import { PackageLocation } from "#pantry/package/read.ts";

/**
 * The oracle's law tables over the composed grammar.
 */
const laws = lawsOf(grammar);

/**
 * The every-relation package the cases add an include to, at its smallest member counts.
 */
const base = everyRelationPackage({ choices: 2, hotspots: 1, hottexts: 1 });

/**
 * The start tags of the empty `xi:include` elements a document writes, as written.
 *
 * @param text - The document.
 * @returns The tags, in document order.
 */
const emptyIncludesOf = (text: string): readonly string[] => {
  const tags: string[] = [];
  for (let at = text.indexOf("<xi:include "); at >= 0; at = text.indexOf("<xi:include ", at + 1)) {
    const tag = text.slice(at, text.indexOf(">", at) + 1);
    if (tag.endsWith("/>")) {
      tags.push(tag);
    }
  }

  return tags;
};

/**
 * The base's empty includes, each the passage its document holds once, with its document's path
 * and the directories that path stands in.
 */
const sites = [...base].flatMap(([path, bytes]) =>
  emptyIncludesOf(new TextDecoder().decode(bytes)).map((include) => ({
    directories: path.split("/").slice(0, -1),
    include,
    path,
  })),
);

/**
 * The manifest's path at the package's root.
 */
const manifestName = "imsmanifest.xml";

/**
 * One case: the site an include is added beside, and the href it names the manifest by.
 */
interface Case {
  readonly href: string;
  readonly site: (typeof sites)[number];
}

/**
 * Draw a case: a site; then an href that resolves from the site's directory to the manifest, a dot
 * step or none, a parent step for each directory the site stands in, a step down into the site's
 * first directory and back or none, and the manifest's name with one of its characters
 * percent-encoded or none (RFC 3986 §2.1: a percent-encoded octet is the octet).
 */
const includeCase: Gen<Case> = (source) => {
  const site = Arr.getUnsafe(sites, source.draw(int(0, sites.length - 1)));
  const dot = source.draw(boolean) ? "./" : "";
  const up = "../".repeat(site.directories.length);
  const detour = source.draw(boolean) ? `${site.directories[0] ?? ""}/../` : "";
  const name = Option.match(source.draw(option(int(0, manifestName.length - 1))), {
    onNone: () => manifestName,
    onSome: (at) =>
      `${manifestName.slice(0, at)}%${manifestName.charCodeAt(at).toString(16).toUpperCase()}${manifestName.slice(at + 1)}`,
  });

  return { href: `${dot}${up}${detour}${name}`, site };
};

/**
 * How many cases {@link includeCase} draws: for each site, a dot step or none, a detour or none,
 * and each character of the manifest's name encoded or none.
 */
const INCLUDE_CASES = sites.length * 2 * 2 * (manifestName.length + 1);

/**
 * Add an include of the case's href beside the site's include.
 *
 * @param of - The case.
 * @param of.href - The href.
 * @param of.site - The site.
 * @returns The package.
 */
const packageOf = (of: Case): PackageEntries => {
  const text = new TextDecoder().decode(base.get(of.site.path));
  const entries = new Map(base);
  entries.set(
    of.site.path,
    new TextEncoder().encode(
      text.replace(of.site.include, `${of.site.include}<xi:include href="${of.href}"/>`),
    ),
  );

  return entries;
};

layer(NodeServices.layer, { excludeTestServices: true })("an include of the manifest", (it) => {
  it.effect(
    "is Include target on the import's rows as in the law oracle, and never Include root",
    (ctx) =>
      searched(
        ctx,
        Effect.gen(function* includeManifestRuns() {
          const directory = yield* scratchDirectory("include-manifest-");
          const bench = { directory, grammar, laws };

          assert.isTrue(
            sites.every(({ directories }) => directories.length > 0),
            "every include of the base stands in a directory, which a detour steps into",
          );
          yield* boxHolds(includeCase, INCLUDE_CASES);
          let index = 0;

          return yield* exhaust(
            {
              box: "an include of the manifest beside each empty include of the every-relation package, its href a dot step or none, the parent steps to the root, a step down and back or none, and the manifest's name with one character percent-encoded or none",
              caseHang: Duration.minutes(5),
              coverage: noCoverage,
              generator: includeCase,
              literal: (of) => `${of.href} beside ${of.site.include} in ${of.site.path}`,
              oracle: {
                kind: "second-implementation",
                name: "the law oracle against the laws the import's rows break on the host",
              },
              suite: "pantry/include-manifest",
            },
            (of: Case) =>
              Effect.scoped(
                Effect.gen(function* includeManifestCase() {
                  const named = `${of.href} beside ${of.site.include} in ${of.site.path}`;
                  const files = packageOf(of);
                  index += 1;
                  const judged = yield* judgeOne(yield* genomeOf(files), bench, index);
                  const said = `${named}: the oracle ${judged.summary.oracle}; the import ${judged.summary.import}`;
                  const apart = judged.disagreements.filter(
                    (disagreement) =>
                      (disagreement.kind === "oracle-only-law" ||
                        disagreement.kind === "import-only-law") &&
                      (disagreement.law === "Include target" ||
                        disagreement.law === "Include root"),
                  );

                  assert.deepStrictEqual(apart.map(shownDisagreement), [], said);
                  assert.match(judged.summary.oracle, regex("\\bInclude target\\b", "u"), said);

                  const dir = yield* scopedPackage(files);
                  const rows = previewRowsOf(
                    (yield* readProgram(PackageLocation.Directory({ path: dir }), nameOf(dir)))
                      .inputs,
                  );
                  assert.isTrue(breaksIncludeTarget(rows), said);
                  assert.notMatch(judged.summary.oracle, regex("\\bInclude root\\b", "u"), said);
                  assert.notMatch(judged.summary.import, regex("\\bInclude root\\b", "u"), said);
                }),
              ),
          );
        }).pipe(Effect.scoped),
      ),
  );
});
