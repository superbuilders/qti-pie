/**
 * The extractor of a test document's test facts (design T, section (a), "Test facts"): one walk of
 * the test's canonical tree, its every fact a function of the stored text and its place, each row
 * stating its own `package`.
 *
 * Each fact ports the meaning of the view the shredded store derived it by (pantry's
 * `qti/overlay-queries/tests.ts` at 5fa6c9af, cited per relation), and the delivery level's
 * test-local undelivered rules (the ledger's `delivery.ts` `undeliveredTests` at c94de380, cited
 * per rule) are judged here and written as sparse `UndeliverableTest` rows, so a delivered test is
 * one negation probe. Every `start` is the element's preorder position as `walk`
 * (`#qti/grammar/judge.ts`) numbers it, `Node.start`'s numbering, and every owner field (`part`,
 * `section`, `parent`, `scope`) the owning element's `start`. Every value is read as its
 * attribute's domain normalizes it (`attributeValueOf`).
 *
 * @module
 */
import type * as gSchema from "@bjornpagen/grizzle/schema";
import { vocabularyNamespaces } from "#qti/vocab/namespaces.ts";
import { Option } from "effect";
import { handleOf } from "#qti/import/handles.ts";
import { booleanOf } from "#qti/grammar/domains.ts";
import { attributeValueOf, walk } from "#qti/grammar/judge.ts";
import { grammar } from "#qti/grammar/production.ts";
import type { Visited } from "#qti/grammar/judge-terms.ts";
import { baseIn, documentBase, hrefTextOf, packageItemRefOf, resolveIn } from "#qti/import/href.ts";
import type { HrefBase, HrefResolution, PackageItemResolution } from "#qti/import/href.ts";
import type { AdmittedDocument } from "#qti/import/admit.ts";
import type {
  AdaptivePoolItem,
  AdaptiveRef,
  AdaptiveRefTarget,
  AdaptiveSection,
  ItemRefSection,
  ItemRefTrait,
  LateSubmission,
  MaxAttempts,
  UnlimitedAttempts,
  MaxTime,
  MinTime,
  Section,
  SectionShuffle,
  SessionControl,
  Subsection,
  TestIdentifier,
  TestMember,
  TestPart,
  TestPartTitle,
  TestRoot,
  Scope,
  UndeliverableTest,
} from "#qti/qti/tests.schema.ts";
import { navigationModeValues, submissionModeValues, undeliveredRuleValues } from "#qti/qti/rosters.schema.ts";

/**
 * The traits a delivery of a test reads of an item its member names (pantry's old `ItemTrait`,
 * `qti/overlay-queries/tests.ts` at 5fa6c9af, `itemTraitRule`), each a fact of the item document:
 * its `identifier`; `adaptive`, its `adaptive` read true (`ItemMode.adaptive`);
 * `hasTemplateProcessing`, a `qti-template-processing` it holds (`ItemMode.hasTemplateProcessing`);
 * `partialCredit`, a mapping it declares or applies (`ItemMode.hasPartialCredit`); `autoplay`, an
 * audio or video element that autoplays (`ItemMode.hasAutoplay`); `upload`, a
 * `qti-upload-interaction` it holds; `fileDeclaration`, a declaration of base type `file`;
 * `unscored`, no `SCORE` outcome declaration of cardinality `single` and base type `float` (reading
 * `cat-score-declared`).
 */
export interface ItemSummary {
  readonly adaptive: boolean;
  readonly autoplay: boolean;
  readonly fileDeclaration: boolean;
  readonly hasTemplateProcessing: boolean;
  readonly identifier: string;
  readonly partialCredit: boolean;
  readonly unscored: boolean;
  readonly upload: boolean;
}

/**
 * What a test's facts read beside its own document: its package's name, and each item document of
 * that package by its path, summarized ({@link ItemSummary}), none for a path that holds no item.
 */
export interface TestContext {
  readonly itemOf: (path: string) => Option.Option<ItemSummary>;
  readonly package: gSchema.Sha256;
  /**
   * The root of an entry a `qti-usagedata-ref` names, as `{namespace}local`
   * (`QtiPackage.usageDataRoots`), none where it is no XML document.
   */
  readonly usageDataRootOf: (path: string) => Option.Option<string>;
}

/**
 * An item ref that names another package's item by a `qti-package:` href (spec reading
 * `package-item-ref`): the ref's place in the test and the item it names. Its traits are read from
 * the item's own package, which the caller reads (`itemTraitsOf`) and writes as `ItemRefTrait`.
 */
