/**
 * Test support: the XSD oracle. libxml2's `xmllint` validates documents against the QTI 3.0
 * profile's PNP XSD, `imsqtiv3p0_afa3p0pnp_v1p0.xsd`, the judge of a PNP document's validity
 * (spec reading `afa-pnp-profile`), with every schema it reads pinned by SHA-256 and resolved from
 * the cache through an XML catalog, `--nonet` refusing any other location.
 *
 * The pins live in the cache `~/.cache/qti-pie/afa-pnp-3p0/xsd/`, which the suite's global setup
 * fills before the first test (`#afa-pnp/test/inputs.ts`); the cache is data, never run. A driver
 * schema imports the PNP namespace and one extension namespace of the tests' own,
 * `urn:qti-pie:afa-pnp:test-extension`, whose schema declares any element of any content, so an
 * extension the tests write is judged under the PNP XSD's strict wildcard as a real program's
 * extension would be under its own schema.
 *
 * @module
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Effect } from "effect";
import { inCache } from "@qti-pie/inputs/cache.ts";

/**
 * The folder of the cache the pinned schemas sit in, relative to the cache.
 */
export const xsdFolder = "afa-pnp-3p0/xsd";

/**
 * The cache directory of the pinned schemas.
 */
export const xsdDirectory = Effect.runSync(inCache(xsdFolder));

/**
 * The command that fetches the suite's inputs by itself, as its global setup does before the first
 * test, from anywhere in the workspace.
 */
export const inputsCommand = "pnpm --filter @qti-pie/afa-pnp exec node src/test/inputs.ts";

/**
 * The pinned schemas: each file's published URL and the SHA-256 of its bytes as fetched on
 * 2026-11-30.
 */
export const pins = {
  "imsqtiv3p0_afa3p0pnp_v1p0.xsd": {
    sha256: "e2d11a25a31142acdbbc831853a16bf51b7c7e0ba1b68d61d0b9a0eb7e32840e",
    url: "https://purl.imsglobal.org/spec/qti/v3p0/schema/xsd/imsqtiv3p0_afa3p0pnp_v1p0.xsd",
  },
  "xml.xsd": {
    sha256: "4c637d0381d988dbf24b680becde6e1c8301b4c4ceef8bfa45a1ee130e77a682",
    url: "https://purl.imsglobal.org/spec/w3/2001/schema/xsd/xml.xsd",
  },
} as const;

/**
 * The namespace of the tests' own extension elements.
 */
export const extensionNamespace = "urn:qti-pie:afa-pnp:test-extension";

/**
 * The SHA-256 of bytes, in hex.
 *
 * @param bytes The bytes.
 * @returns The digest.
 */
export const sha256 = (bytes: Uint8Array | string): string =>
  createHash("sha256").update(bytes).digest("hex");

/**
 * Check that the cache holds every pin with its pinned bytes, naming what is missing or differs and
 * the command that fetches it.
 *
 * @returns Nothing when it does; the failure's sentence otherwise.
 */
export const cacheProblem = (): string | undefined => {
  for (const [file, pin] of Object.entries(pins)) {
    const at = path.join(xsdDirectory, file);

    if (!existsSync(at)) {
      return `${at} is missing, though the suite's global setup fetches it before the first test; run \`${inputsCommand}\` to download it from ${pin.url}`;
    }

    const found = sha256(readFileSync(at));

    if (found !== pin.sha256) {
      return `${at} has SHA-256 ${found}, not the pinned ${pin.sha256}; run \`${inputsCommand}\` to download it again, or re-pin it in src/test/xsd.ts if 1EdTech republished it`;
    }
  }

  return undefined;
};

/**
 * Write the catalog, the extension schema and the driver into a directory.
 *
 * @param directory Where, under the package's `work/`.
 * @returns The driver's path and the catalog's.
 */
