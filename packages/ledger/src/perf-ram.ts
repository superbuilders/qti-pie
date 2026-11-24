/**
 * PERF-COMMIT's Ram run (scratch, never lands): an answer on a real lesson item of Ram's, its grading in its own
 * transaction, and both in one write (edullm's recordAttempt's shape), each a transaction of the result suite's login,
 * timed by the server's log on a cluster of our own.
 *
 *   node src/perf-ram.ts publish                          the lesson (PERF_LESSON, an export folder) under its folder's
 *                                                         name, with one more document, perf-rate.xml: a linear,
 *                                                         individual test over every item the manifest lists, in order
 *   node src/perf-ram.ts content <folder>…                more packages as exported, under their folders' names
 *   node src/perf-ram.ts seed <first> <count>             children perf_s<first>..: take, enter, each member answered
 *                                                         and graded in one write (perfRecord), then finishTest
 *   node src/perf-ram.ts measure <label> <out.jsonl>      each kind (PERF_KINDS of answer, grade, record) in a fresh
 *                                                         backend: one read, then cold, warm1, warm2 (PERF_REPS), each
 *                                                         on its own child, taken and entered in another backend; the
 *                                                         measured item (PERF_TARGET, default the first quiz item) is
 *                                                         the test's first member. A kind with a call past 60 s
 *                                                         measures only cold and warm1 there.
 *
 * Env: QTI_PIE_PG_* (pantry's), QTI_PIE_RESULT_MIGRATIONS, PERF_LESSON, PERF_ADMIN_SOCKET, PERF_ADMIN_PORT (a
 * superuser's way in, for the backend's /proc and its memory contexts), PERF_LOG (the cluster's log file).
 */
