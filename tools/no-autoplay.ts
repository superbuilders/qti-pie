import type { Context, CreateRule, NodeOf, Visitor } from "@bjornpagen/devtools/oxlint/rule";

/**
 * The names a media element's automatic start is written by: HTML's attribute and the DOM's
 * property, `autoplay`, and React's prop, `autoPlay`.
 *
 * @see https://html.spec.whatwg.org/multipage/media.html#attr-media-autoplay
 */
const autoplayNames: ReadonlySet<string> = new Set(["autoPlay", "autoplay"]);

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
 * Give the name an object's property is keyed by, written as a name or as a string.
 *
 * @param node The property.
 * @returns The name, or undefined for a computed key that is no string literal.
 */
const keyOf = (node: NodeOf<"Property">): string | undefined => {
  if (!node.computed && node.key.type === "Identifier") {
    return node.key.name;
  }

  return node.key.type === "Literal" && typeof node.key.value === "string"
    ? node.key.value
    : undefined;
};

/**
 * Reports every way plate could ask a media element to start by itself: an `autoPlay` or
 * `autoplay` JSX attribute, an object's `autoPlay` or `autoplay` key (props handed to
 * `createElement`, a prop map), a read or write of a member `autoplay` or `autoPlay`, and the
 * string `"autoPlay"`, React's prop name, which only a table mapping an attribute to its prop
 * writes. Nothing sounds that a child did not ask for (spec reading `media-starts-at-a-press`):
 * the one player (`#plate/ui/player/player.tsx`) starts a media only at the child's press, so the
 * rule holds every module of plate, the player among them. The XSD's attribute name `autoplay`
 * as a string stays admitted, since validation tables name it.
 */
const noAutoplay = {
  /**
   * @param context Oxlint rule context for reporting diagnostics.
   * @returns Visitor that inspects JSX attributes, properties, members and string literals.
   */
  create(context: Context): Visitor {
    return {
      /**
       * @param node A JSX attribute, `autoPlay` among them.
       */
      JSXAttribute(node) {
        if (node.name.type === "JSXIdentifier" && autoplayNames.has(node.name.name)) {
          context.report({ data: { name: node.name.name }, messageId: "autoplay", node });
        }
      },
      /**
       * @param node A string literal, React's prop name among them; a key or a member's name the
       *   visitors of properties and members report.
       */
      Literal(node) {
        const parent = node.parent;
        const named =
          (parent.type === "Property" && parent.key === node) ||
          (parent.type === "MemberExpression" && parent.property === node);

        if (node.value === "autoPlay" && !named) {
          context.report({ data: { name: "autoPlay" }, messageId: "autoplay", node });
        }
      },
      /**
       * @param node A member read or written, a media element's `autoplay` among them.
       */
      MemberExpression(node) {
        const name = memberNameOf(node);

        if (name !== undefined && autoplayNames.has(name)) {
          context.report({ data: { name }, messageId: "autoplay", node });
        }
      },
      /**
       * @param node An object's property, an `autoPlay` prop among them.
       */
      Property(node) {
        const name = keyOf(node);

        if (name !== undefined && autoplayNames.has(name)) {
          context.report({ data: { name }, messageId: "autoplay", node });
        }
      },
    };
  },
  meta: {
    docs: {
      description:
        "Disallow every way to start a media element by itself: the autoplay attribute, prop, property or key.",
    },
    messages: {
      autoplay:
        "`{{name}}` starts a media element by itself. A media plays only at the child's press of the one player's control, `#plate/ui/player/player.tsx` (spec reading `media-starts-at-a-press`).",
    },
    schema: [],
    type: "problem",
  },
} as const satisfies CreateRule;

export default noAutoplay;
