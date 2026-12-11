/**
 * Upload (Q-21) in the server shell: what renders a `qti-upload-interaction`'s payload node, its
 * island in `answering` (`#plate/ui/upload/upload.tsx`) and its server markup in `review` and
 * `solution`.
 *
 * The island is handed the payload node's accepted types and the response's declaration, and
 * reads the file the response holds from the host's `<Responses>`; the octets go through the
 * host's upload capability alone (`FileUploads` in `#plate/ui/responses.tsx`), never through a
 * prop. A review or a solution shows the file the values it is handed hold, its name and its media
 * type as text, or the `empty` label where the response holds none, with no mark: QTI scores a
 * file by the response processing an author writes, which no correct response a document can
 * write compares, and a review has no answer to mark the file against. A file's octets are the
 * host's, under their digest, so a review links none: a host that serves the file shows its link
 * around the review in its own page.
 *
 * @module
 */
import type { ReactNode } from "react";
import { messageText } from "#plate/messages.ts";
import type { Paired } from "#plate/payload.ts";
import type { IslandContext, ReviewContext } from "#plate/ui/item/context.ts";
import {
  controlNameOf,
  labelsOf,
  ownName,
  promptAt,
  rootOf,
} from "#plate/ui/item/interactions/labels.ts";
import { flag } from "#plate/ui/attributes.ts";
import type { Named } from "#plate/ui/attributes.ts";
import { PromptPart } from "#plate/ui/prompt.tsx";
import type { Prompt } from "#plate/ui/prompt.tsx";
import { uploadKeys } from "#plate/ui/upload/labels.ts";
import { Upload } from "#plate/ui/upload/upload.tsx";

/**
 * Give what names an Upload's chooser, in its island and its review alike: its prompt, else the
 * author's `aria-labelledby` or `aria-label`, else plate's own name, numbered among the item's
 * unnamed controls.
 *
 * @param paired The Upload and its payload node.
 * @param prompt The Upload's prompt, undefined where it has none.
 * @param context What the shell knows: the redacted body, the instance and the locale.
 * @returns The attribute to spread on the chooser's group.
 */
const namingOf = (
  { model, payload: node }: Paired<"upload">,
  prompt: Prompt | undefined,
  context: IslandContext,
): Named => controlNameOf(prompt, node, ownName(model, context), context);

/**
 * Render an Upload's island.
 *
 * @param paired The Upload and its payload node.
 * @param paired.model The redacted model node the payload node was given for.
 * @param paired.payload Its payload node: the accepted types, the names and the response's
 *   declaration.
 * @param context What the page may know of the render.
 * @returns The island.
 */
export const island = (paired: Paired<"upload">, context: IslandContext): ReactNode => {
  const { model, payload: node } = paired;
  const prompt = promptAt(node.prompt, node.response, context);

  return (
    <Upload
      accepted={node.accepted}
      declared={node.declared}
      labels={labelsOf(uploadKeys, context.locale, {})}
      naming={namingOf(paired, prompt, context)}
      prompt={prompt}
      root={rootOf(model, context)}
    />
  );
};

/**
 * Render an Upload's review or solution: its prompt, and the file the values it is handed hold
 * for its response, its `plate-upload-name` and its `plate-upload-type`, in a `plate-upload-file`
 * part named as the island names its chooser; where they hold none, the `empty` label and
 * `data-empty` on the root.
 *
 * @param paired The Upload and its payload node.
 * @param paired.model The redacted model node the payload node was given for.
 * @param paired.payload Its payload node.
 * @param context What the shell knows of the item and the render: the values it shows.
 * @returns The markup.
 */
export const review = (paired: Paired<"upload">, context: ReviewContext): ReactNode => {
  const { model, payload: node } = paired;
  const { locale } = context;
  const prompt = promptAt(node.prompt, node.response, context);
  const shown = context.values.get(node.response);
  const file = shown?.kind === "single" && shown.base === "file" ? shown.value : undefined;

  return (
    <div {...rootOf(model, context)} data-empty={flag(file === undefined)} data-slot="plate-upload">
      <PromptPart prompt={prompt} />
      <div {...namingOf(paired, prompt, context)} data-slot="plate-upload-file" role="group">
        {file === undefined ? (
          <span data-slot="plate-upload-none">{messageText(locale, uploadKeys.empty)}</span>
        ) : (
          <>
            <span data-slot="plate-upload-name">{file.name}</span>
            <span data-slot="plate-upload-type">
              {messageText(locale, uploadKeys.type)}: {file.contentType}
            </span>
          </>
        )}
      </div>
    </div>
  );
};
