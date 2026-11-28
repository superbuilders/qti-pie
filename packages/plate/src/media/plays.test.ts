/**
 * Media's plays (`step` beside this file), over every sequence of what a media element reports, up
 * to seven reports long, as the island hears them (a refused play followed, or not, by the pause
 * the island makes), under no `max-plays` and under `max-plays` 1, 2 and 3. QTI counts "the number
 * of times the media object was experienced" and forbids playing it "more than max-play times"
 * (information model 5.92 and 5.92.3); plate counts a play when a playback begun at rest first
 * sounds, or when the position comes back to the start while it sounds (spec readings
 * `media-play-counting` and `media-play-under-one-voice`). At every report of every sequence:
 *
 * - **never past the limit:** the count never passes `max-plays`;
 * - **only what sounded:** the count rises only by one, and only as the media sounds: at the first
 *   `playing` of a playback begun at rest, or at a return to the start while it plays;
 * - **a pause before the sound is no play:** a pause of a playback that has not sounded counts
 *   nothing and leaves the media at rest;
 * - **a resume spends nothing:** a playback paused and resumed is the same play, playing again at
 *   once, nothing counted and nothing refused;
 * - **a refusal only where a play would begin:** a play is refused only at the limit, and only as a
 *   playback begins at rest or the position returns to the start while it plays;
 * - **every sound is counted:** under the limit, a playback begun at rest that sounds is counted;
 * - **a failure ends at rest:** a media that cannot play is at rest, its count as it was.
 *
 * And the count, at the end of every sequence of up to six reports a media element can make (HTML's
 * media element: `play` only while paused, `playing` and `pause` only while not) under every limit,
 * is the count the two readings give it, counted by {@link playsRead} apart from the step, so
 * reading `media-play-under-one-voice`'s cases (a pause mid-play and a resume, a pause before the
 * sound, a second play at the limit, a loop's wrap, a playback that never sounds) are among them.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { boolean, element, int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter } from "effect";
import { step } from "#plate/media/plays.ts";
import type { Plays, Seen, Stepped } from "#plate/media/plays.ts";
import type { Limit } from "#plate/placement/limit.ts";
import { boxHolds } from "#plate/test/box.ts";

/**
 * What a media element reports, every one of them.
 */
const reports: readonly Seen[] = ["play", "playing", "pause", "ended", "failed", "rewound"];

/**
 * The limits the rules run under: none, and `max-plays` 1, 2 and 3.
 */
const limits: readonly [Limit, ...Limit[]] = [
  { kind: "none" },
  { kind: "at-most", n: 1 },
  { kind: "at-most", n: 2 },
  { kind: "at-most", n: 3 },
];

/**
 * Every sequence of `length` reports.
 *
 * @param length The sequence's length.
 * @returns The sequences.
 */
const sequencesOf = (length: number): readonly (readonly Seen[])[] =>
  length === 0
    ? [[]]
    : sequencesOf(length - 1).flatMap((rest) => reports.map((seen) => [...rest, seen]));

/**
 * The plays of a media the island has not heard play yet.
 */
const atRest: Plays = { count: 0, phase: "rest" };

/**
 * One step as the rules read it: the plays before the report and after, the report, what the step
 * asked of the island, and the limit.
 */
interface Moment {
  readonly after: Plays;
  readonly before: Plays;
  readonly does: Stepped["does"];
  readonly limit: Limit;
  readonly seen: Seen;
}

/**
 * Tell whether a report begins a new play: a playback begun at rest, or a return to the start while
 * the media plays.
 *
 * @param moment The step.
 * @returns Whether a play begins there.
 */
const begins = ({ before, seen }: Moment): boolean =>
  (seen === "play" && before.phase === "rest") ||
  (seen === "rewound" && before.phase === "playing");

/**
 * Tell whether the media sounds a play at a report: the first `playing` of a playback begun at
 * rest, or a return to the start while it plays, which sounds at once.
 *
 * @param moment The step.
 * @returns Whether a play sounds there.
 */
const sounds = ({ before, seen }: Moment): boolean =>
  (seen === "playing" && before.phase === "pending") ||
  (seen === "rewound" && before.phase === "playing");

/**
 * Tell whether the plays before a report have reached the limit.
 *
 * @param moment The step.
 * @returns Whether one more play would pass `max-plays`.
 */
const full = ({ before, limit }: Moment): boolean =>
  limit.kind === "at-most" && before.count >= limit.n;

/**
 * How much a report raised the count.
 *
 * @param moment The step.
 * @returns The rise.
 */
const rise = ({ after, before }: Moment): number => after.count - before.count;