export const writeOracle = (
  directory: string,
): { readonly catalog: string; readonly driver: string } => {
  mkdirSync(directory, { recursive: true });

  const catalog = path.join(directory, "catalog.xml");
  const driver = path.join(directory, "driver.xsd");
  const extension = path.join(directory, "extension.xsd");
  const entries = Object.entries(pins).flatMap(([file, pin]) => [
    `  <uri name="${pin.url}" uri="file://${path.join(xsdDirectory, file)}"/>`,
    `  <system systemId="${pin.url}" uri="file://${path.join(xsdDirectory, file)}"/>`,
  ]);

  writeFileSync(
    catalog,
    `<?xml version="1.0"?>\n<catalog xmlns="urn:oasis:names:tc:entity:xmlns:xml:catalog">\n${entries.join("\n")}\n</catalog>\n`,
  );
  writeFileSync(
    extension,
    `<?xml version="1.0"?>\n<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema" targetNamespace="${extensionNamespace}" elementFormDefault="qualified">\n  <xs:element name="any-content"><xs:complexType mixed="true"><xs:sequence><xs:any namespace="##any" processContents="lax" minOccurs="0" maxOccurs="unbounded"/></xs:sequence><xs:anyAttribute processContents="lax"/></xs:complexType></xs:element>\n</xs:schema>\n`,
  );
  writeFileSync(
    driver,
    `<?xml version="1.0"?>\n<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema" targetNamespace="urn:qti-pie:afa-pnp:driver">\n  <xs:import namespace="http://www.imsglobal.org/xsd/qti/qtiv3p0/imsafa3p0pnp_v1p0" schemaLocation="${pins["imsqtiv3p0_afa3p0pnp_v1p0.xsd"].url}"/>\n  <xs:import namespace="${extensionNamespace}" schemaLocation="file://${extension}"/>\n</xs:schema>\n`,
  );

  return { catalog, driver };
};

/**
 * The most files one `xmllint` process is given, so its argument list stays far below the
 * system's limit.
 */
const batch = 500;

/**
 * A file's verdict: valid, or invalid with xmllint's first message about it.
 */
export type Verdict =
  | { readonly valid: true }
  | { readonly message: string; readonly valid: false };

/**
 * Run xmllint over the files in batches.
 *
 * @param oracle The driver and the catalog.
 * @param oracle.catalog The catalog.
 * @param oracle.driver The driver.
 * @param files The files.
 * @returns Each file's verdict, or for a batch xmllint did not judge, what it said.
 */
const judged = (
  oracle: { readonly catalog: string; readonly driver: string },
  files: readonly string[],
): readonly (Verdict | string)[] =>
  Array.from({ length: Math.ceil(files.length / batch) }, (_, at) =>
    files.slice(at * batch, (at + 1) * batch),
  ).flatMap((chunk): readonly (Verdict | string)[] => {
    const run = spawnSync(
      process.env["XMLLINT"] ?? "xmllint",
      ["--nonet", "--noout", "--schema", oracle.driver, ...chunk],
      {
        encoding: "utf-8",
        env: { ...process.env, XML_CATALOG_FILES: oracle.catalog },
        maxBuffer: 1 << 28,
      },
    );

    const stderr = typeof run.stderr === "string" ? run.stderr : "";
    const failure = `xmllint did not judge the files (status ${String(run.status)}, signal ${String(run.signal)}${run.error === undefined ? "" : `, ${run.error.message}`}): ${stderr}`;
    if (run.status === null || stderr.includes("failed to compile")) {
      return chunk.map(() => failure);
    }

    const lines = stderr.split("\n");

    return chunk.map((file): Verdict | string => {
      if (lines.includes(`${file} validates`)) {
        return { valid: true };
      }

      const message = lines.find((line) => line.startsWith(`${file}:`));

      return message === undefined
        ? failure
        : { message: message.slice(file.length + 1), valid: false };
    });
  });

/**
 * Validate files against the driver with `xmllint --nonet --noout --schema`, and read each file's
 * verdict from its report: valid when xmllint says the file validates, invalid with its first
 * message where it names the file; a file it says nothing of means the batch was not judged.
 *
 * @param oracle The driver and the catalog.
 * @param oracle.catalog The catalog.
 * @param oracle.driver The driver.
 * @param files The files.
 * @returns Each file's verdict, in order, or what xmllint said when it did not judge them all (it
 *   did not start, the schema did not compile, or it gave a file no verdict line).
 */
export const validate = (
  oracle: { readonly catalog: string; readonly driver: string },
  files: readonly string[],
): readonly Verdict[] | string => {
  const verdicts = judged(oracle, files);
  const broken = verdicts.find((verdict) => typeof verdict === "string");

  return typeof broken === "string"
    ? broken
    : verdicts.filter((verdict): verdict is Verdict => typeof verdict !== "string");
};
