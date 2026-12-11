/**
 * The item-session control each member of a delivered test is delivered under, read from pantry's
 * test facts (`SessionControl`, `MaxAttempts`, `UnlimitedAttempts`, `TestMember`,
 * `ItemRefSection`), each a query over them alone, a test's content, which the Ledger stores at
 * publication (`#ledger/ledger.ts` MemberControl, ValidatedMember, UnlimitedMember) for the
 * delivery level's laws and programs to read by the member's key:
 *
 * - **Settings in force**: each setting a member's item session is delivered under is the nearest
 *   scope's that writes it, the item ref's own control, then each section that holds it, innermost
 *   first, then its part, and QTI's default where none does: "a setting at qti-test-part level
 *   affects all items in that part unless the setting is overridden at the qti-assessment-section
 *   level or ultimately at the individual qti-assessment-item-ref. The defaults for an
 *   qti-Item-session-control are used only in the absence of any applicable constraint" (§7.19,
 *   spec reading `item-session-control-resolution`). Every scope of a ref is an element that holds
 *   it, so the nearest is the one that starts last.
 * - **Member controls**: each member's `max-attempts`, `show-feedback`, `show-solution` and
 *   `allow-review` in force, by its test and its place: "If it is unspecified it is treated as 1
 *   for non-adaptive items" (Table 7.19.1; a delivered test refers to no adaptive item),
 *   show-feedback's and show-solution's "The default is 'false'" (Tables 7.19.2, 7.19.4), and
 *   allow-review's "The default is 'true'" (Table 7.19.3). What a served item shows of them is
 *   `#ledger/session-control.ts`'s and `#ledger/served-item.ts`'s.
 * - **Individual refs**: the item references of a part whose `submission-mode` is `individual`, the
 *   only refs whose own item-session-control a delivered test admits. QTI 3.0.1 limits
 *   `validate-responses` and `allow-skipping` to such parts: "The value of this attribute is only
 *   applicable when the item is in a qti-test-part with individual submission mode" (Table 7.19.7),
 *   and in a simultaneous part "By definition the candidate can take one and only one attempt at
 *   each item" (§2.8.2, Navigation and Submission).
 * - **Validated members**: an individual ref whose `validate-responses` in force is true: "When
 *   validate-responses is turned on (true) then the candidates are not allowed to submit the item
 *   until they have provided valid responses for all interactions" (Table 7.19.7). The answer to
 *   that item, its candidate's submission, is admitted under it; the end of the part, an "expected
 *   event, such as the end of a test" (§2.2.4), is no candidate's submission, and submits it as it
 *   stands.
 * - **Unlimited members**: an individual ref whose `max-attempts` in force is 0: "A value of 0
 *   indicates no limit" (Table 7.19.1), so its item session takes another attempt after each one.
 *
 * A delivered test admits validate-responses true and max-attempts 0 at an individual ref's own
 * scope alone, so for those two the ref's own control is the one in force.
 */
import * as g from "@bjornpagen/grizzle";
import type { RegistryLevel } from "#ledger/registry/levels.ts";

/**
 * The member queries of the ledger's item-session controls, each a function of a package's content
 * alone, read from pantry's test views.
 *
 * @param qti The level holding pantry's test views: the Registry, or a level above it.
 * @returns `memberControls`, each member's settings in force, and `individualRefs`,
 *   `validatedMembers` and `unlimitedMembers`, each keyed by the test's package and path and the
 *   item ref's place, `start`, with its identifier, `item`.
 */
