/**
 * Pantry's own uploader login role over `Qti`, `uploader_app` ({@link uploaderAppOf}): the door of
 * an installation with no ledger, qti's own local and test installations alone. Whoever holds its
 * password publishes packages the database no longer judges against the markup (design.md §(a),
 * "Trust boundary"), so this module is no entry of the package's `exports` map: no consumer's
 * configuration can install the role, and a consumer publishes through its own login role over its
 * own level (the ledger's publisher, `publisherOf` of `@qti-pie/ledger/publication.ts`;
 * qti-history's writer), composing the publishes of `#qti/qti/logins.schema.ts`. qti reaches it
 * through its own `#qti/*` alias alone.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import type { Level } from "#qti/level.schema.ts";
import { publishesOf, publishPoliciesOf, storedContentOf } from "#qti/qti/logins.schema.ts";
import type { LoginLimit } from "#qti/qti/logins.schema.ts";
import type { ItemTraitsQuery, QtiRelations } from "#qti/qti/schema.schema.ts";

/**
 * The most one call of `uploader_app` may take, its SLA: PostgreSQL ends a transaction of the
 * login past it (grizzle CONN-SLA: idle_in_transaction_session_timeout at it, transaction_timeout
 * one millisecond past it), so a call longer than it is killed, never waited on.
 *
 * Rule: a login the bulk load uses: twice the measured local worst server time, plus the time to
 * send the largest batch's bytes at a network floor of 100 Mbit/s, since the server's clock
 * includes receiving the parameters and the load runs from another network. Arithmetic:
 * importPackages of one package shaped as the largest real test, 5,208 item refs (census max) with
 * its 5,208 items of 4,393 bytes (5,209 documents), warm 23,945.465 ms (cold 18,123.312); 2 x
 * 23,945.465 = 47,890.930; its documents' bytes, at least 5,208 x 4,393 + 828,940 (the real test it
 * mirrors) = 23,707,684, at 12,500 bytes/ms = 1,896.615 ms; 49,787.545, rounded up. The bytes are
 * the documents' alone, a lower bound of the parameters: restate from the parameters' bytes at
 * PIN6.
 *
 * @limitKind provisional
 * @owner pantry's uploader_app (`#qti/qti/logins.schema.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its locks and session; a call past it is killed (25P03, 25P04)
 * @measure the worst server time of any call of the login, cold or warm, and its call's bytes
 * @evidence ~/.cache/qti-pie/sla-measure/pantry/pantry-worst.json matched to pantry/spans.jsonl (pantry/scripts/sla-worst.ts, scripts/login-spans.ts)
 * @observed 2026-12-11 (SLA-MEASURE's worst-input pass), host load 300-530 on 64 cores
 * @environment metis-box under load (shared, 64 cores), PostgreSQL 19 local; PlanetScale PS-1280 is expected faster
 * @revalidate the PS-1280 run on Saturday 2026-12-13, then PIN6
 * @origin the coordinator's rule (2026-12-11): twice the measured worst, Bjorn's 2x compute headroom, plus the batch's bytes at 100 Mbit/s for a login the load uses
 * @recorded 2026-12-11
 */
export const uploaderSla = 49788;

/**
 * The uploader application's login role over `level`, `uploader_app`, serving the principal
 * `uploader`, which runs the four publishes ({@link publishesOf}), {@link storedContentOf}, which
 * texts a publish need not send, and the `Qti` level's one `itemTraitsOf` (`qtiOf` of
 * `#qti/qti/schema.schema.ts`), the traits of another package's items a test states: whoever holds
 * its password publishes packages and reads nothing else through it. Its policies reach every row
 * of each relation a publish writes ({@link publishPoliciesOf}), which holds every stored relation
 * its reads read too (`Content`, `Package` and the documents' relations `ItemTrait` is derived
 * from); it takes no scope and opens no level. Where the ledger is installed, its publisher's login
 * role is the door instead.
 *
 * @param level - `Qti`, or a level above it.
 * @param qti - The `Qti` level the installation builds, whose `itemTraitsOf` the uploader reads.
 * @param qti.itemTraitsOf - Its query of the traits of a set of packages' items.
 * @param limit - The installation's connection limit for the login role.
 * @returns The programs, the principal and the login role.
 */
export const uploaderAppOf = <Qs extends QtiRelations>(
  level: Level<Qs>,
  qti: { readonly itemTraitsOf: ItemTraitsQuery },
  limit: LoginLimit,
) => {
  const publishes = publishesOf(level);
  const reads = { itemTraitsOf: qti.itemTraitsOf, storedContentOf: storedContentOf(level) };
  const uploader = g.principal(
    "uploader",
    level.layer,
    [],
    [reads.itemTraitsOf, reads.storedContentOf],
    [
      publishes.insertItemWrite,
      publishes.insertPackageWrite,
      publishes.insertStimulusWrite,
      publishes.insertTestWrite,
    ],
    [],
    [],
    publishPoliciesOf(level.relations),
    [],
    [],
  );

  return {
    ...publishes,
    ...reads,
    uploader,
    uploaderApp: g.loginRole(
      "uploader_app",
      level.layer,
      [uploader],
      limit.connections,
      uploaderSla,
    ),
  };
};

/**
 * The uploader application's login role and what it serves, {@link uploaderAppOf}'s.
 */
export type UploaderApp = ReturnType<typeof uploaderAppOf<QtiRelations>>;
