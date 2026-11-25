/**
 * Plate's client components, which a page loads as islands: every export of each `"use client"`
 * module under plate's `src/`, from plate's harness entry of them (`@qti-pie/plate/test/islands`),
 * which holds every one, the very module the server shell itself loads, so each export is the value
 * the shell's elements carry as their type.
 *
 * Test support for plate's UI suite under `src/ui/`.
 *
 * @module
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { islands } from "@qti-pie/plate/test/islands";
import { Effect } from "effect";

/**
 * Plate's `src/`, the folder two above the module its `./ui` entry names, which every client
 * module's name in {@link clientExports} is relative to.
 */
export const plateSource = path.dirname(
  path.dirname(fileURLToPath(import.meta.resolve("@qti-pie/plate/ui"))),
);

/**
 * Every export of plate's `"use client"` modules, by value, with its module and name
 * (`<module>#<export>`): the client components the island walk stops at (`islandsIn` in
 * `#specimen/ui/rendered.ts`).
 */
export const clientExports: Effect.Effect<ReadonlyMap<unknown, string>> = Effect.sync(
  () =>
    new Map(
      Object.entries(islands).flatMap(([module, exports]) =>
        Object.entries(exports).map(([name, value]) => [value, `${module}#${name}`] as const),
      ),
    ),
);
