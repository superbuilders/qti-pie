import { regex } from "arkregex";
import { Option, Predicate, Schema } from "effect";
import { isFileAt } from "@bjornpagen/devtools/oxlint/rule";
import type {
  AnyNode,
  Context,
  CreateRule,
  NodeOf,
  Visitor,
} from "@bjornpagen/devtools/oxlint/rule";

/**
 * The rule's options, decoded once where the rule is created, each file by its path relative to
 * qti-pie's root: the files whose HTML markup pins its root's and its body's geometry in a `style`
 * element of its own (`markupPins`), the frame page's; and the files that pass the author's QTI
 * class through to the markup (`passthrough`).
 */
const Options = Schema.Struct({
  markupPins: Schema.Array(Schema.String),
  passthrough: Schema.Array(Schema.String),
});

/**
 * Decode the options Oxlint was configured with, none for options of another shape.
 */
const decodeOptions = Schema.decodeUnknownOption(Options);

/**
 * The diagnostic for a class plate writes outside the author's passthrough.
 */
const classMessage = [
  "plate's UI writes no class of its own: its look is the opt-in plate/src/styles/*.css, keyed on data-slot and data-* states.",
  "A class it writes is the author's QTI class, passed through at a site the rule's passthrough option lists.",
].join(" ");

/**
 * The diagnostic for a style plate writes.
 */
const styleMessage =
  "plate's UI writes no style: a part's look lives in plate/src/styles/*.css, keyed on data-slot and data-* states.";

/**
 * The diagnostic for a style in markup plate's UI writes as a string.
 */
const markupStyleMessage =
  "plate's UI writes no style in its markup: no style attribute anywhere, and one style element, the frame page's pins of its root and body, at the sites the rule's markupPins option lists.";

/**
 * The diagnostic for options of another shape than the rule's, naming the rule by `{{id}}`.
 */
const optionsMessage =
  "{{id}} takes one object option, { markupPins: string[], passthrough: string[] }, the files whose markup pins its root's and body's style, and the files that pass the author's class through.";

/**
 * A `style` element in markup written as a string.
 */
const styleElement = regex("<style[\\s>]", "giu");

/**
 * An element's opening tag that carries a `style` attribute, in markup written as a string.
 */
const styleAttribute = regex("<[A-Za-z][\\w-]*(?:\\s[^<>]*?)?\\sstyle\\s*=", "giu");

/**
 * A `link` element in markup written as a string, which loads a stylesheet into the document.
 */
const linkElement = regex("<link[\\s/>]", "giu");

/**
 * What a template's substitution reads as in its markup: a name and a space, so it may stand for a
 * tag's name, an attribute or text, and a `style` attribute after it reads as one
 * (`<${tag} style="…">`).
 */
const substitutionText = "x ";

/**
 * The styles markup written as a string holds: its `style` elements, its `style` attributes and its
 * `link` elements.
 */
interface MarkupStyles {
  readonly attributes: number;
  readonly elements: number;
  readonly links: number;
}

/**
 * Give the text a template's part writes: as it is cooked, or as written where it holds an escape
 * that cooks to nothing.
 *
 * @param quasi A part of a template.
 * @returns Its text.
 */
const quasiTextOf = (quasi: NodeOf<"TemplateElement">): string =>
  quasi.value.cooked ?? quasi.value.raw;

/**
 * Give the text a string literal or a template writes: a string literal's value, none for a
 * literal of another kind (a number, a regular expression); a template's text ({@link quasiTextOf})
 * with each substitution read as {@link substitutionText}.
 *
 * @param node A literal or a template.
 * @returns Its text.
 */
const textOf = (node: NodeOf<"Literal"> | NodeOf<"TemplateLiteral">): string => {
  switch (node.type) {
    case "Literal": {
      return Predicate.isString(node.value) ? node.value : "";
    }
    case "TemplateLiteral": {
      return node.quasis.map(quasiTextOf).join(substitutionText);
    }
  }
};

/**
 * Count the styles of markup written as a string, the markup a string literal's value, or a
 * template's text with each substitution read as a name ({@link textOf}).
 *
 * @param node A literal or a template.
 * @returns How many of each.
 */
const markupStylesOf = (node: NodeOf<"Literal"> | NodeOf<"TemplateLiteral">): MarkupStyles => {
  const text = textOf(node);

  return {
    attributes: [...text.matchAll(styleAttribute)].length,
    elements: [...text.matchAll(styleElement)].length,
    links: [...text.matchAll(linkElement)].length,
  };
};

