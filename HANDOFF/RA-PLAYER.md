# HANDOFF: lane RA-PLAYER (qti-pie side)

Handed off 2026-12-06 when the build machine was retired. This file covers only the qti-pie part of the lane's work.
The downstream player's part is in that repository's own `HANDOFF/RA-PLAYER.md`.

## Done (landed on qti-pie main)

Nothing from this lane is landed on qti-pie main yet. The PCI frame car below is the lane's one open qti-pie change.

## Open: the PCI frame car (change `rxoyyskr`)

- **Branch:** `wip/ra-player-pci` on origin, tip `c2e85605104c` (round 10), parent `19f8044e` (qti-pie main at the time).
- **Fingerprint:** `git diff 19f8044e c2e85605 | git patch-id --stable` = `7babb640…`.
- **Size:** 20 files, +7868 / −4298.
- **Subject:** `fix(plate)!: the PCI frame measures its body, out of the root's flow, holds the root at its content, and refuses nothing`.

### What it does

- Deletes plate's PCI frame refusal path entirely: the pin probes, the `pins` and `unpinned` failure causes, and their
  host and island arms.
- Lays the frame's body out of the root's flow as a shell around a flow-root wrapper that holds the PCI. One
  ResizeObserver watches both, and the root is held at the content's extent, so taps aimed at the root still land.
- Sets 57 named declarations `!important` through the CSSOM. Each has a removal proof: a seed page or unit test that
  fails without it. The table is in the commit message.
- Builds the hostile-page catalogue from Chrome's own CSS longhands, with explicit, reasoned exclusion and
  "held alone" lists. It runs as four shard files plus two support modules.
- Settles posts with one stated rule, the episode bound:
  - `episodePosts = 10`, derived as 2 + 3 + 3 + 2.
  - After a refused post, content at rest gets one more episode; a second refusal is final until the next external
    change.
  - The proof is in `episodePosts`' doc in `frame-boot.ts`.
- Hit-tests visibility on both axes. The boot's own writes are immune to transitions.

### State of its review when handed off

Each round gets three independent reviews: COLD (a fresh read), RED (adversarial, mutation and a Chrome harness) and
CLEANROOM (a fresh-tree build and the full checks).

- **Rounds 1–9:** each failed at least one review. Every finding is folded into round 10.
- **Round 10 COLD: FAIL** (fp 7babb640). One blocking finding, B1:
  - **Failure.** Content that keeps changing for seconds beside a `50vh` block is left short for good. Forty to sixty
    blocks appended 65 ms apart left 8 of 18 runs short by 538-2269 px, while base fit all 18. Over every 50vh page
    the candidate was short in 10/78 runs and base in 6/78. Pages without a viewport length went the other way:
    candidate 0/18 short, base 12/18 (up to 3852 px).
  - **Cause.** The rest that grants the second episode (`stilled`) waits for only one quiet rendering, so steady
    appends earn the grant too early and spend it. A mutant requiring twelve quiet renderings fits every failing page,
    still holds the Chrome test at 20 posts, and changes one exact count in the unit tests (RT1: 116 posts become 110).
  - **To close it:** make the rest longer than a post's round trip, and add a seed page (40 blocks 65 ms apart beside
    50vh) that must end fitting. Otherwise state the residue with its rate and pin it with a test.
  - **Coverage gaps:** removing `waited`'s lift of a final refusal passes every test.
- **Round 10 CLEANROOM: PASS** (same fp). Fresh tree:
  - Static checks: oxfmt, oxlint and typecheck pass; so do the ratchets against 19f8044e.
  - Tests: plate 9572/9572; specimen frame-parent 7/7 and frame-watch 6/6; all four catalogue shards; all alpha suites.
  - Failures: tools fails only reading-citations, which fails on base too. The candidate's gate fails only the base's
    known failures.
- **Round 10 RED: PASS** (same fp): no undocumented regression against base or round 9. In headless Chrome:
  - The zoom matrix fit all 1984/1984 cells. The root repro fit 324/324, against round 9's 16 stuck short. The
    extension repro fit 109/109 (base 81). Twelve late answers fit 36/36 (base 26).
  - RED's staggered pages were round 9's B1 (28/28). They are not the denser pages of COLD's round-10 B1.
  - Mutants that survived, so tests are missing:
    - R3, R4: how `waited` clears a refusal. R3 is visible in Chrome: one cell ends at 114 for 2095.
    - R9: `rescaled` keeps the refusal.
    - E9, E11: carried over from earlier rounds.
    - Q7, Q9: the test checker's own limits.
  - Not blocking (F16): a box toggled under a pixel every frame leaves staggered content short in 14 of 24 cells, as
    round 9 did. Base fits none of them.
