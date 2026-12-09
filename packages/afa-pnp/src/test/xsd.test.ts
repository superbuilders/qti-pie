/**
 * The XSD oracle's own failure: a run of `xmllint` that judged no file, because it did not start or
 * gave no verdict line for a file, is a broken batch, never a verdict that the file is invalid
 * (else every fixture whose `xsd` is false would pass against a program that judges nothing).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { afterEach, assert, describe, it, vi } from "@effect/vitest";
import { validate, writeOracle } from "#afa-pnp/test/xsd.ts";

/**
 * The scratch folder, under the package's `work/`.
 */
const scratch = path.join(import.meta.dirname, "..", "..", "work", "xsd-oracle-failure");

/**
 * Validate one document with a stand-in for `xmllint`.
 *
 * @param program The program run in xmllint's place.
 * @returns What the oracle gives.
 */
const validatedBy = (program: string): ReturnType<typeof validate> => {
  mkdirSync(scratch, { recursive: true });

  const file = path.join(scratch, "0.xml");

  writeFileSync(file, "<a/>");
  vi.stubEnv("XMLLINT", program);

  return validate(writeOracle(path.join(scratch, "oracle")), [file]);
};

describe("the XSD oracle", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("gives no verdict where the program ran and said nothing of a file", () => {
    const verdicts = validatedBy("/bin/false");

    assert.isString(verdicts);
    assert.include(verdicts, "status 1");
  });

  it("gives no verdict where the program did not start, naming why", () => {
    const verdicts = validatedBy(path.join(scratch, "no-such-program"));

    assert.isString(verdicts);
    assert.include(verdicts, "ENOENT");
  });
});