/**
 * The rules, each by its name and what breaks it.
 */
const rules: readonly (readonly [name: string, broken: (moment: Moment) => boolean])[] = [
  ["past the limit", ({ after, limit }) => limit.kind === "at-most" && after.count > limit.n],
  [
    "counted what did not sound",
    (moment) => rise(moment) !== 0 && (rise(moment) !== 1 || !sounds(moment)),
  ],
  [
    "a pause before the sound was a play",
    (moment) =>
      moment.seen === "pause" &&
      moment.before.phase === "pending" &&
      (rise(moment) !== 0 || moment.after.phase !== "rest"),
  ],
  [
    "a resume spent a play",
    (moment) =>
      moment.before.phase === "paused" &&
      (moment.seen === "play" || moment.seen === "playing") &&
      (rise(moment) !== 0 ||
        moment.does !== "none" ||
        (moment.seen === "play" && moment.after.phase !== "playing")),
  ],
  [
    "refused where no play begins",
    (moment) => moment.does === "refuse" && (!begins(moment) || !full(moment)),
  ],
  [
    "no refusal at the limit",
    (moment) => begins(moment) && full(moment) && moment.does !== "refuse",
  ],
  [
    "a sound under the limit went uncounted",
    (moment) => sounds(moment) && !full(moment) && rise(moment) !== 1,
  ],
  ["a count that counts nothing", (moment) => moment.does === "count" && rise(moment) !== 1],
  [
    "a failure left the media short of rest",
    (moment) =>
      moment.seen === "failed" &&
      (moment.after.phase !== "rest" || rise(moment) !== 0 || moment.does !== "none"),
  ],
];

/**
 * Give what is wrong with one step, by the rules above.
 *
 * @param moment The step.
 * @returns The rules it broke.
 */
const brokenBy = (moment: Moment): readonly string[] =>
  rules.filter(([, broken]) => broken(moment)).map(([name]) => name);

/**
 * One report judged: what the step left, and the rules it broke.
 */
interface Judged {
  readonly faults: readonly string[];
  readonly stepped: Stepped;
}

/**
 * A sequence judged: the plays it leaves, and every rule broken on the way.
 */
interface Ran {
  readonly faults: readonly string[];
  readonly plays: Plays;
}

/**
 * Run one report through the step and judge it.
 *
 * @param plays The plays before it.
 * @param seen The report.
 * @param limit `max-plays`.
 * @returns What the step left, and the rules it broke.
 */
const judged = (plays: Plays, seen: Seen, limit: Limit): Judged => {
  const stepped = step(plays, seen, limit);

  return {
    faults: brokenBy({ after: stepped.plays, before: plays, does: stepped.does, limit, seen }),
    stepped,
  };
};

/**
 * Run a sequence of reports through the step as the island does, a refused play's own pause heard
 * after it, and give the plays it leaves and every rule it broke on the way.
 *
 * @param sequence The reports, in order.
 * @param limit `max-plays`.
 * @param pauses Whether the island's pause of a refused play is heard after it.
 * @returns The plays left, and the faults.
 */
const run = (sequence: readonly Seen[], limit: Limit, pauses: boolean): Ran => {
  const faults: string[] = [];
  let plays = atRest;

  for (const seen of sequence) {
    const { faults: found, stepped } = judged(plays, seen, limit);

    for (const fault of found) {
      faults.push(fault);
    }
    ({ plays } = stepped);

    if (stepped.does !== "refuse" || !pauses) {
      continue;
    }

    const paused = judged(plays, "pause", limit);

    for (const fault of paused.faults) {
      faults.push(fault);
    }
    ({ plays } = paused.stepped);
  }

  return { faults, plays };
};

/**
 * Name a limit.
 *
 * @param limit The limit.
 * @returns Its name.
 */
const limitName = (limit: Limit): string =>
  limit.kind === "none" ? "no limit" : `max-plays ${String(limit.n)}`;

/**
 * What a media element can report, by whether it is paused (HTML's `paused`): paused, a playback
 * begins (`play`), or the media ends, fails or comes back to its start; playing, it sounds, pauses,
 * ends, fails or comes back to its start.
 */
const madeWhile = {
  paused: ["play", "ended", "failed", "rewound"],
  playing: ["playing", "pause", "ended", "failed", "rewound"],
} as const;

/**
 * Tell whether a media element is paused after a report: a `play` unpauses it, a `pause` or an end
 * pauses it, and a failure or a return to the start changes neither.
 *
 * @param seen The report.
 * @param paused Whether it was paused before the report.
 * @returns Whether it is paused after it.
 */
