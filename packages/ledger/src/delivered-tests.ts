/**
 * The tests this runtime does not deliver, and the scopes a delivered test's time limits stand on:
 * each a test's content alone, read from pantry's test views, which the Ledger stores at
 * publication (`#ledger/ledger.ts` UndeliveredTest, TimingScope), so a sitting's laws read one row
 * of them by the test's key where each take read the test's members anew.
 *
 * @module
 */
import { Logic, query, v } from "@bjornpagen/grizzle";
import { booleanTrue } from "@qti-pie/pantry/grammar/domains.ts";
import { nonElementKinds } from "@qti-pie/pantry/grammar/install.ts";
import { memberControlsOf } from "#ledger/member-controls.ts";
import type { RegistryLevel } from "#ledger/registry/levels.ts";

/**
 * The elements a delivered test holds none of: what this runtime does not deliver, each a construct
 * of QTI 3.0.1's test whose rules it would have to keep (§2.8.1 selection, §2.8.3
 * pre-conditions and branching, Table 7.19 item session control, Table 5.6 an item ref's template
 * defaults, §2.8.6 a test's rubric blocks, Table 5.157 test feedback, a stylesheet of the test, and
 * a section ref or include whose sections the test does not hold itself).
 */
const undeliveredKinds = [
  "qti-selection",
  "qti-pre-condition",
  "qti-branch-rule",
  "qti-template-default",
  "qti-rubric-block.test",
  "qti-test-feedback",
  "qti-stylesheet",
] as const;

/**
 * The greatest `max-time` a delivered test states, in seconds: its applied limit, at most four
 * times it, stays a bigint of microseconds. A test that states more is no test this runtime times,
 * a stated limit, never a cap of QTI's NonNegativeDouble: about 31,700 years.
 *
 * @limitKind derived
 * @owner the test runtime
 * @unit seconds
 * @scope a delivered test's root `max-time`
 * @derivation a bigint's 9.2e18 microseconds over the largest multiplier, 4, rounded down to a power of ten
 */
export const longestMaxTime = 1e12;

/**
 * The elements a delivered test's time limits may stand on, by their place: its root, and its one
 * part (Table 7.40, "Parents: AssessmentItemRef, AssessmentSection, AssessmentTest, TestPart"). A
 * delivered test times at most one of the two, and for a test of one part the two scopes time the
 * same span: "the time limits relate to the durations of all the item sessions plus any other
 * time spent navigating that part of the test" (§2.8.5).
 *
 * @param qti The level holding pantry's test views: the Registry, or a level above it.
 * @returns The scopes, by the test and the scope's place.
 */
export const timingScopesOf = (qti: RegistryLevel) => {
  const { TestPart, TestRoot } = qti.relations;

  return query(qti)
    .rule((r) => {
      const { package: pkg, path, start } = v(TestRoot, "timingRoot");

      return r
        .match(TestRoot, { package: pkg, path, start })
        .find({ package: pkg, path, scope: start });
    })
    .rule((r) => {
      const { package: pkg, path, start } = v(TestPart, "timingPart");

      return r
        .match(TestPart, { package: pkg, path, start })
        .find({ package: pkg, path, scope: start });
    });
};

/**
 * The test documents this runtime does not deliver, by their document: one holds an element of
 * {@link undeliveredKinds}, a time limit on a part, section or item ref, a `min-time`, a second
 * part, a `max-time` past {@link longestMaxTime}, an item ref to an adaptive item or to one with
 * template processing, an item-session control this runtime does not keep, an ordering extended
 * by an element of any namespace or none (§5.98.3: its character data, comments and instructions
 * extend nothing), or a shuffling section that holds a section or a fixed item ref (§5.98.1,
 * §5.6.3: a fixed one's place, a section's visibility and keep-together, which the sitting's ranks
 * do not keep).
 *
 * @param qti The level holding pantry's test views: the Registry, or a level above it.
 * @returns The tests, by their document.
 */
