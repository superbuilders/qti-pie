/**
 * The one reading of a rubric block's `view`: "The views in which the rubric block's content are to
 * be shown" (information model RubricBlock `view` 5.120.2 and TestRubricBlock `view` 5.160.1), an
 * XSD list of `author`, `candidate`, `proctor`, `scorer`, `testConstructor` and `tutor` (ViewEnum,
 * 9.2.2). A block is the candidate's exactly when the list names `candidate`: "in a testing
 * session, a candidate would not have any content in the qti-rubric-block where the
 * view="scorer"" (implementation guide 3.7.5).
 *
 * Plate's model and redaction read it through `candidateSees` (`#plate/content/rubric.ts`), and
 * Alpha's body-flow leaf (`#plate/alpha/body-flow.ts`), which reads the markup as written, reads
 * the same attribute through it, so the body every host shows a candidate holds the same blocks. It
 * imports nothing but arkregex, so that leaf stays one a host imports from its path.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/info#Data_RubricBlock
 */
import { regex } from "arkregex";

/**
 * A run of the white space an XSD list's tokens are separated by, which XML allows as a space, a
 * tab, a carriage return or a line feed.
 */
const separators = regex("[\t\n\r ]+", "u");

/**
 * The views a written `view` lists, in order.
 *
 * @param written The attribute's value, decoded.
 * @returns Its views as written.
 */
export const viewsIn = (written: string): readonly string[] =>
  written.split(separators).filter((token) => token !== "");

/**
 * Whether a written `view` shows its block to the candidate: whether its list names `candidate`.
 *
 * @param written The attribute's value, decoded.
 * @returns Whether `candidate` is among its views.
 */
export const namesCandidate = (written: string): boolean => viewsIn(written).includes("candidate");
