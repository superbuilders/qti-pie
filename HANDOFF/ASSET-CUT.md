# ASSET-CUT handoff (qti-pie)

Lane ASSET-CUT, 2026-12-08: plan 1 of `asset-indirection-audit-2026-12-08.md` (the asset-addressing hard cut), on
Bjorn's word relayed by the coordinator while he was away ("decide autonomously"). This file covers the qti-pie car.
The metis car (the bump and the deletions) is in metis's `HANDOFF/ASSET-CUT.md`; the rulings are metis's
`docs/cutover/plan/14-rulings.md` entry ASSET-CUT. Nothing was deployed: production waits for Bjorn's own word.

## Done: the qti-pie car (one change, two commits)

`feat(ledger)!: a said sentence is published with its document and read with it; plate's host plays a recording by its digest`

The change is two commits with the same edits:

- **The pin car** sits on main 16fa42ac, the last main before 162f39f3 and edf11bc7. metis vendors it, as branch
  `pin/<the commit's full 40-hex sha>` on origin, after form-kit's `pin/9b1bede7`. Lane ASSET-CUT pushed the branch,
  with the qti-pie session's agreement. It never lands on main.
- **The main car**, this tree, is jj change `tpyorkrn`, with the same subject, on main f4fec908 when it was handed
  over. The qti-pie session lands it on main. The pin car it copies is `ad013c6aa6ae7cf3adb2b69ea22f959d36a88535`.

