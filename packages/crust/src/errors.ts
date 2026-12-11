import { Data } from "effect";
import type { Option } from "effect";
import type { Position } from "#crust/position.ts";

/**
 * The parser refused the text because it is not well-formed XML.
 *
 * `line` and `column` give the position the parser reported, in the text with the declared entities
 * substituted, and `message` says what it found there.
 */
export class WellFormednessError extends Data.TaggedError("WellFormednessError")<
  Position & { readonly message: string }
> {}

/**
 * The reader refused the input under a named rule, with `detail` saying what in the input broke it.
 *
 * XML 1.0 section 4.3.3's encoding errors are three rules: `unsupported-encoding` for "an entity
 * with an encoding that it is unable to process", `decode` for an entity "determined ... to be in a
 * certain encoding but [that] contains byte sequences that are not legal in that encoding", and
 * `encoding-mismatch` for an entity "presented to the XML processor in an encoding other than that
 * named in the declaration".
 *
 * `position` gives the `line` and `column` of what broke the rule, both from 1 as `positionOf` of
 * `#crust/position.ts` counts them, in the text the raising site reads: the decoded source for a
 * refusal from decoding or the prolog, and the text with the declared entities substituted for one
 * from the body. It is none for a rule that holds of the document as a whole rather than of one
 * place in it.
 */
export class ReaderRefusal extends Data.TaggedError("ReaderRefusal")<{
  readonly detail: string;
  readonly position: Option.Option<Position>;
  readonly rule:
    | "decode"
    | "unsupported-encoding"
    | "encoding-mismatch"
    | "nul"
    | "undeclared-entity"
    | "entity-cycle"
    | "entity-expansion"
    | "element-depth";
}> {}

/**
 * A character no XML 1.0 document may hold, outside `Char` (section 2.2): a C0 control other than
 * tab, line feed and carriage return, U+FFFE, U+FFFF, or a surrogate with no partner, whose code
 * unit `codePoint` is. No character reference can write one either (section 4.1, "Legal
 * Character").
 */
export interface CharRule {
  readonly _tag: "Char";
  readonly codePoint: number;
}

/**
 * Where a comment or a processing instruction stands: in the content of the element `qname`, or in
 * the prolog or the epilog.
 */
export type MiscHolder =
  | { readonly _tag: "element"; readonly qname: string }
  | { readonly _tag: "epilog" }
  | { readonly _tag: "prolog" };

/**
 * Spell a code point as `U+` and at least four hexadecimal digits, as the Unicode Standard writes
 * one.
 *
 * @param codePoint - The code point.
 * @returns Its spelling.
 */
const codePointText = (codePoint: number): string =>
  `U+${codePoint.toString(16).toUpperCase().padStart(4, "0")}`;

/**
 * Word where a comment or a processing instruction stands.
 *
 * @param holder - Where it stands.
 * @returns The words, after the construct they place.
 */
const holderText = (holder: MiscHolder): string => {
  switch (holder._tag) {
    case "element": {
      return `in the element ${holder.qname}`;
    }
    case "epilog": {
      return "after the root element";
    }
    case "prolog": {
      return "before the root element";
    }
  }
};

/**
 * Word the rule a construct breaks and its repair.
 *
 * @param rule - The rule.
 * @returns The words, after the construct that breaks it.
 */
const ruleText = (
  rule: CharRule | { readonly _tag: "Comment" } | { readonly _tag: "PI" | "PITarget" },
): string => {
  switch (rule._tag) {
    case "Char": {
      return `holds ${codePointText(rule.codePoint)}, a character XML 1.0 allows in no document (Char, section 2.2) and no character reference writes. Remove the character.`;
    }
    case "Comment": {
      return `holds "--" or ends in "-", which a comment cannot (Comment, XML 1.0 [15]). Change the comment's text.`;
    }
    case "PI": {
      return `holds "?>" in its data, which ends an instruction (PI, XML 1.0 [16]). Change the instruction's data.`;
    }
    case "PITarget": {
      return `has a target that is no NCName or is "xml" in some letter case (PITarget, XML 1.0 [17]). Rename the target.`;
    }
  }
};

