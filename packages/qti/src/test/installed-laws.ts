/**
 * The law oracle's tables (`#qti/test/oracle.ts` `lawsOf`) over the installed grammar
 * (`#qti/grammar/install.ts`), built once at load: what every test that judges a package by the
 * grammar the importer reads judges it by.
 */
import { grammar } from "#qti/grammar/production.ts";
import { lawsOf } from "#qti/test/oracle.ts";

/**
 * The oracle's tables over the installed grammar.
 */
export const laws = lawsOf(grammar);