export interface ForeignItemRef {
  readonly itemPackage: gSchema.Sha256;
  readonly itemPath: string;
  readonly path: string;
  readonly start: bigint;
}

/**
 * A relation's row as a write inserts it.
 */
type Row<R> = gSchema.CallerRow<R>;

/**
 * A test document's test facts, one array per relation, every row stating its own `package`, and
 * the item refs whose item is another package's ({@link ForeignItemRef}).
 */
export interface TestFacts {
  readonly AdaptivePoolItem: readonly Row<typeof AdaptivePoolItem>[];
  readonly AdaptiveRef: readonly Row<typeof AdaptiveRef>[];
  readonly AdaptiveRefTarget: readonly Row<typeof AdaptiveRefTarget>[];
  readonly AdaptiveSection: readonly Row<typeof AdaptiveSection>[];
  readonly foreign: readonly ForeignItemRef[];
  readonly ForeignPrefixedRead: readonly ForeignPrefixedReadRow[];
  readonly ItemRefSection: readonly Row<typeof ItemRefSection>[];
  readonly ItemRefTrait: readonly Row<typeof ItemRefTrait>[];
  readonly LateSubmission: readonly Row<typeof LateSubmission>[];
  readonly MaxAttempts: readonly Row<typeof MaxAttempts>[];
  readonly UnlimitedAttempts: readonly Row<typeof UnlimitedAttempts>[];
  readonly MaxTime: readonly Row<typeof MaxTime>[];
  readonly MinTime: readonly Row<typeof MinTime>[];
  readonly Section: readonly Row<typeof Section>[];
  readonly SectionShuffle: readonly Row<typeof SectionShuffle>[];
  readonly SessionControl: readonly Row<typeof SessionControl>[];
  readonly Subsection: readonly Row<typeof Subsection>[];
  readonly TestIdentifier: readonly Row<typeof TestIdentifier>[];
  readonly TestMember: readonly Row<typeof TestMember>[];
  readonly TestPart: readonly Row<typeof TestPart>[];
  readonly TestPartTitle: readonly Row<typeof TestPartTitle>[];
  readonly TestRoot: readonly Row<typeof TestRoot>[];
  readonly Scope: readonly Row<typeof Scope>[];
  readonly UndeliverableTest: readonly Row<typeof UndeliverableTest>[];
}

/**
 * {@link TestFacts} as a test's walk builds them, each relation's array its own.
 */
type TestFactsBuilt = { -readonly [K in keyof TestFacts]: TestFacts[K][number][] };

/**
 * A test-local rule a test breaks where the runtime does not deliver it.
 */
type Rule = (typeof undeliveredRuleValues)[number];

/**
 * The elements a delivered test holds none of: what this runtime does not deliver, each a construct
 * of QTI 3.0.1's test whose rules it would have to keep (§2.8.1 selection, §2.8.3 pre-conditions
 * and branching, Table 7.19 item session control, Table 5.6 an item ref's template defaults, Table
 * 5.157 test feedback, a stylesheet anywhere in the test, the test's own or a rubric block's, and a
 * section ref or include whose sections the test does not hold itself). A test's and a part's
 * rubric blocks are delivered; a section's, and a printed variable in any, are refused by rules of
 * their own (the ledger's `delivery.ts` `undeliveredKinds`, c94de380:141).
 */
export const undeliveredKinds: ReadonlySet<string> = new Set([
  "qti-selection",
  "qti-pre-condition",
  "qti-branch-rule",
  "qti-template-default",
  "qti-test-feedback",
  "qti-stylesheet",
]);

/**
 * The greatest `max-time` a delivered test states, in seconds: its applied limit, at most four
 * times it, stays a bigint of microseconds. A test that states more is no test this runtime times,
 * a stated limit, never a cap of QTI's NonNegativeDouble: about 31,700 years (the ledger's
 * `delivery.ts` `longestMaxTime`, c94de380:161).
 *
 * @limitKind derived
 * @owner the test runtime
 * @unit seconds
 * @scope a delivered test's root `max-time`
 * @derivation a bigint's 9.2e18 microseconds over the largest multiplier, 4, rounded down to a power of ten
 */
export const longestMaxTime = 1e12;

/**
 * The boolean settings of an item session control a scope writes (QTI 3.0.1 Table 7.19): the
 * `SessionSetting` roster, each its attribute's name.
 */
