/**
 * What an item write takes from the item's XML, as beyond-qti-2 9d08345 read it
 * (src/qti/assessment-item.ts `readAssessmentItem`, `stimulusRefs`, `sliderStepRefusal`;
 * src/qti/response-processing/grader-urls.ts `customOperatorUrlRefusal`;
 * src/routes/assessment-items/write.ts `itemDeclarationsSchema` and `itemFields`): the item's
 * identifier, title and interaction type, its declarations and its response processing as the
 * fields other services read, the stimuli it refers to, and each refusal of its content, each
 * upstream's sentence ({@link DocumentRefused}). The bulk loader and the service's live writer take
 * them here alike; `#qti-history/body.ts` builds the stored body from them. The fields are read
 * from the tree as Bun.XML gave it: a text run and the CDATA sections beside it are one string
 * (`nodesOf`). Each JSON object a body stores is built from its members in upstream's order, the
 * order `JSON.stringify` writes them in.
 *
 * @module
 */
import type { Child, Element } from "@qti-pie/crust/tree.ts";
import { regex } from "arkregex";
import { Array as Arr, Effect, Option, Predicate, Record as Rec, String as Str } from "effect";
import type { MetadataValue } from "#qti-history/metadata.ts";
import {
  attributeOf,
  childElements,
  DocumentRefused,
  elementsOf,
  isQti,
  type RefusalProblem,
} from "#qti-history/sent.ts";

/**
 * The interaction types an item is named by, in the order upstream's `extractType` looks for them.
 */
const INTERACTION_TYPES = [
  "choice",
  "text-entry",
  "extended-text",
  "inline-choice",
  "match",
  "order",
  "associate",
  "select-point",
  "graphic-order",
  "graphic-associate",
  "graphic-gap-match",
  "hotspot",
  "hottext",
  "slider",
  "drawing",
  "media",
  "upload",
  "gap-match",
  "portable-custom",
] as const;

/**
 * QTI's cardinalities, in the order upstream's schemas list them.
 */
const CARDINALITIES = ["single", "multiple", "ordered", "record"] as const;

/**
 * QTI's base types, in the order upstream's schemas list them.
 */
const BASE_TYPES = [
  "identifier",
  "boolean",
  "integer",
  "float",
  "string",
  "point",
  "pair",
  "directedPair",
  "duration",
  "file",
  "uri",
] as const;

/**
 * The most response declarations a create's item may hold.
 *
 * @limitKind published
 * @owner beyond-qti-2's request limits, which this port keeps
 * @unit response declarations
 * @scope each item a create sends
 * @constraint configurable default
 * @source https://github.com/alpha-holdings/beyond-qti-2/blob/9d08345/src/routes/request-limits.ts#L79
 * @quote responseDeclarations: 180_000,
 * @verified 2026-12-11
 */
const RESPONSE_DECLARATIONS_MOST = 180_000;

/**
 * The most outcome declarations a create's item may hold.
 *
 * @limitKind published
 * @owner beyond-qti-2's request limits, which this port keeps
 * @unit outcome declarations
 * @scope each item a create sends
 * @constraint configurable default
 * @source https://github.com/alpha-holdings/beyond-qti-2/blob/9d08345/src/routes/request-limits.ts#L80
 * @quote outcomeDeclarations: 185_000,
 * @verified 2026-12-11
 */
const OUTCOME_DECLARATIONS_MOST = 185_000;

/**
 * A node of an element as Bun.XML gave it: a text (every run and CDATA section between two other
 * nodes joined), an element, or another.
 */
type Node =
  | Readonly<{ kind: "text"; value: string }>
  | Readonly<{ kind: "element"; element: Element }>
  | Readonly<{ kind: "other" }>;

/**
 * An element of no nodes.
 */
const NO_NODES: ReadonlyArray<Node> = [];

/**
 * An element's nodes as Bun.XML gave them: adjacent text runs, CDATA sections among them, joined,
 * and none empty.
 */
const nodesOf = (element: Element): ReadonlyArray<Node> =>
  Arr.filter(
    Arr.reduce(element.children, NO_NODES, (nodes, child: Child): ReadonlyArray<Node> => {
      if (child.kind === "text") {
        const last = Arr.last(nodes);
        return Option.isSome(last) && last.value.kind === "text"
          ? Arr.append(Arr.dropRight(nodes, 1), {
              kind: "text",
              value: last.value.value + child.value,
            })
          : Arr.append(nodes, { kind: "text", value: child.value });
      }
      return Arr.append(
        nodes,
        child.kind === "element" ? { element: child, kind: "element" } : { kind: "other" },
      );
    }),
    (node) => node.kind !== "text" || node.value !== "",
  );

