/**
 * A consumer of `@qti-pie/afa-pnp`'s public API, as a host imports it: every export path, its
 * values and types used. `src/consumers.test.ts` typechecks it with TypeScript 5.9 under the
 * AlphaTest player's compiler options (`tsconfig.player.json`, `"strict": false`), under strict
 * options (`tsconfig.strict.json`), and against Node 20's library alone (`tsconfig.node20.json`,
 * ES2023 with no DOM and no Node types).
 *
 * @module
 */
import { Option, Result, Schema } from "effect";
import { PnpDocument, TestingTimeAllowance } from "@qti-pie/afa-pnp/model.ts";
import type { AccessForAllPnp } from "@qti-pie/afa-pnp/model.ts";
import { profileFor } from "@qti-pie/afa-pnp/profile.ts";
import { readPnpDocument } from "@qti-pie/afa-pnp/read.ts";
import type { InvalidPnp } from "@qti-pie/afa-pnp/read.ts";
import {
  PnpSupportsSchema,
  SupportsSchema,
  noPnpSupports,
  noSupports,
  pnpSupportsFromJson,
  pnpSupportsJson,
  pnpSupportsOf,
} from "@qti-pie/afa-pnp/supports.ts";
import type { PnpSupports, Supports } from "@qti-pie/afa-pnp/supports.ts";
import { maxTimeWithAdditionalTime } from "@qti-pie/afa-pnp/time.ts";
import { writePnpDocument } from "@qti-pie/afa-pnp/write.ts";

/**
 * The supports a profile asks for, through their JSON form, and the max-time they allow.
 *
 * @param profile The profile.
 * @returns The supports, the wire, and an hour's max-time.
 */
export const delivered = (profile: AccessForAllPnp) => {
  const supports: PnpSupports = pnpSupportsOf(profile);
  const wire: Schema.Json = pnpSupportsJson(supports);
  const back: Result.Result<PnpSupports, unknown> = pnpSupportsFromJson(
    JSON.parse(JSON.stringify(wire)),
  );
  const rendered: Supports = supports;
  const maxTime: Option.Option<number> = maxTimeWithAdditionalTime(
    3600,
    supports.additionalTestingTime,
  );

  return { back, maxTime, rendered, wire };
};

/**
 * Every other value of the public API.
 */
export const used = [
  PnpDocument,
  TestingTimeAllowance,
  profileFor,
  readPnpDocument,
  writePnpDocument,
  PnpSupportsSchema,
  SupportsSchema,
  noPnpSupports,
  noSupports,
] as const;

/**
 * A refusal's rule.
 *
 * @param refusal The refusal.
 * @returns Its rule.
 */
export const ruleOf = (refusal: InvalidPnp): string => refusal.rule;
