import type {
  AnyNode,
  Context,
  CreateRule,
  NodeOf,
  Visitor,
} from "@bjornpagen/devtools/oxlint/rule";

/**
 * The browser's ways to make a sound other than the player's media element, by global name: an
 * `Audio` element made in script, the Web Speech API's voice, the Web Audio API's graph, and the
 * audio element's interface.
 *
 * @see https://html.spec.whatwg.org/multipage/media.html#dom-audio
 * @see https://webaudio.github.io/web-speech-api/#tts-section
 * @see https://webaudio.github.io/web-audio-api/#AudioContext
 */
const soundingGlobals: ReadonlySet<string> = new Set([
  "Audio",
  "AudioContext",
  "HTMLAudioElement",
  "speechSynthesis",
]);

/**
 * The global objects a script reaches a global through as a property.
 */
const globalObjects: ReadonlySet<string> = new Set(["globalThis", "self", "window"]);

/**
 * The media elements, by tag.
 */
const mediaTags: ReadonlySet<string> = new Set(["audio", "video"]);

/**
 * The nodes whose `key` names a property, never a binding or a global: an object's property, a
 * class's field and method, and a type's property and method.
 */
const keyed: ReadonlySet<string> = new Set([
  "MethodDefinition",
  "Property",
  "PropertyDefinition",
  "TSMethodSignature",
  "TSPropertySignature",
]);

/**
 * Give the name a member expression reads: its property's, written as a name or as a string.
 *
 * @param node The member expression.
 * @returns The name, or undefined for a computed property that is no string literal.
 */
const memberNameOf = (node: NodeOf<"MemberExpression">): string | undefined => {
  if (!node.computed && node.property.type === "Identifier") {
    return node.property.name;
  }

  return node.property.type === "Literal" && typeof node.property.value === "string"
    ? node.property.value
    : undefined;
};

/**
 * Tell whether an identifier names a binding or a global rather than a property or a key: a
 * member's property, an object's or a class's key, or a type's member, each written as a name.
 *
 * @param node The identifier.
 * @returns Whether it is a name the scope resolves.
 */
const isScopeName = (node: NodeOf<"Identifier">): boolean => {
  const parent: AnyNode = node.parent;

  if (parent.type === "MemberExpression") {
    return parent.computed || parent.property !== node;
  }

  return keyed.has(parent.type) && "key" in parent && "computed" in parent
    ? parent.computed || parent.key !== node
    : true;
};

/**
 * Reports every way to make a sound but the one player's: a sounding global named bare (`Audio`,
 * `AudioContext`, `HTMLAudioElement`, `speechSynthesis`) or as a property of `window`, `self` or
 * `globalThis`; an `<audio>` or `<video>` written in JSX; and one made by `createElement("audio")`
 * or `createElement("video")`. Every sound a page plate serves plays in its one player
 * (`#plate/ui/player/player.tsx`, Bjorn's ruling of 2026-12-09: one way to play audio, and video
 * alike), from a package file the one resolver addresses; the configuration turns the rule off
 * for the player and for each file it names, with its reason.
 */
const onePlayer = {
  /**
   * @param context Oxlint rule context for reporting diagnostics.
   * @returns Visitor that inspects names, members, JSX elements and calls.
   */
  create(context: Context): Visitor {
    return {
      /**
       * @param node A call, `createElement` of a media tag among them.
       */
      CallExpression(node) {
        const callee = node.callee;
        const named =
          callee.type === "Identifier"
            ? callee.name
            : callee.type === "MemberExpression"
              ? memberNameOf(callee)
              : undefined;
        const [first] = node.arguments;

        if (
          named === "createElement" &&
          first?.type === "Literal" &&
          typeof first.value === "string" &&
          mediaTags.has(first.value)
        ) {
          context.report({ data: { name: first.value }, messageId: "mediaElement", node });
        }
      },
      /**
       * @param node A name, a sounding global among them.
       */
      Identifier(node) {
        if (soundingGlobals.has(node.name) && isScopeName(node)) {
          context.report({ data: { name: node.name }, messageId: "soundingGlobal", node });
        }
      },
      /**
       * @param node A JSX element's opening tag, a media element's among them.
       */
      JSXOpeningElement(node) {
        if (node.name.type === "JSXIdentifier" && mediaTags.has(node.name.name)) {
          context.report({ data: { name: node.name.name }, messageId: "mediaElement", node });
        }
      },
      /**
       * @param node A member read, a sounding global through a global object among them.
       */
      MemberExpression(node) {
        const name = memberNameOf(node);

        if (
          name !== undefined &&
          soundingGlobals.has(name) &&
          node.object.type === "Identifier" &&
          globalObjects.has(node.object.name)
        ) {
          context.report({ data: { name }, messageId: "soundingGlobal", node });
        }
      },
    };
  },
  meta: {
    docs: {
      description:
        "Disallow every way to make a sound but the one player's: the sounding globals, and an audio or video element written in JSX or made by createElement.",
    },
    messages: {
      mediaElement:
        "`{{name}}` is a media element of its own. Every sound plays in the one player, `#plate/ui/player/player.tsx`: hand it the media as data (`PlayedMedia`) or a recorded card's source.",
      soundingGlobal:
        "`{{name}}` makes a sound outside the one player. Every sound plays in `#plate/ui/player/player.tsx`, from a package file the resolver addresses (`addressOf`, `#plate/speech/spoken.ts`).",
    },
    schema: [],
    type: "problem",
  },
} as const satisfies CreateRule;

export default onePlayer;
