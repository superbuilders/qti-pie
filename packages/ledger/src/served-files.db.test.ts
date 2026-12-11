/**
 * The files an item's read serves (`#ledger/served-reads.ts` filesOf, under `itemRowsOf`), on the
 * run's result database: exactly the files the item's own document names, each with the SHA-256 of
 * its bytes and the media type the player's policy serves its extension as; never a file only
 * another document of the same package names, and never an entry no document names, a `withheld`
 * one among them.
 *
 * The oracle is the case's own construction and the policy's table, apart from the SQL: each
 * file's bytes are written here, so their SHA-256 is Node's over them; the item and its sibling
 * each name, by an `img`, exactly the files the case assigns them; a file's type is
 * `extensionMediaTypes` at its extension; and every package also holds a stylesheet no document
 * names, which the policy serves as no type (pantry's `MediaType` `withheld`). The space is every
 * assignment of three pictures to the item, its sibling, both or neither, each case one package.
 *
 * @module
 */
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { createHash } from "node:crypto";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, layer } from "@effect/vitest";
import { readPackageInMemory } from "@qti-pie/pantry/test/admission.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { packageNameOf } from "@qti-pie/pantry/import/extract.ts";
import { extensionMediaTypes } from "@qti-pie/pantry/qti/media-policy.ts";
import { Array as Arr, Duration, Effect, FileSystem, Option } from "effect";
import { publishedOf, suiteLayerOf, SuiteLogin } from "#ledger/test/result-suite.ts";

/**
 * The file's copy of the result database (`#ledger/test/result-suite.ts` ResultFile).
 */
const copy = "served_files";

/**
 * The packages' label: their folders' prefix and what an assertion names a case's package by. A
 * package's name is its content's digest, so each assignment's package is a name of its own.
 */
const name = "served-files";

/**
 * The item whose read the case holds, and its sibling in the same package.
 */
const ITEM = "item.xml";

const SIBLING = "sibling.xml";

/**
 * The pictures a case assigns, each by its path and its extension, one the policy serves.
 */
const pictures = [
  { extension: "png", path: "a.png" },
  { extension: "jpg", path: "pictures/b.jpg" },
  { extension: "svg", path: "c.svg" },
] as const;

/**
 * The pictures' paths.
 */
const picturePaths = pictures.map(({ path }) => path);

/**
 * An entry of every package that no document names, of an extension the policy serves as no type.
 */
const STYLESHEET = "style.css";

/**
 * Who names a picture: the item alone, its sibling alone, both, or neither.
 */
const namers = ["item", "sibling", "both", "neither"] as const;

type Namer = (typeof namers)[number];

/**
 * Every assignment of {@link namers} to {@link pictures}, each a case: its namers in the pictures'
 * order.
 */
const assignments = dictionary(
  Arr.flatMap(namers, (first) =>
    Arr.flatMap(namers, (second) =>
      Arr.map(namers, (third): readonly Namer[] => [first, second, third]),
    ),
  ),
);

/**
 * What a case reaches, each a situation the space must hold.
 */
type Situation = `named by ${Namer}`;

/**
 * The bytes a file is written with: its own path, so no two files share a digest.
 *
 * @param entry - The file's path.
 * @returns Its bytes.
 */
const bytesOf = (entry: string) => new TextEncoder().encode(entry);

/**
 * The SHA-256 of a file's bytes, as hexadecimal, Node's.
 *
 * @param entry - The file's path.
 * @returns Its digest.
 */
const digestOf = (entry: string) => createHash("sha256").update(bytesOf(entry)).digest("hex");

/**
 * A document naming `entries`, one image of each, under its identifier.
 *
 * @param identifier - The item's identifier.
 * @param entries - The files it names.
 * @returns Its XML.
 */