/**
 * Give the string an expression writes whole: a string literal's value, or the text of a template
 * with no substitution.
 *
 * @param node The expression, or none where there is none (a call's missing argument).
 * @returns The string, or none for any other expression.
 */
const writtenStringOf = (node: AnyNode | undefined): Option.Option<string> => {
  if (node?.type === "Literal") {
    return Predicate.isString(node.value) ? Option.some(node.value) : Option.none();
  }

  return node?.type === "TemplateLiteral" && node.expressions.length === 0
    ? Option.fromNullishOr(node.quasis[0]).pipe(Option.map(quasiTextOf))
    : Option.none();
};

/**
 * Tell whether a class value writes class text of plate's own, which no passthrough site admits: a
 * literal, a template with text of its own, or one of those as a branch, an operand or a typed
 * expression's value (`author ?? "plate"`, `"plate" as const`). A value the code computes, a name,
 * a member or a call, carries the author's class.
 *
 * @param node The value a class is written with.
 * @returns Whether it writes text of its own.
 */
const writesOwnClass = (node: AnyNode): boolean => {
  if (node.type === "Literal") {
    return true;
  }

  if (node.type === "TemplateLiteral") {
    return (
      node.quasis.some((quasi) => quasiTextOf(quasi).trim() !== "") ||
      node.expressions.some(writesOwnClass)
    );
  }

  if (node.type === "JSXExpressionContainer") {
    return writesOwnClass(node.expression);
  }

  if (node.type === "ConditionalExpression") {
    return writesOwnClass(node.consequent) || writesOwnClass(node.alternate);
  }

  if (node.type === "LogicalExpression" || node.type === "BinaryExpression") {
    return writesOwnClass(node.left) || writesOwnClass(node.right);
  }

  return (
    (node.type === "TSAsExpression" ||
      node.type === "TSSatisfiesExpression" ||
      node.type === "TSNonNullExpression" ||
      node.type === "TSTypeAssertion") &&
    writesOwnClass(node.expression)
  );
};

/**
 * The diagnostic for a stylesheet plate's UI imports.
 */
const cssMessage =
  "plate's UI imports no stylesheet, by a module's import or a link element: a host imports @qti-pie/plate/styles/base.css and theme.css, or its own theme, itself.";

/**
 * Tell whether a name carries classes: `className`, `class`, or a component's `*ClassName` slot.
 *
 * @param name A JSX attribute's or an object key's name.
 * @returns Whether it carries classes.
 */
const isClassName = (name: string): boolean =>
  name === "className" || name === "class" || name.endsWith("ClassName");

/**
 * Read an object property's key as written, by an identifier or a string literal.
 *
 * @param property A property of an object literal.
 * @returns Its key's text, or none for a computed key or one of another literal.
 */
const keyOf = (property: NodeOf<"Property">): Option.Option<string> => {
  if (property.computed) {
    return Option.none();
  }

  if (property.key.type === "Identifier") {
    return Option.some(property.key.name);
  }

  return property.key.type === "Literal" && Predicate.isString(property.key.value)
    ? Option.some(property.key.value)
    : Option.none();
};

/**
 * Read the name a member expression reads where it is written: its name, or a written string
 * (`part["className"]`).
 *
 * @param member A member expression.
 * @returns The property's name, or none where the code computes it.
 */
const memberNameOf = (member: NodeOf<"MemberExpression">): Option.Option<string> => {
  if (member.computed) {
    return writtenStringOf(member.property);
  }

  return member.property.type === "Identifier" ? Option.some(member.property.name) : Option.none();
};

/**
 * A stylesheet's specifier as Vite reads one: a path ending in the extension of CSS or of a
 * language Vite compiles to it, before any query (`?inline`, `?url`), Vite's `CSS_LANGS_RE`.
 */
const stylesheetSpecifier = regex(
  "\\.(?:css|less|sass|scss|styl|stylus|pcss|postcss|sss)(?:$|\\?)",
  "u",
);

/**
 * Tell whether a module specifier names a stylesheet ({@link stylesheetSpecifier}).
 *
 * @param source A string, a template or anything else a module's source is written as.
 * @returns Whether it is a stylesheet's specifier.
 */
const isStylesheet = (source: AnyNode | null): boolean =>
  source !== null &&
  Option.exists(writtenStringOf(source), (specifier) => stylesheetSpecifier.test(specifier));

/**
 * Give the attribute a call of `setAttribute` or `setAttributeNS` writes, by its name as written,
 * lowercased as HTML reads it, and the value it writes.
 *
 * @param node A call.
 * @returns The attribute's name and value, or none for a call of anything else, or one whose name
 *   the code computes.
 */
