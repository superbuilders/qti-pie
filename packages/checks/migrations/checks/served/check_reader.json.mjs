/**
 * The loader of login check_reader's served file check_reader.json, the one module that imports its JSON, which TypeScript
 * reads as its declaration check_reader.json.d.mts, so no TypeScript program parses it. Written by grizzle generate;
 * grizzle check holds it to the compile.
 */
import file from "./check_reader.json" with { type: "json" }

export default file
