/**
 * The site generator's packages (`#pantry/test/gen/sites.ts`) on the lease, PostgreSQL itself the
 * judge (spec readings `include-as-information-model` and `include-target`): every way each of the
 * package's two sites can write its href, exhausted, each package imported whole, and the verdicts
 * held to one: PostgreSQL's, the law oracle's, and the case table's (`rulesOfBox`).
 *
 * The database derives each site (`Site`) and its href path (`SitePath`, only where the href names
 * a path of the package, with whether an entry is there), `#pantry/qti/overlay-queries/sites.ts`,
 * and the host writes each site's target (`SiteTarget`). So each fault breaks one law: an href
 * naming an absent file breaks "File exists" alone, whatever its site; an include that names no
 * document breaks "Include target" alone; and an include whose href resolves outside the package is
 * stored as written and never fetched, breaking none.
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import type { Case } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Layer } from "effect";
import { describe } from "vitest";
import { UploaderAppLayer } from "#pantry/db/layer.ts";
import { ImportRefused } from "#pantry/import/rules.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import { scopedPackage } from "#pantry/test/gen/every-relation.ts";
import {
  outsideRulesOfBox,
  rulesOfBox,
  siteBox,
  siteLiteral,
  siteNames,
  sitePackage,
} from "#pantry/test/gen/sites.ts";
import type { HrefCase, SiteBox, SiteName } from "#pantry/test/gen/sites.ts";
import { importDir } from "#pantry/test/import-dir.ts";
import { oracleVerdict } from "#pantry/test/oracle-verdict.ts";
import { nameOf } from "#pantry/test/package-name.ts";
import { hasLease } from "#pantry/test/settings.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";

/**
 * The rules a site's laws or an absent file refuse a package under: the include's target, the
 * href's reachability and the file's existence.
 */
const siteRules: ReadonlySet<string> = new Set(["file-exists", "include-target", "reachability"]);

/**
 * A situation the box must reach: each site under each case.
 */
type Situation = `${SiteName} ${HrefCase}`;

/**
 * Judge one package of the box: PostgreSQL's verdict, the law oracle's and the case table's, one
 * set of site rules from all three.
 *
 * @param box - The package.
 * @param c - The search's case.
 * @returns Nothing; fails the case on a disagreement.
 */
const judged = (box: SiteBox, c: Case<Situation>) =>
  Effect.gen(function* judgedSites() {
    const literal = siteLiteral(box);
    const dir = yield* scopedPackage(sitePackage(box));
    const verdict = yield* oracleVerdict(
      yield* readEntries(PackageLocation.Directory({ path: dir })),
    );
    const outcome = yield* Effect.result(importDir(dir, nameOf(dir)));
    const byCases = rulesOfBox(box);
    const outside = outsideRulesOfBox(box);
    const oracled = new Set(
      verdict.kind === "refused" ? [...verdict.rules].filter((rule) => siteRules.has(rule)) : [],
    );
    const refused =
      outcome._tag === "Failure" && outcome.failure instanceof ImportRefused
        ? new Set(outcome.failure.rules)
        : undefined;
    const shown = `${literal}: ${outcome._tag === "Failure" ? outcome.failure.message : "accepted"}`;

    c.noteAll(siteNames.map((name): Situation => `${name} ${box[name]}`));
    assert.deepStrictEqual(
      oracled,
      byCases,
      `${literal}: the law oracle refuses it under {${verdict.kind === "refused" ? [...verdict.rules].join(", ") : ""}}, and its cases {${[...byCases].join(", ")}}`,
    );
    if (byCases.size === 0 && outside.size === 0) {
      assert.strictEqual(verdict.kind, "accepted", `${literal}: the law oracle`);
      assert.isTrue(outcome._tag === "Success", shown);

      return;
    }

    assert.isDefined(refused, shown);
    assert.deepStrictEqual(
      [...refused].filter((rule) => !byCases.has(rule) && !outside.has(rule)),
      [],
      `${shown}: PostgreSQL names rules beyond its cases {${[...byCases].join(", ")}} and the outside rules {${[...outside].join(", ")}}`,
    );
    if (outside.size === 0) {
      assert.isTrue(
        [...refused].some((rule) => byCases.has(rule)),
        `${shown}: PostgreSQL refuses it under none of its cases {${[...byCases].join(", ")}}`,
      );
    }
  }).pipe(Effect.scoped);

describe.skipIf(!hasLease)("test/gen/sites.db.test.ts, on the lease", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, NodeServices.layer, memoryMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("sites")),
    ),
    { excludeTestServices: true },
  )("test/gen/sites.ts, judged by PostgreSQL", (it) => {
    it.effect(
      "refuses each package under exactly the site laws its cases and the law oracle name, an absent file under File exists alone, and accepts one whose sites break none",
      (ctx) =>
        searched(
          ctx,
          exhaust(
            {
              /**
               * The every-relation package's two sites, each listed, naming an absent file, an
               * entry listed as no document or a file outside the package, or writing no href, 25,
               * each imported once and held to every verdict.
               */
              box: "the every-relation package's include of fragment.xml and include of rules.xml, each listed, naming an absent file, an entry listed as no document or an external file, or writing no href",
              caseHang: Duration.seconds(120),
              coverage: requiredInSpace<Situation>([
                "fragment absent",
                "fragment external",
                "fragment listed",
                "fragment missing",
                "fragment unlisted",
                "rules absent",
                "rules external",
                "rules listed",
                "rules missing",
                "rules unlisted",
              ]),
              generator: siteBox,
              literal: siteLiteral,
              /**
               * A second implementation, the law oracle (`#pantry/test/oracle.ts`) over the same
               * entries, and the specification as a checker, reading `include-target` per case
               * (`rulesOfBox`), against PostgreSQL's verdict.
               */
              oracle: {
                kind: "second-implementation",
                name: "the law oracle over the same entries",
              },
              suite: "pantry/test/gen-sites-box",
            },
            judged,
          ),
        ),
    );
  });
});
