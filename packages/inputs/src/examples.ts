/**
 * 1EdTech's QTI 3 examples (`1EdTech/qti-examples`), the corpus the suites read their real-world
 * documents from, pinned at one commit: the tarball GitHub serves for it, and its extraction, the
 * tarball's top directory stripped and each zip in it unzipped beside it.
 *
 * @module
 */
import { download, extraction } from "#inputs/inputs.ts";
import type { Download, Extraction } from "#inputs/inputs.ts";

/**
 * The commit of `1EdTech/qti-examples` the corpus is pinned at.
 */
export const examplesCommit = "0a92fbbb6d2e620a1f7fad19977be4c418246bc0";

/**
 * The tarball of {@link examplesCommit} as GitHub serves it, under `qti3-examples` in the cache.
 * Its one top directory is `1EdTech-qti-examples-0a92fbb`.
 */
export const examplesTarball: Download = download({
  path: "qti3-examples/qti-examples-0a92fbb.tar.gz",
  sha256: "be2ee9cd04cbb7f70cba204af5bfe9a6681e7362b820e842819e993bd65729bc",
  url: `https://codeload.github.com/1EdTech/qti-examples/legacy.tar.gz/${examplesCommit}`,
});

/**
 * The corpus: {@link examplesTarball} unpacked beside it, its top directory stripped, each `X.zip`
 * of it unzipped into the `X.zip.d/` beside it.
 */
export const examplesCorpus: Extraction = extraction({
  from: examplesTarball.path,
  path: `qti3-examples/qti-examples-${examplesCommit}`,
});
