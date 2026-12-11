/**
 * The worst calls of the Checks level's two logins, driven at real pages of TimeBack's test store
 * (QTI-service's export, `{identifier, rawXml, owner}` a line) for each login's `sla`: the loader's
 * `openPull`, `loadPullPage` of one page holding every record of an NDJSON file
 * (`SLA_CHECKS_PAGES`, comma-separated: the store's 1,000 largest tests, and a run of its records
 * in export order), and `closePull`; then each of the reader's reads over the store so loaded. No
 * bound of this level holds a page's records, so a page is as large as its host makes it. Each page
 * is loaded `SLA_CHECKS_RUNS` times, each a pull of its own source; each read runs cold, the first
 * call of a fresh pool, and then warm, `SLA_CHECKS_RUNS` times.
 *
 * It writes each call's client window (microseconds since the epoch) and wall time to
 * `SLA_CHECKS_OUT`; pantry's `scripts/login-spans.ts`, run beside it, records each transaction's
 * server span, joined by role and window. Run from `packages/checks`, with pantry's `QTI_PIE_PG_*`
 * settings naming a Checks installation: `node --disable-proto=delete src/sla-worst.ts`.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { Config, Duration, Effect, Layer, Result, Schema } from "effect";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import checkLoaderServed from "#migrations/checks/served/check_loader.ts";
import checkReaderServed from "#migrations/checks/served/check_reader.ts";
import { readingOf } from "#checks/host.ts";
import {
  closePull,
  LoaderLayer,
  loadPullPage,
  openPull,
  readerDb,
  ReaderLayer,
} from "#checks/load.ts";
import { closeOf, countedWith, loadOf, noCounts, pullNameOf, pullOf } from "#checks/pull.ts";

/**
 * Read the driver's settings.
 */
const settings = Config.all({
  out: Config.String("SLA_CHECKS_OUT"),
  pages: Config.String("SLA_CHECKS_PAGES"),
  runs: Config.Int("SLA_CHECKS_RUNS"),
});

/**
 * Read one line of the store's export: a test record's identifier, its document and its owner.
 */
const storedLineOf = Schema.decodeUnknownSync(
  Schema.fromJsonString(
    Schema.Struct({
      identifier: Schema.String,
      owner: Schema.NullOr(Schema.String),
      rawXml: Schema.String,
    }),
  ),
);

/**
 * One call's record: its login, call, kind, input, client window and wall time.
 */
interface Timed {
  readonly call: string;
  readonly endUs: number;
  readonly input: string;
  readonly kind: "cold" | "warm";
  readonly login: string;
  readonly startUs: number;
  readonly wallMs: number;
}

/**
 * Each login the drive times, by its name, whose served SLA bounds each timed call (a harness's
 * request is one call, so its deadline is its login's SLA).
 */
const servedLogins = { check_loader: checkLoaderServed, check_reader: checkReaderServed } as const;

/**
 * Drive the worst calls and write their windows.
 */
const drive = Effect.gen(function* driveChecks() {
  const config = yield* settings;
  const store = `sla-${randomBytes(4).toString("hex")}`;
  const timed: Timed[] = [];
  const save = () => writeFileSync(config.out, `${JSON.stringify({ store, timed }, null, 1)}\n`);
  const clock = <A, E, R>(
    login: keyof typeof servedLogins,
    call: string,
    kind: "cold" | "warm",
    input: string,
    effect: Effect.Effect<A, E, R>,
  ) =>
    Effect.gen(function* timedCall() {
      const startUs = Date.now() * 1000;
      const [elapsed, value] = yield* Effect.timed(
        Effect.orDie(effect).pipe(
          gRuntime.Deadline.provide(
            Result.getOrThrow(
              gRuntime.Sla.parse(Duration.millis(servedLogins[login].file.sla.millis)),
            ),
          ),
        ),
      );
      timed.push({
        call,
        endUs: Date.now() * 1000,
        input,
        kind,
        login,
        startUs,
        wallMs: Duration.toMillis(elapsed),
      });
      save();

      return value;
    });
  let source = 0n;
  for (const file of config.pages.split(",")) {
    const lines = readFileSync(file, "utf8")
      .split("\n")
      .filter((line) => line !== "");
    const records = lines.map((line, k) => {
      const stored = storedLineOf(line);

      return readingOf(BigInt(k), stored.identifier, { ...stored, rawXml: stored.rawXml });
    });
    const input = `${file.split("/").at(-1) ?? file}: ${String(records.length)} real records, ${String(lines.reduce((sum, line) => sum + line.length, 0))} B`;
    for (let k = 0; k < config.runs; k += 1) {
      source += 1n;
      const name = Result.getOrThrow(pullNameOf({ source, store }));
      const page = yield* loadOf({ gates: [], pull: name, records });
      if (page.kind !== "admitted") {
        return yield* Effect.die(new Error(`${file}: the page was refused`));
      }
      yield* Effect.provide(
        Effect.gen(function* pull() {
          yield* clock(
            "check_loader",
            "openPull",
            k === 0 ? "cold" : "warm",
            input,
            openPull(pullOf({ kind: "whole-reading", name })),
          );
          yield* clock("check_loader", "loadPullPage", "warm", input, loadPullPage(page.facts));
          yield* clock(
            "check_loader",
            "closePull",
            "warm",
            input,
            closePull(closeOf(name, countedWith(noCounts, page.facts))),
          );
        }),
        LoaderLayer,
      );
    }
  }
  const reads = (db: Effect.Success<typeof readerDb>) =>
    [
      ["currentPassCounts", Effect.asVoid(db.workload.currentPassCounts.once())],
      ["currentPasses", Effect.asVoid(db.workload.currentPasses.once())],
      ["currentRefusals", Effect.asVoid(db.workload.currentRefusals.once())],
      ["currentRefusedCounts", Effect.asVoid(db.workload.currentRefusedCounts.once())],
      ["currentRefusedRecordCounts", Effect.asVoid(db.workload.currentRefusedRecordCounts.once())],
      ["currentRefusedRecords", Effect.asVoid(db.workload.currentRefusedRecords.once())],
      ["currentTestCounts", Effect.asVoid(db.workload.currentTestCounts.once())],
      ["donePulls", Effect.asVoid(db.workload.donePulls.once())],
      ["pullPassCounts", Effect.asVoid(db.workload.pullPassCounts.once())],
      ["pullRefusedCounts", Effect.asVoid(db.workload.pullRefusedCounts.once())],
      ["pulls", Effect.asVoid(db.workload.pulls.once())],
      ["refusedRecords", Effect.asVoid(db.workload.refusedRecords.once())],
    ] as const;
  const input = `the store as loaded: ${String(source)} pulls`;
  for (let at = 0; at < 12; at += 1) {
    yield* Effect.provide(
      Effect.gen(function* coldRead() {
        const db = yield* readerDb;
        const [call, effect] = reads(db)[at] ?? ["none", Effect.void];
        yield* clock("check_reader", call, "cold", input, effect);
      }),
      ReaderLayer,
    );
  }
  yield* Effect.provide(
    Effect.gen(function* warmReads() {
      const db = yield* readerDb;
      for (let k = 0; k < config.runs; k += 1) {
        for (const [call, effect] of reads(db)) {
          yield* clock("check_reader", call, "warm", input, effect);
        }
      }
    }),
    ReaderLayer,
  );
  save();
}).pipe(Effect.provide(Layer.empty), Effect.provide(NodeServices.layer));

if (import.meta.main) {
  NodeRuntime.runMain(drive);
}