const itemXmlOf = (identifier: string, entries: readonly string[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${identifier}" title="Media" adaptive="false" time-dependent="false"><qti-item-body><p>${entries.map((entry) => `<img src="${entry}" alt="${entry}"/>`).join("")}</p></qti-item-body></qti-assessment-item>`;

/**
 * The manifest of a package of the item and its sibling, listing every file the package holds.
 *
 * @returns Its XML.
 */
const manifestXmlOf = () => {
  const files = [...picturePaths, STYLESHEET].map((entry) => `<file href="${entry}"/>`).join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${name}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="item" type="imsqti_item_xmlv3p0" href="${ITEM}"><file href="${ITEM}"/>${files}</resource><resource identifier="sibling" type="imsqti_item_xmlv3p0" href="${SIBLING}"><file href="${SIBLING}"/>${files}</resource></resources></manifest>`;
};

/**
 * A package whose pictures are named as `namedBy` assigns them, published through the suite's
 * publisher, and its item's files as its read gives them (`servedItemOf`).
 *
 * @param pkg - The case's label for the package, which its folder and assertions name it by.
 * @param namedBy - Who names each picture, in {@link pictures}' order.
 * @returns The item's files, each with its digest as hexadecimal and its type.
 */
const servedFilesOf = (pkg: string, namedBy: readonly Namer[]) =>
  Effect.scoped(
    Effect.gen(function* publishPackage() {
      const { suite } = yield* SuiteLogin;
      const fs = yield* FileSystem.FileSystem;
      const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${pkg}-` });
      const namedIn = (document: "item" | "sibling") =>
        picturePaths.filter((_, at) => namedBy[at] === document || namedBy[at] === "both");
      yield* fs.writeFileString(`${dir}/imsmanifest.xml`, manifestXmlOf());
      yield* fs.writeFileString(`${dir}/${ITEM}`, itemXmlOf("item", namedIn("item")));
      yield* fs.writeFileString(`${dir}/${SIBLING}`, itemXmlOf("sibling", namedIn("sibling")));
      yield* fs.makeDirectory(`${dir}/pictures`, { recursive: true });
      for (const entry of [...picturePaths, STYLESHEET]) {
        yield* fs.writeFile(`${dir}/${entry}`, bytesOf(entry));
      }

      const read = yield* readPackageInMemory(PackageLocation.Directory({ path: dir }));
      const published = yield* publishedOf(read, []);
      assert.include(["accepted", "unchanged"], published._tag, `${pkg}: published`);

      const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
      const found = yield* db.workload.servedItemOf.once({
        facts: {},
        params: { package: packageNameOf(read), path: ITEM },
      });
      const item = Option.getOrThrowWith(
        Option.fromUndefinedOr(Arr.fromIterable(found)[0]?.item[0]),
        () => new Error(`${pkg}: no item read`),
      );

      return item.files.map(({ digest, path, type }) => ({
        digest: g.Sha256.toHex(digest),
        path,
        type,
      }));
    }),
  );

describe("the files an item's read serves", () => {
  layer(suiteLayerOf(copy), { excludeTestServices: true })(
    "an item's read serves exactly the files its own document names, by digest and type",
    (it) => {
      it.effect(
        "serves each picture the item names with its bytes' SHA-256 and its extension's type, never one only its sibling names, one no document names, or a withheld entry",
        (ctx) =>
          Effect.gen(function* everyAssignment() {
            yield* searched(
              ctx,
              exhaust(
                {
                  box: "every assignment of three pictures to the item, its sibling, both or neither, beside an unnamed stylesheet",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<Situation>([
                    "named by item",
                    "named by sibling",
                    "named by both",
                    "named by neither",
                  ]),
                  generator: word<readonly Namer[]>(assignments),
                  literal: (assignment) => assignment.join(","),
                  oracle: {
                    kind: "specification",
                    name: "the case's construction: the files the item's img elements name, Node's SHA-256 of the bytes written, and extensionMediaTypes at each extension",
                  },
                  suite: "ledger/served-files",
                },
                (namedBy, c) =>
                  Effect.gen(function* oneCase() {
                    for (const namer of namedBy) {
                      c.note(`named by ${namer}`);
                    }
                    const pkg = `${name}-${namedBy.join("-")}`;
                    const served = yield* servedFilesOf(pkg, namedBy);
                    const expected = pictures
                      .filter((_, at) => namedBy[at] === "item" || namedBy[at] === "both")
                      .map(({ extension, path }) => ({
                        digest: digestOf(path),
                        path,
                        type: extensionMediaTypes[extension],
                      }));

                    assert.sameDeepMembers(
                      served,
                      expected,
                      `${pkg}: the item's files are exactly the pictures it names, each by its bytes' digest and its extension's type`,
                    );
                    assert.notInclude(
                      served.map(({ path }) => path),
                      STYLESHEET,
                      `${pkg}: the stylesheet no document names, served as no type, is never the item's`,
                    );
                  }).pipe(Effect.orDie, bounded),
              ),
            );
          }),
      );
    },
  );
});
