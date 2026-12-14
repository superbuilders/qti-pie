/**
 * Read-aloud's placement (`planOf` beside this file, over `referencesIn` in
 * `#plate/read-aloud/references.ts`) held to its invariant over every item among plate's fixtures,
 * on two pages of each: the page the candidate answers with feedback hidden, and the page that
 * shows feedback under a submitted attempt's record. Each page holds exactly one control for each
 * said part it shows (`saidOf` in `#plate/speech/said.ts`), and no other.
 *
 * The oracle is apart from the placement (`#plate/test/read-aloud-pages.ts`): the said parts are
 * the source's, walked by `saidOf` alone, and what each page shows of them is decided by QTI's
 * rules over the source. Feedback is held by the synthetic item
 * `fixtures/read-aloud/items/feedback.xml`, whose feedback blocks, inlines and modal feedback, one
 * nested in another, each show on one page and not the other. An image's long description, a
 * visually hidden `div` the image's `aria-details` names (implementation guide 5.1.2), is held by
 * `fixtures/read-aloud/items/long-description.xml`, beside a hidden `div` nothing names: their
 * parts are said, and the second case holds them where the guide's reading puts them, beside the
 * image that names the first and before the second, never inside either, where no control could
 * be seen.
 *
 * Kills: a host that names a choice by its own path, which no reference of the redacted body holds,
 * places no Choice's choice; one that places nothing at an interaction's root, as the catalog's
 * placement placed only a catalog its root named, leaves every Hotspot's picture unsaid; a
 * `said.ts` that makes an End Attempt's title a part of its own leaves it unplaced, at a phrasing
 * position no control stands beside, while an Inline Choice's option is a part of its own
 * (READ-ALOUD contract 67, as amended), held at the nearest seat above, since its `option` admits
 * no control; a references walk that drops a shown feedback block's or inline's path leaves its
 * part unplaced, and a placement that places a hidden one gives an unshown part a control.
 *
 * @module
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { Effect, Option, Result } from "effect";
import { readSource } from "#plate/document/read.ts";
import { walk } from "#plate/document/source.ts";
import { describedKey, planOf } from "#plate/read-aloud/placement.ts";
import { referencesIn } from "#plate/read-aloud/references.ts";
import { redact } from "#plate/redact.ts";
import type { RecordedPart } from "#plate/speech/said.ts";
import { admitted, isAdmitted } from "#plate/test/admitted.ts";
import { feedbackHidden, shownToCandidate } from "#plate/test/page.ts";
import {
  attributeOf,
  feedbackIn,
  locator,
  pageFailures,
  pagesOf,
  sentencesOf,
  within,
} from "#plate/test/read-aloud-pages.ts";
import { fixturesDirectory } from "#plate/test/scratch.ts";
import { acceptedItem } from "#plate/validate/verdict.ts";

/**
 * The synthetic item that holds feedback, by its path from the fixtures' folder.
 */
const feedbackFixture = path.join("read-aloud", "items", "feedback.xml");

/**
 * The synthetic item that holds an image's long description (implementation guide 5.1.2: a
 * visually hidden `div` its `img`'s `aria-details` names) and a visually hidden `div` nothing
 * names, by its path from the fixtures' folder.
 */
const describedFixture = path.join("read-aloud", "items", "long-description.xml");

/**
 * Every QTI document under plate's fixtures the database admitted, a package's manifest aside, by
 * its path from the fixtures' folder, and {@link feedbackFixture} and {@link describedFixture},
 * which the suite opens whatever the set holds, so a set that lacks either fails the suite.
 */
const fixtureDocuments: readonly string[] = [
  ...new Set([
    ...readdirSync(fixturesDirectory, { recursive: true })
      .map(String)
      .filter((file) => file.endsWith(".xml") && path.basename(file) !== "imsmanifest.xml")
      .filter((file) => isAdmitted(readFileSync(path.join(fixturesDirectory, file)))),
    feedbackFixture,
    describedFixture,
  ]),
].toSorted();

