/**
 * Admission's measured budgets, each held by a test, so the admission pool
 * (`#pantry/import/pool.ts`) sizes itself from measures, never from a number chosen for it: the CPU
 * time admission may spend per 5 KB of XML (`admit.budget.test.ts`), the heap an admission holds
 * per byte of XML (`admission.db.test.ts`), and an admission worker's own heap and the CPU time its
 * first admission takes (`pool.test.ts`).
 *
 * @module
 */

/**
 * The most CPU time admission may spend per 5 KB of XML, in milliseconds: the steady state measured
 * on the 1EdTech corpus and the fixture specs, 2.09 ms as a mean of 3 rounds (lane T-ADMIT,
 * 2026-12-11; the corpus's documents are smaller than TimeBack's, so each document's fixed costs
 * weigh more per 5 KB than the 1.0 ms TimeBack's measure reads), with a fifth of headroom. The
 * least of 7 rounds per package measured 1.65 ms over 163 packages at a load average of 580 on the
 * 64 cores of metis-box (2026-12-11), where the mean of 3 rounds read 2.73 to 2.92 ms. The target
 * is 0.5 ms (`admit.budget.test.ts`, which holds this ratchet).
 */
export const admissionMsPer5KB = 2.5;

/**
 * The most CPU time one admission of one item or one stimulus may spend, as Timeback's publish
 * admits each document it is sent (`admitEntries`, then `admitPackage`), in milliseconds: the mean
 * of each document's least of 7 calls over the 228 documents of the 1EdTech corpus that admit alone
 * (`admit.budget.test.ts`, which holds this ratchet). The bound is about 0.3 ms: reading a 4 KB
 * document at crust's 9 to 10 µs per KB twice (the source, then its canonical text), and a few
 * linear passes at native speed, encoding, hashing and NFC at about 1 µs per KB each. Measured on
 * metis-box at a load average of 190 on its 64 cores (lane ADMIT-PERF, 2026-12-12): 1.466 ms
 * before its cut (faef8226), 1.164 to 1.175 ms after; the ratchet is that with a fifth of
 * headroom, which the code before the cut fails. The gap above the bound is the open part of
 * ADMIT-PERF's scope: the source and its canonical text are each read and walked whole (read,
 * canonical form, read again, shred, plate's disclosure law, the judge and extraction).
 */
export const admissionCallMs = 1.4;

/**
 * The most heap an admission holds for each byte of its package's XML files, a package's whole
 * read, shredded and built into its rows for its one transaction: the budget `admission.db.test.ts`
 * holds the importer to, by admitting packages at full width in a process whose heap is too small
 * to hold them all at once. Measured on metis-box (2026-12-10, lane ADMIT-STREAM): 32 forms of 32
 * documents each, 160 to 220 KB of XML, in flight at once held at most 780 MiB of live heap
 * (collected every quarter second), about 22 MiB a form, 115 bytes for each byte of XML; the budget
 * is that with an eighth again its margin.
 */
export const heapPerXmlByte = 128;

/**
 * The heap one admission worker holds of its process's one pointer-compression cage before any
 * document: its isolate's committed heap (`total_heap_size`) once it has loaded admission's modules
 * and admitted a few small documents. Every isolate of a Node process shares that cage (this Node
 * is built with a shared pointer-compression cage, 4 GB of heap for the whole process), so each
 * worker the pool starts spends this much of it. Measured on metis-box (2026-12-11, lane POOL-FIX):
 * 130.5 to 141 MB committed (82 to 96 MB used) for 4 to 16 workers warmed alike; the budget is 141
 * MB with an eighth again its margin, held by `pool.test.ts`.
 */
export const workerHeapBytes = 160 * 1024 * 1024;

/**
 * The CPU time, in milliseconds, a fresh admission worker spends from its start to its first
 * answer: loading admission's modules and admitting one small document cold. Measured on metis-box
 * (2026-12-11, lane POOL-FIX): 1,149 ms for a worker started alone, at most 1,292 ms with four more
 * documents admitted, for workers started eight at once; the budget is 1,292 ms with an eighth
 * again its margin, rounded up, held by `pool.test.ts` on the worker thread's own CPU time
 * (`Worker.cpuUsage`), which the host's load does not move.
 */
export const workerColdStartCpuMs = 1500;
