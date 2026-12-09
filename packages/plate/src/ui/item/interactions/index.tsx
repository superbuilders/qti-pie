/**
 * The interactions' dispatch: what the server shell renders at each interaction of an item's body,
 * given the interaction paired with its payload node, what the shell knows of the item and the
 * render (`#plate/ui/item/context.ts`), the mode and the renderers the host composed
 * (`Renderers` in `#plate/ui/registry/contract.ts`), and at each module's container.
 *
 * Every interaction kind is a module's, and the host hands one renderer per kind (plate's standard
 * renderers, `#plate/ui/registry/standard.ts`, or a composition over them), which the dispatch
 * reaches by the pair's kind. In `answering` each is its client island, in a Suspense boundary of
 * its own; in `review` and `solution` each is plain server markup with the islands' parts, but a
 * Media's, which replays its media through its replay island, an island that posts nothing
 * (Bjorn's ruling, 2026-11-18; plate's UI suite's J1). A kind that stands inside the author's
 * sentence and writes a right answer, Text Entry and Inline Choice, has an `answer` too, which the
 * body walk writes after the block that holds it; one that writes an island below the body while
 * the child answers, a Text Entry's on-screen keypad, has an `after`.
 *
 * @module
 */
import { Fragment, Suspense } from "react";
import type { Key, ReactNode } from "react";
import type { ModuleKind } from "#plate/interactions/contract.ts";
import type { Paired, RenderMode, View } from "#plate/payload.ts";
import type { ContainerAt } from "#plate/ui/item/content.tsx";
import type { IslandContext, Rendering, ReviewContext } from "#plate/ui/item/context.ts";
import * as positionObject from "#plate/ui/item/interactions/position-object.tsx";
import type { Renderers } from "#plate/ui/registry/contract.ts";

/**
 * Render one interaction of an item's body through its kind's renderer: in `answering` its island
 * inside its own `<Suspense fallback={null}>`, a hydration unit that suspends on nothing, handed
 * the island's context alone; in `review` and `solution` its server markup, with no boundary.
 *
 * @template K The interaction's kind.
 * @param renderers The renderer of every kind, as the host composed them.
 * @param paired The interaction and its payload node.
 * @param rendering The render's mode, with the context it hands.
 * @param key The interaction's key among its siblings.
 * @returns The island or the markup.
 */
export const renderInteraction = <K extends ModuleKind>(
  renderers: Renderers,
  paired: Paired<K>,
  rendering: Rendering,
  key: Key,
): ReactNode => {
  const renderer = renderers[paired.kind];

  return rendering.mode === "answering" ? (
    <Suspense fallback={null} key={key}>
      {renderer.island(paired, rendering.context)}
    </Suspense>
  ) : (
    <Fragment key={key}>{renderer.review(paired, rendering.context)}</Fragment>
  );
};

/**
 * Render the right answer a review writes for one interaction of an item's body apart from it
 * (`Renderer.answer` in `#plate/ui/registry/contract.ts`): its kind's `answer`, which writes
 * nothing where the answer shown is right or the render marks nothing; nothing for a kind whose
 * renderer has no `answer`. Only a review and a solution have a {@link ReviewContext} to hand it.
 *
 * @template K The interaction's kind.
 * @param renderers The renderer of every kind, as the host composed them.
 * @param paired The interaction and its payload node.
 * @param context What the shell knows of the item and the render.
 * @param key The answer's key among the nodes after the block.
 * @returns The answer, or nothing.
 */
export const renderAnswer = <K extends ModuleKind>(
  renderers: Renderers,
  paired: Paired<K>,
  context: ReviewContext,
  key: Key,
): ReactNode => {
  const { answer } = renderers[paired.kind];

  return answer === undefined ? null : <Fragment key={key}>{answer(paired, context)}</Fragment>;
};

/**
 * Render the island one interaction writes after the item's body while the child answers, such as
 * a Text Entry's on-screen keypad (`Renderer.after` in `#plate/ui/registry/contract.ts`): its
 * kind's `after`, inside its own `<Suspense fallback={null}>`, as every island is; nothing for a
 * kind whose renderer has no `after`, or where it writes none.
 *
 * @template K The interaction's kind.
 * @param renderers The renderer of every kind, as the host composed them.
 * @param paired The interaction and its payload node.
 * @param context What the page may know of the render.
 * @param key The island's key among those after the body.
 * @returns The island, or nothing.
 */
export const renderAfter = <K extends ModuleKind>(
  renderers: Renderers,
  paired: Paired<K>,
  context: IslandContext,
  key: Key,
): ReactNode => {
  const { after } = renderers[paired.kind];
  const island = after === undefined ? null : after(paired, context);

  return island === null ? null : (
    <Suspense fallback={null} key={key}>
      {island}
    </Suspense>
  );
};

/**
 * Render a module's container through its module's view, in a mode: Position Object's
 * `qti-position-object-stage`, the one container a module declares (`ContainerKind` in
 * `#plate/interactions/contract.ts`). `<Item>` hands it to the body walk as `Walk.container`
 * (`#plate/ui/item/content.tsx`), which reaches it only through the walk, since every standard
 * renderer's file imports the walk. The view takes the mode, as an interaction's renderer does: a
 * container's island is the client's in `answering`, and `review` and `solution` ship no
 * JavaScript.
 *
 * @param mode The render's mode.
 * @param view The view each interaction's payload node is given by.
 * @returns How the walk renders a container: `node` is its node, and `walk` its children to
 *   render, its key and the walk where it stands.
 */
export const renderContainer =
  (mode: RenderMode, view: View): ContainerAt =>
  (node, walk) =>
    positionObject.container(node, walk, mode, view);
