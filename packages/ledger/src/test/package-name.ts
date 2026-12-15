/**
 * A test fixture's package name, computed as the publisher computes it: the package's files
 * admitted in memory (pantry's `admitHeldEntries`, every entry but the manifest and the documents
 * put in a store held in memory) and named by their content (`packageNameOf`), so a case can state
 * the name its rows key before anything is published. A package's name is its content's digest,
 * never a name the case chooses; a fixture's manifest therefore states no name of its own.
 *
 * @module
 */
import type * as gSchema from "@bjornpagen/grizzle/schema";
import { Effect, Result } from "effect";
import { admitHeldEntries } from "@qti-pie/qti/import/admit.ts";
import { packageNameOf, sha256Of } from "@qti-pie/qti/import/extract.ts";
import { memoryMediaStore } from "@qti-pie/qti/package/media.ts";
import type { HeldFile } from "@qti-pie/qti/package/read.ts";
import { parsePackagePath } from "@qti-pie/qti/qti/limits.ts";

/**
 * The name of the package that holds `files`, by its content.
 *
 * @param files - Each entry's path in the package and its text or bytes, the manifest at
 *   `imsmanifest.xml`.
 * @returns Its name. Fails as a defect where admission refuses the fixture.
 */
export const nameOfFiles = (
  files: Readonly<Record<string, string | Uint8Array>>,
): Promise<gSchema.Sha256> => {
  const encoder = new TextEncoder();
  const entries = Object.entries(files).map(([path, data]): HeldFile => ({
    bytes: typeof data === "string" ? encoder.encode(data) : data,
    kind: path === "imsmanifest.xml" ? "manifest" : "file",
    path: Result.getOrThrow(parsePackagePath(path)),
  }));

  return Effect.runPromise(
    Effect.orDie(
      Effect.map(admitHeldEntries(entries), packageNameOf).pipe(Effect.provide(memoryMediaStore)),
    ),
  );
};

/**
 * A package name for a case's rows that stand for a package no case admits: the SHA-256 of its
 * label's UTF-8, so two labels are two names and a case states no digest by hand.
 *
 * @param label - The case's label for the package.
 * @returns The name.
 */
export const standInName = (label: string): gSchema.Sha256 => sha256Of(new TextEncoder().encode(label));
