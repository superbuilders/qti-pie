/**
 * The served workload of login writer_app, its served file writer_app.json, typed as the configuration's login of its
 * name: an application imports it whole. It imports the file through its loader, which TypeScript reads as its
 * declaration writer_app.json.d.mts, so no TypeScript program parses its JSON. Written by grizzle generate;
 * grizzle check holds it to the compile.
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime"
import { Result } from "effect"
import type config from "../../../grizzle.config.ts"
import file from "./writer_app.json.mjs"

const login = "writer_app"

export default Result.getOrThrow(gRuntime.servedLogin<typeof config, typeof login>(file, login))