describe("planOf over referencesIn", () => {
  it.effect(
    "places one control for each said part a page shows, its feedback hidden or shown, and no other",
    () =>
      Effect.gen(function* placesEverySaidPart() {
        const failures: string[] = [];
        let items = 0;
        let parts = 0;
        let feedbackShown = 0;
        let feedbackUnshown = 0;

        for (const file of fixtureDocuments) {
          const bytes = readFileSync(path.join(fixturesDirectory, file));
          const accepted = acceptedItem(yield* admitted(file, bytes));

          if (Option.isNone(accepted)) {
            continue;
          }

          const source = yield* Effect.orDie(readSource(file, bytes));
          const sentences = sentencesOf(source);
          const feedbackPaths = feedbackIn(source).map((feedback) => feedback.path);
          const isFeedback = (sentence: RecordedPart): boolean =>
            feedbackPaths.some((element) => within(sentence.path, element));

          for (const page of pagesOf(source, accepted.value, sentences)) {
            for (const failure of pageFailures(page)) {
              failures.push(`${file} (${failure})`);
            }
            parts += page.placed.length;

            for (const sentence of sentences.filter(isFeedback)) {
              if (page.shown.has(locator(sentence))) {
                feedbackShown += 1;
              } else {
                feedbackUnshown += 1;
              }
            }
          }

          items += 1;
        }

        assert.deepStrictEqual(failures, []);
        assert.isAtLeast(items, 50, "the fixtures hold the items the invariant is held over");
        assert.isAtLeast(parts, 600, "the items say the parts the invariant is held over");
        assert.isAtLeast(feedbackShown, 5, "some feedback shows, and holds its control");
        assert.isAtLeast(feedbackUnshown, 5, "some feedback does not show, and holds none");
      }),
  );
  it.effect(
    "holds a visually hidden description's parts beside the image that names it, and an unnamed one's before it, none inside either",
    () =>
      Effect.gen(function* holdsDescriptions() {
        const bytes = readFileSync(path.join(fixturesDirectory, describedFixture));
        const accepted = acceptedItem(yield* admitted(describedFixture, bytes));

        assert.isTrue(Option.isSome(accepted), "the synthetic item is accepted");

        if (Option.isNone(accepted)) {
          return;
        }

        const source = yield* Effect.orDie(readSource(describedFixture, bytes));
        const sentences = sentencesOf(source);
        const redacted = Result.getOrThrow(
          redact(accepted.value, shownToCandidate, feedbackHidden),
        );
        const plan = planOf(referencesIn(redacted.body), sentences, redacted.shownInPlace);
        const visit = (id: string): string =>
          [...walk(source)].find(({ element }) => attributeOf(element, "id") === id)?.path ?? "";
        const image = [...walk(source)].find(({ element }) => element.local === "img")?.path ?? "";
        const described = visit("chart-description");
        const unnamed = visit("unnamed-note");
        const sentencesWithin = (element: string): readonly string[] =>
          sentences.filter((sentence) => within(sentence.path, element)).map(locator);
        const heldAt = (
          key: string,
        ): { readonly place: string; readonly held: readonly string[] } => {
          const spoken = plan.get(key);

          return { held: (spoken?.sentences ?? []).map(locator), place: spoken?.place ?? "none" };
        };

        assert.lengthOf(
          sentencesWithin(described),
          2,
          "the long description says its two paragraphs",
        );
        assert.deepStrictEqual(heldAt(describedKey(image)), {
          held: sentencesWithin(described),
          place: "next",
        });
        assert.deepStrictEqual(heldAt(unnamed), {
          held: sentencesWithin(unnamed),
          place: "before",
        });
        assert.deepStrictEqual(
          [...plan.keys()].filter(
            (key) => key !== unnamed && (within(key, described) || within(key, unnamed)),
          ),
          [],
          "no control stands inside a visually hidden element",
        );
      }),
  );
  it.effect(
    "holds both descriptions one element names beside it, in document order, neither lost: the image names the unnamed note too, by an aria-describedby beside its aria-details, as WAI-ARIA admits",
    () =>
      Effect.gen(function* holdsBothDescriptions() {
        const bytes = readFileSync(path.join(fixturesDirectory, describedFixture));
        const accepted = acceptedItem(yield* admitted(describedFixture, bytes));

        assert.isTrue(Option.isSome(accepted), "the synthetic item is accepted");

        if (Option.isNone(accepted)) {
          return;
        }

        const source = yield* Effect.orDie(readSource(describedFixture, bytes));
        const sentences = sentencesOf(source);
        const redacted = Result.getOrThrow(
          redact(accepted.value, shownToCandidate, feedbackHidden),
        );
        const visit = (id: string): string =>
          [...walk(source)].find(({ element }) => attributeOf(element, "id") === id)?.path ?? "";
        const image = [...walk(source)].find(({ element }) => element.local === "img")?.path ?? "";
        const references = referencesIn(redacted.body).map((reference) =>
          reference.kind === "element" && reference.element.path === image
            ? {
                ...reference,
                element: {
                  ...reference.element,
                  attributes: [
                    ...reference.element.attributes,
                    { name: "aria-describedby", value: "unnamed-note" },
                  ],
                },
              }
            : reference,
        );
        const plan = planOf(references, sentences, redacted.shownInPlace);
        const sentencesWithin = (element: string): readonly string[] =>
          sentences.filter((sentence) => within(sentence.path, element)).map(locator);

        assert.deepStrictEqual((plan.get(describedKey(image))?.sentences ?? []).map(locator), [
          ...sentencesWithin(visit("chart-description")),
          ...sentencesWithin(visit("unnamed-note")),
        ]);
      }),
  );
});
