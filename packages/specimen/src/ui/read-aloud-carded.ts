/**
 * The carded Choice item plate's UI suites hear read aloud (`read-aloud.test.ts`,
 * `rubric.test.ts`): a stem, a prompt and two choices, each naming a catalog of one recorded
 * `spoken` card (implementation guide 5.2.8.3), its recordings at their package paths. One text,
 * byte for byte in every suite, so the admission run that admitted it admitted it for each.
 *
 * Test support for plate's UI suite under `src/ui/`.
 *
 * @module
 */

/**
 * Each recording's package path, `media/` and the SHA-256 of its bytes, as the port's media ETL
 * names it, by the part it reads.
 */
export const recordings = {
  optionA: "media/8a1f2c0d9e4b7a6c5d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b1c.webm",
  optionB: "media/0f1e2d3c4b5a69788796a5b4c3d2e1f00112233445566778899aabbccddeeff0.webm",
  prompt: "media/58a84aee5484e2177c11a531daed78a8a66bac4158a84aee5484e2177c11a531.webm",
  stem: "media/9e4c1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7.webm",
} as const;

/**
 * The item, its parts recorded: each part names a catalog of one `spoken` card, whose
 * `computer-read-aloud` entry holds the part's prerecorded reading.
 */
export const catalogXml = `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="read_aloud" title="Read aloud" adaptive="false" time-dependent="false" xml:lang="en-US">
  <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier">
    <qti-correct-response><qti-value>B</qti-value></qti-correct-response>
  </qti-response-declaration>
  <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>
  <qti-item-body>
    <div data-catalog-idref="tts-stem"><p>Canada and the United States share four of the five Great Lakes.</p></div>
    <qti-choice-interaction response-identifier="RESPONSE" max-choices="1">
      <qti-prompt data-catalog-idref="tts-prompt"><p>Which lake is entirely within the United States?</p></qti-prompt>
      <qti-simple-choice identifier="A" data-catalog-idref="tts-option-A"><p>Erie</p></qti-simple-choice>
      <qti-simple-choice identifier="B" data-catalog-idref="tts-option-B"><p>Michigan</p></qti-simple-choice>
    </qti-choice-interaction>
  </qti-item-body>
  <qti-catalog-info>
    <qti-catalog id="tts-stem">
      <qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud"><qti-file-href mime-type="audio/webm">${recordings.stem}</qti-file-href></qti-card-entry></qti-card>
    </qti-catalog>
    <qti-catalog id="tts-prompt">
      <qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud" default="true"><qti-file-href mime-type="audio/webm">${recordings.prompt}</qti-file-href></qti-card-entry></qti-card>
    </qti-catalog>
    <qti-catalog id="tts-option-A">
      <qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud" default="true"><qti-file-href mime-type="audio/webm">${recordings.optionA}</qti-file-href></qti-card-entry></qti-card>
    </qti-catalog>
    <qti-catalog id="tts-option-B">
      <qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud" default="true"><qti-file-href mime-type="audio/webm">${recordings.optionB}</qti-file-href></qti-card-entry></qti-card>
    </qti-catalog>
  </qti-catalog-info>
  <qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>
</qti-assessment-item>
`;