/**
 * The QTI elements of a list that `local` names, in order.
 */
const named = (list: ReadonlyArray<Element>, local: string): ReadonlyArray<Element> =>
  Arr.filter(list, (element) => isQti(element, local));

/**
 * The QTI elements `local` names in an element, itself included, in document order.
 */
const inside = (element: Element, local: string): ReadonlyArray<Element> =>
  named(elementsOf(element), local);

/**
 * An attribute's value, `""` where the element has none.
 */
const textOf = (element: Element, qname: string): string =>
  Option.getOrElse(attributeOf(element, qname), () => "");

/**
 * A response declaration as an item write stores it.
 */
export type WrittenResponseDeclaration = Readonly<{
  baseType: string;
  cardinality: (typeof CARDINALITIES)[number];
  correctResponse: Readonly<{ value: ReadonlyArray<string> }>;
  identifier: string;
}>;

/**
 * An outcome declaration as an item write stores it.
 */
export type WrittenOutcomeDeclaration = Readonly<{
  baseType: string;
  cardinality: string;
  identifier: string;
}>;

/**
 * What an item write stores from the item's XML, beside its text and `content`.
 */
export type WrittenItem = Readonly<{
  customInteractionTypeIdentifier: Option.Option<string>;
  identifier: string;
  outcomeDeclarations: ReadonlyArray<WrittenOutcomeDeclaration>;
  responseDeclarations: ReadonlyArray<WrittenResponseDeclaration>;
  responseProcessing: Option.Option<MetadataValue>;
  title: string;
  type: string;
}>;

/**
 * The item's interaction type and a portable custom interaction's type identifier (upstream's
 * `extractType`).
 */
const typeOf = (item: ReadonlyArray<Element>) =>
  Option.match(
    Arr.findFirst(INTERACTION_TYPES, (type) =>
      Arr.some(item, (each) => isQti(each, `qti-${type}-interaction`)),
    ),
    {
      onNone: () => ({ custom: Option.none<string>(), type: "unknown" }),
      onSome: (type) => ({
        custom:
          type === "portable-custom"
            ? Option.flatMap(
                Arr.findFirst(item, (each) => isQti(each, "qti-portable-custom-interaction")),
                (element) =>
                  Option.filter(
                    attributeOf(element, "custom-interaction-type-identifier"),
                    Predicate.isTruthy,
                  ),
              )
            : Option.none<string>(),
        type,
      }),
    },
  );

/**
 * The runs of text directly in an element, split only where a child element stands.
 */
const textRuns = (element: Element): ReadonlyArray<string> => {
  const runs: Array<string> = [];
  let run: Option.Option<string> = Option.none();
  for (const node of nodesOf(element)) {
    if (node.kind === "text") {
      run = Option.some(Option.getOrElse(run, () => "") + node.value);
    } else if (node.kind === "element" && Option.isSome(run)) {
      runs.push(run.value);
      run = Option.none();
    }
  }
  return Option.match(run, { onNone: () => runs, onSome: (last) => [...runs, last] });
};

/**
 * The values of a declaration's correct responses, in document order: for each `qti-value` child of
 * a `qti-correct-response` in it, each run of text between its child elements.
 */
const correctValues = (declaration: Element): ReadonlyArray<string> => {
  const all = elementsOf(declaration);
  const values = new Set(
    Arr.flatMap(named(all, "qti-correct-response"), (correct) =>
      named(childElements(correct), "qti-value"),
    ),
  );
  return Arr.flatMap(
    Arr.filter(all, (element) => values.has(element)),
    textRuns,
  );
};

/**
 * The first text directly in a `qti-base-value` whose base type is not float, inside a
 * `qti-set-outcome-value` for an outcome other than SCORE, inside a `branch` of the program: the
 * feedback identifier that branch sets.
 */
