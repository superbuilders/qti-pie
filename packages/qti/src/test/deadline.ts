/**
 * The deadline every test of qti-pie's database suites binds its calls by. grizzle requires each
 * call to run by a deadline its request's boundary provides (CONN-DEADLINE), and a test case is a
 * boundary: it provides one deadline, minted as the case runs, shared by every call of the case,
 * while each call is also ended at its own login's SLA, which grizzle applies itself. The case's
 * bound is the longest a case of these suites is let run, so the deadline ends no case its search
 * would not already judge hung, and no verdict rests on it.
 *
 * @module
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Duration, Result } from "effect";

/**
 * The bound of one test case's calls: the longest `caseHang` any search of the database suites
 * states, five minutes, so the deadline is never tighter than the case's own hang bound.
 *
 * @limitKind derived
 * @owner qti-pie's database suites
 * @unit minutes
 * @scope every call of one test case, its lease and every flight of it
 * @derivation a case's calls are waits inside the case, which its search's caseHang bounds; the
 *   longest the suites state bounds them all
 * @from the suites' `caseHang: Duration.minutes(5)`
 */
export const caseSla: gRuntime.Sla = Result.getOrThrow(gRuntime.Sla.parse(Duration.minutes(5)));

/**
 * A test case's Effect with its deadline provided ({@link caseSla}), minted as the case runs.
 */
export const bounded = gRuntime.Deadline.provide(caseSla);

/**
 * A test's write watch or answered read's stream with its deadline provided.
 */
export const boundedStream = gRuntime.Deadline.provideStream(caseSla);
