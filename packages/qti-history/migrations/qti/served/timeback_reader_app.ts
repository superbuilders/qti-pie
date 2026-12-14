/**
 * The served workload of login timeback_reader_app, its served file timeback_reader_app.json, typed as the configuration's login of its
 * name: an application imports it whole. It imports the file through its loader, which TypeScript reads as its
 * declaration timeback_reader_app.json.d.mts, so no TypeScript program parses its JSON. Written by grizzle generate;
 * grizzle check holds it to the compile.
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime"
import { Result } from "effect"
import type config from "../../../grizzle.config.ts"
import file from "./timeback_reader_app.json.mjs"

const login = "timeback_reader_app"

export default Result.getOrThrow(gRuntime.servedLogin<typeof config, typeof login>(file, login))
