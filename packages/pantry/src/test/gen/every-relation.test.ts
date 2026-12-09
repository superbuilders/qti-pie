/**
 * The every-relation generator (`#pantry/test/gen/every-relation.ts`) against what it claims of
 * every package it draws: its entries are a keyed set by path that a reader reads back whole, its
 * import program writes a row of every stored relation of `Qti` but those whose rows name another
 * package ({@link crossPackage}) and those the publish derives in the database
 * ({@link derivedByThePublish}), and the law oracle accepts it. The list of relations is read from
 * the schema, so a relation that joins `Qti` joins this test.
 */
import * as g from "@bjornpagen/grizzle";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect } from "effect";
import { readProgram, rowCountsOf } from "#pantry/import/program.ts";
import { resolvedNames } from "#pantry/import/roster.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import { Qti } from "#pantry/qti/schema.ts";
import {
  everyRelationPackage,
  scopedPackage,
  memberCounts,
} from "#pantry/test/gen/every-relation.ts";
import { oracleVerdict } from "#pantry/test/oracle-verdict.ts";
import { nameOf } from "#pantry/test/package-name.ts";

/**
 * The stored relations whose rows name another package, which no package judged alone writes while
 * the law oracle accepts it: `PackageItemRef` (`#pantry/qti/package.ts`), an item ref's item in
 * another package (spec reading `package-item-ref`), which "Package item ref target" holds to a
 * package published before it, and the oracle judges a package before any other is published.
 * `src/qti/package-item-ref.db.test.ts` writes its rows on the lease, beside the package that holds
 * its item.
 */
const crossPackage: ReadonlySet<string> = new Set(["PackageItemRef"]);

/**
 * The stored relations the publish's resolution derives in the database from the rows the import
 * wrote, never rows the import program holds (`resolvedNames` of `#pantry/import/roster.ts`): each
 * item ref's item (`ItemRefTarget`) and its traits (`ItemRefTrait`). The generated package's item
 * refs, the bank's and the test's, name its own items, the first of which holds a template
 * processing, so its founding stores rows of both: `src/qti/item-ref-target.db.test.ts` imports a
 * generated package and holds those rows to its documents.
 */
const derivedByThePublish: ReadonlySet<string> = new Set(resolvedNames);

/**
 * The situations the box reaches: a count past its least.
 */
type CountSituation = "a choice past the mapped two" | "a second hotspot" | "a second hottext";

layer(NodeServices.layer, { excludeTestServices: true })("test/gen/every-relation.ts", (it) => {
  it.effect(
    "draws packages whose entries are a keyed set, whose import writes every stored relation of Qti, and which the law oracle accepts",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every count of 2 or 3 choices, 1 or 2 hottexts and 1 or 2 hotspots",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<CountSituation>([
              "a choice past the mapped two",
              "a second hotspot",
              "a second hottext",
            ]),
            generator: memberCounts,
            literal: JSON.stringify,
            /**
             * The specification as a checker. A package's entries are a set by path, read back by
             * `readEntries` as written, each once; the import's program (`readProgram`, the rows
             * its one ChangeSet writes, counted by `rowCountsOf`) holds a row of each stored
             * relation of `Qti`, grizzle's `writableNamesOf(Qti)`, but {@link crossPackage}'s and
             * {@link derivedByThePublish}'s; and the law oracle
             * (`#pantry/test/oracle.ts`, plan §1.3 to §1.7 on the host) finds no breach.
             */
            oracle: {
              kind: "specification",
              name: "the package's set of entries, Qti's stored relations, and the law oracle",
            },
            suite: "pantry/test/gen-every-relation",
          },
          (members, c) =>
            Effect.gen(function* everyRelationHolds() {
              if (members.choices > 2) {
                c.note("a choice past the mapped two");
              }

              if (members.hotspots > 1) {
                c.note("a second hotspot");
              }

              if (members.hottexts > 1) {
                c.note("a second hottext");
              }

              const entries = everyRelationPackage(members);
              const dir = yield* scopedPackage(entries);
              const files = yield* readEntries(PackageLocation.Directory({ path: dir }));
              const read = files.map(({ path }) => path);

              assert.strictEqual(new Set(read).size, read.length, "a path read twice");
              assert.sameMembers(read, [...entries.keys()]);
              for (const { bytes, path } of files) {
                assert.deepStrictEqual(bytes, entries.get(path), path);
              }

              assert.deepStrictEqual(yield* oracleVerdict(files), { kind: "accepted" });

              const counts = rowCountsOf(
                yield* readProgram(PackageLocation.Directory({ path: dir }), nameOf(dir)),
              );
              const writable = g.writableNamesOf(Qti);
              const unwritten = writable.filter(
                (name) =>
                  !crossPackage.has(name) &&
                  !derivedByThePublish.has(name) &&
                  (counts.get(name) ?? 0) === 0,
              );

              assert.includeMembers(
                [...writable],
                [...crossPackage],
                "a relation held apart as naming another package that Qti no longer stores",
              );
              assert.includeMembers(
                [...writable],
                [...derivedByThePublish],
                "a relation held apart as the publish's to derive that Qti no longer stores",
              );
              assert.deepStrictEqual(
                unwritten,
                [],
                "stored relations the package writes no row of",
              );
            }).pipe(Effect.scoped),
        ),
      ),
  );
});
