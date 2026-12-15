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
 *   `#ledger/session-control.schema.ts`'s and `#ledger/served-item.ts`'s.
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
import * as g from "@bjornpagen/grizzle/schema";
import { SessionSetting, SubmissionMode } from "@qti-pie/qti/qti/rosters.schema.ts";
import type { Declaration } from "@qti-pie/qti/level.schema.ts";
import type { RegistryLevel } from "#ledger/registry/levels.schema.ts";

/**
 * The member queries of the ledger's item-session controls, each a function of a package's content
 * alone, read from pantry's test views.
 *
 * @param qti The level holding pantry's test views: the Registry, or a level above it.
 * @returns `memberControls`, each member's settings in force, and `individualRefs`,
 *   `validatedMembers` and `unlimitedMembers`, each keyed by the test's package and path and the
 *   item ref's place, `start`, with its identifier, `item`; and `declarations`, every query built
 *   here.
 */
export const memberControlsOf = (qti: RegistryLevel<string>) => {
  const { ItemRefSection, MaxAttempts, SessionControl, TestMember, TestPart, UnlimitedAttempts } =
    qti.relations;

  /**
   * Each scope of an item ref, by the ref's place and the scope's: the ref itself, each section
   * that holds it at any depth, and its part.
   */
  const refScopes = g
    .query("refScopes", qti.layer)
    .rule((r) => {
      const { package: pkg, path, start } = r.vars({ ownScope: TestMember }).ownScope;

      return r.atom(TestMember, { package: pkg, path, start }).project({
        package: pkg,
        path,
        scope: start,
        start,
      });
    })
    .rule((r) => {
      const {
        package: pkg,
        path,
        section,
        start,
      } = r.vars({ sectionScope: ItemRefSection }).sectionScope;

      return r.atom(ItemRefSection, { package: pkg, path, section, start }).project({
        package: pkg,
        path,
        scope: section,
        start,
      });
    })
    .rule((r) => {
      const { package: pkg, part, path, start } = r.vars({ partScope: TestMember }).partScope;

      return r.atom(TestMember, { package: pkg, part, path, start }).project({
        package: pkg,
        path,
        scope: part,
        start,
      });
    });

  /**
   * Each scope of an item ref that writes a boolean setting, by the ref, the setting and the scope.
   */
  const statingScopes = g.query("statingScopes", qti.layer).rule((r) => {
    const {
      package: pkg,
      path,
      scope,
      start,
    } = r.vars({ statingScope: refScopes.bind({}) }).statingScope;
    const { setting } = r.vars({ stated: SessionControl }).stated;

    return r
      .atom(refScopes.bind({}), { package: pkg, path, scope, start })
      .atom(SessionControl, { package: pkg, path, scope, setting })
      .project({ package: pkg, path, scope, setting, start });
  });

  /**
   * Each boolean setting a scope of an item ref writes, by the ref and the setting, with the
   * nearest such scope, the one that starts last.
   */
  const nearestSettings = g.query("nearestSettings", qti.layer).rule((r) => {
    const {
      package: pkg,
      path,
      scope,
      setting,
      start,
    } = r.vars({ nearestScope: statingScopes.bind({}) }).nearestScope;

    return r
      .atom(statingScopes.bind({}), { package: pkg, path, scope, setting, start })
      .project({ package: pkg, path, scope: r.max(scope), setting, start });
  });

  /**
   * Each boolean setting in force for an item ref that some scope of it writes, with its value.
   */
  const settingsInForce = g.query("settingsInForce", qti.layer).rule((r) => {
    const {
      package: pkg,
      path,
      scope,
      setting,
      start,
    } = r.vars({ nearest: nearestSettings.bind({}) }).nearest;
    const { value } = r.vars({ inForce: SessionControl }).inForce;

    return r
      .atom(nearestSettings.bind({}), { package: pkg, path, scope, setting, start })
      .atom(SessionControl, { package: pkg, path, scope, setting, value })
      .project({ package: pkg, path, setting, start, value });
  });

  /**
   * Each scope of an item ref that writes a `max-attempts`, by the ref and the scope: a limit
   * (pantry's `MaxAttempts`, at least 1) or none (`UnlimitedAttempts`, `max-attempts="0"`).
   */
  const attemptScopes = g
    .query("attemptScopes", qti.layer)
    .rule((r) => {
      const {
        package: pkg,
        path,
        scope,
        start,
      } = r.vars({ attemptScope: refScopes.bind({}) }).attemptScope;

      return r
        .atom(refScopes.bind({}), { package: pkg, path, scope, start })
        .atom(MaxAttempts, { package: pkg, path, scope })
        .project({ package: pkg, path, scope, start });
    })
    .rule((r) => {
      const {
        package: pkg,
        path,
        scope,
        start,
      } = r.vars({ unlimitedScope: refScopes.bind({}) }).unlimitedScope;

      return r
        .atom(refScopes.bind({}), { package: pkg, path, scope, start })
        .atom(UnlimitedAttempts, { package: pkg, path, scope })
        .project({ package: pkg, path, scope, start });
    });

  /**
   * The nearest scope of an item ref that writes a `max-attempts`, the one that starts last.
   */
  const nearestAttempts = g.query("nearestAttempts", qti.layer).rule((r) => {
    const {
      package: pkg,
      path,
      scope,
      start,
    } = r.vars({ nearestAttemptScope: attemptScopes.bind({}) }).nearestAttemptScope;

    return r
      .atom(attemptScopes.bind({}), { package: pkg, path, scope, start })
      .project({ package: pkg, path, scope: r.max(scope), start });
  });

  /**
   * Each member's `max-attempts` in force, a bigint: the nearest scope's, 0 where it writes no
   * limit ("A value of 0 indicates no limit", Table 7.19.1), else QTI's 1.
   */
  const attemptsInForce = g
    .query("attemptsInForce", qti.layer)
    .rule((r) => {
      const {
        package: pkg,
        path,
        scope,
        start,
      } = r.vars({ stated: nearestAttempts.bind({}) }).stated;
      const { attempts } = r.vars({ attemptsInForce: MaxAttempts }).attemptsInForce;

      return r
        .atom(nearestAttempts.bind({}), { package: pkg, path, scope, start })
        .atom(MaxAttempts, { attempts, package: pkg, path, scope })
        .project({ maxAttempts: g.cast(g.int8, attempts), package: pkg, path, start });
    })
    .rule((r) => {
      const {
        package: pkg,
        path,
        scope,
        start,
      } = r.vars({ statedUnlimited: nearestAttempts.bind({}) }).statedUnlimited;

      return r
        .atom(nearestAttempts.bind({}), { package: pkg, path, scope, start })
        .atom(UnlimitedAttempts, { package: pkg, path, scope })
        .project({ maxAttempts: g.int8.of(0n), package: pkg, path, start });
    })
    .rule((r) => {
      const { package: pkg, path, start } = r.vars({ defaultAttempts: TestMember }).defaultAttempts;

      return r
        .atom(TestMember, { package: pkg, path, start })
        .select(r.antijoin(nearestAttempts.bind({}), { package: pkg, path, start }))
        .project({ maxAttempts: g.int8.of(1n), package: pkg, path, start });
    });

  /**
   * Each member's value in force of a boolean setting: the nearest scope's, else QTI's default.
   *
   * @param name The query's name.
   * @param setting The setting.
   * @param byDefault Its default where no scope writes it.
   * @returns The query, by the member, with its `value`.
   */
  const inForceOr = (
    name: string,
    setting: "allow-review" | "show-feedback" | "show-solution",
    byDefault: boolean,
  ) =>
    g
      .query(name, qti.layer)
      .rule((r) => {
        const {
          package: pkg,
          path,
          start,
          value,
        } = r.vars({ stated: settingsInForce.bind({}) }).stated;

        return r
          .atom(settingsInForce.bind({}), {
            package: pkg,
            path,
            setting: SessionSetting.one.of(setting),
            start,
            value,
          })
          .project({ package: pkg, path, start, value });
      })
      .rule((r) => {
        const { package: pkg, path, start } = r.vars({ unstated: TestMember }).unstated;

        return r
          .atom(TestMember, { package: pkg, path, start })
          .select(
            r.antijoin(nearestSettings.bind({}), {
              package: pkg,
              path,
              setting: SessionSetting.one.of(setting),
              start,
            }),
          )
          .project({ package: pkg, path, start, value: g.bool.of(byDefault) });
      });

  const feedbackQuery = inForceOr("feedbackInForce", "show-feedback", false);
  const solutionQuery = inForceOr("solutionInForce", "show-solution", false);
  const reviewQuery = inForceOr("reviewInForce", "allow-review", true);
  const feedbackInForce = feedbackQuery.bind({});
  const solutionInForce = solutionQuery.bind({});
  const reviewInForce = reviewQuery.bind({});

  /**
   * Each member's `max-attempts`, `show-feedback`, `show-solution` and `allow-review` in force, one
   * row a member, with its item's package and document, the member's name in a sitting
   * (`ItemSession`'s `package` and `path`; the test's package, or the one a `qti-package:` item ref
   * names, spec reading `package-item-ref`), by which an item session reads its control.
   */
  const memberControls = g.query("memberControls", qti.layer).rule((r) => {
    const {
      document,
      itemPackage,
      package: pkg,
      path,
      start,
    } = r.vars({ controlled: TestMember }).controlled;
    const { maxAttempts } = r.vars({ memberAttempts: attemptsInForce.bind({}) }).memberAttempts;
    const { value: showFeedback } = r.vars({ memberFeedback: feedbackInForce }).memberFeedback;
    const { value: showSolution } = r.vars({ memberSolution: solutionInForce }).memberSolution;
    const { value: allowReview } = r.vars({ memberReview: reviewInForce }).memberReview;

    return r
      .atom(TestMember, { document, itemPackage, package: pkg, path, start })
      .atom(attemptsInForce.bind({}), { maxAttempts, package: pkg, path, start })
      .atom(feedbackInForce, { package: pkg, path, start, value: showFeedback })
      .atom(solutionInForce, { package: pkg, path, start, value: showSolution })
      .atom(reviewInForce, { package: pkg, path, start, value: allowReview })
      .project({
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
  const individualRefs = g.query("individualRefs", qti.layer).rule((r) => {
    const {
      item,
      package: pkg,
      part,
      path,
      start,
    } = r.vars({ individualRef: TestMember }).individualRef;

    return r
      .atom(TestMember, { item, package: pkg, part, path, start })
      .atom(TestPart, {
        package: pkg,
        path,
        start: part,
        submission: SubmissionMode.value.individual,
      })
      .project({ item, package: pkg, path, start });
  });

  /**
   * Each individual ref whose `validate-responses` in force is true.
   */
  const validatedMembers = g.query("validatedMembers", qti.layer).rule((r) => {
    const {
      item,
      package: pkg,
      path,
      start,
    } = r.vars({ validatedRef: individualRefs.bind({}) }).validatedRef;

    return r
      .atom(individualRefs.bind({}), { item, package: pkg, path, start })
      .atom(settingsInForce.bind({}), {
        package: pkg,
        path,
        setting: SessionSetting.value["validate-responses"],
        start,
        value: g.bool.of(true),
      })
      .project({ item, package: pkg, path, start });
  });

  /**
   * Each individual ref whose `max-attempts` in force is 0, no limit.
   */
  const unlimitedMembers = g.query("unlimitedMembers", qti.layer).rule((r) => {
    const {
      item,
      package: pkg,
      path,
      start,
    } = r.vars({ unlimitedRef: individualRefs.bind({}) }).unlimitedRef;
    const { maxAttempts } = r.vars({ noLimit: attemptsInForce.bind({}) }).noLimit;

    return r
      .atom(individualRefs.bind({}), { item, package: pkg, path, start })
      .atom(attemptsInForce.bind({}), { maxAttempts, package: pkg, path, start })
      .select(g.eq(maxAttempts, 0n))
      .project({ item, package: pkg, path, start });
  });

  /**
   * Every query built here, for the level to carry up to the module that exports it (descOf reaches
   * none other).
   */
  const declarations: ReadonlyArray<Declaration> = [
    refScopes,
    statingScopes,
    nearestSettings,
    settingsInForce,
    attemptScopes,
    nearestAttempts,
    attemptsInForce,
    feedbackQuery,
    solutionQuery,
    reviewQuery,
    memberControls,
    individualRefs,
    validatedMembers,
    unlimitedMembers,
  ];

  return {
    declarations,
    individualRefs,
    memberControls,
    unlimitedMembers,
    validatedMembers,
  } as const;
};