const attributeSetOf = (
  node: NodeOf<"CallExpression">,
): Option.Option<{ readonly name: string; readonly value: AnyNode | undefined }> => {
  if (node.callee.type !== "MemberExpression") {
    return Option.none();
  }

  const method = memberNameOf(node.callee);
  const at = Option.contains(method, "setAttribute")
    ? Option.some(0)
    : Option.contains(method, "setAttributeNS")
      ? Option.some(1)
      : Option.none();

  return at.pipe(
    Option.flatMap((index) =>
      writtenStringOf(node.arguments[index]).pipe(
        Option.map((name) => ({ name: name.toLowerCase(), value: node.arguments[index + 1] })),
      ),
    ),
  );
};

/**
 * Give the values a `classList` read writes: the arguments of the method called on it
 * (`part.classList.add(…)`), none where it is read otherwise.
 *
 * @param node The `classList` read.
 * @returns The values.
 */
const classListValuesOf = (node: NodeOf<"MemberExpression">): ReadonlyArray<AnyNode> =>
  node.parent.type === "MemberExpression" &&
  node.parent.object === node &&
  node.parent.parent.type === "CallExpression" &&
  node.parent.parent.callee === node.parent
    ? node.parent.parent.arguments
    : [];

/**
 * Refuses a look written in plate's UI, on the files Oxlint's configuration runs it on: no class
 * (a JSX `className`, `class` or `*ClassName`, an object literal's key of those names, which a
 * spread writes as an attribute, a `className` assignment, a `class` attribute `setAttribute`
 * writes, or a `classList`, read by name or a written string, or destructured), no style (a JSX
 * `style` attribute or `<style>` element, an object literal's `style`, a `style` read or write,
 * destructured or set as an attribute, a `style` attribute or element in markup a string or a
 * template writes, but one `style` element in the whole of a `markupPins` site's file, however its
 * markup is split among strings) and no stylesheet (an import of one, as Vite reads its specifier,
 * its query too, or a `link` element, in JSX or in markup). Its look is the separate imports
 * `plate/src/styles/base.css` and `theme.css`, which a host chooses, so a part names itself by
 * `data-slot` and its state by `data-*`, and a new look replaces the stylesheet alone. The one
 * class plate writes is the author's QTI class, passed through at the sites the `passthrough`
 * option lists, and there only as a value the code computes: a literal class is plate's own
 * there too ({@link writesOwnClass}). A stylesheet has no such site, and a style one: the frame
 * page's own `style` element, which pins its root's and its body's geometry (`pins` in
 * `packages/plate/src/ui/portable-custom/frame-page.ts`), at the sites the `markupPins` option
 * lists. A `style` attribute in markup fails everywhere, and a second element there too.
 */