const sessionSettings = [
  "allow-comment",
  "allow-review",
  "allow-skipping",
  "show-feedback",
  "show-solution",
  "validate-responses",
] as const;

/**
 * The root a usage-data ref's target is (QTI 3.0.1 §5.3.4, `ud:usageData` of the usage-data
 * namespace), as `{namespace}local`: the ledger sends the target to the CAT engine as usage data
 * (reading `cat-usagedata`), so a target of another root refuses its section, as c94de380's
 * `usagedataNotUsageData` did. A metadata ref refuses it always, until a reader of one exists.
 */
const usageDataRoot = `{${vocabularyNamespaces.ud.namespace}}usageData`;

/**
 * The adaptive refs beside an engine's (QTI 3.0.1 §5.3.2–4), by kind, with the role each holds.
 */
const adaptiveRefRoles: ReadonlyMap<string, "metadata" | "settings" | "usagedata"> = new Map([
  ["qti-adaptive-settings-ref", "settings"],
  ["qti-usagedata-ref", "usagedata"],
  ["qti-metadata-ref", "metadata"],
]);

/**
 * The largest `xs:int` (XML Schema Part 2 §3.3.17), `MaxAttempts.attempts`' type's bound.
 */
const int4Max = 2_147_483_647;

/**
 * An element as the extractor holds it after the walk: what the walk met, and its parent's start.
 */
interface Met extends Visited {
  readonly parent: bigint;
}

/**
 * A member of the test: an item ref that names an item, with the item's package and document.
 */
interface Member {
  readonly document: string;
  readonly foreign: boolean;
  readonly item: string;
  readonly itemPackage: gSchema.Sha256;
  readonly part: bigint;
  readonly section: bigint;
  readonly start: bigint;
}

/**
 * Read a boolean attribute of an element, by its domain's normalization and `xs:boolean`'s lexical
 * space.
 *
 * @param met - The element.
 * @param name - The attribute.
 * @returns Its value; none where the element holds no such attribute.
 */
const booleanAt = (met: Met, name: string): Option.Option<boolean> =>
  Option.flatMap(attributeValueOf(met.element, name), booleanOf);

/**
 * Read a test document's test facts.
 *
 * @param test - The test document, as admission read it.
 * @param context - Its package and the package's items.
 * @returns Its facts and its foreign item refs.
 */
