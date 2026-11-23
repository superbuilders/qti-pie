/**
 * PERF-COMMIT (scratch, never lands): metis's student writes at the ledger's level, each one transaction of the result
 * suite's login, measured at COMMIT on a cluster of our own.
 *
 *   node src/perf-commit.ts publish
 *   node src/perf-commit.ts seed <first> <count>        full paths of children perf_s<first>..: start, per member a
 *                                                        present, a save and (rate) an answer, then submit
 *   node src/perf-commit.ts measure <label> <out.jsonl>  each write kind cold (a fresh backend) and warm (twice more in
 *                                                        that backend), on children prepared in another backend
 *
 * Env: QTI_PIE_PG_* (pantry's), QTI_PIE_RESULT_MIGRATIONS, PERF_ADMIN_SOCKET, PERF_ADMIN_PORT (a superuser's way in,
 * for pg_stat_statements and the backend's /proc), PERF_ITEMS (members per test, default 20).
 */
import { execFileSync } from "node:child_process";
import { inspect } from "node:util";
import { appendFileSync, closeSync, fstatSync, openSync, readFileSync, readSync, statSync, writeFileSync } from "node:fs";
import { Db, DbLayer, LiveSource, served } from "@bjornpagen/grizzle/runtime";
import { factsDecoder, Sha256 } from "@bjornpagen/grizzle";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { loginConnection } from "@qti-pie/pantry/db/connection.ts";
import { importRowsOf } from "@qti-pie/pantry/import/program.ts";
import { readPackage } from "@qti-pie/pantry/import/read.ts";
import { Config, Duration, Effect, FileSystem, Layer, Result, Schema } from "effect";
import pg from "pg";
import { responseParamsOf } from "#ledger/served-values.ts";
import type { ResultSuite } from "#ledger/test/result-level.ts";
import { ResultLevel } from "#ledger/test/result-level.ts";

const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";
const PACKAGE = "perf-commit";
const ITEMS = Number(process.env["PERF_ITEMS"] ?? "20");
const items = Array.from({ length: ITEMS }, (_, k) => `q${String(k + 1).padStart(2, "0")}`);
const STD = "std.xml";
const RATE = "rate.xml";

const itemXml = (id: string) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${id}" title="${id}" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>C</qti-value></qti-correct-response></qti-response-declaration>
<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>
<qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>1</qti-value></qti-default-value></qti-outcome-declaration>
<qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-prompt>${id}: which is even?</qti-prompt><qti-simple-choice identifier="A">7</qti-simple-choice><qti-simple-choice identifier="B">9</qti-simple-choice><qti-simple-choice identifier="C">10</qti-simple-choice></qti-choice-interaction></qti-item-body>
<qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing>
</qti-assessment-item>`;

const outcomes = `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"/>`;
const outcomeProcessing = `<qti-outcome-processing><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-test-variables variable-identifier="SCORE"/></qti-sum></qti-set-outcome-value><qti-set-outcome-value identifier="MAXSCORE"><qti-sum><qti-test-variables variable-identifier="MAXSCORE"/></qti-sum></qti-set-outcome-value></qti-outcome-processing>`;
const testXml = (id: string, navigation: string, submission: string) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${id}" title="${id}">${outcomes}<qti-test-part identifier="P" navigation-mode="${navigation}" submission-mode="${submission}"><qti-assessment-section identifier="S" title="S" visible="true">${items.map((q) => `<qti-assessment-item-ref identifier="${q}" href="items/${q}.xml"/>`).join("")}</qti-assessment-section></qti-test-part>${outcomeProcessing}
</qti-assessment-test>`;
const dependencies = items.map((q) => `<dependency identifierref="${q}"/>`).join("");
const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${PACKAGE}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="std" type="imsqti_test_xmlv3p0" href="${STD}"><file href="${STD}"/>${dependencies}</resource><resource identifier="rate" type="imsqti_test_xmlv3p0" href="${RATE}"><file href="${RATE}"/>${dependencies}</resource>${items.map((q) => `<resource identifier="${q}" type="imsqti_item_xmlv3p0" href="items/${q}.xml"><file href="items/${q}.xml"/></resource>`).join("")}</resources></manifest>`;