const pausedAfter = (seen: Seen, paused: boolean): boolean => {
  if (seen === "play") {
    return false;
  }

  return seen === "pause" || seen === "ended" || paused;
};

/**
 * The most reports a sequence of the count box holds: six, as many as the longest of reading
 * `media-play-under-one-voice`'s cases.
 */
const mostReports = 6;

/**
 * Draw a sequence of reports a media element can make, from rest, paused: each report one
 * {@link madeWhile} lets it make in the state the reports before it left it in.
 *
 * @param length How many reports.
 * @returns The sequences of that length.
 */
const madeSequence =
  (length: number): Gen<readonly Seen[]> =>
  (source) => {
    const sequence: Seen[] = [];
    let paused = true;

    for (let at = 0; at < length; at += 1) {
      const seen: Seen = source.draw(element(paused ? madeWhile.paused : madeWhile.playing));

      sequence.push(seen);
      paused = pausedAfter(seen, paused);
    }

    return sequence;
  };

/**
 * A case of the count box: a sequence of reports, the limit it runs under, and whether the island's
 * pause of a refused play is heard after it.
 */
interface CountCase {
  readonly limit: Limit;
  readonly pauses: boolean;
  readonly sequence: readonly Seen[];
}

/**
 * Draw a case of the count box: every limit, the island's pause heard or not, and every sequence of
 * up to {@link mostReports} reports a media element can make.
 */
const countCase: Gen<CountCase> = (source) => ({
  limit: source.draw(element(limits)),
  pauses: source.draw(boolean),
  sequence: source.draw(madeSequence(source.draw(int(0, mostReports)))),
});

/**
 * How many sequences {@link madeSequence} draws of each length from 0 to {@link mostReports}: a
 * paused element makes 3 reports that leave it paused and 1 that unpauses it, and a playing one 2
 * that pause it and 3 that leave it playing, so the lengths hold 1, 4, 17, 74, 325, 1,432 and
 * 6,317 sequences.
 */
const SEQUENCES = 1 + 4 + 17 + 74 + 325 + 1432 + 6317;

/**
 * How many cases {@link countCase} draws: each sequence under each of the four limits, the island's
 * pause heard or not.
 */
const COUNT_CASES = SEQUENCES * 4 * 2;

/**
 * Where the readings leave a media: at rest, a playback begun at rest that has not sounded, one
 * sounding, or one paused within a play that sounded.
 */
type Heard = "loading" | "paused" | "rest" | "sounding";

/**
 * What a sequence passes through that reading `media-play-under-one-voice`'s cases name: a paused
 * play resumed, a playback paused before it sounded, a play refused at the limit, and a return to
 * the start while sounding counted as a play.
 */
type Passed = "a pause before the sound" | "a refusal" | "a resume" | "a wrap";

/**
 * The passages {@link Passed} names, every one of which the count box reaches.
 */
const passages = ["a resume", "a pause before the sound", "a refusal", "a wrap"] as const;

/**
 * Tell whether a report begins a play, as the readings say: a playback begun at rest, or the
 * position coming back to the start while the media sounds.
 *
 * @param seen The report.
 * @param heard Where the media stood before it.
 * @returns Whether a play begins there.
 */
const beginsAPlay = (seen: Seen, heard: Heard): boolean =>
  (seen === "play" && heard === "rest") || (seen === "rewound" && heard === "sounding");

/**
 * Tell whether a report the limit lets through sounds a play, as the readings say: the first sound
 * of a playback begun at rest, or a return to the start while the media sounds, which sounds at
 * once.
 *
 * @param seen The report.
 * @param heard Where the media stood before it.
 * @returns Whether a play sounds there.
 */
const soundsAPlay = (seen: Seen, heard: Heard): boolean =>
  (seen === "playing" && heard === "loading") || (seen === "rewound" && heard === "sounding");

/**
 * Give where a report the limit lets through leaves the media, as the readings say: an end, a
 * failure, a pause before the sound or a return to the start while paused leaves it at rest; a
 * playback begun at rest is loading; its first sound, or a paused play resumed, sounds; a pause
 * while it sounds pauses it within its play; and anything else leaves it where it stood.
 *
 * @param seen The report.
 * @param heard Where the media stood before it.
 * @returns Where it stands after it.
 */
const heardAfter = (seen: Seen, heard: Heard): Heard => {
  if (
    seen === "ended" ||
    seen === "failed" ||
    (seen === "pause" && heard === "loading") ||
    (seen === "rewound" && heard === "paused")
  ) {
    return "rest";
  }

  if (seen === "play" && heard === "rest") {
    return "loading";
  }

  if ((seen === "play" && heard === "paused") || (seen === "playing" && heard === "loading")) {
    return "sounding";
  }

  return seen === "pause" && heard === "sounding" ? "paused" : heard;
};