export const testFactsOf = (test: AdmittedDocument, context: TestContext): TestFacts => {
  const pkg = context.package;
  const { path } = test;
  const at = { package: pkg, path } as const;
  const elements: Met[] = [];
  const byPath = new Map<string, Met>();
  const bases = new Map<string, HrefBase>();
  const resolutions = new Map<bigint, HrefResolution | PackageItemResolution>();
  const root = documentBase(path);

  walk(test.tree, (visited) => {
    const parentPath = visited.path.slice(0, visited.path.lastIndexOf("/"));
    const parent = byPath.get(parentPath);
    const met: Met = { ...visited, parent: parent?.start ?? 0n };
    elements.push(met);
    byPath.set(visited.path, met);
    const base = Option.match(attributeValueOf(visited.element, "xml:base"), {
      onNone: () => bases.get(parentPath) ?? root,
      onSome: (value) => baseIn(hrefTextOf(value), bases.get(parentPath) ?? root),
    });
    bases.set(visited.path, base);
    const href = attributeValueOf(visited.element, "href");
    if (Option.isSome(href)) {
      const value = hrefTextOf(href.value);
      resolutions.set(
        visited.start,
        visited.kind === "qti-assessment-item-ref"
          ? Option.getOrElse(packageItemRefOf(value), () => resolveIn(value, base))
          : resolveIn(value, base),
      );
    }
  });

  const byStart = new Map(elements.map((met) => [met.start, met] as const));
  const ancestorsOf = (met: Met): readonly Met[] => {
    const out: Met[] = [];
    for (let up = byStart.get(met.parent); up !== undefined; up = byStart.get(up.parent)) {
      out.push(up);
    }

    return out;
  };
  const partOf = (met: Met): bigint | undefined =>
    ancestorsOf(met).find(({ kind }) => kind === "qti-test-part")?.start;
  const identifierOf = (met: Met): string =>
    Option.getOrElse(attributeValueOf(met.element, "identifier"), () => "");
  const childrenOf = (start: bigint): readonly Met[] =>
    elements.filter((met) => met.parent === start && met.start !== start);

  const testRoot = elements.find(
    ({ kind, parent }) => kind === "qti-assessment-test" && parent === 0n,
  );
  const rules = new Set<Rule>();
  const facts: TestFactsBuilt = {
    AdaptivePoolItem: [],
    AdaptiveRef: [],
    AdaptiveRefTarget: [],
    AdaptiveSection: [],
    ForeignPrefixedRead: [],
    ItemRefSection: [],
    ItemRefTrait: [],
    LateSubmission: [],
    MaxAttempts: [],
    MaxTime: [],
    MinTime: [],
    Scope: [],
    Section: [],
    SectionShuffle: [],
    SessionControl: [],
    Subsection: [],
    TestIdentifier: [],
    TestMember: [],
    TestPart: [],
    TestPartTitle: [],
    TestRoot: [],
    UndeliverableTest: [],
    UnlimitedAttempts: [],
    foreign: [],
  };
  if (testRoot === undefined) {
    return facts;
  }

  /**
   * TestRoot (old `testRootRows`): the document's root `qti-assessment-test`, its identifier.
   */
  const parts = elements.filter(({ kind }) => kind === "qti-test-part");
  facts.TestRoot.push({
    ...at,
    parts: BigInt(parts.length),
    root: "test",
    start: testRoot.start,
    test: identifierOf(testRoot),
  });
  facts.Scope.push({ ...at, scopeKind: "test", start: testRoot.start });

  /**
   * TestPart (old `testPartRows`): each part, its identifier and its two modes, ordered from 0 in
   * document order; TestPartTitle where it writes a title.
   */
  const submissionOf = new Map<bigint, string>();
  parts.forEach((part, ordinal) => {
    const navigation = Option.getOrElse(
      attributeValueOf(part.element, "navigation-mode"),
      () => "",
    );
    const submission = Option.getOrElse(
      attributeValueOf(part.element, "submission-mode"),
      () => "",
    );
    submissionOf.set(part.start, submission);
    facts.Scope.push({ ...at, scopeKind: "part", start: part.start });
    for (const [mode, held] of Option.toArray(
      Option.all([
        handleOf(navigationModeValues, navigation),
        handleOf(submissionModeValues, submission),
      ]),
    )) {
      facts.TestIdentifier.push({
        ...at,
        identifier: identifierOf(part),
        scopeKind: "part",
        start: part.start,
      });
      facts.TestPart.push({
        ...at,
        navigation: mode,
        ordinal: BigInt(ordinal),
        part: identifierOf(part),
        parts: BigInt(parts.length),
        scopeKind: "part",
        start: part.start,
        submission: held,
      });
    }
    Option.map(attributeValueOf(part.element, "title"), (title) =>
      facts.TestPartTitle.push({ ...at, start: part.start, title }),
    );
  });
  /**
   * Section and Subsection: each section, its part, its identifier, its ordinal among its parent's
   * sections from 0; a section under a section, its parent's start beside it.
   */
  const sections = elements.filter(({ kind }) => kind === "qti-assessment-section");
  const ordinals = new Map<bigint, number>();
  for (const section of sections) {
    const part = partOf(section) ?? 0n;
    const ordinal = ordinals.get(section.parent) ?? 0;
    ordinals.set(section.parent, ordinal + 1);
    facts.Scope.push({ ...at, scopeKind: "section", start: section.start });
    facts.TestIdentifier.push({
      ...at,
      identifier: identifierOf(section),
      scopeKind: "section",
      start: section.start,
    });
    facts.Section.push({
      ...at,
      identifier: identifierOf(section),
      ordinal: BigInt(ordinal),
      part,
      scopeKind: "section",
      start: section.start,
    });
    if (section.parentKind === "qti-assessment-section") {
      facts.Subsection.push({ ...at, parent: section.parent, section: section.start });
    }
  }

  /**
   * TestMember (old `testMemberRows`, with `ItemRefTarget`): each item ref that names an item,
   * its own package's item document at its resolved path, or another package's by a
   * `qti-package:` href, in document order, `k` from 0; its section is the section that holds it,
   * its part the part whose interval holds it. An item ref that names no item, an LTI link, an
   * href outside the package or one that resolves to no item document, is no member, and its
   * test is not delivered (rule `test-item-ref-unresolved`, old `undeliverable`'s last rule).
   */
  const members: Member[] = [];
  const refs = elements.filter(({ kind }) => kind === "qti-assessment-item-ref");
  for (const ref of refs) {
    facts.Scope.push({ ...at, scopeKind: "member", start: ref.start });
    const resolution = resolutions.get(ref.start);
    const part = partOf(ref);
    const named: Option.Option<Omit<Member, "part" | "section" | "start">> =
      resolution === undefined || part === undefined
        ? Option.none()
        : resolution.scope === "package"
          ? Option.some({
              document: resolution.itemPath,
              foreign: true,
              item: identifierOf(ref),
              itemPackage: resolution.itemPackage,
            })
          : resolution.scope === "entry"
            ? Option.map(context.itemOf(resolution.path), () => ({
                document: resolution.path,
                foreign: false,
                item: identifierOf(ref),
                itemPackage: pkg,
              }))
            : Option.none();
    if (Option.isNone(named) || part === undefined) {
      rules.add("test-item-ref-unresolved");
      continue;
    }

    members.push({ ...named.value, part, section: ref.parent, start: ref.start });
  }

  members.forEach((member, k) => {
    facts.TestIdentifier.push({
      ...at,
      identifier: member.item,
      scopeKind: "member",
      start: member.start,
    });
    facts.TestMember.push({
      ...at,
      document: member.document,
      item: member.item,
      itemPackage: member.itemPackage,
      k: BigInt(k),
      kind: "itemRef",
      name: "href",
      part: member.part,
      root: "item",
      scopeKind: "member",
      section: member.section,
      start: member.start,
    });
    const ref = byStart.get(member.start);
    for (const section of ref === undefined ? [] : ancestorsOf(ref)) {
      if (section.kind === "qti-assessment-section") {
        facts.ItemRefSection.push({
          ...at,
          identifier: identifierOf(section),
          section: section.start,
          start: member.start,
        });
      }
    }

    if (member.foreign) {
      facts.foreign.push({
        itemPackage: member.itemPackage,
        itemPath: member.document,
        path,
        start: member.start,
      });
      return;
    }

    Option.map(context.itemOf(member.document), (item) => {
      const traits = [
        ["adaptive", item.adaptive],
        ["templateProcessing", item.hasTemplateProcessing],
        ["partialCredit", item.partialCredit],
        ["autoplay", item.autoplay],
        ["upload", item.upload],
        ["fileDeclaration", item.fileDeclaration],
        ["unscored", item.unscored],
      ] as const;
      for (const [trait, holds] of traits) {
        if (holds) {
          facts.ItemRefTrait.push({ ...at, start: member.start, trait });
        }
      }
    });
  });

  const memberAt = new Map(members.map((member) => [member.start, member] as const));
  const traitsAt = (start: bigint): ReadonlySet<string> =>
    new Set(facts.ItemRefTrait.filter((row) => row.start === start).map(({ trait }) => trait));

  for (const limits of elements.filter(({ kind }) => kind === "qti-time-limits")) {
    const scope = limits.parent;
    Option.map(attributeValueOf(limits.element, "max-time"), (value) =>
      facts.MaxTime.push({ ...at, scope, seconds: String(Number(value)) }),
    );
    Option.map(attributeValueOf(limits.element, "min-time"), (value) =>
      facts.MinTime.push({ ...at, scope, seconds: String(Number(value)) }),
    );
    if (Option.contains(booleanAt(limits, "allow-late-submission"), true)) {
      facts.LateSubmission.push({ ...at, scope });
    }
  }

  /**
   * SessionControl and MaxAttempts (old `sessionControlRows` and `maxAttemptsRows`): each boolean
   * setting a `qti-item-session-control` writes, and its `max-attempts` within `xs:int`, at its
   * parent, the scope. A `max-attempts` of 0 means unlimited (QTI 3.0.1 Table 7.19.1), an
   * `UnlimitedAttempts` row, apart from a scope that writes none, which inherits: a stored
   * `MaxAttempts` is a limit, at least 1. Every stated value, 0 among them, is kept
   * in `attemptsStated` for the undelivered rules, which read 0 as the ledger's did.
   */
  const attemptsStated: { readonly attempts: number; readonly scope: bigint }[] = [];
  for (const control of elements.filter(({ kind }) => kind === "qti-item-session-control")) {
    const scope = control.parent;
    for (const setting of sessionSettings) {
      Option.map(booleanAt(control, setting), (value) =>
        facts.SessionControl.push({ ...at, scope, setting, value }),
      );
    }

    Option.map(attributeValueOf(control.element, "max-attempts"), (value) => {
      const attempts = Number(value);
      if (Number.isInteger(attempts) && Math.abs(attempts) <= int4Max) {
        attemptsStated.push({ attempts, scope });
        if (attempts >= 1) {
          facts.MaxAttempts.push({ ...at, attempts: BigInt(attempts), scope });
        } else if (attempts === 0) {
          facts.UnlimitedAttempts.push({ ...at, scope });
        }
      }
    });
  }

  /**
   * SectionShuffle (old `sectionShuffleRows`): a section whose `qti-ordering` shuffles.
   */
  const shuffling = new Set<bigint>();
  for (const ordering of elements.filter(({ kind }) => kind === "qti-ordering")) {
    if (Option.contains(booleanAt(ordering, "shuffle"), true)) {
      shuffling.add(ordering.parent);
      facts.SectionShuffle.push({ ...at, section: ordering.parent });
    }
  }

  for (const section of sections) {
    const selection = childrenOf(section.start).find(
      ({ kind }) => kind === "qti-adaptive-selection",
    );
    const part = partOf(section);
    if (selection === undefined || part === undefined) {
      continue;
    }

    const engine = childrenOf(selection.start)
      .filter(({ kind }) => kind === "qti-adaptive-engine-ref")
      .flatMap((ref) => Option.toArray(attributeValueOf(ref.element, "href")))[0];
    if (engine === undefined) {
      continue;
    }

    facts.AdaptiveSection.push({
      ...at,
      engine,
      identifier: identifierOf(section),
      part,
      section: section.start,
    });
    const roles = new Set<string>();
    for (const ref of childrenOf(selection.start)) {
      const role = adaptiveRefRoles.get(ref.kind);
      const href = attributeValueOf(ref.element, "href");
      if (role === undefined || Option.isNone(href)) {
        continue;
      }

      roles.add(role);
      facts.AdaptiveRef.push({ ...at, href: href.value, role, section: section.start });
      const resolution = resolutions.get(ref.start);
      if (resolution?.scope === "entry") {
        facts.AdaptiveRefTarget.push({
          ...at,
          role,
          section: section.start,
          target: resolution.path,
        });
        const usageData =
          role === "usagedata" &&
          Option.contains(context.usageDataRootOf(resolution.path), usageDataRoot);
        if (role === "metadata" || (role === "usagedata" && !usageData)) {
          rules.add("test-adaptive-refused");
        }
      } else {
        rules.add("test-adaptive-refused");
      }
    }

    const nested = childrenOf(section.start).some(
      ({ kind }) =>
        kind === "qti-assessment-section" ||
        kind === "qti-assessment-section-ref" ||
        kind === "xi:include",
    );
    const pool = members.filter((member) => member.section === section.start);
    const refsHeld = childrenOf(section.start).some(
      ({ kind }) => kind === "qti-assessment-item-ref",
    );
    if (
      nested ||
      section.parentKind !== "qti-test-part" ||
      !refsHeld ||
      !roles.has("settings") ||
      pool.some((member) => traitsAt(member.start).has("unscored"))
    ) {
      rules.add("test-adaptive-refused");
    }

    for (const member of pool) {
      facts.AdaptivePoolItem.push({
        ...at,
        document: member.document,
        item: member.item,
        itemPackage: member.itemPackage,
        section: section.start,
        start: member.start,
      });
    }

    const partRow = facts.TestPart.find((row) => row.start === part);
    if (partRow?.navigation === "nonlinear") {
      rules.add("test-adaptive-nonlinear");
    }

    if (partRow?.submission === "simultaneous") {
      rules.add("test-adaptive-simultaneous");
    }
  }

  /**
   * The undelivered rules (the ledger's `undeliveredTests`, c94de380 delivery.ts:365-670), each
   * judged over the facts above. A timing scope is the test root or any part, in a test of any
   * number of parts: the ledger's own `TimingScope` (c94de380 ledger.ts:455-471), read from the
   * source rather than the relayed "root only in a one-part test"; the two differ only for a test
   * of several parts with root time limits, which `test-multipart-root-time-limits` already holds
   * back. An individual ref is a member of a part whose submission
   * mode is `individual` (`IndividualRef`, member-controls.ts:245-257).
   */
  const timing = new Set<bigint>([testRoot.start, ...parts.map(({ start }) => start)]);
  const individual = (start: bigint): boolean => {
    const member = memberAt.get(start);

    return member !== undefined && submissionOf.get(member.part) === "individual";
  };
  const minAt = new Map(facts.MinTime.map((row) => [row.scope, Number(row.seconds)] as const));
  const limits = elements.filter(({ kind }) => kind === "qti-time-limits");
  for (const met of elements) {
    if (undeliveredKinds.has(met.kind)) {
      rules.add("test-undelivered-element");
    }

    if (met.kind === "qti-rubric-block.test" && met.parentKind === "qti-assessment-section") {
      rules.add("test-section-rubric");
    }

    if (met.kind === "qti-printed-variable") {
      rules.add("test-printed-variable");
    }

    if (met.parentKind === "qti-ordering") {
      rules.add("test-ordering-extension");
    }

    if (met.kind === "qti-assessment-section-ref") {
      rules.add("test-section-ref");
    }

    if (met.kind === "xi:include" && met.parentKind === "qti-assessment-section") {
      rules.add("test-section-include");
    }

    if (met.kind === "qti-selection" && Option.contains(booleanAt(met, "with-replacement"), true)) {
      rules.add("test-selection-with-replacement");
    }

    if (
      met.kind === "qti-item-session-control" &&
      met.parentKind === "qti-assessment-item-ref" &&
      !individual(met.parent)
    ) {
      rules.add("test-item-ref-control-outside-individual");
    }

    if (shuffling.has(met.parent) && met.kind === "qti-assessment-section") {
      rules.add("test-shuffle-nested-section");
    }

    if (
      shuffling.has(met.parent) &&
      met.kind === "qti-assessment-item-ref" &&
      Option.contains(booleanAt(met, "fixed"), true)
    ) {
      rules.add("test-shuffle-fixed-item-ref");
    }
  }

  if (
    limits.some(
      ({ parentKind }) => parentKind !== "qti-assessment-test" && parentKind !== "qti-test-part",
    )
  ) {
    rules.add("test-time-limits-scope");
  }

  const rootLimits = limits.some(({ parentKind }) => parentKind === "qti-assessment-test");
  if (rootLimits && parts.length >= 2) {
    rules.add("test-multipart-root-time-limits");
  }

  if (rootLimits && limits.some(({ parentKind }) => parentKind === "qti-test-part")) {
    rules.add("test-both-root-and-part-time-limits");
  }

  for (const { scope, seconds } of facts.MinTime) {
    if (timing.has(scope) && Number(seconds) > longestMaxTime) {
      rules.add("test-min-time-bound");
    }
  }

  for (const { scope, seconds } of facts.MaxTime) {
    if (!timing.has(scope)) {
      continue;
    }

    if (Number(seconds) <= 0 || Number(seconds) > longestMaxTime) {
      rules.add("test-max-time-bound");
    }

    const minimum = minAt.get(scope);
    if (minimum !== undefined && minimum > Number(seconds)) {
      rules.add("test-min-exceeds-max-time");
    }
  }

  for (const { scope, setting, value } of facts.SessionControl) {
    if (setting === "allow-skipping" && !value) {
      rules.add("test-disallow-skipping");
    }

    if (setting === "allow-comment" && value) {
      rules.add("test-allow-comment");
    }

    if (setting === "validate-responses" && value && !individual(scope)) {
      rules.add("test-validate-responses-outside-individual");
    }
  }

  for (const { attempts, scope } of attemptsStated) {
    if (attempts !== 0 && attempts !== 1) {
      rules.add("test-max-attempts-value");
    }

    if (attempts === 0 && !individual(scope)) {
      rules.add("test-unlimited-attempts-outside-individual");
    }
  }

  for (const rule of [...rules].toSorted()) {
    facts.UndeliverableTest.push({ ...at, rule });
  }

  for (const row of foreignPrefixedReadsOf(
    test,
    pkg,
    members
      .filter(({ foreign }) => foreign)
      .flatMap((member) => {
        const ref = byStart.get(member.start);

        return ref === undefined
          ? []
          : [
              {
                document: member.document,
                identifier: member.item,
                itemPackage: member.itemPackage,
                mapped: new Set(
                  childrenOf(ref.start).flatMap((child) =>
                    child.kind === "qti-variable-mapping"
                      ? Option.toArray(attributeValueOf(child.element, "target-identifier"))
                      : [],
                  ),
                ),
                replaceable: ancestorsOf(ref).some((section) =>
                  childrenOf(section.start).some(
                    (child) =>
                      child.kind === "qti-selection" &&
                      Option.contains(booleanAt(child, "with-replacement"), true),
                  ),
                ),
                start: member.start,
              },
            ];
      }),
  )) {
    facts.ForeignPrefixedRead.push(row);
  }

  return facts;
};

