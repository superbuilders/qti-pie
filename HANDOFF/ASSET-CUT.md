# ASSET-CUT handoff (qti-pie)

Lane ASSET-CUT, 2026-12-08: plan 1 of `asset-indirection-audit-2026-12-08.md` (the asset-addressing hard cut), on
Bjorn's word relayed by the coordinator while he was away ("decide autonomously"). This file covers the qti-pie car.
The metis car (metis's relations and the deletions) is in metis's `HANDOFF/ASSET-CUT.md`; the rulings are metis's
`docs/cutover/plan/14-rulings.md` entry ASSET-CUT. Nothing was deployed: production waits for Bjorn's own word.

## Done: the qti-pie car (one change, two commits)

`feat(ledger)!: a said sentence is published with its document and read with it; plate's host plays a recording by its digest`

The change was made as two commits with the same edits. metis takes the main car:

- **The main car** is jj change `tpyorkrn`, with the same subject, commit 62b18145 on main 1f571eb5 (train 1 and
  LEDGER-PUBLISH under it) when it was handed over. The qti-pie session lands it in the repin commit's train, and the
  follow-up car (below) on it. metis vendors the repin commit, the one that moves the catalog's four strings and
  repins grizzle, through metis's PIPE-1208 car. So that commit must hold the landed main car, and the follow-up car
  if it is green before the repin is cut: `git -C vendor/qti-pie merge-base --is-ancestor <the landed sha> HEAD`
  exits 0 in metis.
- **The pin car**, `ad013c6aa6ae7cf3adb2b69ea22f959d36a88535` on main 16fa42ac, is dropped. It was made because main
  moved the catalog to `>=` ranges at edf11bc7, and a consumer's catalog agreement compares entries literally (main's
  README since 7e21ca8a), so metis could not vendor a qti-pie past edf11bc7 before the repin. Once the main car rode
  the repin commit (metis's coordinator, 9 Dec), no metis car vendored the pin. Its branch
  `pin/ad013c6aa6ae7cf3adb2b69ea22f959d36a88535` was deleted from origin on 9 Dec, when no metis commit, remote
  branch, edullm pin or qti-pie commit named it, so no gitlink is orphaned (Neon F9.4, closed by it).
- Plate's speech reading did not change from 16fa42ac to 1f571eb5: `speech/read.ts` changed only `groups["ordinal"]`
  to `groups.ordinal`, and `read.test.ts` one example's number (train 1), so no said key moves. LEDGER-PUBLISH
  touched no file of plate. edullm's qti-pie bump is its own.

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

## Gate (the main car, on main f4fec908, TEST_SEED=2219874524)

Both cars together on main 1f571eb5 are gate12, under "The follow-up car" below. This section is the main car's own
gate, before train 1 and LEDGER-PUBLISH.

- Typecheck, oxlint, fixtures oxlint and oxfmt pass.
- Suites, each whole under one of qti-pie's suite slots, on the main car: plate 9569/9582, ledger 47/47 (main 46/46;
  the car adds `speech-served.db.test.ts`), tools 50/51. specimen 371/388 (25 skip) ran on it on main 6bc153be;
  main's move to f4fec908 changed no file of plate or specimen (in ledger, `served-item.ts`'s record of an item's
  start and `grading/sitting-input.ts`; else processing, pantry, processing-oracle and the build's dependencies).
- pantry and processing-oracle load plate's `speech/key.ts`, `speech/voiced.ts` and `pci/host.ts` transitively;
  checks loads none of the changed modules. pantry's, checks', processing-oracle's and the rest of the trunk's suites
  (crust, processing, afa-pnp, plan-budget) ran on the main car after these: "The follow-up car" below records them.
- Every red is main's own or this machine's:
  - plate 13, this machine's: `feedback.test.ts` 11 need `~/.cache/qti-pie/grading-golden/.../corpus.jsonl`, and
    `read.golden` 2 need the read-aloud golden's `SHA256SUMS`. Neither cache is on this machine.
  - specimen 17, the set main shows here (main 370/412; the car adds one test, green). 15 and the Hotspot and
    Position Object setups need the same `corpus.jsonl`, the 3 upstream `@ui-sdk/react` I2 expected failures
    among them. RP1/RP3 2 are main's own (RA-QC fixture), with main's message: +0 controls where 1 and 30 stand.
  - tools 1, main's own: `reading-citations` flags the readings `HANDOFF/ISEE-PARTS.md` cites by number, as on
    main.

## The follow-up car (Neon round 5's proved fixes, on main only)

`fix(ledger,plate,specimen): an opening signs a recording's address once a key and only under read-aloud; a said key is read from its stored digest once`

jj change `xzlylopk`, on the main car. Neon round 5 proved these findings on the qti-pie car
(`~/Desktop/Blueprint-Builder/research/agent-raw/round5/ASSET-CUT-1208-4` and `-5`). They are a car of their own
because the main car was gating when they were made (a proved fix goes in a car of its own after the car at the head
or gating). metis takes them with the repin commit if this car is green before the repin is cut, else at the next
vendoring.

- **plate `speech/key.ts`:** `speechKeyOfDigest(digest)` is a stored 32-byte digest's `SpeechKey`, and `None` for any
  other length. It is the one conversion from a row's `g.Sha256` to plate's key. `speech.test.ts` reads every vector
  back through it and refuses 31 and 33 bytes.
  - Deviation from F4.3's disposition, which put `SpeechKey` on `DocumentRead.said` with the conversion in `saidOf`:
    grizzle's query builder has no row map (`query/build/query.ts`: rule, attach, named, bind, orderBy, take). So
    `said` stays the row as delivered, and `speechOf` converts it.