const classesLiveInStyles = {
  /**
   * @param context Oxlint rule context for the linted file, its options and its reports.
   * @returns Visitor that refuses the file's classes, styles and stylesheet imports.
   */
  create(context: Context): Visitor {
    const options = decodeOptions(context.options[0]);

    if (Option.isNone(options)) {
      return {
        /**
         * @param node The file, which the malformed options keep from being linted.
         */
        Program(node) {
          context.report({ data: { id: context.id }, messageId: "invalidOptions", node });
        },
      };
    }

    const listed = (paths: readonly string[]): boolean =>
      paths.some((path) => isFileAt(context.filename, path));
    const passes = listed(options.value.passthrough);
    const allowed = listed(options.value.markupPins) ? 1 : 0;
    /**
     * The `style` elements the file's markup has written so far, in every string and template
     * before this one: the file holds at most `allowed`, however its markup is split.
     */
    const written = { elements: 0 };

    /**
     * @param node A stylesheet plate's UI imports or links.
     */
    const reportStylesheet = (node: AnyNode): void => {
      context.report({ messageId: "noStylesheet", node });
    };

    /**
     * @param node A string or a template, whose markup may carry a style: refused but for one
     *   `style` element in the whole of a `markupPins` site's file; and a stylesheet it links.
     */
    const reportMarkup = (node: NodeOf<"Literal"> | NodeOf<"TemplateLiteral">): void => {
      const styles = markupStylesOf(node);

      written.elements += styles.elements;

      if (styles.attributes > 0 || (styles.elements > 0 && written.elements > allowed)) {
        context.report({ messageId: "noMarkupStyle", node });
      }

      if (styles.links > 0) {
        reportStylesheet(node);
      }
    };

    /**
     * @param node A class plate writes.
     * @param own Whether what it writes the class with is class text of its own
     *   ({@link writesOwnClass}), refused at a passthrough site too.
     */
    const reportClass = (node: AnyNode, own: boolean): void => {
      if (!passes || own) {
        context.report({ messageId: "noClass", node });
      }
    };

    /**
     * @param node A style plate writes.
     */
    const reportStyle = (node: AnyNode): void => {
      context.report({ messageId: "noStyle", node });
    };

    return {
      /**
       * @param node An assignment, a `className` one among them.
       */
      AssignmentExpression(node) {
        if (
          node.left.type === "MemberExpression" &&
          Option.contains(memberNameOf(node.left), "className")
        ) {
          reportClass(node, writesOwnClass(node.right));
        }
      },
      /**
       * @param node A call, a `style` or a `class` attribute's `setAttribute` among them.
       */
      CallExpression(node) {
        const set = attributeSetOf(node);

        if (Option.isNone(set)) {
          return;
        }

        const { name, value } = set.value;

        if (name === "style") {
          reportStyle(node);
        } else if (name === "class") {
          reportClass(node, value !== undefined && writesOwnClass(value));
        }
      },
      /**
       * @param node An export that may re-export a stylesheet.
       */
      ExportAllDeclaration(node) {
        if (isStylesheet(node.source)) {
          reportStylesheet(node);
        }
      },
      /**
       * @param node An export that may re-export from a stylesheet.
       */
      ExportNamedDeclaration(node) {
        if (isStylesheet(node.source)) {
          reportStylesheet(node);
        }
      },
      /**
       * @param node An import, a stylesheet's among them.
       */
      ImportDeclaration(node) {
        if (isStylesheet(node.source)) {
          reportStylesheet(node);
        }
      },
      /**
       * @param node A dynamic import, a stylesheet's among them.
       */
      ImportExpression(node) {
        if (isStylesheet(node.source)) {
          reportStylesheet(node);
        }
      },
      /**
       * @param node A JSX attribute, a class or a style among them: a class without a value is a
       *   literal one.
       */
      JSXAttribute(node) {
        if (node.name.type !== "JSXIdentifier") {
          return;
        }

        if (node.name.name === "style") {
          reportStyle(node);
        } else if (isClassName(node.name.name)) {
          reportClass(node, node.value === null || writesOwnClass(node.value));
        }
      },
      /**
       * @param node A JSX element's opening tag, a `style` or a `link` element's among them.
       */
      JSXOpeningElement(node) {
        if (node.name.type !== "JSXIdentifier") {
          return;
        }

        if (node.name.name === "style") {
          reportStyle(node);
        } else if (node.name.name === "link") {
          reportStylesheet(node);
        }
      },
      /**
       * @param node A string literal, whose markup may carry a style.
       */
      Literal(node) {
        reportMarkup(node);
      },
      /**
       * @param node A member read or written: `style`, `classList`.
       */
      MemberExpression(node) {
        const name = memberNameOf(node);

        if (Option.contains(name, "style")) {
          reportStyle(node);
        } else if (Option.contains(name, "classList")) {
          reportClass(node, classListValuesOf(node).some(writesOwnClass));
        }
      },
      /**
       * @param node An object literal's property, which a spread writes as an attribute, or a
       *   pattern's, which reads: a `style` either way, and a pattern's `classList`, which writes
       *   the classes it is handed.
       */
      Property(node) {
        const key = keyOf(node);

        if (Option.contains(key, "style")) {
          reportStyle(node);
        } else if (node.parent.type === "ObjectExpression") {
          if (Option.exists(key, isClassName)) {
            reportClass(node, writesOwnClass(node.value));
          }
        } else if (Option.contains(key, "classList")) {
          reportClass(node, false);
        }
      },
      /**
       * @param node A template, whose markup may carry a style.
       */
      TemplateLiteral(node) {
        reportMarkup(node);
      },
    };
  },
  meta: {
    docs: {
      description:
        "Disallow classes, styles and stylesheets in plate's UI but the author's class, as a value the code computes, at its passthrough sites and the frame page's own style element, its pins, at its markupPins sites, so plate's look is its separate stylesheets.",
    },
    messages: {
      invalidOptions: optionsMessage,
      noClass: classMessage,
      noMarkupStyle: markupStyleMessage,
      noStyle: styleMessage,
      noStylesheet: cssMessage,
    },
    schema: [{ type: "object" }],
    type: "problem",
  },
} as const satisfies CreateRule;

export default classesLiveInStyles;