const feedbackLiteral = (program: Element, branch: string): Option.Option<string> => {
  const visit = (
    element: Element,
    inBranch: boolean,
    inFeedback: boolean,
  ): Option.Option<string> => {
    const qualifies =
      inFeedback &&
      isQti(element, "qti-base-value") &&
      !Option.contains(attributeOf(element, "base-type"), "float");
    for (const node of nodesOf(element)) {
      if (node.kind === "element") {
        const child = node.element;
        const branchHere = inBranch || isQti(child, branch);
        const feedbackHere =
          inFeedback ||
          (branchHere &&
            isQti(child, "qti-set-outcome-value") &&
            !Option.contains(attributeOf(child, "identifier"), "SCORE"));
        const found = visit(child, branchHere, feedbackHere);
        if (Option.isSome(found)) {
          return found;
        }
      } else if (qualifies && node.kind === "text") {
        return Option.some(node.value);
      }
    }
    return Option.none();
  };
  return visit(program, false, false);
};

/**
 * A value, or the fallback where it is none or empty (JavaScript's `||`).
 */
const orElse = (value: Option.Option<string>, fallback: string): string =>
  value.pipe(
    Option.filter((each) => each !== ""),
    Option.getOrElse(() => fallback),
  );

/**
 * The response processing other services read of an item (upstream's `extractResponseProcessing`):
 * its template type, the outcome and response it names, the feedback identifiers its branches set,
 * and its inline feedback.
 */
const responseProcessingOf = (item: ReadonlyArray<Element>): Option.Option<MetadataValue> =>
  Option.map(
    Arr.findFirst(item, (element) => isQti(element, "qti-response-processing")),
    (node) => {
      const program = elementsOf(node);
      const template = textOf(node, "template");
      const setOutcomes = named(program, "qti-set-outcome-value");
      const outcomeIdentifier = orElse(
        Arr.findFirst(
          Arr.map(setOutcomes, (element) => attributeOf(element, "identifier")),
          (identifier) =>
            Option.isSome(identifier) && identifier.value !== "" && identifier.value !== "SCORE",
        ).pipe(Option.flatten),
        "FEEDBACK",
      );
      const responseDeclarationIdentifier = orElse(
        Option.flatMap(
          Arr.findFirst(named(program, "qti-variable"), (element) =>
            Option.isSome(attributeOf(element, "identifier")),
          ),
          (element) => attributeOf(element, "identifier"),
        ),
        "RESPONSE",
      );
      const feedbackVariable = Arr.findFirst(setOutcomes, (element) =>
        Arr.some(childElements(element), (child) => isQti(child, "qti-variable")),
      );
      const inlineFeedback = Option.flatMap(feedbackVariable, (element) => {
        const outcomeId = textOf(element, "identifier");
        const variableId = Arr.findFirst(inside(element, "qti-variable"), (variable) =>
          Option.isSome(attributeOf(variable, "identifier")),
        ).pipe(
          Option.flatMap((variable) => attributeOf(variable, "identifier")),
          Option.getOrElse(() => ""),
        );
        return outcomeId !== "" && variableId !== ""
          ? Option.some({ outcomeIdentifier: outcomeId, variableIdentifier: variableId })
          : Option.none();
      });
      return Rec.fromEntries([
        [
          "templateType",
          !Str.includes("match_correct")(template) && Str.includes("map_response")(template)
            ? "map_response"
            : "match_correct",
        ],
        ["outcomeIdentifier", outcomeIdentifier],
        ["correctResponseIdentifier", orElse(feedbackLiteral(node, "qti-response-if"), "CORRECT")],
        [
          "incorrectResponseIdentifier",
          orElse(feedbackLiteral(node, "qti-response-else"), "INCORRECT"),
        ],
        ["responseDeclarationIdentifier", responseDeclarationIdentifier],
        ...Option.match(inlineFeedback, {
          onNone: () => [],
          onSome: (feedback) => [["inlineFeedback", feedback] as const],
        }),
      ] satisfies (readonly [string, MetadataValue])[]);
    },
  );

/**
 * A response declaration's cardinality as written when it is one of QTI's four, and single for any
 * other value.
 */
const cardinalityOf = (value: string): (typeof CARDINALITIES)[number] =>
  Option.getOrElse(
    Arr.findFirst(CARDINALITIES, (each) => each === value),
    () => "single" as const,
  );

/**
 * The item a write sent, read from its root and every element of it in document order.
 */