/**
 * Give what a report the limit lets through passes through that reading
 * `media-play-under-one-voice`'s cases name.
 *
 * @param seen The report.
 * @param heard Where the media stood before it.
 * @returns The passages, none or one.
 */
const passagesAt = (seen: Seen, heard: Heard): readonly Passed[] => {
  if (seen === "play" && heard === "paused") {
    return ["a resume"];
  }

  if (seen === "pause" && heard === "loading") {
    return ["a pause before the sound"];
  }

  return seen === "rewound" && heard === "sounding" ? ["a wrap"] : [];
};

/**
 * The plays the readings count of a sequence of reports, and what the sequence passed through.
 */
interface Read {
  readonly count: number;
  readonly passed: ReadonlySet<Passed>;
}

/**
 * Count the plays of a sequence of reports a media element made, as readings
 * `media-play-counting` and `media-play-under-one-voice` say and never from plate's step: a
 * playback begun at rest is a play once it first sounds, and one paused before it sounds is none,
 * the media at rest; a playback paused after it sounded is paused within its play, and its
 * resumption is that play; the position coming back to the start while the media sounds is a new
 * play at once, and while it is paused leaves it at rest; a play past `max-plays` is refused as it
 * begins, the media at rest; and an end or a failure leaves the media at rest.
 *
 * @param sequence The reports, in order.
 * @param limit `max-plays`.
 * @returns The plays counted, and what the sequence passed through.
 */
const playsRead = (sequence: readonly Seen[], limit: Limit): Read => {
  const passed = new Set<Passed>();
  let count = 0;
  let heard: Heard = "rest";

  for (const seen of sequence) {
    if (beginsAPlay(seen, heard) && limit.kind === "at-most" && count >= limit.n) {
      passed.add("a refusal");
      heard = "rest";
      continue;
    }

    for (const passage of passagesAt(seen, heard)) {
      passed.add(passage);
    }

    count += soundsAPlay(seen, heard) ? 1 : 0;
    heard = heardAfter(seen, heard);
  }

  return { count, passed };
};

/**
 * A case of the count box may run this long before it is stopped and reported.
 */
const caseHang = Duration.seconds(30);

describe("a Media's plays", () => {
  it("keep every rule at every report of every sequence of up to seven reports, under every limit", () => {
    const wrong = limits.flatMap((limit) =>
      [true, false].flatMap((pauses) =>
        Array.from({ length: 8 }, (_, length) => sequencesOf(length))
          .flat()
          .flatMap((sequence) => {
            const { faults } = run(sequence, limit, pauses);

            return faults.length === 0
              ? []
              : [
                  {
                    faults: [...new Set(faults)],
                    limit: limitName(limit),
                    sequence: sequence.join(" "),
                  },
                ];
          }),
      ),
    );

    assert.deepStrictEqual(
      { first: wrong.slice(0, 5), wrong: wrong.length },
      { first: [], wrong: 0 },
    );
  });

  it.effect(
    `count as readings \`media-play-counting\` and \`media-play-under-one-voice\` count, at the end of every sequence of up to six reports a media element can make, under every limit: ${String(COUNT_CASES)} runs`,
    (ctx) =>
      Effect.andThen(
        boxHolds(countCase, COUNT_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every sequence of up to six reports a media element can make from rest (play only while paused; playing and pause only while playing; an end, a failure and a return to the start at any time), under no limit and max-plays 1, 2 and 3, the island's pause of a refused play heard or not",
              caseHang,
              coverage: requiredInSpace<Passed>(passages),
              generator: countCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "readings `media-play-counting` and `media-play-under-one-voice`: a play is a playback begun at rest, counted when it first sounds, or a return to the start while it sounds; a pause before the sound is no play and a resume is the same play; a play past max-plays is refused as it begins; an end or a failure leaves the media at rest, as playsRead transcribes them",
              },
              suite: "plate/media/plays-count",
            },
            (drawn, c) =>
              Effect.sync(() => {
                const read = playsRead(drawn.sequence, drawn.limit);

                for (const passage of read.passed) {
                  c.note(passage);
                }

                const { faults, plays } = run(drawn.sequence, drawn.limit, drawn.pauses);

                assert.deepStrictEqual(
                  { count: plays.count, faults },
                  { count: read.count, faults: [] },
                  Formatter.format(drawn),
                );
              }),
          ),
        ),
      ),
  );
});
