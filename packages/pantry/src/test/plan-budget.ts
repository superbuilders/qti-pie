/**
 * The composition the planning budget's first check measures for this package
 * (`@qti-pie/plan-budget/memory-main.ts`): every login of `grizzle.config.ts`'s installations
 * (`#pantry/installations.ts`), each with the snapshot.json its served file is committed beside,
 * `migrations/<schema>/snapshot.json`. `scripts/plan-budget-memory.ts` runs the check over it.
 *
 * @module
 */
import path from "node:path";
import type { MeasuredLogin } from "@qti-pie/plan-budget/served.ts";
import { logins } from "#pantry/installations.ts";

/**
 * The snapshot of the configuration's one schema, `Qti`.
 */
const snapshot = path.resolve(
  import.meta.dirname,
  "..",
  "..",
  "migrations",
  "qti",
  "snapshot.json",
);

/**
 * Every login of the configuration, with its snapshot.
 */
export const budgetLogins: readonly MeasuredLogin[] = logins.map((login) => ({ login, snapshot }));