- **ledger `served-item.ts`:**
  - `speechOf` keys a `Map<SpeechKey, Sha256>` by `speechKeyOfDigest`, with no hex round trip, and hands it to plate's
    one builder of `HostFacts.speech`, `speechFactsOf` (below). That asks `mediaUrlOf` once for each recorded key,
    however many documents of the page say it (F4.4).
  - `answeringOf` builds the speech map only where the session reads aloud (its supports' `readAloud`), and
    `openTestRubrics` only where the test's settings read aloud. Elsewhere the map is empty (`unspoken`) and no
    recording's address is signed (F4.1).
- **plate `speech/facts.ts`:** `speechFactsOf(said, addressOf)` is the one builder of `HostFacts.speech`. ledger's
  `speechOf` and specimen's suites both call it, each with its own address function, so the host facts are built one
  way. It asks each key once, in the order first said, and gives no entry for a refused document or a key with no
  address. `speech.test.ts` holds that. It is the exports map's `./speech/facts`, so core's table of plate's modules
  (`src/test/modules.js`) is generated again (`pnpm run generate`).
- **specimen:** the read-aloud scenes call `speechFactsOf` with the addresses they hold, and `speechFacts` (every
  sentence recorded) is it with an address for every key. A sentence with no address is absent from the map, and the
  read-aloud scenes no longer fill in an `unsaid:` entry for it (F5b.1, F5b.6). RA9 leaves choice A
  unrecorded and asserts that the prompt stands before checking its control, so the namer is seen to skip an
  unrecorded sentence (F5b.4, F5b.8).
- **T2 (`speech-served.db.test.ts`):** the item also says the passage's first sentence, and a sentence that no document
  says is voiced. The test asserts each read's `said` exactly and that the shared key is addressed once. A session
  without read-aloud holds no address, over the same files (F4.7, and F4.8 in part).
- **Deferred,** each with its reason in its slice's `verdicts.md`:
  - F4.2: one read for every open.
  - F4.5: a media-digest brand.
  - The rest of F4.8: tests' rubrics, review and solution, a refused document, and `key.vectors.json` parity. These
    go to plan 2's T2 extension.
  - F5a.1, F5a.6 and F5a.8: plate API changes, kept out of the repin commit, whose API metis's cars build on.
    F5a.2 is plan 2's, with F4.5's brand. F5a.9 part 3 is pre-existing.
  - F5b.2, F5b.3, F5b.5 and F5b.7: the next specimen car.

### Gate (TEST_SEED=2219874524)

- **gate12, both cars on main 1f571eb5, after the rebase over LEDGER-PUBLISH** (this car's tree; each suite whole, one
  unit after another with MemoryMax=48G, once, as the coordinator asked): typecheck, oxlint, fixtures oxlint and oxfmt
  pass. ledger 52 of 52 tests (20 files): T2 publishes through the publisher's `publishedOf`, and LEDGER-PUBLISH's
  `publisher.db.test.ts` passes with the role holding `SaidSentence` (no UPDATE, DELETE or TRUNCATE). plate 9571 of
  9584: the main car's 13 reds, this machine's. specimen 373 of 415 (25 skipped; train 1 added two to `graded.test.ts`):
  the main car's 17 reds, this machine's. Logs: `~/.cache/qti-pie/ASSET-CUT-scratch/gate12/`.
- The main car's rest of the trunk (gate6, on the main car): pantry's `grizzle:check` passes, pantry's 749 tests pass
  (22 skipped), and checks 32/32, crust 24/24, processing 517/517 and plan-budget 10/10. processing-oracle fails 9 of
  11 and afa-pnp 1 of 59, each on this machine's inputs: the grading golden's and the processing oracle's recordings
  under `~/.cache/qti-pie` are missing, and the local implementation guide copy (`qti301/docs/impl.txt`) is d9349faa,
  not the pinned a6529af7. The car touches neither package.
- This car before the rebase (fix11, on main f4fec908, each suite whole, one unit after another with MemoryMax):
  typecheck, oxlint, fixtures oxlint and oxfmt pass. ledger 47 of 47 tests (17 files, T2 among them). plate 9571 of
  9584: the main car's 13 reds, this machine's (`read.golden` and `feedback.test.ts` need caches that are not here), and
  `speechFactsOf`'s laws pass. specimen 371 of 413 with 25 skipped: the main car's 17 reds, this machine's (the corpus's
  UI suites and the hydrated pages in Chrome), and `read-aloud.test.ts` passes 7 of 7. tools 50 of 51: main's own red
  (reading-citations on `HANDOFF/ISEE-PARTS.md`).

## Left

1. edullm's own cut (plan §4.3), behind this car: edullm's player hosts must build the `speech` map and read `said`.
2. Plan 2: Timeback Decision 16, the 7-day grant (Decision 15), embedded pages (Decision 17).
3. A publish law that a said sentence has a recording (ruling 1), and the QC refusal at publication once the content
   states its language (above).
4. PCI addressing (ruling 5).
5. The repin commit holds the main car, and this car if it is green in time: the `merge-base --is-ancestor` check
   above, in metis at PIPE-1208's car.
6. Neon round 5's deferred findings ("The follow-up car" above).
