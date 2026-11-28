/**
 * What the runner (`#tools/gen/main.ts`) hands a generator: qti-pie's formatter and linter, each
 * one pass over a stage file where qti-pie's configs apply as they do to the target itself.
 */
export interface GeneratorTools {
  /**
   * One pass of qti-pie's oxfmt (`.oxfmtrc.json`) over the text, as the target's file.
   */
  readonly format: (text: string) => Promise<string>;
  /**
   * One pass of qti-pie's oxlint (`oxlint.config.ts`) over the text, as the target's file, with
   * its fixes and suggestions applied: what it only reports is left as it is.
   */
  readonly lintFix: (text: string) => Promise<string>;
}

/**
 * A generated file of the ledger package: its path from the package's directory, the files its
 * generator reads, and how its whole text is made, which the runner writes there or compares with
 * what is there: by `generate`, in the runner's own process, or, for a target the Ledger level's
 * relations decide, by the level's program (`#tools/gen/level.ts`), a process of its own whose
 * static graph holds the level, so the runner's graph never does and a run that names no such
 * target never loads it. The runner runs the level's program once a run, for every such target it
 * writes, and formats what it prints.
 *
 * The runner orders the generators by `reads`: a generator that reads another's target runs once
 * that target is written in the same run, and the rest run at once; the level's program runs once
 * every target any of its generators reads is written. A generator reads what it depends on when it
 * runs, through the file system or in the level's program, never through a static import of a
 * generated file into the runner, which loads before the first generator runs.
 */
export type Generator = Readonly<{
  /**
   * The files the generator reads, each a path from the ledger package's directory as `target`
   * is; a path that ends in "/" names a directory and every file under it.
   */
  reads: readonly string[];
  target: string;
}> &
  (
    | Readonly<{ kind: "process"; generate: (tools: GeneratorTools) => Promise<string> }>
    | Readonly<{ kind: "level" }>
  );