const migrations = Effect.runSync(Config.String("QTI_PIE_RESULT_MIGRATIONS"));
const servedFile = JSON.parse(readFileSync(`${migrations}/qti/served/result_suite.json`, "utf8")) as unknown;
const suite = served<typeof ResultSuite>(servedFile as never, "result_suite");
const decoder = Result.getOrThrow(factsDecoder(ResultLevel));
const rowsOf = <K extends Parameters<typeof decoder.decode>[0]>(relation: K, rows: readonly unknown[]) =>
  Result.getOrThrow(decoder.decode(relation, rows));
const SEED = Sha256.ofBytes(new TextEncoder().encode("perf-commit"));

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
const choice = (value: string) =>
  responseParamsOf({
    RESPONSE: { baseType: "identifier", cardinality: "single", values: [{ baseType: "identifier", value }] },
  });

/** The kinds of write measured, each with the state its child needs first. */
type Kind = "start" | "present" | "beacon" | "save" | "answer" | "skip" | "suspend" | "resume" | "submit";
const KINDS: readonly Kind[] = (
  ["start", "present", "beacon", "save", "answer", "skip", "suspend", "resume", "submit"] as const
).filter((k) => (process.env["PERF_KINDS"] ?? "").split(",").filter((x) => x !== "").every((x) => x !== "") && ((process.env["PERF_KINDS"] ?? "") === "" || (process.env["PERF_KINDS"] ?? "").split(",").includes(k)));

/** The machine's available memory in GiB, as /proc/meminfo states it. */
const availableGiB = () => Number(/^MemAvailable:\s+(\d+) kB/m.exec(readFileSync("/proc/meminfo", "utf8"))?.[1] ?? "0") / 1048576;
/** Whether the machine is short of memory for a heavy write now: under `floor` GiB available. No waiting: a short
 * machine skips the write, recorded as skipped. */
const machineShort = (floor: number) => availableGiB() < floor;
const testOf = (kind: Kind) => (kind === "answer" || kind === "skip" ? RATE : STD);

const must = (what: string, outcome: { readonly kind: string }) => {
  if (outcome.kind !== "accepted") {
    throw new Error(`${what}: ${outcome.kind}`);
  }
};

/** The take as host rows: the sitting's test session, its members' item sessions and seeds. */
const take = (db: SuiteDb, child: string, test: string) =>
  db.workload.sittingFacts
    .once({
      facts: {
        insert: {
          Attempt: rowsOf("Attempt", []),
          ItemSession: rowsOf(
            "ItemSession",
            items.map((q) => ({ ...sittingOf(child), package: PACKAGE, path: `items/${q}.xml` })),
          ),
          ResponseSnapshot: rowsOf("ResponseSnapshot", []),
          SessionSeed: rowsOf(
            "SessionSeed",
            items.map((q) => ({ ...sittingOf(child), package: PACKAGE, path: `items/${q}.xml`, seed: SEED })),
          ),
          TestSession: rowsOf("TestSession", [{ ...sittingOf(child), package: PACKAGE, path: test }]),
        },
      },
      params: {},
    })
    .pipe(Effect.tap((o) => Effect.sync(() => must(`take ${child}`, o))));

const enter = (db: SuiteDb, child: string) =>
  db.workload.enterTest.once({ facts: {}, params: sittingOf(child) });
const present = (db: SuiteDb, child: string, item: string) =>
  db.workload.perfPresent.once({ facts: {}, params: { ...sittingOf(child), item } });
const save = (db: SuiteDb, child: string, item: string, value: string) =>
  Effect.flatMap(choice(value), (values) =>
    db.workload.saveTestItem.once({ facts: {}, params: { ...sittingOf(child), given: 1n, item, ...values } }),
  );
const nextOf = (item: string) => {
  const k = items.indexOf(item);
  return k + 1 < items.length ? [{ item: items[k + 1] }] : [];
};
const answer = (db: SuiteDb, child: string, item: string, value: string) =>
  Effect.flatMap(choice(value), (values) =>
    db.workload.perfAnswer.once({
      facts: {},
      params: { ...sittingOf(child), given: 1n, item, next: nextOf(item), ...values },
    }),
  );
const skip = (db: SuiteDb, child: string, item: string) =>
  Effect.flatMap(responseParamsOf({}), (values) =>
    db.workload.perfSkip.once({
      facts: {},
      params: { ...sittingOf(child), given: 1n, item, next: nextOf(item), ...values },
    }),
  );
const suspend = (db: SuiteDb, child: string) =>
  db.workload.suspendTest.once({ facts: {}, params: sittingOf(child) });