/**
 * The processing kinds whose `identifier` names the variable they set (old `setterKinds`), whose
 * `identifier` is no read.
 */
const setterKinds: ReadonlySet<string> = new Set([
  "qti-lookup-outcome-value",
  "qti-set-correct-response",
  "qti-set-default-value",
  "qti-set-outcome-value",
  "qti-set-template-value",
]);

/**
 * Each attribute a variable reference is read from, by `kind name` (the grammar's
 * `VariableReference`), a setter's `identifier` aside.
 */
const readingAttributes: ReadonlySet<string> = (() => {
  const reading = new Set<string>();
  for (const { attribute, kind } of grammar.references.variableReference.rows) {
    if (!(setterKinds.has(kind) && attribute === "identifier")) {
      reading.add(`${kind} ${attribute}`);
    }
  }

  return reading;
})();

/**
 * The built-in variables every item holds (reading `prefixed-built-in-variables`): `numAttempts`,
 * `duration`, `completionStatus` and `QTI_CONTEXT`, as the grammar's `BuiltInVariable` lists them
 * under an item's root.
 */
const itemBuiltIns: ReadonlySet<string> = (() => {
  const variables = new Set<string>();
  for (const { root, variable } of grammar.references.builtIn.rows) {
    if (root === "qti-assessment-item") {
      variables.add(variable);
    }
  }

  return variables;
})();