export const writtenItemOf = (root: Element): WrittenItem => {
  const item = elementsOf(root);
  const { type, custom } = typeOf(item);
  const isItem = isQti(root, "qti-assessment-item");
  return {
    customInteractionTypeIdentifier: custom,
    identifier: isItem ? textOf(root, "identifier") : "",
    outcomeDeclarations: Arr.map(inside(root, "qti-outcome-declaration"), (declaration) => ({
      baseType: textOf(declaration, "base-type"),
      cardinality: textOf(declaration, "cardinality"),
      identifier: textOf(declaration, "identifier"),
    })),
    responseDeclarations: Arr.map(inside(root, "qti-response-declaration"), (declaration) => ({
      baseType: textOf(declaration, "base-type"),
      cardinality: cardinalityOf(textOf(declaration, "cardinality")),
      correctResponse: { value: correctValues(declaration) },
      identifier: textOf(declaration, "identifier"),
    })),
    responseProcessing: responseProcessingOf(item),
    title: isItem ? textOf(root, "title") : "",
    type,
  };
};

/**
 * Write a response declaration as an item's body stores it, its members in upstream's order:
 * `identifier`, `cardinality`, `baseType`, then `correctResponse` as `{ value }`.
 *
 * @param declaration - The declaration the write read.
 * @returns Its JSON value.
 */
export const responseDeclarationJsonOf = (declaration: WrittenResponseDeclaration): MetadataValue =>
  Rec.fromEntries([
    ["identifier", declaration.identifier],
    ["cardinality", declaration.cardinality],
    ["baseType", declaration.baseType],
    ["correctResponse", { value: declaration.correctResponse.value }],
  ] satisfies (readonly [string, MetadataValue])[]);

/**
 * Write an outcome declaration as an item's body stores it, its members in upstream's order:
 * `identifier`, `cardinality`, then `baseType`.
 *
 * @param declaration - The declaration the write read.
 * @returns Its JSON value.
 */
export const outcomeDeclarationJsonOf = (declaration: WrittenOutcomeDeclaration): MetadataValue =>
  Rec.fromEntries([
    ["identifier", declaration.identifier],
    ["cardinality", declaration.cardinality],
    ["baseType", declaration.baseType],
  ] satisfies (readonly [string, MetadataValue])[]);

/**
 * The identifiers of the stimuli an item refers to, in document order, empty ones left out.
 */
export const stimulusRefsOf = (root: Element): ReadonlyArray<string> =>
  Arr.filter(
    Arr.map(named(elementsOf(root), "qti-assessment-stimulus-ref"), (ref) =>
      textOf(ref, "identifier"),
    ),
    (identifier) => identifier !== "",
  );

/**
 * JavaScript's `parseFloat` of an attribute's text.
 */
const floatOf = (text: string): number => Number.parseFloat(text);

/**
 * JavaScript's `String` of a number, as a template literal writes it.
 */
const numberText = (value: number): string => String(value);

/**
 * Why a slider item is refused: a slider giving a `step` whose correct values are not its lower
 * bound plus whole steps. Checked only on an item whose interaction type is `slider`.
 */
const sliderStepRefusal = (written: WrittenItem, root: Element): Option.Option<string> => {
  if (written.type !== "slider") {
    return Option.none();
  }
  const item = elementsOf(root);
  return Arr.findFirst(named(item, "qti-slider-interaction"), (slider) => {
    const stepText = textOf(slider, "step");
    const step = floatOf(stepText);
    if (stepText === "" || Number.isNaN(step)) {
      return Option.none();
    }
    const responseIdentifier = textOf(slider, "response-identifier");
    const lowerBound = floatOf(textOf(slider, "lower-bound"));
    const values = Option.match(
      Arr.findFirst(
        item,
        (element) =>
          isQti(element, "qti-response-declaration") &&
          Option.contains(attributeOf(element, "identifier"), responseIdentifier),
      ),
      {
        onNone: () => [],
        onSome: (declaration) => Arr.filter(correctValues(declaration), (value) => value !== ""),
      },
    );
    const onGrid = Arr.every(values, (value) => {
      const number = floatOf(value);
      return !Number.isNaN(number) && Number.isInteger((number - lowerBound) / step);
    });
    return onGrid
      ? Option.none()
      : Option.some(
          `Slider validation failed: Slider interaction "${responseIdentifier}": Correct response values must align with step grid. Lower bound: ${numberText(lowerBound)}, Step: ${numberText(step)}, Correct responses: [${Arr.join(values, ", ")}]`,
        );
  });
};

/**
 * The custom-operator classes whose `definition` URL a write checks: the graders grading fetches or
 * hands off to.
 */
const GRADING_CLASSES = [
  "com.alpha-1edtech.ExternalApiScore",
  "com.alpha-1edtech.FRQGraderScore",
  "com.alpha-1edtech.AsyncScore",
] as const;

