/**
 * The served workload of login check_reader, its served file check_reader.json, typed as the configuration's login of its
 * name: an application imports it whole. Written by grizzle generate; grizzle check holds it to the compile.
 */
import { servedLogin } from "@bjornpagen/grizzle/runtime"
import type config from "../../../grizzle.config.ts"
import file from "./check_reader.json" with { type: "json" }

export default servedLogin<typeof config, "check_reader">(file, "check_reader")