import { inspect } from "node:util";
import { appendFileSync, closeSync, fstatSync, openSync, readFileSync, readSync, statSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { Db, DbLayer, LiveSource, served } from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { loginConnection } from "@qti-pie/pantry/db/connection.ts";
import { importRowsOf } from "@qti-pie/pantry/import/program.ts";
import { readPackage } from "@qti-pie/pantry/import/read.ts";
import { Config, Duration, Effect, FileSystem, Layer, Result } from "effect";
import pg from "pg";
import { responseParamsOf } from "#ledger/served-values.ts";
import type { ResultSuite } from "#ledger/test/result-level.ts";

const LESSON = Effect.runSync(Config.String("PERF_LESSON")).replace(/\/$/, "");
const PACKAGE = process.env["PERF_PACKAGE"] ?? basename(LESSON);
const RATE = "perf-rate.xml";
const DECISION = "7d3c2a4e-58b1-4f6a-9c0d-2b8e5f1a6c34";
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/** One response an item declares, with the values its correct response holds and, for a choice, a wrong one. */
type Declared = {
  readonly identifier: string;
  readonly cardinality: string;
  readonly baseType: string;
  readonly correct: readonly string[];
  readonly wrong: string | undefined;
};
type Member = { readonly ref: string; readonly href: string; readonly responses: readonly Declared[] };

const manifestText = readFileSync(`${LESSON}/imsmanifest.xml`, "utf8");
const attr = (tag: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
/** The items the manifest lists, in its order, each with the responses it declares (identifier and string bases). */
const listed: readonly Member[] = [...manifestText.matchAll(/<resource\b[^>]*>/g)]
  .map((m) => m[0])
  .filter((tag) => attr(tag, "type") === "imsqti_item_xmlv3p0")
  .map((tag) => {
    const ref = attr(tag, "identifier")!;
    const href = attr(tag, "href")!;
    const xml = readFileSync(`${LESSON}/${href}`, "utf8");
    const choices = [...xml.matchAll(/<qti-simple-choice\b[^>]*\sidentifier="([^"]*)"/g)].map((c) => c[1]!);
    const responses = [...xml.matchAll(/<qti-response-declaration\b([^>]*)>([\s\S]*?)<\/qti-response-declaration>/g)]
      .map((d) => {
        const head = d[1]!;
        const correct = [...(/<qti-correct-response>([\s\S]*?)<\/qti-correct-response>/.exec(d[2]!)?.[1] ?? "").matchAll(/<qti-value>([^<]*)<\/qti-value>/g)].map((v) => v[1]!);
        return {
          identifier: attr(head, "identifier")!,
          cardinality: attr(head, "cardinality")!,
          baseType: attr(head, "base-type")!,
          correct,
          wrong: choices.find((c) => !correct.includes(c)),
        };
      })
      .filter((r) => r.correct.length > 0 && (r.baseType === "identifier" || r.baseType === "string"));
    return { ref, href, responses };
  });
const quizRefs = (() => {
  try {
    return [...readFileSync(`${LESSON}/sections/quiz.xml`, "utf8").matchAll(/<qti-assessment-item-ref\b[^>]*\sidentifier="([^"]*)"/g)].map((m) => m[1]!);
  } catch {
    return [];
  }
})();
const TARGET = process.env["PERF_TARGET"] ?? quizRefs[0] ?? listed.find((m) => m.responses.length > 0)!.ref;
if (!listed.some((m) => m.ref === TARGET)) {
  throw new Error(`target ${TARGET}: no item of ${PACKAGE}`);
}
/** The test's members: the measured item first, so a measured child needs only its take and entry (and for `grade`
 * the answer), then every other item in the manifest's order. */
const members: readonly Member[] = [listed.find((m) => m.ref === TARGET)!, ...listed.filter((m) => m.ref !== TARGET)];
const targetAt = 0;

const rateXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="perfrate" title="perfrate"><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"/><qti-test-part identifier="P" navigation-mode="linear" submission-mode="individual"><qti-assessment-section identifier="perfS" title="perfS" visible="true">${members.map((m) => `<qti-assessment-item-ref identifier="${m.ref}" href="${m.href}"/>`).join("")}</qti-assessment-section></qti-test-part><qti-outcome-processing><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-test-variables variable-identifier="SCORE"/></qti-sum></qti-set-outcome-value><qti-set-outcome-value identifier="MAXSCORE"><qti-sum><qti-test-variables variable-identifier="MAXSCORE"/></qti-sum></qti-set-outcome-value></qti-outcome-processing>
</qti-assessment-test>`;
const rateResource = `<resource identifier="perfrate" type="imsqti_test_xmlv3p0" href="${RATE}"><file href="${RATE}"/>${members.map((m) => `<dependency identifierref="${m.ref}"/>`).join("")}</resource>`;

const migrations = Effect.runSync(Config.String("QTI_PIE_RESULT_MIGRATIONS"));
const servedFile = JSON.parse(readFileSync(`${migrations}/qti/served/result_suite.json`, "utf8")) as unknown;
const suite = served<typeof ResultSuite>(servedFile as never, "result_suite");

const onePool = { idleTimeoutMs: Duration.toMillis(Duration.minutes(10)), max: 1, min: 0 } as const;
const layerOf = Effect.gen(function* () {
  const connectionOf = yield* loginConnection;
  const connection = connectionOf(suite);
  return DbLayer.make({ ...connection, login: suite, pool: onePool }).pipe(
    Layer.provide(LiveSource.layer({ ...connection, login: suite })),
  );
});
type SuiteDb = Effect.Success<ReturnType<typeof openDb>>;
const openDb = () => Db.open(suite.roles.result_runner, {});

const sittingOf = (child: string) => ({ child, stage: 1n });
/** A member's response values: its correct response, or for every third member (`wrong`) a wrong choice. */
const valuesOf = (member: Member, wrong: boolean) =>
  responseParamsOf(
    Object.fromEntries(
      member.responses.map((r) => {
        const values = wrong && r.wrong !== undefined && r.cardinality === "single" ? [r.wrong] : r.cardinality === "single" ? r.correct.slice(0, 1) : r.correct;
        return [r.identifier, { baseType: r.baseType, cardinality: r.cardinality, values: values.map((value) => ({ baseType: r.baseType, value })) }];
      }),
    ) as never,
  );
const nextOf = (k: number) => (k + 1 < members.length ? [{ item: members[k + 1]!.ref }] : []);

const must = (what: string, outcome: { readonly kind: string }) => {
  if (outcome.kind !== "accepted") {
    throw new Error(`${what}: ${outcome.kind}`);
  }
};

/** Each child's entry instant, the `given` of its answers. */
const entries = new Map<string, bigint>();
const take = (db: SuiteDb, child: string) =>
  db.workload.takeSitting
    .once({ facts: {}, params: { ...sittingOf(child), package: PACKAGE, path: RATE, seed: DECISION } })
    .pipe(Effect.tap((o) => Effect.sync(() => must(`take ${child}`, o))));
const enter = (db: SuiteDb, child: string) =>
  db.workload.enterTest.once({ facts: {}, params: { ...sittingOf(child), item: members[0]!.ref } }).pipe( // qti-pie 4bd1e2a95: an entry names its member
    Effect.tap((o) =>
      Effect.sync(() => {
        must(`enter ${child}`, o);
        const at = [...(o as unknown as { reads: { entered: Iterable<{ at: bigint }> } }).reads.entered][0]?.at;
        entries.set(child, at ?? 1n);
      }),
    ),
  );
const answerParams = (child: string, k: number) =>
  Effect.map(valuesOf(members[k]!, k % 3 === 2), (values) => ({
    ...sittingOf(child),
    given: entries.get(child) ?? 1n,
    item: members[k]!.ref,
    next: nextOf(k),
    ...values,
  }));
const answer = (db: SuiteDb, child: string, k: number) =>
  Effect.flatMap(answerParams(child, k), (params) => db.workload.answerTestItem.once({ facts: {}, params }));
const record = (db: SuiteDb, child: string, k: number) =>
  Effect.flatMap(answerParams(child, k), (params) => db.workload.perfRecord.once({ facts: {}, params }));
const grade = (db: SuiteDb, child: string, k: number) =>
  db.workload.grade.once({ facts: {}, params: { child, n: 0n, package: PACKAGE, path: members[k]!.href } });
const finish = (db: SuiteDb, child: string) => db.workload.finishTest.once({ facts: {}, params: sittingOf(child) });

/** A child's whole lesson: the take and the entry, every member answered and graded in one write, the finish. */
const fullPath = (db: SuiteDb, child: string) =>
  Effect.gen(function* () {
    yield* take(db, child);
    yield* enter(db, child);
    for (const k of members.keys()) {
      must(`record ${child} ${members[k]!.ref}`, yield* record(db, child, k));
    }
    must(`finish ${child}`, yield* finish(db, child));
  });

type Kind = "answer" | "grade" | "record";
const REPS = Array.from({ length: Number(process.env["PERF_REPS"] ?? "3") }, (_, k) => k);
const KINDS: readonly Kind[] = (["answer", "grade", "record"] as const).filter(
  (k) => (process.env["PERF_KINDS"] ?? "") === "" || (process.env["PERF_KINDS"] ?? "").split(",").includes(k),
);

/** What the measured write needs first, in the preparing backend: the child's take and entry, and for `grade` the
 * target answered. */
const prepare = (db: SuiteDb, kind: Kind, child: string) =>
  Effect.gen(function* () {
    yield* take(db, child);
    yield* enter(db, child);
    if (kind === "grade") {
      must(`answer ${child} ${TARGET}`, yield* answer(db, child, targetAt));
    }
  });
const measured = (db: SuiteDb, kind: Kind, child: string) => {
  switch (kind) {
    case "answer":
      return answer(db, child, targetAt);
    case "grade":
      return grade(db, child, targetAt);
    case "record":
      return record(db, child, targetAt);
  }
};

/** The machine's available memory in GiB. No waiting: a short machine skips the arm, recorded as skipped. */
const availableGiB = () => Number(/^MemAvailable:\s+(\d+) kB/m.exec(readFileSync("/proc/meminfo", "utf8"))?.[1] ?? "0") / 1048576;

const admin = new pg.Client({
  host: process.env["PERF_ADMIN_SOCKET"],
  port: Number(process.env["PERF_ADMIN_PORT"]),
  database: process.env["QTI_PIE_PG_DATABASE"],
  user: "bjorn",
});
const adminQuery = (text: string, values: unknown[] = []) =>
  Effect.promise(() => admin.query(text, values)).pipe(Effect.map((r) => r.rows as Array<Record<string, unknown>>));
const rolePrefix = process.env["QTI_PIE_PG_DATABASE"];
const backendsOf = adminQuery("SELECT pid FROM pg_stat_activity WHERE usename LIKE $1 ORDER BY backend_start", [
  `${rolePrefix}\\_\\_%result\\_suite`,
]).pipe(Effect.map((rows) => rows.map((r) => Number(r["pid"]))));
const statusOf = (pid: number) => {
  const text = readFileSync(`/proc/${String(pid)}/status`, "utf8");
  const kb = (key: string) => Number(new RegExp(`^${key}:\\s+(\\d+) kB`, "m").exec(text)?.[1] ?? "NaN");
  return { rssAnon: kb("RssAnon"), hwm: kb("VmHWM"), rss: kb("VmRSS") };
};

const LOG_FILE = process.env["PERF_LOG"] ?? "/home/bjorn/.local/var/postgres/edullm-perf-commit/log/postgresql.log";
const logSize = () => statSync(LOG_FILE).size;
const logFrom = (offset: number) => {
  const fd = openSync(LOG_FILE, "r");
  const size = fstatSync(fd).size;
  const buffer = Buffer.alloc(Math.max(0, size - offset));
  readSync(fd, buffer, 0, buffer.length, offset);
  closeSync(fd);
  return buffer.toString("utf8").split("\n");
};

/** One measured write: its statements' server times from the log (log_min_duration_statement = 0 for the login;
 * COMMIT's line holds the deferred judges), the backend's anonymous memory around it and its contexts after it. */
const measure = (db: SuiteDb, pid: number, kind: Kind, child: string, coldness: string, label: string, out: string) =>
  Effect.gen(function* () {
    writeFileSync(`/proc/${String(pid)}/clear_refs`, "5");
    const before = statusOf(pid);
    let peakAnon = before.rssAnon;
    const sampler = setInterval(() => {
      try {
        peakAnon = Math.max(peakAnon, statusOf(pid).rssAnon);
      } catch {}
    }, 5);
    const logStart = logSize();
    const loadAt = readFileSync("/proc/loadavg", "utf8").split(" ").slice(0, 3).join(" ");
    // PERF_PGSS_OUT: pg_stat_statements emptied just before the write and read just after it, so its rows are the
    // write's own statements, nested ones included (track = all, track_planning = on): each one's planning and execution
    const pgssOut = process.env["PERF_PGSS_OUT"];
    if (pgssOut !== undefined) {
      yield* adminQuery("SELECT pg_stat_statements_reset()");
    }
    const t0 = performance.now();
    const outcome = yield* Effect.result(measured(db, kind, child));
    const wall = performance.now() - t0;
    if (pgssOut !== undefined) {
      const rows = yield* adminQuery(
        `SELECT queryid::text AS queryid, toplevel, plans, total_plan_time AS plan_ms, calls, total_exec_time AS exec_ms, query
           FROM pg_stat_statements WHERE dbid = (SELECT oid FROM pg_database WHERE datname = current_database())
                AND userid <> (SELECT oid FROM pg_roles WHERE rolname = current_user)`,
      );
      writeFileSync(`${pgssOut}.${kind}.${coldness}.json`, JSON.stringify(rows));
    }
    clearInterval(sampler);
    const after = statusOf(pid);
    peakAnon = Math.max(peakAnon, after.rssAnon);
    const server = { beginMs: 0, parseMs: 0, bindMs: 0, executeMs: 0, commitMs: Number.NaN, statements: [] as Array<{ step: string; ms: number; head: string }> };
    let open = false;
    for (const line of logFrom(logStart)) {
      if (!line.includes(`[${String(pid)}]`)) continue;
      const m = /duration: ([0-9.]+) ms\s+(parse|bind|execute|statement)[^:]*: (.{0,60})/.exec(line);
      if (m === null) continue;
      const ms = Number(m[1]);
      const step = m[2]!;
      const text = m[3]!;
      if (step === "statement" && text.startsWith("BEGIN")) {
        open = true;
        server.beginMs = ms;
        server.statements = [];
        server.parseMs = server.bindMs = server.executeMs = 0;
        continue;
      }
      if (!open) continue;
      if (step === "statement" && (text.startsWith("COMMIT") || text.startsWith("ROLLBACK"))) {
        server.commitMs = ms;
        open = false;
        continue;
      }
      server.statements.push({ step, ms, head: text.slice(0, 40) });
      if (step === "parse") server.parseMs += ms;
      else if (step === "bind") server.bindMs += ms;
      else server.executeMs += ms;
    }
    yield* adminQuery("SELECT pg_log_backend_memory_contexts($1)", [pid]);
    yield* Effect.sleep(Duration.millis(400));
    const logged = logFrom(logStart).filter((line) => line.includes(`[${String(pid)}]`) && line.includes("Grand total"));
    const contexts = logged.length > 0 ? logged[logged.length - 1]!.replace(/^.*Grand total: /, "") : "unlogged";
    const r1 = (x: number) => Math.round(x * 10) / 10;
    const rec = {
      label,
      kind,
      coldness,
      child,
      target: TARGET,
      outcome: Result.isSuccess(outcome) ? outcome.success.kind : `failed: ${JSON.stringify(outcome.failure).slice(0, 300)}`,
      wallMs: r1(wall),
      commitMs: server.commitMs,
      server: { beginMs: server.beginMs, parseMs: r1(server.parseMs), bindMs: r1(server.bindMs), executeMs: r1(server.executeMs), statements: server.statements.map((s) => ({ ...s, ms: r1(s.ms) })) },
      memKb: { rssAnonBefore: before.rssAnon, rssAnonPeak: peakAnon, rssAnonAfter: after.rssAnon, hwm: after.hwm },
      contexts,
      load: loadAt,
      availableGiB: r1(availableGiB()),
      pid,
    };
    appendFileSync(out, `${JSON.stringify(rec)}\n`);
    console.log(
      `${label} ${kind} ${coldness}: ${rec.outcome} wall ${String(rec.wallMs)} ms, COMMIT ${String(rec.commitMs)} ms, parse ${String(rec.server.parseMs)} bind ${String(rec.server.bindMs)} execute ${String(rec.server.executeMs)} ms over ${String(server.statements.length)} steps, anon ${String(before.rssAnon)}→${String(peakAnon)}→${String(after.rssAnon)} kB, load ${loadAt}`,
    );
    return rec.wallMs;
  });

/** A call past this wall makes its kind's warm2 and later calls skipped at that point: cold and warm1 are measured, so a
 * pathological point cannot eat the slot (edullm-bd, 2026-11-23). */
const SLOW_MS = 60_000;

const publishFolder = (layer: Layer.Layer<never, never, never>, dir: string, name: string) =>
  Effect.scoped(
    Effect.gen(function* () {
      const read = yield* readPackage(dir, name);
      const rows = yield* importRowsOf(read);
      const ctx = yield* Layer.build(layer);
      const db = yield* Effect.provide(openDb(), ctx);
      const t0 = performance.now();
      const outcome = yield* db.workload.publish.once({ facts: { insert: rows.insert }, params: { package: rows.package } });
      console.log(`publish ${name}: ${outcome.kind} in ${String(Math.round(performance.now() - t0))} ms`);
    }),
  );

const [mode, a1, a2] = process.argv.slice(2);

const program = Effect.gen(function* () {
  const layer = (yield* layerOf) as unknown as Layer.Layer<never, never, never>;
  console.log(`${PACKAGE}: ${String(members.length)} members (${members.map((m) => `${m.ref}:${String(m.responses.length)}`).join(" ")}), target ${TARGET} at ${String(targetAt)}`);
  if (mode === "publish") {
    yield* Effect.scoped(
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem;
        const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${PACKAGE}-` });
        yield* fs.copy(LESSON, dir, { overwrite: true });
        yield* fs.writeFileString(`${dir}/${RATE}`, rateXml);
        yield* fs.writeFileString(`${dir}/imsmanifest.xml`, manifestText.replace("</resources>", `${rateResource}</resources>`));
        yield* publishFolder(layer, dir, PACKAGE);
      }),
    );
    return;
  }
  if (mode === "content") {
    for (const dir of process.argv.slice(3)) {
      const name = basename(dir.replace(/\/$/, ""));
      const done = yield* Effect.result(publishFolder(layer, dir.replace(/\/$/, ""), name));
      if (Result.isFailure(done)) {
        console.log(`publish ${name}: failed ${JSON.stringify(done.failure).slice(0, 400)}`);
      }
    }
    return;
  }
  if (mode === "seed") {
    const first = Number(a1);
    const count = Number(a2);
    yield* Effect.scoped(
      Effect.gen(function* () {
        const ctx = yield* Layer.build(layer);
        const db = yield* Effect.provide(openDb(), ctx);
        for (let k = first; k < first + count; k++) {
          const t0 = performance.now();
          yield* fullPath(db, `perf_s${String(k)}`);
          console.log(`seed perf_s${String(k)} in ${String(Math.round(performance.now() - t0))} ms`);
        }
      }),
    );
    return;
  }
  if (mode === "measure") {
    const label = a1!;
    const out = a2!;
    yield* Effect.promise(() => admin.connect());
    const stamp = Date.now().toString(36);
    const childOf = (kind: Kind, r: number) => `perf_m_${stamp}_${kind}_${String(r)}`; // a learner key is short: the label stays in the records
    yield* Effect.scoped(
      Effect.gen(function* () {
        const prepCtx = yield* Layer.build(layer);
        const prepDb = yield* Effect.provide(openDb(), prepCtx);
        for (const kind of KINDS) {
          for (const r of REPS) {
            yield* prepare(prepDb, kind, childOf(kind, r));
          }
        }
        const prepPids = yield* backendsOf;
        for (const kind of KINDS) {
          if (availableGiB() < 30) {
            const why = `skipped: the machine was short at the arm's start (${availableGiB().toFixed(1)} GiB available)`;
            appendFileSync(out, `${JSON.stringify({ label, kind, coldness: "arm", outcome: why })}\n`);
            console.log(`${label} ${kind}: ${why}`);
            continue;
          }
          yield* Effect.scoped(
            Effect.gen(function* () {
              const ctx = yield* Layer.build(layer);
              const db = yield* Effect.provide(openDb(), ctx);
              // open the fresh backend with a read, which arms no judge
              yield* db.workload.statusesOf.once({ facts: {}, params: { child: "perf_nobody" } });
              const pids = (yield* backendsOf).filter((p) => !prepPids.includes(p));
              const pid = pids[pids.length - 1]!;
              console.log(`measuring backend ${String(pid)} of ${JSON.stringify(pids)}`);
              let slowest = 0;
              for (const r of REPS) {
                const coldness = r === 0 ? "cold" : `warm${String(r)}`;
                if (r >= 2 && slowest > SLOW_MS) {
                  const why = `skipped: a call of this kind passed ${String(SLOW_MS)} ms here (${String(slowest)} ms)`;
                  appendFileSync(out, `${JSON.stringify({ label, kind, coldness, outcome: why })}\n`);
                  console.log(`${label} ${kind} ${coldness}: ${why}`);
                  continue;
                }
                slowest = Math.max(slowest, yield* measure(db, pid, kind, childOf(kind, r), coldness, label, out));
              }
            }),
          );
        }
      }),
    );
    yield* Effect.promise(() => admin.end());
    return;
  }
  throw new Error(`mode: ${String(mode)}`);
});

Effect.runPromise(program.pipe(Effect.provide(NodeServices.layer)) as Effect.Effect<void>).then(
  () => process.exit(0),
  (e: unknown) => {
    try {
      console.error(inspect(e, { depth: 12, customInspect: false, maxArrayLength: 50, maxStringLength: 4000 }));
    } catch (printing) {
      console.error("unprintable", printing);
    }
    process.exit(1);
  },
);
