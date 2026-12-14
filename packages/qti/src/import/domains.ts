/**
 * The host's judgement of every value a write's rows state against its column's domain, by
 * grizzle's own admission of an insert's rows (`factsDecoder(schema).decode`, the insert's binding
 * of a caller's rows, each held to its domains as `rowEvaluator`'s admit holds a row): a row of
 * another shape than its relation's addition, a value of no value of its column's type (a text
 * holding NUL, a handle no roster holds) and a value outside its type's domain (a text past its
 * byte bound, one no pattern of it matches) are found before any SQL, as the write's binding and
 * PostgreSQL's domains find them, so an admission or a census that judges a change by it refuses
 * exactly the values the write would. A field the write fills itself (an instant the database
 * stamps, a generated field) is no caller's, and the write judges it where it fills it. No bound or
 * pattern is restated here: a domain the schema gains is judged as it is installed.
 *
 * The decoder compiles its schema on the first judgement, once a process, which loads grizzle's
 * compiler: about 1 s of CPU to load it and 0.4 s to compile `TimebackLists` on metis-box
 * (2026-12-12, lane ADMIT-KEYS). A process that judges in workers judges in the parent, so no
 * worker pays it.
 *
 * @module
 */
import * as gCompile from "@bjornpagen/grizzle/compile";
import type * as g from "@bjornpagen/grizzle/schema";
import { Predicate, Result } from "effect";
import { once } from "#qti/grammar/closed.ts";

/**
 * A value a domain refuses: the row's relation, its position among the relation's rows and its
 * document where it names one (`path`, else the empty text), the field, how its value is refused
 * (`domain`, outside its type's domain or patterns, or the codec's fault for a value of no value of
 * its column's type, `textNul` say), and the law that holds the field's domain where the schema
 * states one (its pattern's or variant's catalog entry name), the law the write's refusal names.
 */
export interface DomainBreach {
  readonly fault: string;
  readonly field: string;
  readonly law: string | undefined;
  readonly path: string;
  readonly relation: string;
  readonly row: number;
}

/**
 * A write's rows, by relation name: a change's facts, or one package's insert.
 */
export type ChangeRows = Readonly<Record<string, readonly object[]>>;

/**
 * Read the decoder's refusal of one row: the field and how its value is refused.
 *
 * @param relation - The row's relation, for a defect's message.
 * @param refused - The decoder's refusal.
 * @returns The field (`shape` for a row of another shape) and the fault.
 * @throws {Error} A relation no insert takes at its top level, rows that are no array, or a
 *   relation whose insert does not compile: a defect of the caller or the schema, never a verdict.
 */
const refusalOf = (
  relation: string,
  refused: g.FactsRefused,
): { readonly fault: string; readonly field: string } => {
  switch (refused._tag) {
    case "DomainRefused": {
      return { fault: "domain", field: refused.field };
    }
    case "ValueRefused": {
      return {
        fault: refused.fault,
        field: refused.at.kind === "field" ? refused.at.field : "shape",
      };
    }
    case "RelationRefused":
    case "RowsRefused":
    case "Uncompiled": {
      throw new Error(
        `the domains of ${relation}'s rows cannot be judged: grizzle's insert refuses them as ${refused._tag}`,
      );
    }
  }
};

/**
 * Build the judge of a schema's rows: every value of every row of a change held to its column's
 * domain by grizzle's insert admission, compiled on the first judgement.
 *
 * @param schema - The schema the write's login is over.
 * @returns The judge: each value its domain refuses, the first of each row, in the rows' order;
 *   none where every value is inside its domain.
 * @throws {Error} Where the rows name a relation no insert of the schema takes, a defect of the
 *   caller.
 */
export const domainJudgeOf = (schema: g.AnySchema) => {
  const compiled = once(() => {
    const decoder = Result.getOrThrow(gCompile.factsDecoder(schema));
    const laws = new Map(
      gCompile
        .lawsOf(schema)
        .flatMap(({ law }) =>
          law.kind === "pattern" || law.kind === "variant"
            ? [[`${law.relation}.${law.field}`, law.entry.name] as const]
            : [],
        ),
    );

    return { decoder, laws };
  });

  return (rows: ChangeRows): readonly DomainBreach[] => {
    const { decoder, laws } = compiled();
    const breaches: DomainBreach[] = [];
    for (const [relation, facts] of Object.entries(rows)) {
      for (const [row, fact] of facts.entries()) {
        const decoded = decoder.decode(relation, [fact]);
        if (Result.isSuccess(decoded)) {
          continue;
        }

        const refused = refusalOf(relation, decoded.failure);
        const path: unknown = Object.hasOwn(fact, "path") ? Reflect.get(fact, "path") : undefined;
        breaches.push({
          ...refused,
          law: refused.fault === "domain" ? laws.get(`${relation}.${refused.field}`) : undefined,
          path: Predicate.isString(path) ? path : "",
          relation,
          row,
        });
      }
    }

    return breaches;
  };
};