/**
 * The grader hosts a definition URL may name: each a host exactly, or a pattern a whole lower-cased
 * host matches.
 */
const GRADER_HOSTS: ReadonlyArray<Readonly<{ exact: string } | { pattern: RegExp }>> = [
  { pattern: regex("^[a-z0-9]+\\.lambda-url\\.[a-z0-9-]+\\.on\\.aws$") },
  { pattern: regex("^[a-z0-9]+\\.execute-api\\.[a-z0-9-]+\\.amazonaws\\.com$") },
  { exact: "api.platform.learnwith.ai" },
  { pattern: regex("^[a-z0-9-]+\\.inceptstore\\.com$") },
  { exact: "alphatest.alpha.school" },
  { exact: "platform.timeback.com" },
];

/**
 * An IPv4 literal as upstream recognized one.
 */
const IPV4 = regex("^\\d{1,3}(\\.\\d{1,3}){3}$");

/**
 * Why a grading operator's `definition` URL may not be fetched (upstream's `graderUrlRefusal`),
 * none when it may.
 */
const graderUrlRefusal = (
  opClass: string,
  definition: Option.Option<string>,
): Option.Option<string> => {
  if (Option.isNone(definition) || definition.value === "") {
    return Option.some(
      `Custom operator "${opClass}" requires a "definition" attribute with a valid URL`,
    );
  }
  if (!URL.canParse(definition.value)) {
    return Option.some(
      `Custom operator "${opClass}" has an invalid definition URL: "${definition.value}"`,
    );
  }
  const parsed = new URL(definition.value);
  if (parsed.protocol !== "https:") {
    return Option.some(
      `Custom operator "${opClass}" definition URL must use HTTPS, got: "${parsed.protocol}"`,
    );
  }
  const hostname = parsed.hostname;
  if (IPV4.test(hostname) || Str.startsWith("[")(hostname)) {
    return Option.some(
      `Custom operator "${opClass}" definition URL must not use IP addresses: "${hostname}"`,
    );
  }
  const lower = Str.toLowerCase(hostname);
  if (lower === "localhost") {
    return Option.some(
      `Custom operator "${opClass}" definition URL must not target localhost: "${hostname}"`,
    );
  }
  const allowed = Arr.some(GRADER_HOSTS, (host) =>
    "exact" in host ? lower === host.exact : host.pattern.test(lower),
  );
  return allowed
    ? Option.none()
    : Option.some(
        `Custom operator "${opClass}" definition URL hostname is not in the approved grader allowlist: "${hostname}"`,
      );
};

/**
 * The first grading custom operator's refusal, in document order, in any namespace.
 */
const customOperatorUrlRefusal = (root: Element): Option.Option<string> =>
  Arr.findFirst(elementsOf(root), (operator) => {
    if (operator.local !== "qti-custom-operator") {
      return Option.none();
    }
    const opClass = textOf(operator, "class");
    return Arr.contains(GRADING_CLASSES, opClass)
      ? graderUrlRefusal(opClass, attributeOf(operator, "definition"))
      : Option.none();
  });

/**
 * The 400 of an item whose slider or grading operator upstream refused, in its order: the slider
 * first.
 */
export const contentRefusal = Effect.fn("timeback.written.contentRefusal")(function* contentRefusal(
  written: WrittenItem,
  root: Element,
) {
  const refusal = Option.orElse(sliderStepRefusal(written, root), () =>
    customOperatorUrlRefusal(root),
  );
  if (Option.isSome(refusal)) {
    return yield* DocumentRefused.make({ detail: refusal.value, status: 400 });
  }
});

/**
 * One problem a create's declarations check finds, at its place in the item's fields.
 */
type Issue = Readonly<{ code: string; message: string; path: ReadonlyArray<string | number> }>;

/**
 * Zod 4's sentence for a value not among `options`.
 */
const optionSentence = (options: ReadonlyArray<string>): string =>
  `Invalid option: expected one of ${Arr.join(
    Arr.map(options, (option) => `"${option}"`),
    "|",
  )}`;

/**
 * The problems of one stored declaration (upstream's `storedDeclaration`), at `path`: its members'
 * problems, then its base type's refinement, which Zod runs after a too-short identifier and skips
 * after an unknown cardinality or base type.
 */
