/**
 * The served workload of login check_reader, its served file check_reader.json, typed as the configuration's login of its
 * name: an application imports it whole. The served file's specifier is computed, so no TypeScript program parses
 * its JSON. Written by grizzle generate; grizzle check holds it to the compile.
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime"
import type config from "../../../grizzle.config.ts"

const login = "check_reader"
const file = await import(`./${login}.json`, { with: { type: "json" } })

export default gRuntime.servedLogin<typeof config, typeof login>(file.default, login)
