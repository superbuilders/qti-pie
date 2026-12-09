/**
 * Plate's server entry, `@qti-pie/plate/ui`: `<Item>`, the React Server Component a host renders an
 * opened item with, its props, and what it refuses; `<Rubric>`, the one it renders the rubric
 * blocks a test or a test part shows the candidate with, its props, and what it refuses; and the
 * renderers it draws each interaction kind with, plate's standard ones and their composition with
 * an extension's, which a host does once at its root and hands to every `<Item>`; and the namer of
 * a page's read-aloud controls (`pageNamer`), which a host makes once per page and hands to every
 * `<Item>` and `<Rubric>` the page shows. The host passes the element `<Item>` returns as
 * `children` to its own client form, which wraps it in `<Responses>` from the client entry,
 * `@qti-pie/plate/ui/client`.
 *
 * @module
 */
export { AssetMissing, OutputTooLarge, ReadAloudRefused } from "#plate/ui/item/errors.ts";

export { InvalidInstance, parseInstance } from "#plate/instance.ts";
export type { Instance, InstanceBreach, InstanceRequirement } from "#plate/instance.ts";

export { contentRoots, interactionStates } from "#plate/ui/attributes.ts";
export type { ContentRoot } from "#plate/ui/attributes.ts";

export { Item } from "#plate/ui/item/item.tsx";

export { pageNamer } from "#plate/read-aloud/naming.ts";
export type { Namer } from "#plate/read-aloud/naming.ts";

export { Rubric } from "#plate/ui/rubric/rubric.tsx";

export {
  RubricAssetMissing,
  RubricMissing,
  RubricOutputTooLarge,
  RubricReadAloudRefused,
} from "#plate/ui/rubric/errors.ts";

export {
  RendererClaimedTwice,
  RendererKindUnknown,
  renderersOf,
} from "#plate/ui/registry/compose.ts";

export type { Renderer, RendererExtension, Renderers } from "#plate/ui/registry/contract.ts";

export { standardRenderers } from "#plate/ui/registry/standard.ts";

export type {
  AnswerMark,
  Credit,
  Graded,
  GradedMarks,
  ItemProps,
  ModeProps,
  PartMark,
  Reveals,
  RubricProps,
} from "#plate/ui/props.ts";
