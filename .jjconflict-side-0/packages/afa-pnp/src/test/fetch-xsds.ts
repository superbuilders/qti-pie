/**
 * Download every pinned schema of the XSD oracle (`#afa-pnp/test/xsd.ts`) into its cache, each
 * checked against its pin before it is written: `pnpm --filter @qti-pie/afa-pnp run fetch-xsds`.
 *
 * @module
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pins, sha256, xsdDirectory } from "#afa-pnp/test/xsd.ts";

mkdirSync(xsdDirectory, { recursive: true });

for (const [file, pin] of Object.entries(pins)) {
  const response = await fetch(pin.url);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const found = sha256(bytes);

  if (found === pin.sha256) {
    writeFileSync(path.join(xsdDirectory, file), bytes);
    process.stdout.write(`${file}: written, ${found}\n`);
  } else {
    process.stderr.write(
      `${file}: ${pin.url} has SHA-256 ${found}, not the pinned ${pin.sha256}; nothing written\n`,
    );
    process.exitCode = 1;
  }
}
