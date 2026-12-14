/**
 * A package's rows held to their columns' domains over `Qti`, the schema every uploader login and
 * the ledger's publisher write pantry's rows under (`#qti/import/domains.ts`): the check a write
 * of them makes of each value, made before the write, in the process that writes, never in an
 * admission worker, which loads no compiler.
 *
 * @module
 */
import { Effect } from "effect";
import { domainJudgeOf } from "#qti/import/domains.ts";
import type { PackageProgram } from "#qti/import/program.ts";
import { isLawName } from "#qti/import/refusal.ts";
import { ImportRefused } from "#qti/import/rules.ts";
import { nameHexOf } from "#qti/qti/limits.ts";
import { Qti } from "#qti/qti/schema.ts";
import { lawTable } from "#qti/vocab/laws.ts";

/**
 * The judge of a package's rows by their columns' domains over `Qti`, compiled on its first
 * judgement.
 */
export const qtiDomainBreachesOf = domainJudgeOf(Qti);

/**
 * Refuse a program whose rows hold a value its column's domain refuses, as the write would: the
 * first such value, under the rule of the law that holds the field's domain where the law table
 * names it, the rest counted.
 *
 * @param program - The program, as `admitPackage` of `#qti/import/program.ts` builds it.
 * @returns Nothing, or `ImportRefused` naming the document, relation and field and how the value is
 *   refused (origin `Domain`).
 */
export const domainsHeldOf = (program: PackageProgram): Effect.Effect<void, ImportRefused> => {
  const [breach, ...more] = qtiDomainBreachesOf(program.insert);
  if (breach === undefined) {
    return Effect.void;
  }

  const entry = breach.path === "" ? nameHexOf(program.package) : breach.path;
  const refused =
    breach.fault === "domain"
      ? "outside its column's domain (past its byte bound, or matching none of its patterns)"
      : `no value of its column's type (${breach.fault})`;

  return Effect.fail(
    new ImportRefused({
      detail: `${entry}: ${breach.relation}.${breach.field} holds a value ${refused}${breach.law === undefined ? "" : `, which "${breach.law}" refuses`}. Change the document so the value fits its column${more.length > 0 ? `; ${String(more.length)} more value(s) fit none` : ""}`,
      origin: {
        _tag: "Domain",
        entry,
        fault: breach.fault,
        field: breach.field,
        relation: breach.relation,
      },
      rules: breach.law !== undefined && isLawName(breach.law) ? [lawTable[breach.law].rule] : [],
    }),
  );
};