- **Net: 2 PASS, 1 FAIL, so it did not land.** Round 11 must fix COLD's B1 and add tests for the R3/R4/R9 survivors.
- **Round 9 (52f5eeb5), for history:**
  - Passing: the zoom matrix, 1984/1984 cells presented and fitted; the extension repro, 109/109; the root repro,
    324/324 presented.
  - Failing: COLD failed it because the episode bound cut fits short for content built in steps. RED failed it because
    the root repro ended short in 24 of 648 cells. Round 10 fixes both (rest grant; look() change).
- **Documented regressions against base** (each named in the commit message):
  - content put in the root outside the body;
  - a media query keyed to the frame's own posted height;
  - a root top margin at least the viewport's height.

### Gate

- qti-pie main has been red since 2026-12-01 on failures this car does not touch: afa-pnp consumers typecheck (3),
  tools reading-citations (1), ledger (13), specimen read-aloud-placement (2).
- So it lands on a **differential** gate, not a green one. Gate base and tip with the same seed, and compare the
  failing tests per phase by test id: zero new.
- Round 10's differential gate (gate fcc59b6e, `TEST_SEED=2219874524` on both) found zero new failures: tip and base fail
  the same test names. Plate has 9572 tests against base's 9574 (frame-boot 90 vs 92). Specimen passes 408/413 against
  base's 407/412; the four new catalogue shards pass.

### Next commands, in order

1. Rebase onto current main if main moved: `jj rebase -r rxoyyskr -d main@origin`. Resolve, then run plate's frame tests
   and specimen's frame suites.
2. Differential gate: run the repo's gate on base and tip with the same `TEST_SEED`, compare failing test ids per phase,
   and require zero new.
3. Fix COLD's B1 (above) as round 11, then run the three reviews again on the final commit:
   - fresh read (COLD);
   - adversarial: the zoom × DPR × page-zoom matrix on both host pages, OOPIF and in-process, plus both repros, the
     band, feedback and staggered pages, and mutants run in Chrome (RED);
   - fresh-tree full checks, including all six alpha suites and the four catalogue shards (CLEANROOM).
4. Land on main, then bump every consumer in the same train (the downstream player's vendor pin and metis's
   `packages/qti-pie`).

### The alternative that was measured and rejected

"base-norefuse" keeps base's pins, probes and measurement and deletes only the refusal path (net −59 lines). It fits
the whole zoom matrix, so every refusal base made there was a false alarm. But wherever a page or extension really
does override the root's height, the frame is silently clipped instead of refused:

- the extension repro fits 81 of 109;
- the root repro with `html{height:100%!important}` fits 0 of 108.

A silent clip is worse than a refusal, so the lane continued the full redesign. Note the lead's reasoning in the
ruling below: production never showed the extension case, and every production refusal was the probe misfiring under
zoom. Both designs fix every production refusal. The redesign's extra size buys the hostile-override cases.

### Rulings this relies on (quoted)

- **Lead, 2026-12-03 18:4xZ, relaying Bjorn:**
  - "SUPERSEDES my 18:3xZ order. Bjorn: question every requirement, delete before you patch."
  - "1. DELETE the refusal path entirely … Delete the pins too, unless a pin is needed for the PCI to lay out at all;
    justify any survivor in one line."
  - "2. Size the frame from what actually paints: one measured wrapper around the PCI's content … so no root or body
    declaration can change the posted height. Nothing is checked and nothing is refused."
  - "Then: qti-pie plate as the one source, [the downstream player] vendor plus the metis consumer in the same train …
    Proof: the zoom by DPR matrix shows the question presented and fully visible (posted height >= content) at every
    step; the … repro presents; the suites are green."
- **Lead, 2026-12-05 ~17:1xZ:** "Land it on a DIFFERENTIAL gate … base vs tip with the same seed, zero new failures in
  every phase, base failures listed. Then the … vendor bump and the metis consumer in the same train. It's the
  weekend, so ship as soon as it's green, with no window."
- **Lead, 2026-12-06 04:1xZ (wrap-up):** unlanded code goes to origin as `wip/<lane>-<topic>`; this handoff lands on
  main.

### Follow-ups for others (not in this car)

- A shared resolved-URL comparison for the player's composite cards beside the body flow ("besideFlow"), used by both
  the player and the played-parts check.
- The floor scans cannot see CSS the boot sets through `setProperty`, so `overscroll-behavior-x` is now invisible to
  them.