/**
 * The writer refused a document no XML 1.0 text can write, which crust's reader would refuse: `at`
 * names the construct and the production it breaks. An attribute value or a text run breaks only
 * `Char`; a comment `Char` or `Comment` ([15]: it holds `--` or ends in `-`); a processing
 * instruction `Char`, `PI` ([16]: its data holds `?>`) or `PITarget` ([17]: its target is no
 * NCName, or is `xml` in any case).
 */
export class WriteRefusal extends Data.TaggedError("WriteRefusal")<{
  readonly at:
    | {
        readonly _tag: "attribute";
        readonly element: string;
        readonly name: string;
        readonly rule: CharRule;
      }
    | {
        readonly _tag: "comment";
        readonly holder: MiscHolder;
        readonly rule: CharRule | { readonly _tag: "Comment" };
      }
    | {
        readonly _tag: "pi";
        readonly holder: MiscHolder;
        readonly rule: CharRule | { readonly _tag: "PI" } | { readonly _tag: "PITarget" };
        readonly target: string;
      }
    | { readonly _tag: "text"; readonly element: string; readonly rule: CharRule };
}> {
  /**
   * The construct, the rule it breaks, and its repair.
   */
  override get message(): string {
    switch (this.at._tag) {
      case "attribute": {
        return `The writer cannot write the attribute ${this.at.name} of the element ${this.at.element}: its value ${ruleText(this.at.rule)}`;
      }
      case "comment": {
        return `The writer cannot write a comment ${holderText(this.at.holder)}: it ${ruleText(this.at.rule)}`;
      }
      case "pi": {
        return `The writer cannot write the processing instruction ${this.at.target} ${holderText(this.at.holder)}: it ${ruleText(this.at.rule)}`;
      }
      case "text": {
        return `The writer cannot write a text run of the element ${this.at.element}: it ${ruleText(this.at.rule)}`;
      }
    }
  }
}

/**
 * The encoder could not write the document in the charset it was given.
 *
 * `where` names the construct that cannot carry `codePoint` (`"doctype"` is the doctype text, which
 * is source text where no character reference applies), whose value lies above `threshold`,
 * the highest code point the charset's encoder class represents.
 */
export class EncodeError extends Data.TaggedError("EncodeError")<{
  readonly codePoint: number;
  readonly threshold: number;
  readonly where: "doctype" | "name" | "comment" | "pi" | "text" | "attribute";
}> {
  /**
   * The construct, the code point it holds, the charset's limit, and the charset that writes it.
   */
  override get message(): string {
    return `The encoder cannot write the document's ${this.where} in its charset: it holds ${codePointText(this.codePoint)}, and the charset writes code points up to ${codePointText(this.threshold)} there. Write the document in UTF-8, which carries every code point.`;
  }
}

/**
 * Canonicalization refused a document that declares a relative namespace URI: the element
 * `element` declares `declaration` (`xmlns` or `xmlns:prefix`) to `value`, a `relative-ref` of RFC
 * 3986 section 4.2, which begins with no scheme. Canonical XML 1.0 section 2.1: "implementations
 * of XML canonicalization MUST report an operation failure on documents containing relative
 * namespace URIs".
 */
export class RelativeNamespace extends Data.TaggedError("RelativeNamespace")<{
  readonly declaration: string;
  readonly element: string;
  readonly value: string;
}> {
  /**
   * The declaration, its value and the repair.
   */
  override get message(): string {
    return `Canonical XML has no form of a document that declares a relative namespace URI (Canonical XML 1.0 section 2.1): the element ${this.element} declares ${this.declaration}="${this.value}", which begins with no scheme. Declare an absolute URI, such as one under urn: or http:.`;
  }
}