export const undeliveredTestsOf = (qti: RegistryLevel) => {
  const {
    Attribute,
    ItemMode,
    MaxAttempts,
    MaxTime,
    Node,
    SectionShuffle,
    SessionControl,
    TestMember,
    TestPart,
    TestRoot,
  } = qti.relations;
  const timingScopes = timingScopesOf(qti);
  const { individualRefs } = memberControlsOf(qti);

  return query(qti)
    .rule((r) => {
      const { package: pkg, path } = v(TestRoot, "undeliveredTest");
      const { kind } = v(Node, "undeliveredNode");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(Node, { kind, package: pkg, path })
        .where(r.in(kind, undeliveredKinds))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = v(TestRoot, "undeliveredTest");
      const { parentKind } = v(Node, "undeliveredLimits");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(Node, { kind: "qti-time-limits", package: pkg, parentKind, path })
        .where(r.ne(parentKind, "qti-assessment-test"), r.ne(parentKind, "qti-test-part"))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = v(TestRoot, "undeliveredTest");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(Attribute, { kind: "qti-time-limits", name: "min-time", package: pkg, path })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = v(TestRoot, "undeliveredTest");
      const first = v(TestPart, "undeliveredFirst");
      const second = v(TestPart, "undeliveredSecond");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(TestPart, { package: pkg, path, start: first.start })
        .match(TestPart, { package: pkg, path, start: second.start })
        .where(r.lt(first.start, second.start))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path, scope: start } = v(timingScopes, "undeliveredScope");
      const { seconds } = v(MaxTime, "undeliveredLimit");

      return r
        .match(timingScopes, { package: pkg, path, scope: start })
        .match(MaxTime, { package: pkg, path, scope: start, seconds })
        .where(r.or(r.lt(seconds, 0), r.gt(seconds, longestMaxTime)))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = v(TestRoot, "undeliveredTest");
      const { document: itemPath } = v(TestMember, "undeliveredRef");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(TestMember, { document: itemPath, package: pkg, path })
        .match(ItemMode, { adaptive: true, package: pkg, path: itemPath })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = v(TestRoot, "undeliveredTest");
      const { document: itemPath } = v(TestMember, "undeliveredRef");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(TestMember, { document: itemPath, package: pkg, path })
        .match(Node, { kind: "qti-template-processing", package: pkg, path: itemPath })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = v(TestRoot, "undeliveredTest");
      const { start: limits } = v(Node, "undeliveredRootLimits");
      const { start: partLimits } = v(Node, "undeliveredPartLimits");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(Node, {
          kind: "qti-time-limits",
          package: pkg,
          parentKind: "qti-assessment-test",
          path,
          start: limits,
        })
        .match(Node, {
          kind: "qti-time-limits",
          package: pkg,
          parentKind: "qti-test-part",
          path,
          start: partLimits,
        })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = v(TestRoot, "undeliveredTest");
      const { parent: ref } = v(Node, "undeliveredRefControl");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(Node, {
          kind: "qti-item-session-control",
          package: pkg,
          parent: ref,
          parentKind: "qti-assessment-item-ref",
          path,
        })
        .where(r.not(individualRefs, { package: pkg, path, start: ref }))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = v(TestRoot, "undeliveredTest");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(SessionControl, { package: pkg, path, setting: "allow-skipping", value: false })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = v(TestRoot, "undeliveredTest");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(SessionControl, { package: pkg, path, setting: "allow-comment", value: true })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = v(TestRoot, "undeliveredTest");
      const { scope } = v(SessionControl, "undeliveredValidation");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(SessionControl, {
          package: pkg,
          path,
          scope,
          setting: "validate-responses",
          value: true,
        })
        .where(r.not(individualRefs, { package: pkg, path, start: scope }))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = v(TestRoot, "undeliveredTest");
      const { attempts } = v(MaxAttempts, "undeliveredAttempts");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(MaxAttempts, { attempts, package: pkg, path })
        .where(r.ne(attempts, 1), r.ne(attempts, 0))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = v(TestRoot, "undeliveredTest");
      const { scope } = v(MaxAttempts, "undeliveredNoLimit");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(MaxAttempts, { attempts: 0, package: pkg, path, scope })
        .where(r.not(individualRefs, { package: pkg, path, start: scope }))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = v(TestRoot, "undeliveredTest");
      const { kind } = v(Node, "orderingExtension");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(Node, { kind, package: pkg, parentKind: "qti-ordering", path })
        .where(Logic.not(r.in(kind, nonElementKinds)))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = v(TestRoot, "undeliveredTest");
      const { section } = v(SectionShuffle, "undeliveredShuffle");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(SectionShuffle, { package: pkg, path, section })
        .match(Node, { kind: "qti-assessment-section", package: pkg, parent: section, path })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = v(TestRoot, "undeliveredTest");
      const { section } = v(SectionShuffle, "undeliveredShuffle");
      const { start: ref } = v(Node, "undeliveredFixedRef");
      const { value } = v(Attribute, "undeliveredFixed");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(SectionShuffle, { package: pkg, path, section })
        .match(Node, {
          kind: "qti-assessment-item-ref",
          package: pkg,
          parent: section,
          path,
          start: ref,
        })
        .match(Attribute, {
          kind: "qti-assessment-item-ref",
          name: "fixed",
          package: pkg,
          path,
          start: ref,
          value,
        })
        .where(r.in(value, booleanTrue))
        .find({ package: pkg, path });
    });
};
