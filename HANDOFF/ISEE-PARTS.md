# ISEE-PARTS handoff (qti-pie)

Lane ISEE-PARTS, under ISEE-BUILD, 2026-12-01 to 2026-12-06. This file covers the lane's qti-pie work. The metis
side (the one-car repin onto this work) is in metis's `HANDOFF/ISEE-PARTS.md`.

## Done: landed on qti-pie main

| Commit             | What it made true                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 78fc0421           | A member of a simultaneous part shows the candidate nothing of its results (feedback, marks, verdict, solution) until the sitting's last part ends; individual parts and item stages keep item-session control. `solutionOf`/`correctOf` exist only where the review shows the solution. Reading `results-after-the-test`.                                                                    |
| 8624c5dc           | Test and test-part `qti-rubric-block`s are delivered; `openTestRubrics` serves plate's `<Rubric>` props per structure of the accepted test's own walk. A section's rubric and any `qti-printed-variable` in a test stay refused. Reading `test-rubric-on-entry`.                                                                                                                              |
| 9cd1eb3b           | Part clocks and max-time: each part's clock is its on-screen time, stored and held equal to its definition by law; `PartBudget`/`PartUnlimited` at the take; run-out derived at read; saves and presentations are presence; `endPart`/`endPartGraded` take `by`. Readings `part-time-on-screen`, `root-limit-multi-part`, `applied-limit-at-take`, `end-by-time-derived` and `max-time-zero`. |
| 03370821           | min-time is the candidate's floor (law "Ended past its minimum"); never scaled by extra time; min > max refused; `partClockOf` gives `minimum` and `unlockAt`. Reading `min-time-floor`.                                                                                                                                                                                                      |
| accf2953           | The 12 `results.db` reds 9cd1eb3b/03370821 landed with (their DB tests ran first under a later lift of the PG order), and media-served's, fixed by construction.                                                                                                                                                                                                                              |
| e03d9abd           | A file database copy is dropped closed (connections off, lane backends ended, plain DROP), never `WITH (FORCE)`.                                                                                                                                                                                                                                                                              |
| efa7bf35, 787e18cb | grizzle 7dcc03d7 -> dcde2643 (learned-child borrow fixed: finding D); the drop witness holds its autovacuum worker by an advisory lock.                                                                                                                                                                                                                                                       |
| 0a2fbdc5, 19f8044e | grizzle dcde2643 -> 7ce38a1d: findings A, B, C, E fixed in grizzle; their witnesses are strict tests (A: no surplus window reads; B: the clock head is back in the budgets and all 12 clock guards are advised; C: the beacon is measured through grizzle's own explain).                                                                                                                     |

Every car had COLD + RED review (verdicts under `~/.cache/metis/ISEE/build/review/` on the old machine, named
`*-ISEE-PARTS-*`); each landed only on all-PASS and a green gate on its exact tree, PG suites included.

## Left, in order

1. **Repin qti-pie's grizzle past 7ce38a1d** when someone next moves it (grizzle main was at 4164f3eb at handoff:
   fb78101b, 955d50ea, 2693ce75, 4164f3eb). Expected, harmless diffs grizzle announced: 2e7857ff (a query-bound
   relation parameter evaluated once: 16 ledger served members gain a binding-fill statement), 9a880b9b (an
   existence test's held CTEs no longer re-run per row; new index `ItemSession(child, path, stage)`).
2. **Main's own reds, not this lane's**, still red at handoff: tools reading-citations 1/51 (plate `said.ts`), specimen
   RP1/RP3 2/412 (RA-QC fixture).
3. **S-06 carried time** (metis side) needs Bjorn's ruling. If he rules option (a), qti-pie gains one stated fact,
   a part's carried time from another delivery (in microseconds, at the take), and the clock's definition becomes
   carried + on-screen. See metis's handoff.

Next command (repin, from a qti-pie checkout on main):

```sh
pnpm types --filter './packages/qti-pie/**'   # in edullm, or: pnpm trunk at qti-pie's root, PG env set per AGENTS.md
```

## Reasoning a newcomer needs

- The part clock counts **on-screen time**: windows of presence signs (beacon, save, presentation) within a 3 s grace,
  cut to the part's span. A sign more than 3 s after the last credits nothing, so a client that only saves more than
  3 s apart never runs out (reading `part-time-on-screen` states it; decision (B) below).
- The open part's counted time is **stored** (`PartClock`, `PartStretch`, `PresenceLatest`, numbered windows) and
  held equal to its definition (`OnScreenTime`) by laws of keyed probes, so `partClockOf` is O(log n) per part, held
  by budget tests that count every read a write runs, COMMIT-time law checks and the clocked head included.
- grizzle findings A-E were grizzle defects, fixed upstream; qti-pie carried no workaround, only exact witnesses.

## Rulings relied on (quoted)

- Bjorn D3 (2026-12-01): "on-screen time for every timed test; a hidden tab counts as away."
- Bjorn D4 = A (2026-12-01 04:10Z): "While a part's counted time is below its qti-time-limits min-time, the candidate
  cannot end the part themselves; max-time expiry or staff still end it. Extra time scales max-time only."
- Standing law (Bjorn 2026-12-01 04:10Z): "strict QTI 3.0.1 and strict 1EdTech compliance ... win over every
  stakeholder requirement ... Never invent fields, flags or extensions."
- ISEE-BUILD (2026-12-01): "ONLY members of SIMULTANEOUS parts are withheld until the sitting's last part ends;
  individual-mode members keep their item-session-control behaviour (IM Table 5.159.5)."
- ISEE-BUILD (2026-12-01): "partClockOf is read every second, so the open part's counted time is a STORED derived
  fact extended in the beacon's one keyed put, held equal by law; O(log n) per read, budget-tested."
- ISEE-BUILD 11:32Z (2026-12-04): "A save or a presentation is itself presence evidence: it opens or extends a window
  exactly as a beacon does."
- ISEE-BUILD 19:50Z (2026-12-04): "add NO qti-pie or metis change that only dodges the borrow check."
- main 15:30Z (2026-12-01, Bjorn): "THE PG BAN IS LIFTED ... EVERY codebase must be all green, with every test
  passing: metis, the AlphaTest backend, player and admin, qti-pie, edullm."
- Open decisions for Bjorn: (A) a save or answer overlapping a beacon (moot under grizzle's READ COMMITTED borrow:
  a racing close is refused by law and admitted when resent); (B) the 3 s grace above.
