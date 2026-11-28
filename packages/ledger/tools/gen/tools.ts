import { spawn } from "node:child_process";
import { once } from "node:events";
import { rmSync } from "node:fs";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Result, Schema } from "effect";
import type { GeneratorTools } from "#tools/gen/generator.ts";

/**
 * The ledger package's directory, which every generator's target is relative to.
 */
export const ledgerDirectory = path.resolve(import.meta.dirname, "..", "..");

/**
 * The directory of qti-pie, where its formatter's and linter's configs are found.
 */
const qtiPieDirectory = path.resolve(ledgerDirectory, "..", "..");

/**
 * What a tool's run gave: its exit status, null when a signal ended it, and what it printed.
 */
type Ran = Readonly<{ status: number | null; stdout: string }>;

/**
 * Runs a tool from qti-pie's directory, its errors shown. The tool is found on the PATH the ledger
 * package's scripts give (`pnpm generate`), which holds the workspace's oxfmt and oxlint.
 *
 * @param command The tool.
 * @param args Its arguments.
 * @returns Its exit status and what it printed.
 */
const run = async (command: string, args: readonly string[]): Promise<Ran> => {
  const child = spawn(command, args, {
    cwd: qtiPieDirectory,
    stdio: ["ignore", "pipe", "inherit"],
  });
  const chunks: Buffer[] = [];
  child.stdout.on("data", (chunk: Buffer) => {
    chunks.push(chunk);
  });
  await once(child, "close");

  return { status: child.exitCode, stdout: Buffer.concat(chunks).toString("utf-8") };
};

/**
 * One pass of a tool over the text, as a file of the target's path under its own directory of
 * the run's scratch, where qti-pie's configs apply as they do to the target.
 *
 * @param scratch The run's scratch directory.
 * @param target The target's path from the ledger package.
 * @param text The text.
 * @param command The tool.
 * @param args Its arguments before the file.
 * @param accepted The exit statuses that mean the pass ran.
 * @returns The file's text after the pass, and what the tool printed.
 */
const pass = async (
  scratch: string,
  target: string,
  text: string,
  command: string,
  args: readonly string[],
  accepted: readonly number[],
): Promise<Readonly<{ stdout: string; text: string }>> => {
  const stage = path.join(await mkdtemp(path.join(scratch, "pass-")), target);
  await mkdir(path.dirname(stage), { recursive: true });
  await writeFile(stage, text);
  const { status, stdout } = await run(command, [...args, stage]);
  if (status === null || !accepted.includes(status)) {
    throw new Error(`${command} ${args.join(" ")} ended with ${String(status)} over ${target}`);
  }

  return { stdout, text: await readFile(stage, "utf-8") };
};

/**
 * What oxlint's JSON report says of a run that the lint pass reads: how many files it linted. A run
 * that finds no file prints a line before its report, so its output is no report.
 */
const decodeLintReport = Schema.decodeUnknownResult(
  Schema.fromJsonString(Schema.Struct({ number_of_files: Schema.Number })),
);

/**
 * The tools a generator of `target` is handed, each pass over its own stage file in `scratch`.
 *
 * @param scratch The run's scratch directory.
 * @param target The target's path from the ledger package.
 * @returns The tools.
 */
export const toolsFor = (scratch: string, target: string): GeneratorTools => ({
  /**
   * Oxfmt ends with 2 where its config's ignore patterns leave it no file, which the pass refuses.
   */
  format: async (text) => {
    const formatted = await pass(
      scratch,
      target,
      text,
      "oxfmt",
      ["--config", ".oxfmtrc.json"],
      [0],
    );

    return formatted.text;
  },
  /**
   * Oxlint ends with 1 when findings remain after its fixes, which a generator leaves as they are,
   * and with 1 too when it lints no file, where qti-pie's config ignores the stage, so none of the
   * fixes the target is held to applied and every stage after it reads text the lint never
   * settled. Its JSON report tells the two apart, and a pass that linted no file is refused.
   */
  lintFix: async (text) => {
    const linted = await pass(
      scratch,
      target,
      text,
      "oxlint",
      ["--disable-nested-config", "--fix", "--fix-suggestions", "--format", "json"],
      [0, 1],
    );
    const report = decodeLintReport(linted.stdout);
    if (Result.isFailure(report) || report.success.number_of_files !== 1) {
      throw new Error(
        `oxlint linted no file over ${target}'s stage, printing ${JSON.stringify(linted.stdout.trim())}: qti-pie's config ignores the stage, so none of the fixes the target is held to applied`,
      );
    }

    return linted.text;
  },
});

/**
 * The level's program, `#tools/gen/level.ts`: the generators the Ledger level decides, in a
 * process of its own, so the runner's graph never holds the level.
 */
const levelProgram = path.join(ledgerDirectory, "tools", "gen", "level.ts");

/**
 * What the level's program prints: each target's text, by target, as JSON.
 */
const decodeLevelTexts = Schema.decodeUnknownSync(
  Schema.fromJsonString(Schema.Record(Schema.String, Schema.String)),
);

/**
 * The texts of the level's targets before the formatter, as the level's program prints them in
 * one run of its own process, under the runner's Node and its flags.
 *
 * @param targets The level's targets the run writes.
 * @returns Each one's text, by target.
 */
export const levelTextsOf = async (
  targets: readonly string[],
): Promise<ReadonlyMap<string, string>> => {
  const { status, stdout } = await run(process.execPath, [
    ...process.execArgv,
    levelProgram,
    ...targets,
  ]);
  if (status !== 0) {
    throw new Error(`The level's program ended with ${String(status)} over ${targets.join(", ")}.`);
  }

  return new Map(Object.entries(decodeLevelTexts(stdout)));
};

/**
 * Makes the run's scratch directory in the ledger package's git-ignored `work/`, removed when
 * the process exits, however it exits.
 *
 * @returns The directory.
 */
export const scratchDirectory = async (): Promise<string> => {
  const work = path.join(ledgerDirectory, "work");
  await mkdir(work, { recursive: true });
  const scratch = await mkdtemp(path.join(work, "gen-"));
  process.once("exit", () => {
    rmSync(scratch, { force: true, recursive: true });
  });

  return scratch;
};
