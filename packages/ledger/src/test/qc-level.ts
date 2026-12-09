/**
 * A host that holds read-aloud's QC level, over the result composition's delivery level
 * (`#ledger/test/result-level.ts` ResultLevel), as metis's own level states it: one level whose one
 * law is that every spoken document a package publishes is one plate's read-aloud accepted, so a
 * package with a document read-aloud refuses is refused at its publish's commit, and a package with
 * none publishes. `grizzle.qc.config.ts` installs it in a run's own database on the shared test
 * cluster beside the result composition's, and nothing else does: the result composition holds no
 * such law, as the ledger refuses no package on read-aloud, so its suites publish what QC refuses.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { SaidDocument, SpokenDocument } from "#ledger/speech.ts";
import { ResultLevel } from "#ledger/test/result-level.ts";

/**
 * The host's law, as metis copies it (`#ledger/publication.ts`): every spoken document of every
 * published package is a document read-aloud accepted.
 */
export const readAloudAtPublication = g.law(
  {
    name: "Read aloud at publication",
    source:
      "metis's publish law: a package is published only where plate's read-aloud accepts every item, stimulus and test of it (src/speech.ts SpokenDocument, SaidDocument)",
  },
  g.contained(g.on(SpokenDocument, "package", "path"), g.on(SaidDocument, "package", "path")),
);

/**
 * The host's level over the delivery level: every spoken document, the side of its law its own,
 * and the law.
 */
export const ReadAloudHost = g.schema.extend(
  [ResultLevel],
  "ReadAloudHost",
  [SpokenDocument],
  [readAloudAtPublication],
);
