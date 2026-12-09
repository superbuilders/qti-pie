#!/usr/bin/env -S node --disable-proto=delete --disable-sigusr1
/**
 * The planning budget's first check over this package's composition
 * (`#pantry/test/plan-budget.ts`), on the scratch installation `plan-budget install --config
 * grizzle.config.ts` made: `pnpm run plan-budget:memory [<option>]…`, its options as
 * `@qti-pie/plan-budget/memory-main.ts` states them.
 *
 * @module
 */
import { memoryMain } from "@qti-pie/plan-budget/memory-main.ts";
import { budgetLogins } from "#pantry/test/plan-budget.ts";

memoryMain(budgetLogins);