const submit = (db: SuiteDb, child: string) =>
  db.workload.perfSubmit.once({ facts: {}, params: sittingOf(child) });

/** A write retried while PostgreSQL finds no serial order of it and a concurrent one (the seeders run side by side). */
const retrying = <A, E, R>(write: Effect.Effect<A, E, R>) =>
  Effect.retry(write, {
    times: 100,
    while: (e: unknown) => (e as { readonly reason?: string } | undefined)?.reason === "SerializationFailure",
  });

/** A child's whole path: the take and the entry, each member presented and saved (std) or answered (rate), the submit. */
const fullPath = (db: SuiteDb, child: string, test: string) =>
  Effect.gen(function* () {
    yield* retrying(take(db, child, test));
    must(`enter ${child}`, yield* retrying(enter(db, child)));
    for (const [k, q] of items.entries()) {
      const value = k % 3 === 0 ? "A" : "C";
      if (test === STD) {
        if (k > 0) {
          must(`present ${child} ${q}`, yield* retrying(present(db, child, q)));
        }
        must(`save ${child} ${q}`, yield* retrying(save(db, child, q, value)));
        must(`save again ${child} ${q}`, yield* retrying(save(db, child, q, "C")));
      } else {
        must(`answer ${child} ${q}`, yield* retrying(answer(db, child, q, value)));
      }
    }
    must(`submit ${child}`, yield* retrying(submit(db, child)));
  });

/** What the measured write `kind` needs first, written in the preparing backend. */
const prepare = (db: SuiteDb, kind: Kind, child: string) =>
  Effect.gen(function* () {
    yield* take(db, child, testOf(kind));
    if (kind === "start") {
      return;
    }
    must(`enter ${child}`, yield* enter(db, child));
    if (kind === "save" || kind === "answer" || kind === "skip" || kind === "beacon" || kind === "suspend") {
      return;
    }
    if (kind === "present") {
      return;
    }
    if (kind === "resume") {
      must(`suspend ${child}`, yield* suspend(db, child));
      return;
    }
    // submit: every member saved first, as a child who answered them all
    for (const [k, q] of items.entries()) {
      if (k > 0) {
        must(`present ${child} ${q}`, yield* present(db, child, q));
      }
      must(`save ${child} ${q}`, yield* save(db, child, q, k % 3 === 0 ? "A" : "C"));
    }
  });

/** The measured write. */
const measured = (db: SuiteDb, kind: Kind, child: string) => {
  switch (kind) {
    case "start":
      return enter(db, child);
    case "present":
      return present(db, child, items[1]!);
    case "beacon":
      return enter(db, child); // the ledger's half of metis's heartbeat: an entry where one is open, which writes nothing
    case "save":
      return save(db, child, items[0]!, "C");
    case "answer":
      return answer(db, child, items[0]!, "C");
    case "skip":
      return skip(db, child, items[0]!);
    case "suspend":
      return suspend(db, child);
    case "resume":
      return enter(db, child);
    case "submit":
      return submit(db, child);
  }
};

// The superuser's side: pg_stat_statements around each write, and the backend's memory from /proc.
const admin = new pg.Client({
  host: process.env["PERF_ADMIN_SOCKET"],
  port: Number(process.env["PERF_ADMIN_PORT"]),
  database: process.env["QTI_PIE_PG_DATABASE"],
  user: "bjorn",
});
const adminQuery = (text: string, values: unknown[] = []) =>
  Effect.promise(() => admin.query(text, values)).pipe(Effect.map((r) => r.rows as Array<Record<string, unknown>>));
const rolePrefix = process.env["QTI_PIE_PG_DATABASE"];
const backendsOf = adminQuery(
  "SELECT pid FROM pg_stat_activity WHERE usename LIKE $1 ORDER BY backend_start",
  [`${rolePrefix}\\_\\_%result\\_suite`],
).pipe(Effect.map((rows) => rows.map((r) => Number(r["pid"]))));

const statusOf = (pid: number) => {
  const text = readFileSync(`/proc/${String(pid)}/status`, "utf8");
  const kb = (key: string) => Number(new RegExp(`^${key}:\\s+(\\d+) kB`, "m").exec(text)?.[1] ?? "NaN");
  return { rssAnon: kb("RssAnon"), hwm: kb("VmHWM"), rss: kb("VmRSS") };
};