/**
 * One read through a `qti-package:` member that must name a declaration of the member's item in
 * its own package (`ForeignPrefixedRead`): the reading element, the member, and the name read.
 */
export interface ForeignPrefixedReadRow {
  readonly document: string;
  readonly identifier: string;
  readonly itemPackage: gSchema.Sha256;
  readonly member: bigint;
  readonly package: gSchema.Sha256;
  readonly path: string;
  readonly start: bigint;
}

/**
 * The reads of a test through its `qti-package:` members that must name a declaration of the
 * member's item in the item's own package (PANTRY-FIX's law, narrowed by SCHEMA-AUDIT): each
 * variable reference whose value is a member's identifier, a period and a name (§7.47, "the item
 * identifier prefixing technique"), the name neither one of an item's built-ins (reading
 * `prefixed-built-in-variables`) nor one a variable mapping of the member gives (§7.48, reading
 * `variable-mapping-adds-name`), each resolved here; a member a selection with replacement can
 * repeat keeps its numbered readings unchecked (reading `numbered-reference`). The database holds
 * each row's name to the item's `DeclarationName`, a lockless key probe of another package.
 *
 * @param test - The test.
 * @param pkg - Its package.
 * @param members - Its `qti-package:` members: each item ref's start and identifier, whether a
 *   selection with replacement can repeat it, and the names its variable mappings give.
 * @returns The rows, in document order.
 */