Why two: main moved the catalog to `>=` ranges at edf11bc7, and a consumer's catalog agreement compares entries
literally (main's README since 7e21ca8a). So metis can't vendor a qti-pie past edf11bc7 until the one-move catalog
bump across every consumer, which is not this lane's.

The pin's end: the joint catalog bump (REPIN's and MONO's) moves metis to qti-pie main again. metis's
`HANDOFF/ASSET-CUT.md` names the pin's sha.

- The bump's qti-pie must hold the landed main car: `git -C vendor/qti-pie merge-base --is-ancestor <the main car's
  landed sha> HEAD` exits 0 in metis before it commits.
- It takes all of main since 16fa42ac, afa-pnp's `Supports` refactors among them. Plate's speech reading did not
  change there: `speech/read.ts` changed only `groups["ordinal"]` to `groups.ordinal`, so no said key moves.
- edullm's qti-pie bump is its own; edullm never vendors the pin.
- Nothing is stacked on the pin. A second qti-pie change metis needs waits for the bump.
- Then the pin branch is deleted (`git push origin --delete pin/<sha>`) or kept as an archive tag, so that metis's past
  gitlinks stay fetchable. Which one is open with Bjorn (Neon F9.4).

- **`@qti-pie/ledger/speech.ts`** (new), the `QtiSpeech` level over `Qti`:
  - `SaidSentence(package, path, key)` is one row per said sentence of an item, stimulus or test. `key` is the
    SHA-256 of plate's script (`speechKey`). The row is written by the publication in the package's own ChangeSet.
  - `SpeechRecording(key, recording)` maps a sentence's key to the recording's digest. qti-pie declares it; only the
    downstream speech graph writes it (`speechWrites`).
  - `SpeechRefused{package, path, refusals[{law, path, why}]}` is a document plate's read-aloud refuses: its QC
    level, or a said part that reads to no script (`sayable`). The document is still published, with no
    `SaidSentence` rows.
  - Also exported: `keyDigestOf` and `saidSentenceRowsOf`.
- **Publication:** `publishInputOf`, the input of the publisher's `publish` (LEDGER-PUBLISH's `PublisherApp`, the one
  door), inserts `SaidSentence` beside `CompileVerdict`, and returns `readAloudRefused` (`SpeechRefused[]`) beside
  it. The publisher's role holds `SaidSentence` and inserts it. It does not refuse the package. See "Rulings" below
  for why.
- **Served reads:** `saidOf(document)` joins `SaidSentence` with `SpeechRecording`. `DocumentRead.said` carries each
  recorded sentence's `{key, recording}` with the document. One read serves the item's markup, its files and its
  recordings.
- **`registryOf`** takes `typeof QtiSpeech`, so a consumer's level must extend it.
- **plate:**
  - `HostFacts.speech` is a `ReadonlyMap<SpeechKey, string>` of recording URLs, no longer a per-key function.
  - `Host` is exactly `{ mediaUrlOf, pciFrame }`.
  - A sentence absent from the map draws no read-aloud control.
- **Tests:**
  - `packages/ledger/src/speech-served.db.test.ts` (plan T2): an image, a stimulus, one recorded and one unrecorded
    sentence; every asset address is `mediaUrlOf(sha256(bytes))`; the map holds exactly the recorded key; a re-voice
    is read at the next open.
  - The specimen read-aloud scenes and their tests build the map (`specimen/src/ui/speech-facts.ts`).

## Rulings (plan §5 defaults, Bjorn away; full text in metis 14-rulings ASSET-CUT)

1. A sentence with no recording draws no control tonight. A publish law that requires one comes later.
2. A re-voice is heard at the next item open.
3. `RecordingVoice(recording, model, voice)` is immutable and lives on the downstream side. metis's `Spoken` level
   holds the law that every `SpeechRecording`'s recording is a `RecordingVoice`'s.
4. The voicing request at admission comes at the next deploy. It needs den's speech flow in metis's admission CLI,
   and production holds no content until metis's reinstall. Until then metis's hand-posted batch is the one path.
5. PCI is deferred to the next car.
6. `audit-log-extract/` stays in the media bucket.
7. Legacy copies: settled by metis's STACK-14. Legacy student data is reached by role or a presigned link, and
   nothing is copied into `media/*`.
8. edullm makes its own cut (plan §4.3). **Not done in this car: edullm is untouched.**
9. The instruction audio is admitted as `media/<sha256>` at metis's next deploy. App chrome's pictures become
   build-hashed static imports later.
10. The media host stays CloudFront's default name.
11. `SaidSentence` stays insert-only. When a bump changes plate's speech reading, a package's said sentences are
    re-derived by re-admitting it.

**Deviation from plan §4.2 item 3 (publication refuses a document the QC refuses):** not taken. 14 of metis's 15
fixture packages hold documents the QC refuses (326 `english`: no `xml:lang` reaches a said part; 10 `dialect`;
13 `sayable`). So a refused document is published unsaid and named in `readAloudRefused`. Making it refuse waits
until the content states its language.

## Gate (this tree, the main car on main f4fec908, TEST_SEED=2219874524)

- Typecheck, oxlint, fixtures oxlint and oxfmt pass.
- Suites, each whole under one of qti-pie's suite slots, on this tree: plate 9569/9582, ledger 47/47 (main 46/46;
  this tree adds `speech-served.db.test.ts`), tools 50/51. specimen 371/388 (25 skip) ran on it on main 6bc153be;
  main's move to f4fec908 changed no file of plate or specimen (in ledger, `served-item.ts`'s record of an item's
  start and `grading/sitting-input.ts`; else processing, pantry, processing-oracle and the build's dependencies).
- pantry and processing-oracle load plate's `speech/key.ts`, `speech/voiced.ts` and `pci/host.ts` transitively;
  checks loads none of the changed modules. pantry's, checks', processing-oracle's and the rest of the trunk's suites
  (crust, processing, afa-pnp, plan-budget) run on this tree after these; the follow-up car's entry in this file
  records them.
- Every red is main's own or this machine's:
  - plate 13, this machine's: `feedback.test.ts` 11 need `~/.cache/qti-pie/grading-golden/.../corpus.jsonl`, and
    `read.golden` 2 need the read-aloud golden's `SHA256SUMS`. Neither cache is on this machine.
  - specimen 17, the set main shows here (main 370/412; this tree adds one test, green). 15 and the Hotspot and
    Position Object setups need the same `corpus.jsonl`, the 3 upstream `@ui-sdk/react` I2 expected failures
    among them. RP1/RP3 2 are main's own (RA-QC fixture), with main's message: +0 controls where 1 and 30 stand.
  - tools 1, main's own: `reading-citations` flags the readings `HANDOFF/ISEE-PARTS.md` cites by number, as on
    main.

## Left

1. edullm's own cut (plan §4.3), behind this car: edullm's player hosts must build the `speech` map and read `said`.
2. Plan 2: Timeback Decision 16, the 7-day grant (Decision 15), embedded pages (Decision 17).
3. A publish law that a said sentence has a recording (ruling 1), and the QC refusal at publication once the content
   states its language (above).
4. PCI addressing (ruling 5).
5. The pin's end once metis vendors qti-pie from main again: delete the branch or keep an archive tag (above).
