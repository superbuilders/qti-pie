/**
 * The Ledger level's generators as a program of their own, a static graph, as pantry's commands
 * are (6193c9a7): it builds the level once, over any roster's registry, since a sidecar's fields
 * are the same under every roster, and prints the unformatted text of each target it is named, of
 * the three the level's snapshot sidecars decide (`src/finish-copies.ts`, `src/saved-rows.ts`,
 * `src/attempt-rows.ts`), as one JSON object by target.
 *
 * The runner (`#tools/gen/main.ts`) runs it once a run that writes or checks any of them, once
 * every file its generators read is written (`src/grading.ts` and plate's `admission-codes.ts`,
 * both generated, among them), and formats what it prints. So the runner's graph holds no level: a
 * run that names no such target never loads it, and the level loads the generated files as their
 * generators wrote them in the same run.
 *
 * Usage: `node tools/gen/level.ts <target>...`
 *
 * @module
 */
import { QtiLom } from "@qti-pie/pantry/qti/lom.ts";
import { ledgerOf } from "#ledger/ledger.ts";
import { registryOf } from "#ledger/registry/levels.ts";
import { customOperators } from "#ledger/registry/operators.ts";
import { attemptRowsText, generator as attemptRows } from "#tools/gen/attempt-rows.ts";
import {
  finishCopiesText,
  generator as finishCopies,
  sidecarsOf as finishSidecarsOf,
} from "#tools/gen/finish-copies.ts";
import {
  generator as savedRows,
  savedRowsText,
  sidecarsOf as valueSidecarsOf,
} from "#tools/gen/saved-rows.ts";

/**
 * The Ledger level, over a registry of the custom operators and no table, binding, grader or
 * rubric use.
 */
const ledger = ledgerOf(
  registryOf(QtiLom, {
    bindings: [],
    graders: [],
    operators: customOperators,
    rubricUses: [],
    tables: [],
  }).Registry,
);

/**
 * Each target's text before the formatter, by its path from the ledger package.
 */
const texts: ReadonlyMap<string, () => string> = new Map([
  [finishCopies.target, () => finishCopiesText(finishSidecarsOf(ledger))],
  [savedRows.target, () => savedRowsText(valueSidecarsOf(ledger))],
  [attemptRows.target, () => attemptRowsText(valueSidecarsOf(ledger))],
]);

/**
 * The targets named, each with its text.
 */
const printed = process.argv.slice(2).map((target) => {
  const text = texts.get(target);
  if (text === undefined) {
    throw new Error(
      `The level's program writes no ${target}: it writes ${[...texts.keys()].join(", ")}.`,
    );
  }

  return [target, text()] as const;
});

process.stdout.write(JSON.stringify(Object.fromEntries(printed)));