export const foreignPrefixedReadsOf = (
  test: Pick<AdmittedDocument, "path" | "tree">,
  pkg: gSchema.Sha256,
  members: readonly {
    readonly identifier: string;
    readonly mapped: ReadonlySet<string>;
    readonly document: string;
    readonly itemPackage: gSchema.Sha256;
    readonly replaceable: boolean;
    readonly start: bigint;
  }[],
): readonly ForeignPrefixedReadRow[] => {
  const rows: ForeignPrefixedReadRow[] = [];
  const checked = members.filter(({ replaceable }) => !replaceable);
  if (checked.length === 0) {
    return rows;
  }

  walk(test.tree, ({ element, kind, start }) => {
    for (const attribute of element.attributes) {
      if (
        attribute.name._tag !== "closed" ||
        !readingAttributes.has(`${kind} ${attribute.name.handle}`)
      ) {
        continue;
      }

      const value = Option.getOrElse(
        attributeValueOf(element, attribute.name.handle),
        () => attribute.lexical,
      );
      for (const member of checked) {
        const prefix = `${member.identifier}.`;
        if (!value.startsWith(prefix)) {
          continue;
        }

        const name = value.slice(prefix.length);
        if (!itemBuiltIns.has(name) && !member.mapped.has(name)) {
          rows.push({
            document: member.document,
            identifier: name,
            itemPackage: member.itemPackage,
            member: member.start,
            package: pkg,
            path: test.path,
            start,
          });
        }
      }
    }
  });

  return rows;
};