/** The cluster's own log file (logging_collector), which journald's rate limit cannot thin. */
const LOG_FILE = "/home/bjorn/.local/var/postgres/edullm-perf-commit/log/postgresql.log";
/** The log's size now, an offset to read from. */
const logSize = () => statSync(LOG_FILE).size;
/** The log's lines from `offset` on. */
const logFrom = (offset: number) => {
  const fd = openSync(LOG_FILE, "r");
  const size = fstatSync(fd).size;
  const buffer = Buffer.alloc(Math.max(0, size - offset));
  readSync(fd, buffer, 0, buffer.length, offset);
  closeSync(fd);
  return buffer.toString("utf8").split("\n");
};

/** One measured write: the server's statements and the backend's memory around it. */
const measure = (db: SuiteDb, pid: number, kind: Kind, child: string, coldness: string, label: string, out: string) =>
  Effect.gen(function* () {
    yield* adminQuery("SELECT pg_stat_statements_reset()");
    writeFileSync(`/proc/${String(pid)}/clear_refs`, "5");
    const before = statusOf(pid);
    let peakAnon = before.rssAnon;
    const sampler = setInterval(() => {
      try {
        peakAnon = Math.max(peakAnon, statusOf(pid).rssAnon);
      } catch {}
    }, 5);
    const began = Date.now();
    const logStart = logSize()
    const t0 = performance.now();
    const outcome = yield* Effect.result(measured(db, kind, child));
    const wall = performance.now() - t0;
    clearInterval(sampler);
    const after = statusOf(pid);
    peakAnon = Math.max(peakAnon, after.rssAnon);
    // The server's own times of the write, from its log (log_min_duration_statement = 0 for the login): every
    // `duration:` line of this backend since the write began, parse, bind (planning) and execute of each statement, and
    // the COMMIT, whose line PostgreSQL writes after finish_xact_command, so it holds the deferred judges.
    const since = Math.floor(began / 1000) - 1;
    const journal = logFrom(logStart);
    const server = { parseMs: 0, bindMs: 0, executeMs: 0, beginMs: 0, commitMs: Number.NaN, statements: [] as Array<{ step: string; ms: number }> };
    let open = false;
    for (const line of journal) {
      if (!line.includes(`[${String(pid)}]`)) continue;
      const m = /duration: ([0-9.]+) ms\s+(parse|bind|execute|statement)[^:]*: (.{0,40})/.exec(line);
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
      server.statements.push({ step, ms });
      if (step === "parse") server.parseMs += ms;
      else if (step === "bind") server.bindMs += ms;
      else server.executeMs += ms;
    }

    const rows = yield* adminQuery(
      `SELECT toplevel, calls, plans, total_plan_time AS plan, total_exec_time AS exec, length(query) AS bytes,
              left(regexp_replace(query, '\\s+', ' ', 'g'), 160) AS head
         FROM pg_stat_statements WHERE dbid = (SELECT oid FROM pg_database WHERE datname = current_database())
              AND userid <> (SELECT oid FROM pg_roles WHERE rolname = current_user)
        ORDER BY total_plan_time + total_exec_time DESC`,
    );
    // the backend's memory contexts after the write, as PostgreSQL logs them: their grand total
    const asked = Math.floor(Date.now() / 1000) - 1;
    yield* adminQuery("SELECT pg_log_backend_memory_contexts($1)", [pid]);
    yield* Effect.sleep(Duration.millis(400));
    const logged = logFrom(logStart)
      .filter((line) => line.includes(`[${String(pid)}]`) && line.includes("Grand total"));
    const contexts = logged.length > 0 ? logged[logged.length - 1]!.replace(/^.*Grand total: /, "") : "unlogged";
    const num = (v: unknown) => Number(v);
    const top = rows.filter((r) => r["toplevel"] === true);
    const nested = rows.filter((r) => r["toplevel"] !== true);
    const commit = top.find((r) => String(r["head"]).startsWith("COMMIT"));
    const judgeCalls = rows.filter((r) => /__judge/.test(String(r["head"])));
    const record = {
      label,
      kind,
      coldness,
      child,
      outcome: Result.isSuccess(outcome) ? outcome.success.kind : `failed: ${JSON.stringify(outcome.failure).slice(0, 300)}`,
      wallMs: Math.round(wall * 10) / 10,
      commitMs: server.commitMs, server: { beginMs: server.beginMs, parseMs: Math.round(server.parseMs * 10) / 10, bindMs: Math.round(server.bindMs * 10) / 10, executeMs: Math.round(server.executeMs * 10) / 10, statements: server.statements.length },
      judgePartsMs: Math.round(top.filter((r) => /^SELECT "[a-z_]+"\."__judge_/.test(String(r["head"]))).reduce((a, r) => a + num(r["exec"]), 0) * 10) / 10,
      toplevel: top.map((r) => ({
        head: String(r["head"]).slice(0, 60),
        planMs: Math.round(num(r["plan"]) * 10) / 10,
        execMs: Math.round(num(r["exec"]) * 10) / 10,
        bytes: num(r["bytes"]),
      })),
      nested: {
        statements: nested.length,
        calls: nested.reduce((s, r) => s + num(r["calls"]), 0),
        plans: nested.reduce((s, r) => s + num(r["plans"]), 0),
        planMs: Math.round(nested.reduce((s, r) => s + num(r["plan"]), 0)),
        execMs: Math.round(nested.reduce((s, r) => s + num(r["exec"]), 0)),
        bytes: nested.reduce((s, r) => s + num(r["bytes"]), 0),
        top: nested.slice(0, 12).map((r) => ({
          planMs: Math.round(num(r["plan"])),
          execMs: Math.round(num(r["exec"])),
          plans: num(r["plans"]),
          calls: num(r["calls"]),
          bytes: num(r["bytes"]),
          head: String(r["head"]).slice(0, 100),
        })),
      },
      judge: judgeCalls.map((r) => ({
        head: String(r["head"]).slice(0, 90),
        calls: num(r["calls"]),
        execMs: Math.round(num(r["exec"])),
      })),
      memKb: { rssAnonBefore: before.rssAnon, rssAnonPeak: peakAnon, rssAnonAfter: after.rssAnon, hwm: after.hwm },
      contexts,
      pid,
    };
    appendFileSync(out, `${JSON.stringify(record)}\n`);
    console.log(
      `${label} ${kind} ${coldness}: ${record.outcome} wall ${String(record.wallMs)} ms, server COMMIT ${String(record.commitMs)} ms (judge parts ${String(record.judgePartsMs)} ms), statement parse ${String(record.server.parseMs)} bind ${String(record.server.bindMs)} execute ${String(record.server.executeMs)} ms; nested (overlapping) ${String(record.nested.statements)} stmts plan ${String(record.nested.planMs)} ms, anon ${String(before.rssAnon)}→${String(peakAnon)}→${String(after.rssAnon)} kB`,
    );
  });

const [mode, a1, a2] = process.argv.slice(2);

const program = Effect.gen(function* () {
  const layer = yield* layerOf;
  if (mode === "publish") {
    yield* Effect.scoped(
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem;
        const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${PACKAGE}-` });
        yield* fs.makeDirectory(`${dir}/items`, { recursive: true });
        yield* fs.writeFileString(`${dir}/imsmanifest.xml`, manifest);
        yield* fs.writeFileString(`${dir}/${STD}`, testXml("std", "nonlinear", "simultaneous"));
        yield* fs.writeFileString(`${dir}/${RATE}`, testXml("rate", "linear", "individual"));
        for (const q of items) {
          yield* fs.writeFileString(`${dir}/items/${q}.xml`, itemXml(q));
        }
        const read = yield* readPackage(dir, PACKAGE);
        const rows = yield* importRowsOf(read);
        const ctx = yield* Layer.build(layer);
        const db = yield* Effect.provide(openDb(), ctx);
        const t0 = performance.now();
        const outcome = yield* db.workload.publish.once({ facts: { insert: rows.insert }, params: {} });
        console.log(`publish ${PACKAGE}: ${outcome.kind} in ${String(Math.round(performance.now() - t0))} ms`);
      }),
    );
    return;
  }
  if (mode === "seed") {
    const first = Number(a1);
    const count = Number(a2);
    yield* Effect.scoped(
      Effect.gen(function* () {
        const ctx = yield* Layer.build(layer);
        const db = yield* Effect.provide(openDb(), ctx);
        console.log(`workload: ${Object.keys(db.workload).join(" ")}`);
        for (let k = first; k < first + count; k++) {
          const t0 = performance.now();
          yield* fullPath(db, `perf_s${String(k)}`, k % 4 === 3 ? RATE : STD);
          console.log(`seed perf_s${String(k)} in ${String(Math.round(performance.now() - t0))} ms`);
        }
      }),
    );
    return;
  }
  if (mode === "contend") {
    // contend <kind> <N> <rounds> <out.jsonl>: N children on distinct sittings, each in a backend of its own, write
    // `kind` at once, `rounds` times after two uncounted rounds that warm every backend; no retry. Counts each outcome,
    // samples the SIRead locks held while the rounds run, and reads each 40001's DETAIL, HINT and CONTEXT from the log.
    const kind = a1 as "start" | "save" | "answer" | "present";
    const n = Number(a2);
    const rounds = Number(process.argv[5]);
    const out = process.argv[6]!;
    const warm = 2;
    const total = rounds + warm;
    if (kind === "answer" && machineShort(30 + 9 * n)) {
      const why = `skipped: the machine was short at the arm's start (${availableGiB().toFixed(1)} GiB available, an answer's backend holds about 8 GB)`;
      appendFileSync(out, `${JSON.stringify({ label: process.env["PERF_LABEL"] ?? "", kind, concurrent: n, outcome: why })}\n`);
      console.log(why);
      return;
    }
    yield* Effect.promise(() => admin.connect());
    const stamp = Date.now().toString(36);
    const childOf = (i: number, r: number) => `perf_c_${stamp}_${kind}_${String(i)}${kind === "start" ? `_${String(r)}` : ""}`;
    const test = kind === "answer" ? RATE : STD;
    yield* Effect.scoped(
      Effect.gen(function* () {
        const prepCtx = yield* Layer.build(layer);
        const prepDb = yield* Effect.provide(openDb(), prepCtx);
        for (let i = 0; i < n; i++) {
          for (let r = 0; r < (kind === "start" ? total : 1); r++) {
            yield* retrying(take(prepDb, childOf(i, r), test));
            if (kind !== "start") {
              must("enter", yield* retrying(enter(prepDb, childOf(i, r))));
            }
          }
        }
        const prepPids = yield* backendsOf;
        const workers = [];
        for (let i = 0; i < n; i++) {
          const ctx = yield* Layer.build(layer);
          const db = yield* Effect.provide(openDb(), ctx);
          yield* db.workload.statusesOf.once({ facts: {}, params: { child: "perf_nobody" } });
          workers.push(db);
        }
        const pids = (yield* backendsOf).filter((p) => !prepPids.includes(p));
        const began = Date.now();
        const roundsLog = logSize();
        const sirMax = new Map<string, number>();
        let sampling = true;
        const sampler = (async () => {
          const sampleClient = new pg.Client({ host: process.env["PERF_ADMIN_SOCKET"], port: Number(process.env["PERF_ADMIN_PORT"]), database: process.env["QTI_PIE_PG_DATABASE"], user: "bjorn" });
          await sampleClient.connect();
          while (sampling) {
            const res = await sampleClient.query("SELECT locktype, coalesce(relation::regclass::text, '-') AS rel, count(*)::int AS n FROM pg_locks WHERE mode = 'SIReadLock' GROUP BY 1, 2");
            for (const row of res.rows as Array<{ locktype: string; rel: string; n: number }>) {
              const key = `${row.locktype} ${row.rel}`;
              sirMax.set(key, Math.max(sirMax.get(key) ?? 0, row.n));
            }
            await new Promise((resolve) => setTimeout(resolve, 50));
          }
          await sampleClient.end();
        })();
        const outcomes: Array<{ round: number; worker: number; outcome: string; ms: number }> = [];
        for (let r = 0; r < total; r++) {
          const results = yield* Effect.all(
            workers.map((db, i) =>
              Effect.gen(function* () {
                const t0 = performance.now();
                const child = childOf(i, kind === "start" ? r : 0);
                const write =
                  kind === "start"
                    ? enter(db, child)
                    : kind === "save"
                      ? save(db, child, items[r % items.length]!, r % 2 === 0 ? "A" : "C")
                      : kind === "present"
                        ? present(db, child, items[(r + 1) % items.length]!)
                        : answer(db, child, items[r]!, "C");
                const res = yield* Effect.result(write);
                const outcome = Result.isSuccess(res)
                  ? res.success.kind
                  : ((res.failure as { reason?: string; kind?: string }).reason ?? (res.failure as { kind?: string }).kind ?? "failed");
                return { round: r, worker: i, outcome, ms: performance.now() - t0 };
              }),
            ),
            { concurrency: "unbounded" },
          );
          if (r >= warm) {
            outcomes.push(...results);
          }
          console.log(`round ${String(r)}${r < warm ? " (warm-up)" : ""}: ${results.map((x) => x.outcome).join(" ")}`);
        }
        sampling = false;
        yield* Effect.promise(() => sampler);
        yield* Effect.sleep(Duration.millis(1500));
        const log = execFileSync("bash", ["-c", `tail -c +${String(roundsLog + 1)} "${LOG_FILE}" | grep -a -E "\\] (ERROR|DETAIL|HINT|CONTEXT|STATEMENT|LOG):" | grep -a -v "duration:" | cut -c1-400`], { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n");
        const details = new Map<string, number>();
        let current: number | undefined;
        for (const line of log) {
          const m = /\[(\d+)\] (ERROR|DETAIL|HINT|CONTEXT|STATEMENT|LOG):\s+(.*)$/.exec(line);
          if (m === null) continue;
          const pid = Number(m[1]);
          if (m[2] === "ERROR") {
            current = pids.includes(pid) && m[3]!.includes("serialize") ? pid : undefined;
            if (current !== undefined) details.set(`ERROR ${m[3]!.slice(0, 120)}`, (details.get(`ERROR ${m[3]!.slice(0, 120)}`) ?? 0) + 1);
            continue;
          }
          if (current === undefined || pid !== current || m[2] === "LOG") {
            if (m[2] === "LOG") current = undefined;
            continue;
          }
          const text = m[2] === "STATEMENT" ? m[3]!.slice(0, 60) : m[3]!.replace(/line \d+/g, "line N").slice(0, 200);
          details.set(`${m[2]} ${text}`, (details.get(`${m[2]} ${text}`) ?? 0) + 1);
        }
        const counted = outcomes.length;
        const tally = new Map<string, number>();
        for (const o of outcomes) tally.set(o.outcome, (tally.get(o.outcome) ?? 0) + 1);
        const ms = outcomes.map((o) => o.ms).sort((x, y) => x - y);
        const record = {
          label: process.env["PERF_LABEL"] ?? "",
          kind,
          concurrent: n,
          rounds,
          attempts: counted,
          tally: Object.fromEntries(tally),
          serializationFailureRate: (tally.get("SerializationFailure") ?? 0) / counted,
          wallMs: { p50: Math.round(ms[Math.floor(ms.length / 2)] ?? 0), p95: Math.round(ms[Math.floor(ms.length * 0.95)] ?? 0), max: Math.round(ms[ms.length - 1] ?? 0) },
          siread: [...sirMax.entries()].sort((x, y) => y[1] - x[1]).slice(0, 40),
          details: [...details.entries()].sort((x, y) => y[1] - x[1]).slice(0, 40),
        };
        appendFileSync(out, `${JSON.stringify(record)}\n`);
        console.log(JSON.stringify(record, null, 1));
      }),
    );
    yield* Effect.promise(() => admin.end());
    return;
  }
  if (mode === "measure") {
    const label = a1!;
    const out = a2!;
    yield* Effect.promise(() => admin.connect());
    const stamp = Date.now().toString(36);
    const childOf = (kind: Kind, r: number) => `perf_m_${label}_${stamp}_${kind}_${String(r)}`;
    yield* Effect.scoped(
      Effect.gen(function* () {
        const prepCtx = yield* Layer.build(layer);
        const prepDb = yield* Effect.provide(openDb(), prepCtx);
        for (const kind of KINDS) {
          for (const r of [0, 1, 2]) {
            yield* prepare(prepDb, kind, childOf(kind, r));
          }
        }
        const prepPids = yield* backendsOf;
        for (const kind of KINDS) {
          if (machineShort(kind === "answer" || kind === "skip" || kind === "submit" ? 30 : 0)) {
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
              const seen = yield* adminQuery("SELECT pid, usename, left(query, 80) AS q FROM pg_stat_activity WHERE pid = $1", [pid]);
              console.log(`measuring backend ${String(pid)} of ${JSON.stringify(pids)}: ${JSON.stringify(seen)}`);
              for (const r of [0, 1, 2]) {
                yield* measure(db, pid, kind, childOf(kind, r), r === 0 ? "cold" : `warm${String(r)}`, label, out);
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

Effect.runPromise(program.pipe(Effect.provide(NodeServices.layer))).then(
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