const declarationIssues = (
  declaration: Readonly<{ identifier: string; cardinality: string; baseType: string }>,
  path: ReadonlyArray<string | number>,
): ReadonlyArray<Issue> => {
  const shape: ReadonlyArray<Issue> = [
    ...(declaration.identifier === ""
      ? [
          {
            code: "too_small",
            message: "Too small: expected string to have >=1 characters",
            path: [...path, "identifier"],
          },
        ]
      : []),
    ...(Arr.contains(CARDINALITIES, declaration.cardinality)
      ? []
      : [
          {
            code: "invalid_value",
            message: optionSentence(CARDINALITIES),
            path: [...path, "cardinality"],
          },
        ]),
    ...(declaration.baseType === "" || Arr.contains(BASE_TYPES, declaration.baseType)
      ? []
      : [
          {
            code: "invalid_value",
            message: optionSentence(BASE_TYPES),
            path: [...path, "baseType"],
          },
        ]),
  ];
  if (Arr.some(shape, (issue) => issue.code === "invalid_value")) {
    return shape;
  }
  return declaration.baseType === "" && declaration.cardinality !== "record"
    ? [
        ...shape,
        {
          code: "custom",
          message: `A base-type is required unless the cardinality is record; the cardinality reads as ${declaration.cardinality}`,
          path: [...path, "baseType"],
        },
      ]
    : shape;
};

/**
 * A pointer into the item's fields (RFC 6901 as a URI fragment).
 */
const pointerOf = (path: ReadonlyArray<string | number>): string =>
  `#${Arr.join(
    Arr.map(path, (key) => `/${Str.replaceAll("/", "~1")(Str.replaceAll("~", "~0")(String(key)))}`),
    "",
  )}`;

/**
 * Issues as upstream's problem errors (src/http/problem.ts `issuesToErrors`): issues equal in code
 * and message whose places differ only in list indices are one error at the first place, ending `
 * (N times)` when there are several.
 */
export const errorsOf = (
  issues: ReadonlyArray<Issue>,
): ReadonlyArray<typeof RefusalProblem.Type> => {
  const merged: Array<{ key: string; detail: string; pointer: string; count: number }> = [];
  for (const issue of issues) {
    const key = JSON.stringify([
      issue.code,
      issue.message,
      Arr.map(issue.path, (each) => (typeof each === "number" ? null : each)),
    ]);
    const earlier = Arr.findFirst(merged, (each) => each.key === key);
    if (Option.isSome(earlier)) {
      earlier.value.count += 1;
    } else {
      merged.push({ count: 1, detail: issue.message, key, pointer: pointerOf(issue.path) });
    }
  }
  return Arr.map(merged, (each) => ({
    detail: each.count > 1 ? `${each.detail} (${each.count} times)` : each.detail,
    pointer: each.pointer,
  }));
};

/**
 * The 400 of a create whose declarations upstream's `itemDeclarationsSchema` refused.
 */
export const declarationsRefusal = Effect.fn("timeback.written.declarationsRefusal")(
  function* declarationsRefusal(written: WrittenItem) {
    const issues: ReadonlyArray<Issue> = [
      ...(written.responseDeclarations.length > RESPONSE_DECLARATIONS_MOST
        ? [
            {
              code: "too_big",
              message: `Too big: expected array to have <=${RESPONSE_DECLARATIONS_MOST} items`,
              path: ["responseDeclarations"],
            },
          ]
        : Arr.flatMap(written.responseDeclarations, (declaration, at) =>
            declarationIssues(declaration, ["responseDeclarations", at]),
          )),
      ...(written.outcomeDeclarations.length > OUTCOME_DECLARATIONS_MOST
        ? [
            {
              code: "too_big",
              message: `Too big: expected array to have <=${OUTCOME_DECLARATIONS_MOST} items`,
              path: ["outcomeDeclarations"],
            },
          ]
        : Arr.flatMap(written.outcomeDeclarations, (declaration, at) =>
            declarationIssues(declaration, ["outcomeDeclarations", at]),
          )),
    ];
    if (issues.length > 0) {
      return yield* DocumentRefused.make({
        detail: "Validation failed",
        errors: errorsOf(issues),
        status: 400,
      });
    }
  },
);

/**
 * A path a write requires and the item leaves empty: upstream's 400 (src/db/document-store.ts
 * `missingPath`).
 */
export const missingPath = (key: "identifier" | "title") =>
  DocumentRefused.make({
    detail: "Validation failed",
    errors: [{ detail: `Path \`${key}\` is required.`, pointer: `#/${key}` }],
    status: 400,
  });
