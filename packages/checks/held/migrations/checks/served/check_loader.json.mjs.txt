/**
 * The loader of login check_loader's served file check_loader.json, the one module that imports its JSON, which TypeScript
 * reads as its declaration check_loader.json.d.mts, so no TypeScript program parses it. Written by grizzle generate;
 * grizzle check holds it to the compile.
 */
import file from "./check_loader.json" with { type: "json" }

export default file
