/**
 * A Timeback change's rows held to their columns' domains, by grizzle's own evaluator over
 * `TimebackLists`, the schema every Timeback login writes under (`domainJudgeOf` of
 * `@qti-pie/qti/import/domains.ts`): the judgement a census makes of a version before the load
 * puts it, so the census admits exactly the values the put's write admits.
 *
 * @module
 */
import { domainJudgeOf } from "@qti-pie/qti/import/domains.ts";
import { TimebackLists } from "#qti-history/schema.ts";

/**
 * Judge every value of a built change against its column's domain, as the put's write judges it.
 *
 * How a census calls it: with the change the load would put, every relation's rows by name, the
 * call's `facts.insert` (what metis's `versionChangeOf` builds: `publishFactsOf`'s Qti rows and
 * Timeback rows, the version's own facts, metadata and tools, and its revision), Qti's relations
 * and Timeback's alike. It answers each value refused, the first of each row, in the rows' order,
 * each a `DomainBreach` naming the relation, the row's position, the field and how the value is
 * refused: `domain`, outside its type's domain or patterns (a text past its `str.bytes` bound, a
 * `ListFold`'s 6,144 bytes among them, or one no pattern of it matches), else the codec's fault for
 * a value of no value of its column's type (`textNul` for a text holding NUL, `codeHandle` for a
 * handle no roster holds); and the law the write's refusal would name, where the schema states one.
 * None where every value is inside its domain.
 *
 * It judges every domain grizzle installs for `TimebackLists`, by the evaluator grizzle judges a
 * refused write's rows by, so a bound or pattern the schema gains is judged here as it is
 * installed; it restates none. Its first call compiles the schema, once a process: about 1 s of CPU
 * to load grizzle's compiler and 0.4 s to compile (metis-box, 2026-12-12); each later call judges
 * rows alone. A census that judges in workers calls it in each worker once, or in its parent.
 *
 * It judges the rows, not the call's parameters: grizzle has no public host-side judgement of a
 * member's parameters (docs/grizzle-findings.md, "No host-side judge of a call's parameters"). A
 * load call's one parameter, the relation `sentKeys` (`versionSentFacts` of
 * `#qti-history/writes-facts.schema.ts`), holds each version's identifier, kind and number, which
 * its rows hold too and this judges, and its `key` (`SentKey`, canonical base64, which `sentKeyOf`
 * builds), which no row holds and this does not judge. A PUT, create or revival states as
 * parameters (`paramsOf` of `#qti-history/put-input.ts`) the listing, prompts, renames, response
 * shapes and shifts, metadata and tools that a load of the same facts states as rows
 * (`VersionListing`, `VersionPrompt`, `ChoiceRename` and the rest), so a census that judges the
 * load's change judges each of them; as a PUT's parameters, nothing on the host judges them.
 *
 * @throws {Error} Where the change states rows of a relation `TimebackLists` does not hold, a defect
 *   of its builder.
 */
export const factDomainBreachesOf = domainJudgeOf(TimebackLists);