export const memberControlsOf = (qti: RegistryLevel) => {
  const {
    ItemRefSection,
    MaxAttempts,
    SessionControl,
    SubmissionMode,
    TestMember,
    TestPart,
    UnlimitedAttempts,
  } = qti.relations;

  /**
   * Each scope of an item ref, by the ref's place and the scope's: the ref itself, each section
   * that holds it at any depth, and its part.
   */
  const refScopes = g
    .query(qti)
    .rule((r) => {
      const { package: pkg, path, start } = g.v(TestMember, "ownScope");

      return r.match(TestMember, { package: pkg, path, start }).find({
        package: pkg,
        path,
        scope: start,
        start,
      });
    })
    .rule((r) => {
      const { package: pkg, path, section, start } = g.v(ItemRefSection, "sectionScope");

      return r.match(ItemRefSection, { package: pkg, path, section, start }).find({
        package: pkg,
        path,
        scope: section,
        start,
      });
    })
    .rule((r) => {
      const { package: pkg, part, path, start } = g.v(TestMember, "partScope");

      return r.match(TestMember, { package: pkg, part, path, start }).find({
        package: pkg,
        path,
        scope: part,
        start,
      });
    });

  /**
   * Each scope of an item ref that writes a boolean setting, by the ref, the setting and the scope.
   */
  const statingScopes = g.query(qti).rule((r) => {
    const { package: pkg, path, scope, start } = g.v(refScopes, "statingScope");
    const { setting } = g.v(SessionControl, "stated");

    return r
      .match(refScopes, { package: pkg, path, scope, start })
      .match(SessionControl, { package: pkg, path, scope, setting })
      .find({ package: pkg, path, scope, setting, start });
  });

  /**
   * Each boolean setting a scope of an item ref writes, by the ref and the setting, with the
   * nearest such scope, the one that starts last.
   */
  const nearestSettings = g.query(qti).rule((r) => {
    const { package: pkg, path, scope, setting, start } = g.v(statingScopes, "nearestScope");

    return r
      .match(statingScopes, { package: pkg, path, scope, setting, start })
      .find({ package: pkg, path, scope: r.max(scope), setting, start });
  });

  /**
   * Each boolean setting in force for an item ref that some scope of it writes, with its value.
   */
  const settingsInForce = g.query(qti).rule((r) => {
    const { package: pkg, path, scope, setting, start } = g.v(nearestSettings, "nearest");
    const { value } = g.v(SessionControl, "inForce");

    return r
      .match(nearestSettings, { package: pkg, path, scope, setting, start })
      .match(SessionControl, { package: pkg, path, scope, setting, value })
      .find({ package: pkg, path, setting, start, value });
  });

  /**
   * Each scope of an item ref that writes a `max-attempts`, by the ref and the scope: a limit
   * (pantry's `MaxAttempts`, at least 1) or none (`UnlimitedAttempts`, `max-attempts="0"`).
   */
  const attemptScopes = g
    .query(qti)
    .rule((r) => {
      const { package: pkg, path, scope, start } = g.v(refScopes, "attemptScope");

      return r
        .match(refScopes, { package: pkg, path, scope, start })
        .match(MaxAttempts, { package: pkg, path, scope })
        .find({ package: pkg, path, scope, start });
    })
    .rule((r) => {
      const { package: pkg, path, scope, start } = g.v(refScopes, "unlimitedScope");

      return r
        .match(refScopes, { package: pkg, path, scope, start })
        .match(UnlimitedAttempts, { package: pkg, path, scope })
        .find({ package: pkg, path, scope, start });
    });

  /**
   * The nearest scope of an item ref that writes a `max-attempts`, the one that starts last.
   */
  const nearestAttempts = g.query(qti).rule((r) => {
    const { package: pkg, path, scope, start } = g.v(attemptScopes, "nearestAttemptScope");

    return r
      .match(attemptScopes, { package: pkg, path, scope, start })
      .find({ package: pkg, path, scope: r.max(scope), start });
  });

  /**
   * Each member's `max-attempts` in force, a bigint: the nearest scope's, 0 where it writes no
   * limit ("A value of 0 indicates no limit", Table 7.19.1), else QTI's 1.
   */
  const attemptsInForce = g
    .query(qti)
    .rule((r) => {
      const { package: pkg, path, scope, start } = g.v(nearestAttempts, "stated");
      const { attempts } = g.v(MaxAttempts, "attemptsInForce");

      return r
        .match(nearestAttempts, { package: pkg, path, scope, start })
        .match(MaxAttempts, { attempts, package: pkg, path, scope })
        .find({ maxAttempts: g.Type.cast(attempts, g.int8), package: pkg, path, start });
    })
    .rule((r) => {
      const { package: pkg, path, scope, start } = g.v(nearestAttempts, "statedUnlimited");

      return r
        .match(nearestAttempts, { package: pkg, path, scope, start })
        .match(UnlimitedAttempts, { package: pkg, path, scope })
        .find({ maxAttempts: g.Type.literal(g.int8, 0n), package: pkg, path, start });
    })
    .rule((r) => {
      const { package: pkg, path, start } = g.v(TestMember, "defaultAttempts");

      return r
        .match(TestMember, { package: pkg, path, start })
        .where(r.not(nearestAttempts, { package: pkg, path, start }))
        .find({ maxAttempts: g.Type.literal(g.int8, 1n), package: pkg, path, start });
    });

  /**
   * Each member's value in force of a boolean setting: the nearest scope's, else QTI's default.
   *
   * @param setting The setting.
   * @param byDefault Its default where no scope writes it.
   * @returns The query, by the member, with its `value`.
   */
  const inForceOr = (
    setting: "allow-review" | "show-feedback" | "show-solution",
    byDefault: boolean,
  ) =>
    g
      .query(qti)
      .rule((r) => {
        const { package: pkg, path, start, value } = g.v(settingsInForce, "stated");

        return r
          .match(settingsInForce, { package: pkg, path, setting, start, value })
          .find({ package: pkg, path, start, value });
      })
      .rule((r) => {
        const { package: pkg, path, start } = g.v(TestMember, "unstated");

        return r
          .match(TestMember, { package: pkg, path, start })
          .where(r.not(nearestSettings, { package: pkg, path, setting, start }))
          .find({ package: pkg, path, start, value: g.Type.literal(g.bool, byDefault) });
      });

  const feedbackInForce = inForceOr("show-feedback", false);
  const solutionInForce = inForceOr("show-solution", false);
  const reviewInForce = inForceOr("allow-review", true);

  /**
   * Each member's `max-attempts`, `show-feedback`, `show-solution` and `allow-review` in force, one
   * row a member, with its item's package and document, the member's name in a sitting
   * (`ItemSession`'s `package` and `path`; the test's package, or the one a `qti-package:` item ref
   * names, spec reading `package-item-ref`), by which an item session reads its control.
   */
  const memberControls = g.query(qti).rule((r) => {
    const { document, itemPackage, package: pkg, path, start } = g.v(TestMember, "controlled");
    const { maxAttempts } = g.v(attemptsInForce, "memberAttempts");
    const { value: showFeedback } = g.v(feedbackInForce, "memberFeedback");
    const { value: showSolution } = g.v(solutionInForce, "memberSolution");
    const { value: allowReview } = g.v(reviewInForce, "memberReview");

    return r
      .match(TestMember, { document, itemPackage, package: pkg, path, start })
      .match(attemptsInForce, { maxAttempts, package: pkg, path, start })
      .match(feedbackInForce, { package: pkg, path, start, value: showFeedback })
      .match(solutionInForce, { package: pkg, path, start, value: showSolution })
      .match(reviewInForce, { package: pkg, path, start, value: allowReview })
      .find({
        allowReview,
        document,
        itemPackage,
        maxAttempts,
        package: pkg,
        path,
        showFeedback,
        showSolution,
        start,
      });
  });

  /**
   * Each item reference of a part whose submission mode is individual, by its test and its place.
   */
  const individualRefs = g.query(qti).rule((r) => {
    const { item, package: pkg, part, path, start } = g.v(TestMember, "individualRef");

    return r
      .match(TestMember, { item, package: pkg, part, path, start })
      .match(TestPart, {
        package: pkg,
        path,
        start: part,
        submission: SubmissionMode.handle("individual"),
      })
      .find({ item, package: pkg, path, start });
  });

  /**
   * Each individual ref whose `validate-responses` in force is true.
   */
  const validatedMembers = g.query(qti).rule((r) => {
    const { item, package: pkg, path, start } = g.v(individualRefs, "validatedRef");

    return r
      .match(individualRefs, { item, package: pkg, path, start })
      .match(settingsInForce, {
        package: pkg,
        path,
        setting: "validate-responses",
        start,
        value: true,
      })
      .find({ item, package: pkg, path, start });
  });

  /**
   * Each individual ref whose `max-attempts` in force is 0, no limit.
   */
  const unlimitedMembers = g.query(qti).rule((r) => {
    const { item, package: pkg, path, start } = g.v(individualRefs, "unlimitedRef");
    const { maxAttempts } = g.v(attemptsInForce, "noLimit");

    return r
      .match(individualRefs, { item, package: pkg, path, start })
      .match(attemptsInForce, { maxAttempts, package: pkg, path, start })
      .where(g.Logic.eq(maxAttempts, 0n))
      .find({ item, package: pkg, path, start });
  });

  return { individualRefs, memberControls, unlimitedMembers, validatedMembers } as const;
};
