/**
 * The served workload of login check_reader, its served file check_reader.json, typed as the configuration's login of its
 * name: an application imports it whole. It imports the file through its loader, which TypeScript reads as its
 * declaration check_reader.json.d.mts, so no TypeScript program parses its JSON. Written by grizzle generate;
 * grizzle check holds it to the compile.
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime"
import { Result } from "effect"
import type config from "../../../grizzle.config.ts"
import file from "./check_reader.json.mjs"

const login = "check_reader"

export default Result.getOrThrow(gRuntime.servedLogin<typeof config, typeof login>(file, login))
