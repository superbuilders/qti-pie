/**
 * Beyond-qti-2 9d08345's own answers to drawn item documents a write sent: each case beside
 * upstream's read of it (`readXmlBody`, `stimulusRefs`, `readAssessmentItem`, `sliderStepRefusal`,
 * `customOperatorUrlRefusal` and its declarations schema), recorded by QTI-service's
 * `scripts/record-item-writes.ts` (metis 483e00a4, `packages/qti-service/src/items/
 * write.recorded.fixtures.ts`, its `RECORDED_ITEM_XML`). The cases are drawn by its generator, no
 * 1EdTech content among them; rewritten only by rerunning that recorder.
 *
 * @module
 */
import { dictionary } from "@bjornpagen/testing/dictionary";

/**
 * A refusal as upstream threw it: its status, its sentence and its errors.
 */
export interface RecordedRefusal {
  readonly detail: string;
  readonly errors?: readonly { readonly detail: string; readonly pointer?: string }[];
  readonly status: number;
}

/**
 * Upstream's read of a sent item: the stored text and `content` text, the stimuli it refers to,
 * the written fields as JSON text, the slider's or grading operator's refusal, and a create's
 * declarations refusal; or the read's refusal.
 */
export type RecordedItemXmlAnswer =
  | { readonly read: "refused"; readonly refusal: RecordedRefusal }
  | {
      readonly content: string;
      readonly contentRefusal: string | null;
      readonly declarations: RecordedRefusal | null;
      readonly read: "read";
      readonly refs: readonly string[];
      readonly text: string;
      readonly written: string;
    };

/**
 * A recorded read of a sent item: the text sent, and upstream's answer.
 */
export interface RecordedItemXml {
  readonly answer: RecordedItemXmlAnswer;
  readonly case: string;
}

/**
 * Each drawn case beside upstream's answer.
 */
export const recordedItemXml = dictionary<RecordedItemXml>([
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: XML Parse error: Only one root element is allowed",
        status: 400,
      },
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="\té" time-dependent="false"><q:qti-response-declaration cardinality="" base-type="float"><q:qti-correct-response/></q:qti-response-declaration><q:qti-outcome-declaration cardinality="multiple" base-type=""/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-item-body><style xmlns="">.options > * { color: red }</style><q:qti-choice-interaction response-identifier="B"/><q:qti-media-interaction><q:qti-simple-choice identifier="INCORRECT" data-catalog-idref="c3">Zed</q:qti-simple-choice></q:qti-media-interaction></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="CORRECT"/></q:qti-match></q:qti-response-if><q:qti-response-else/></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-item><extra/>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"x&y","adaptive":"false","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"SCORE","cardinality":"bogus","base-type":"identifier"},"qti-correct-response":""},{"_attributes":{"cardinality":"bogus","base-type":"float"},"qti-correct-response":""}],"qti-outcome-declaration":[{"_attributes":{"cardinality":"multiple","base-type":"string"}},{"_attributes":{"identifier":"x y"},"qti-default-value":{"qti-value":"&"}}],"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s2","href":"s1.xml"}},{"_attributes":{"identifier":""}}],"qti-catalog-info":"","qti-item-body":{"qti-gap-match-interaction":{"qti-prompt":{"_":"𝑥","_attributes":{"data-catalog-idref":"c1"}}},"qti-modal-feedback":{"_":"éZed𝑥","_attributes":{"outcome-identifier":"CORRECT","identifier":"A","show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"definition":"https://api.platform.learnwith.ai/x"}}},"qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item identifier="x&amp;y" adaptive="false" time-dependent="false"><qti-response-declaration identifier="SCORE" cardinality="bogus" base-type="identifier"><qti-correct-response/></qti-response-declaration><qti-response-declaration cardinality="bogus" base-type="float"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration cardinality="multiple" base-type="string"/><qti-outcome-declaration identifier="x y"><qti-default-value><qti-value>&amp;\t</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier=""/><qti-catalog-info/><qti-item-body><qti-gap-match-interaction><qti-prompt data-catalog-idref="c1">&#x1D465;</qti-prompt></qti-gap-match-interaction><qti-modal-feedback outcome-identifier="CORRECT" identifier="A" show-hide="hide"><![CDATA[]]>éZed&#x1D465;</qti-modal-feedback><qti-custom-operator definition="https://api.platform.learnwith.ai/x"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item identifier="x&amp;y" adaptive="false" time-dependent="false"><qti-response-declaration identifier="SCORE" cardinality="bogus" base-type="identifier"><qti-correct-response/></qti-response-declaration><qti-response-declaration cardinality="bogus" base-type="float"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration cardinality="multiple" base-type="string"/><qti-outcome-declaration identifier="x y"><qti-default-value><qti-value>&amp;\t</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier=""/><qti-catalog-info/><qti-item-body><qti-gap-match-interaction><qti-prompt data-catalog-idref="c1">&#x1D465;</qti-prompt></qti-gap-match-interaction><qti-modal-feedback outcome-identifier="CORRECT" identifier="A" show-hide="hide"><![CDATA[]]>éZed&#x1D465;</qti-modal-feedback><qti-custom-operator definition="https://api.platform.learnwith.ai/x"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"identifier":"","title":" Q","adaptive":"true","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"CORRECT","base-type":"point"},"qti-correct-response":{"qti-value":["éé\\t𝑥","x < y & z\\""]}},{"_attributes":{"cardinality":"bogus","base-type":"directedPair"},"qti-correct-response":""}],"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s1"}},"qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"p":[{"_":"ZedΩ","_attributes":{"xmlns":""}},{"_":"a","_attributes":{"xmlns":""}}],"qti-hotspot-interaction":{"_attributes":{"response-identifier":"RESPONSE2"},"qti-prompt":{"_attributes":{"data-catalog-idref":"c1"}}},"qti-feedback-block":{"_":"é&","_attributes":{"outcome-identifier":"SCORE","show-hide":"hide"}}},"qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus identifier="" title=" Q" adaptive="true" time-dependent="false"><qti-response-declaration identifier="CORRECT" base-type="point"><qti-correct-response><qti-value>&#233;&eacute;<?keep me?>\t𝑥</qti-value><qti-value><![CDATA[]]><![CDATA[x < y & z]]>&quot;</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration cardinality="bogus" base-type="directedPair"><qti-correct-response/></qti-response-declaration><qti-assessment-stimulus-ref identifier="s1"/><qti-item-body><style xmlns="">p{}</style><p xmlns=""><![CDATA[]]>Zed&Omega;</p><p xmlns="">a</p><qti-hotspot-interaction response-identifier="RESPONSE2"><qti-prompt data-catalog-idref="c1"/></qti-hotspot-interaction><qti-feedback-block outcome-identifier="SCORE" show-hide="hide">&nbsp;&eacute;&amp;</qti-feedback-block></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-stimulus identifier="" title=" Q" adaptive="true" time-dependent="false"><qti-response-declaration identifier="CORRECT" base-type="point"><qti-correct-response><qti-value>&#233;&eacute;<?keep me?>\t𝑥</qti-value><qti-value><![CDATA[]]><![CDATA[x < y & z]]>&quot;</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration cardinality="bogus" base-type="directedPair"><qti-correct-response/></qti-response-declaration><qti-assessment-stimulus-ref identifier="s1"/><qti-item-body><style xmlns="">p{}</style><p xmlns=""><![CDATA[]]>Zed&Omega;</p><p xmlns="">a</p><qti-hotspot-interaction response-identifier="RESPONSE2"><qti-prompt data-catalog-idref="c1"/></qti-hotspot-interaction><qti-feedback-block outcome-identifier="SCORE" show-hide="hide">&nbsp;&eacute;&amp;</qti-feedback-block></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"x y","cardinality":"ordered","base-type":"string"},"q:qti-correct-response":{"q:qti-value":[">é\\téé&",{"_":"<x < y & z\\"\\t𝑥é<𝑥","b":"World"}]}},{"_attributes":{"identifier":"x y","base-type":"identifier"}},{"_attributes":{"identifier":"B","cardinality":"","base-type":"point"},"q:qti-correct-response":{"q:qti-value":["10","10",""]}}],"q:qti-outcome-declaration":[{"_attributes":{"identifier":"SCORE","cardinality":"multiple","base-type":"point"}},{"_attributes":{"identifier":"RESPONSE2","cardinality":"ordered"}}],"q:qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s1","href":"s1.xml"}},{"_attributes":{"identifier":"s1","href":"s1.xml"}}],"q:qti-item-body":{"style":{"_attributes":{"xmlns":""}},"p":{"_":"éΩΩ","_attributes":{"xmlns":""}},"q:qti-slider-interaction":{"_attributes":{"response-identifier":"A","step":"0","lower-bound":"","upper-bound":"0"}},"q:qti-feedback-inline":{"_attributes":{"identifier":"SCORE","show-hide":"show"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.AsyncScore","definition":"not a url"}}},"q:qti-response-processing":{"_attributes":{"template":"other"}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.AsyncScore" has an invalid definition URL: "not a url"',
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as ordered",
            pointer: "#/outcomeDeclarations/1/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s1", "s1"],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="x y" cardinality="ordered" base-type="string"><q:qti-correct-response><q:qti-value>&gt;&#233;\t&#233;&#233;&amp;<?keep me?></q:qti-value><q:qti-value>&lt;<![CDATA[x < y & z]]>&quot;\t<b>World</b>&#x1D465;&eacute;&lt;𝑥</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="x y" base-type="identifier"/><q:qti-response-declaration identifier="B" cardinality="" base-type="point"><q:qti-correct-response><q:qti-value>10</q:qti-value><q:qti-value>10</q:qti-value><q:qti-value/></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="SCORE" cardinality="multiple" base-type="point"/><q:qti-outcome-declaration identifier="RESPONSE2" cardinality="ordered"/><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-item-body><style xmlns=""></style><p xmlns="">&eacute;&Omega;&Omega;<?keep me?></p><q:qti-slider-interaction response-identifier="A" step="0" lower-bound="" upper-bound="0"/><q:qti-feedback-inline identifier="SCORE" show-hide="show"/><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="not a url"/></q:qti-item-body><q:qti-response-processing template="other"/></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[{"identifier":"x y","cardinality":"ordered","baseType":"string","correctResponse":{"value":[">é\\téé&","<x < y & z\\"\\t","𝑥é<𝑥"]}},{"identifier":"x y","cardinality":"single","baseType":"identifier","correctResponse":{"value":[]}},{"identifier":"B","cardinality":"single","baseType":"point","correctResponse":{"value":["10","10"]}}],"outcomeDeclarations":[{"identifier":"SCORE","cardinality":"multiple","baseType":"point"},{"identifier":"RESPONSE2","cardinality":"ordered","baseType":""}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="x y" cardinality="ordered" base-type="string"><q:qti-correct-response><q:qti-value>&gt;&#233;\t&#233;&#233;&amp;<?keep me?></q:qti-value><q:qti-value>&lt;<![CDATA[x < y & z]]>&quot;\t<b>World</b>&#x1D465;&eacute;&lt;𝑥</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="x y" base-type="identifier"/><q:qti-response-declaration identifier="B" cardinality="" base-type="point"><q:qti-correct-response><q:qti-value>10</q:qti-value><q:qti-value>10</q:qti-value><q:qti-value/></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="SCORE" cardinality="multiple" base-type="point"/><q:qti-outcome-declaration identifier="RESPONSE2" cardinality="ordered"/><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-item-body><style xmlns=""></style><p xmlns="">&eacute;&Omega;&Omega;<?keep me?></p><q:qti-slider-interaction response-identifier="A" step="0" lower-bound="" upper-bound="0"/><q:qti-feedback-inline identifier="SCORE" show-hide="show"/><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="not a url"/></q:qti-item-body><q:qti-response-processing template="other"/></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"x&y","title":"é<  ","adaptive":"false","time-dependent":"false"},"q:qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s2","href":"s1.xml"}},{"_attributes":{"identifier":"s2"}}],"q:qti-item-body":{"q:qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":""}},"q:qti-slider-interaction":{"_attributes":{"step":"-1","lower-bound":"0.1","upper-bound":"0.1"}},"q:qti-feedback-inline":{"_attributes":{"outcome-identifier":"RESPONSE2","identifier":"RESPONSE2","show-hide":"hide"}},"q:qti-modal-feedback":{"_":"é","_attributes":{"outcome-identifier":"SCORE","identifier":"x y"}}},"q:qti-feedback-inline":{"_attributes":{"identifier":"B","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: ["s2", "s2"],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="é&lt;\t\t" adaptive="false" time-dependent="false"><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s2"/><q:qti-item-body><q:qti-portable-custom-interaction custom-interaction-type-identifier=""/><q:qti-slider-interaction step="-1" lower-bound="0.1" upper-bound="0.1"/><q:qti-feedback-inline outcome-identifier="RESPONSE2" identifier="RESPONSE2" show-hide="hide"> \n</q:qti-feedback-inline><q:qti-modal-feedback outcome-identifier="SCORE" identifier="x y"> &eacute;</q:qti-modal-feedback></q:qti-item-body><q:qti-feedback-inline identifier="B" show-hide="hide"/></q:qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"é<  ","type":"slider","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="é&lt;\t\t" adaptive="false" time-dependent="false"><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s2"/><q:qti-item-body><q:qti-portable-custom-interaction custom-interaction-type-identifier=""/><q:qti-slider-interaction step="-1" lower-bound="0.1" upper-bound="0.1"/><q:qti-feedback-inline outcome-identifier="RESPONSE2" identifier="RESPONSE2" show-hide="hide"> \n</q:qti-feedback-inline><q:qti-modal-feedback outcome-identifier="SCORE" identifier="x y"> &eacute;</q:qti-modal-feedback></q:qti-item-body><q:qti-feedback-inline identifier="B" show-hide="hide"/></q:qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="𝑥 " adaptive="false" time-dependent="false"><qti-response-declaration cardinality="ordered" base-type=""><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="INCORRECT" cardinality="single"><qti-correct-response><qti-value>𝑥<?keep me?><!-- note --><b>World</b>&quot;𝑥𝑥<![CDATA[]]></qti-value><qti-value>&nbsp;<b>World</b>&eacute;<?keep me?><![CDATA[x < y & z]]>&amp;</qti-value><qti-value>a&eacute;<!--c-->\t</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration cardinality="record" base-type="string"/><qti-outcome-declaration identifier="A" cardinality="ordered" base-type="point"/><qti-item-body><style xmlns="">]]>x</style><qti-portable-custom-interaction response-identifier="CORRECT"/><qti-slider-interaction response-identifier="x y" step="1" lower-bound="0.3" upper-bound="1"/><qti-feedback-inline outcome-identifier="FEEDBACK" identifier="B" show-hide="hide"><!-- note --><![CDATA[x < y & z]]>\né</qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.AsyncScore"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="A"/></qti-match></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-variable identifier="B"/></qti-set-outcome-value><qti-set-outcome-value identifier="x y"><qti-variable/></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing><qti-feedback-block outcome-identifier="RESPONSE" identifier="CORRECT" show-hide="show">&amp;</qti-feedback-block></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"adaptive":"true"},"qti-response-declaration":[{"_attributes":{"identifier":"RESPONSE2","cardinality":"","base-type":"string"}},{"_attributes":{"identifier":"INCORRECT","cardinality":"","base-type":"point"}}],"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s2","href":"s1.xml"}},"qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"p":[{"_attributes":{"xmlns":""}},{"_":"Ω>a","_attributes":{"xmlns":""}}]},"qti-modal-feedback":{"_":"aé >","_attributes":{"outcome-identifier":"x y","identifier":"INCORRECT"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus adaptive="true"><qti-response-declaration identifier="RESPONSE2" cardinality="" base-type="string"/><qti-response-declaration identifier="INCORRECT" cardinality="" base-type="point"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns=""><!-- note --></p><p xmlns="">&Omega;&gt;<!-- note -->a</p></qti-item-body><qti-modal-feedback outcome-identifier="x y" identifier="INCORRECT">aé &gt;</qti-modal-feedback></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus adaptive="true"><qti-response-declaration identifier="RESPONSE2" cardinality="" base-type="string"/><qti-response-declaration identifier="INCORRECT" cardinality="" base-type="point"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns=""><!-- note --></p><p xmlns="">&Omega;&gt;<!-- note -->a</p></qti-item-body><qti-modal-feedback outcome-identifier="x y" identifier="INCORRECT">aé &gt;</qti-modal-feedback></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"item-1","title":"& \\"𝑥Q "},"qti-response-declaration":{"_attributes":{"identifier":"FEEDBACK","cardinality":"ordered","base-type":"string"},"qti-correct-response":""},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"B","step":"","lower-bound":"2.5"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="item-1" title="&amp;\t&quot;𝑥Q\t"><qti-response-declaration identifier="FEEDBACK" cardinality="ordered" base-type="string"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="B" step="" lower-bound="2.5"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item identifier="item-1" title="&amp;\t&quot;𝑥Q\t"><qti-response-declaration identifier="FEEDBACK" cardinality="ordered" base-type="string"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="B" step="" lower-bound="2.5"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"x&y","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"","cardinality":"single","base-type":"directedPair"},"qti-correct-response":{"qti-value":["x < y & z𝑥é",{"_":"\\"","b":"World"}]}},{"_attributes":{"identifier":"CORRECT","base-type":""},"qti-correct-response":{"qti-value":["-1","10"]}}],"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"","href":"s1.xml"}},"qti-catalog-info":"","qti-item-body":{"qti-extended-text-interaction":{"_attributes":{"response-identifier":"SCORE"},"qti-prompt":{"_":">","_attributes":{"data-catalog-idref":"c2"}},"qti-simple-choice":{"_":"é","_attributes":{"identifier":"B"}}},"qti-slider-interaction":{"_attributes":{"step":"0","upper-bound":"5"}},"qti-custom-operator":{"_attributes":{"class":"com.example.Other","definition":"https://evil.example.com/x"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="x&amp;y" time-dependent="false"><qti-response-declaration identifier="" cardinality="single" base-type="directedPair"><qti-correct-response><qti-value><?p?><![CDATA[x < y & z]]>𝑥&#233;<![CDATA[]]></qti-value><qti-value><b>World</b>&quot;</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="CORRECT" base-type=""><qti-correct-response><qti-value>-1</qti-value><qti-value>10</qti-value></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-catalog-info/><qti-item-body><qti-extended-text-interaction response-identifier="SCORE"><qti-prompt data-catalog-idref="c2">&gt;&nbsp;<![CDATA[]]>&nbsp;</qti-prompt><qti-simple-choice identifier="B">é</qti-simple-choice></qti-extended-text-interaction><qti-slider-interaction step="0" upper-bound="5"/><qti-custom-operator class="com.example.Other" definition="https://evil.example.com/x"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-item identifier="x&amp;y" time-dependent="false"><qti-response-declaration identifier="" cardinality="single" base-type="directedPair"><qti-correct-response><qti-value><?p?><![CDATA[x < y & z]]>𝑥&#233;<![CDATA[]]></qti-value><qti-value><b>World</b>&quot;</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="CORRECT" base-type=""><qti-correct-response><qti-value>-1</qti-value><qti-value>10</qti-value></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-catalog-info/><qti-item-body><qti-extended-text-interaction response-identifier="SCORE"><qti-prompt data-catalog-idref="c2">&gt;&nbsp;<![CDATA[]]>&nbsp;</qti-prompt><qti-simple-choice identifier="B">é</qti-simple-choice></qti-extended-text-interaction><qti-slider-interaction step="0" upper-bound="5"/><qti-custom-operator class="com.example.Other" definition="https://evil.example.com/x"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" adaptive="true" time-dependent="false"><_>x</_><q:qti-response-declaration identifier="B" cardinality="ordered" base-type="string"/><q:qti-response-declaration cardinality="bogus"><q:qti-correct-response/></q:qti-response-declaration><q:qti-outcome-declaration base-type="bogus"/><q:qti-outcome-declaration identifier="RESPONSE2" cardinality="bogus" base-type="float"/><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-catalog-info><q:qti-catalog><q:qti-card><q:qti-html-content><span data-catalog-idref="c4"> <?keep me?></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns="">]]>x</style></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"","title":"𝑥","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"cardinality":"multiple","base-type":"point"},"qti-correct-response":{"qti-value":"0.1"}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"A","step":"0.3","lower-bound":"-1","upper-bound":"abc"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="" title="𝑥" adaptive="true" time-dependent="false"><qti-response-declaration cardinality="multiple" base-type="point"><qti-correct-response><qti-value>0.1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="A" step="0.3" lower-bound="-1" upper-bound="abc"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item identifier="" title="𝑥" adaptive="true" time-dependent="false"><qti-response-declaration cardinality="multiple" base-type="point"><qti-correct-response><qti-value>0.1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="A" step="0.3" lower-bound="-1" upper-bound="abc"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","title":" 𝑥éQ&","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"A","cardinality":"bogus","base-type":"point"},"q:qti-correct-response":{"q:qti-value":["&",{"_":"x < y & zx < y & z<<ΩZed","b":"World"},"𝑥"]}},{"_attributes":{"identifier":"INCORRECT","cardinality":"bogus","base-type":"string"},"q:qti-correct-response":""}],"q:qti-outcome-declaration":{"_attributes":{"identifier":"A","cardinality":"single","base-type":"point"}},"q:qti-item-body":{"style":{"_attributes":{"xmlns":""}},"q:qti-portable-custom-interaction":{"_attributes":{"response-identifier":"FEEDBACK"}},"q:qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.AsyncScore","definition":"not a url"}}},"q:qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"},"q:qti-response-condition":{"q:qti-response-if":{"q:qti-match":{"q:qti-variable":{"_attributes":{"identifier":"RESPONSE"}}},"q:qti-set-outcome-value":[{"_attributes":{"identifier":"A"},"q:qti-base-value":"  "},{"q:qti-base-value":"\\" &é"}]}}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.AsyncScore" has an invalid definition URL: "not a url"',
      declarations: null,
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" title="\t𝑥éQ&amp;" time-dependent="false"><q:qti-response-declaration identifier="A" cardinality="bogus" base-type="point"><q:qti-correct-response><q:qti-value>&amp;<![CDATA[]]></q:qti-value><q:qti-value><![CDATA[x < y & z]]><![CDATA[x < y & z]]>&lt;<b>World</b>&lt;&Omega;Zed\n</q:qti-value><q:qti-value>  <?keep me?>&#x1D465;&nbsp;<!--c--></q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="INCORRECT" cardinality="bogus" base-type="string"><q:qti-correct-response/></q:qti-response-declaration><q:qti-outcome-declaration identifier="A" cardinality="single" base-type="point"/><q:qti-item-body><style xmlns=""></style><q:qti-portable-custom-interaction response-identifier="FEEDBACK"/><q:qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="not a url"/></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="RESPONSE"/></q:qti-match><q:qti-set-outcome-value identifier="A"><q:qti-base-value>  </q:qti-base-value></q:qti-set-outcome-value><q:qti-set-outcome-value><q:qti-base-value>&quot;&nbsp;&amp;&#233;</q:qti-base-value></q:qti-set-outcome-value></q:qti-response-if></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":" 𝑥éQ&","type":"portable-custom","responseDeclarations":[{"identifier":"A","cardinality":"single","baseType":"point","correctResponse":{"value":["&","x < y & zx < y & z<","<ΩZed\\n","  𝑥 "]}},{"identifier":"INCORRECT","cardinality":"single","baseType":"string","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"A","cardinality":"single","baseType":"point"}],"responseProcessing":{"templateType":"map_response","outcomeIdentifier":"A","correctResponseIdentifier":"  ","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" title="\t𝑥éQ&amp;" time-dependent="false"><q:qti-response-declaration identifier="A" cardinality="bogus" base-type="point"><q:qti-correct-response><q:qti-value>&amp;<![CDATA[]]></q:qti-value><q:qti-value><![CDATA[x < y & z]]><![CDATA[x < y & z]]>&lt;<b>World</b>&lt;&Omega;Zed\n</q:qti-value><q:qti-value>  <?keep me?>&#x1D465;&nbsp;<!--c--></q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="INCORRECT" cardinality="bogus" base-type="string"><q:qti-correct-response/></q:qti-response-declaration><q:qti-outcome-declaration identifier="A" cardinality="single" base-type="point"/><q:qti-item-body><style xmlns=""></style><q:qti-portable-custom-interaction response-identifier="FEEDBACK"/><q:qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="not a url"/></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="RESPONSE"/></q:qti-match><q:qti-set-outcome-value identifier="A"><q:qti-base-value>  </q:qti-base-value></q:qti-set-outcome-value><q:qti-set-outcome-value><q:qti-base-value>&quot;&nbsp;&amp;&#233;</q:qti-base-value></q:qti-set-outcome-value></q:qti-response-if></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"item-1","title":"Q\\" Q< ","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"cardinality":"single","base-type":"point"}},"qti-outcome-declaration":{"_attributes":{"identifier":"INCORRECT","cardinality":"multiple"},"qti-default-value":{"qti-value":"é𝑥x < y & z>"}},"qti-assessment-stimulus-ref":{"_attributes":{"href":"s1.xml"}},"qti-item-body":{"qti-media-interaction":{"_attributes":{"response-identifier":"RESPONSE"}},"qti-modal-feedback":{"_":"<","_attributes":{"outcome-identifier":"INCORRECT","identifier":"CORRECT","show-hide":"hide"}}},"qti-response-processing":{"_attributes":{"template":"other"}},"qti-modal-feedback":{"_":"𝑥Ω","_attributes":{"outcome-identifier":"","identifier":"RESPONSE"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as multiple",
            pointer: "#/outcomeDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="Q&quot; Q&lt;\t" time-dependent="false"><qti-response-declaration cardinality="single" base-type="point"/><qti-outcome-declaration identifier="INCORRECT" cardinality="multiple"><qti-default-value><qti-value>&#233;&#x1D465;<![CDATA[x < y & z]]>&gt;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-item-body><qti-media-interaction response-identifier="RESPONSE"/><qti-modal-feedback outcome-identifier="INCORRECT" identifier="CORRECT" show-hide="hide">  &lt;</qti-modal-feedback></qti-item-body><qti-response-processing template="other"/><qti-modal-feedback outcome-identifier="" identifier="RESPONSE">𝑥&Omega;</qti-modal-feedback></qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"Q\\" Q< ","type":"media","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"point","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"INCORRECT","cardinality":"multiple","baseType":""}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="Q&quot; Q&lt;\t" time-dependent="false"><qti-response-declaration cardinality="single" base-type="point"/><qti-outcome-declaration identifier="INCORRECT" cardinality="multiple"><qti-default-value><qti-value>&#233;&#x1D465;<![CDATA[x < y & z]]>&gt;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-item-body><qti-media-interaction response-identifier="RESPONSE"/><qti-modal-feedback outcome-identifier="INCORRECT" identifier="CORRECT" show-hide="hide">  &lt;</qti-modal-feedback></qti-item-body><qti-response-processing template="other"/><qti-modal-feedback outcome-identifier="" identifier="RESPONSE">𝑥&Omega;</qti-modal-feedback></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: An element named '_' cannot be stored as content",
        status: 400,
      },
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="" adaptive="true" time-dependent="false"><p><_/></p><q:qti-response-declaration cardinality="record" base-type="identifier"><q:qti-correct-response><q:qti-value>  </q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier=""/><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns=""></p><p xmlns=""><![CDATA[x < y & z]]>&#x1D465;<!-- note -->&#233;</p><q:qti-portable-custom-interaction custom-interaction-type-identifier="desmos" response-identifier="CORRECT"/><q:qti-feedback-block outcome-identifier="x y" identifier="" show-hide="hide">&lt;𝑥 </q:qti-feedback-block><q:qti-custom-operator class="com.example.Other" definition=""/></q:qti-item-body><q:qti-feedback-block>Zed𝑥&Omega;</q:qti-feedback-block></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":""},"qti-catalog-info":"","qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"p":{"_":"Ω","_attributes":{"xmlns":""}},"qti-feedback-inline":{"_attributes":{"outcome-identifier":"B","identifier":""}},"qti-modal-feedback":{"_":"<","_attributes":{"outcome-identifier":"CORRECT","identifier":"x y","show-hide":"hide"}},"qti-custom-operator":""}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier=""><qti-catalog-info/><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&Omega;</p><qti-feedback-inline outcome-identifier="B" identifier=""/><qti-modal-feedback outcome-identifier="CORRECT" identifier="x y" show-hide="hide">&lt;</qti-modal-feedback><qti-custom-operator/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier=""><qti-catalog-info/><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&Omega;</p><qti-feedback-inline outcome-identifier="B" identifier=""/><qti-modal-feedback outcome-identifier="CORRECT" identifier="x y" show-hide="hide">&lt;</qti-modal-feedback><qti-custom-operator/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","title":"","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"RESPONSE2","cardinality":"record","base-type":"string"},"q:qti-correct-response":{"q:qti-value":"10"}},"q:qti-outcome-declaration":{"_attributes":{"identifier":"x y","base-type":"identifier"},"q:qti-default-value":{"q:qti-value":"<"}},"q:qti-catalog-info":{"q:qti-catalog":{"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"\\"","_attributes":{"data-catalog-idref":"c4"}}}}}},"q:qti-item-body":{"p":{"_":"<<<","_attributes":{"xmlns":""}},"q:qti-slider-interaction":{"_attributes":{"step":"0.3","lower-bound":"0.3"}},"q:qti-modal-feedback":{"_":"<","_attributes":{"outcome-identifier":"B","identifier":"SCORE","show-hide":"show"}},"q:qti-feedback-block":{"_":"a𝑥\\"","_attributes":{"identifier":"B","show-hide":"hide"}}},"q:qti-response-processing":{"_attributes":{"template":"other"}},"q:qti-feedback-block":{"_attributes":{"outcome-identifier":"RESPONSE","identifier":"B","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="RESPONSE2" cardinality="record" base-type="string"><q:qti-correct-response><q:qti-value>10</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="x y" base-type="identifier"><q:qti-default-value><q:qti-value>&lt;\n</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-catalog-info><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">&quot;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns="">\t&lt;&lt;&lt;</p><q:qti-slider-interaction step="0.3" lower-bound="0.3"/><q:qti-modal-feedback outcome-identifier="B" identifier="SCORE" show-hide="show">&lt;</q:qti-modal-feedback><q:qti-feedback-block identifier="B" show-hide="hide">a&#x1D465;&quot;<?keep me?></q:qti-feedback-block></q:qti-item-body><q:qti-response-processing template="other"/><q:qti-feedback-block outcome-identifier="RESPONSE" identifier="B" show-hide="show">\n</q:qti-feedback-block></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[{"identifier":"RESPONSE2","cardinality":"record","baseType":"string","correctResponse":{"value":["10"]}}],"outcomeDeclarations":[{"identifier":"x y","cardinality":"","baseType":"identifier"}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="RESPONSE2" cardinality="record" base-type="string"><q:qti-correct-response><q:qti-value>10</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="x y" base-type="identifier"><q:qti-default-value><q:qti-value>&lt;\n</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-catalog-info><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">&quot;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns="">\t&lt;&lt;&lt;</p><q:qti-slider-interaction step="0.3" lower-bound="0.3"/><q:qti-modal-feedback outcome-identifier="B" identifier="SCORE" show-hide="show">&lt;</q:qti-modal-feedback><q:qti-feedback-block identifier="B" show-hide="hide">a&#x1D465;&quot;<?keep me?></q:qti-feedback-block></q:qti-item-body><q:qti-response-processing template="other"/><q:qti-feedback-block outcome-identifier="RESPONSE" identifier="B" show-hide="show">\n</q:qti-feedback-block></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"item-1","title":"& 𝑥","adaptive":"true","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"RESPONSE2","cardinality":""},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"cardinality":"multiple","base-type":"identifier"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}}],"qti-outcome-declaration":[{"_attributes":{"identifier":"","cardinality":"bogus"}},{"_attributes":{"identifier":"FEEDBACK","base-type":"directedPair"}}],"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s2","href":"s1.xml"}},{"_attributes":{"identifier":"s1","href":"s1.xml"}}],"qti-item-body":{"p":{"_":"\\"","_attributes":{"xmlns":""}},"qti-match-interaction":{"_attributes":{"response-identifier":"x y"},"qti-prompt":{"_":"Ω >","_attributes":{"data-catalog-idref":"c2"}},"qti-simple-choice":{"_":"𝑥&","_attributes":{"identifier":"RESPONSE","data-catalog-idref":"c1"}}},"qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":"geogebra"}},"qti-feedback-block":{"_":"é","_attributes":{"outcome-identifier":"RESPONSE2"}},"qti-custom-operator":{"_attributes":{"class":"com.example.Other","definition":"https://10.0.0.1/grade"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item identifier="item-1" title="&amp;\t𝑥" adaptive="true" time-dependent="false"><qti-response-declaration identifier="RESPONSE2" cardinality=""><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration cardinality="multiple" base-type="identifier"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="" cardinality="bogus"/><qti-outcome-declaration identifier="FEEDBACK" base-type="directedPair"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-item-body><p xmlns=""><![CDATA[]]>&quot;<!-- note --></p><qti-match-interaction response-identifier="x y"><qti-prompt data-catalog-idref="c2">&Omega;&nbsp;&gt;</qti-prompt><qti-simple-choice identifier="RESPONSE" data-catalog-idref="c1">𝑥&amp;</qti-simple-choice></qti-match-interaction><qti-portable-custom-interaction custom-interaction-type-identifier="geogebra"/><qti-feedback-block outcome-identifier="RESPONSE2"><?keep me?>é</qti-feedback-block><qti-custom-operator class="com.example.Other" definition="https://10.0.0.1/grade"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item identifier="item-1" title="&amp;\t𝑥" adaptive="true" time-dependent="false"><qti-response-declaration identifier="RESPONSE2" cardinality=""><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration cardinality="multiple" base-type="identifier"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="" cardinality="bogus"/><qti-outcome-declaration identifier="FEEDBACK" base-type="directedPair"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-item-body><p xmlns=""><![CDATA[]]>&quot;<!-- note --></p><qti-match-interaction response-identifier="x y"><qti-prompt data-catalog-idref="c2">&Omega;&nbsp;&gt;</qti-prompt><qti-simple-choice identifier="RESPONSE" data-catalog-idref="c1">𝑥&amp;</qti-simple-choice></qti-match-interaction><qti-portable-custom-interaction custom-interaction-type-identifier="geogebra"/><qti-feedback-block outcome-identifier="RESPONSE2"><?keep me?>é</qti-feedback-block><qti-custom-operator class="com.example.Other" definition="https://10.0.0.1/grade"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The element name 'a:b:c' is not a qualified name",
        status: 400,
      },
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="𝑥𝑥&amp;a&amp;" time-dependent="false"><a:b:c/><q:qti-response-declaration base-type="float"><q:qti-correct-response><q:qti-value>Zed<!--c-->&#233;<![CDATA[x < y & z]]></q:qti-value><q:qti-value/></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration cardinality="ordered" base-type="point"><q:qti-correct-response><q:qti-value>0.1</q:qti-value><q:qti-value>0</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration cardinality="record" base-type="bogus"><q:qti-default-value><q:qti-value><![CDATA[x < y & z]]><?keep me?>&quot;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-outcome-declaration cardinality="record" base-type="identifier"/><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-item-body><style xmlns="">.options > * { color: red }</style><q:qti-modal-feedback outcome-identifier="RESPONSE"/></q:qti-item-body><q:qti-modal-feedback identifier="x y" show-hide="show"/></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"item-1","title":"< Qé<","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"x y","cardinality":"single"},"qti-correct-response":{"qti-value":"2.5"}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"SCORE","step":"2.5","lower-bound":"2.5"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="item-1" title="&lt; Qé&lt;" time-dependent="false"><qti-response-declaration identifier="x y" cardinality="single"><qti-correct-response><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="SCORE" step="2.5" lower-bound="2.5"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://example.com/other" identifier="item-1" title="&lt; Qé&lt;" time-dependent="false"><qti-response-declaration identifier="x y" cardinality="single"><qti-correct-response><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="SCORE" step="2.5" lower-bound="2.5"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","adaptive":"false","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"cardinality":"single","base-type":"directedPair"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"A","cardinality":"single","base-type":"float"},"qti-correct-response":{"qti-value":"10"}}],"qti-outcome-declaration":{"_attributes":{"identifier":"CORRECT","base-type":"float"},"qti-default-value":{"qti-value":"é><"}},"qti-item-body":{"style":{"_":"a & b","_attributes":{"xmlns":""}},"p":{"_attributes":{"xmlns":""}},"qti-gap-match-interaction":{"_attributes":{"response-identifier":"RESPONSE2"},"qti-prompt":{"_":"&é","_attributes":{"data-catalog-idref":"c2"}},"qti-simple-choice":"<"},"qti-slider-interaction":{"_attributes":{"response-identifier":"","step":"-1","lower-bound":"1","upper-bound":"1"}},"qti-feedback-block":{"_":"<\\"","_attributes":{"outcome-identifier":"B","identifier":"RESPONSE2"}}},"qti-modal-feedback":{"_attributes":{"outcome-identifier":"SCORE","identifier":"SCORE","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" adaptive="false" time-dependent="false"><qti-response-declaration cardinality="single" base-type="directedPair"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="A" cardinality="single" base-type="float"><qti-correct-response><qti-value>10</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="CORRECT" base-type="float"><qti-default-value><qti-value>&#233;&gt;&lt;<![CDATA[]]></qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><style xmlns="">a &amp; b</style><p xmlns=""></p><qti-gap-match-interaction response-identifier="RESPONSE2"><qti-prompt data-catalog-idref="c2">&amp;&eacute;</qti-prompt><qti-simple-choice>&lt;</qti-simple-choice></qti-gap-match-interaction><qti-slider-interaction response-identifier="" step="-1" lower-bound="1" upper-bound="1"/><qti-feedback-block outcome-identifier="B" identifier="RESPONSE2"><?keep me?>&lt;<!-- note -->&quot;</qti-feedback-block></qti-item-body><qti-modal-feedback outcome-identifier="SCORE" identifier="SCORE" show-hide="show"/></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"directedPair","correctResponse":{"value":[]}},{"identifier":"A","cardinality":"single","baseType":"float","correctResponse":{"value":["10"]}}],"outcomeDeclarations":[{"identifier":"CORRECT","cardinality":"","baseType":"float"}]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" adaptive="false" time-dependent="false"><qti-response-declaration cardinality="single" base-type="directedPair"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="A" cardinality="single" base-type="float"><qti-correct-response><qti-value>10</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="CORRECT" base-type="float"><qti-default-value><qti-value>&#233;&gt;&lt;<![CDATA[]]></qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><style xmlns="">a &amp; b</style><p xmlns=""></p><qti-gap-match-interaction response-identifier="RESPONSE2"><qti-prompt data-catalog-idref="c2">&amp;&eacute;</qti-prompt><qti-simple-choice>&lt;</qti-simple-choice></qti-gap-match-interaction><qti-slider-interaction response-identifier="" step="-1" lower-bound="1" upper-bound="1"/><qti-feedback-block outcome-identifier="B" identifier="RESPONSE2"><?keep me?>&lt;<!-- note -->&quot;</qti-feedback-block></qti-item-body><qti-modal-feedback outcome-identifier="SCORE" identifier="SCORE" show-hide="show"/></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","title":"\\"","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"cardinality":"multiple","base-type":""},"q:qti-correct-response":{"q:qti-value":["","0.1","0"]}},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"step":"0.3","lower-bound":"","upper-bound":"-1"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as multiple",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="&quot;" adaptive="false" time-dependent="false"><q:qti-response-declaration cardinality="multiple" base-type=""><q:qti-correct-response><q:qti-value/><q:qti-value>0.1</q:qti-value><q:qti-value>0</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction step="0.3" lower-bound="" upper-bound="-1"/></q:qti-item-body></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[{"identifier":"","cardinality":"multiple","baseType":"","correctResponse":{"value":["0.1","0"]}}],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="&quot;" adaptive="false" time-dependent="false"><q:qti-response-declaration cardinality="multiple" base-type=""><q:qti-correct-response><q:qti-value/><q:qti-value>0.1</q:qti-value><q:qti-value>0</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction step="0.3" lower-bound="" upper-bound="-1"/></q:qti-item-body></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"x&y","title":"","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"RESPONSE","base-type":""},"q:qti-correct-response":{"q:qti-value":["2.5","0","5"]}},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"response-identifier":"A","step":"10","lower-bound":"5","upper-bound":"2.5"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="RESPONSE" base-type=""><q:qti-correct-response><q:qti-value>2.5</q:qti-value><q:qti-value>0</q:qti-value><q:qti-value>5</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="A" step="10" lower-bound="5" upper-bound="2.5"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"","type":"slider","responseDeclarations":[{"identifier":"RESPONSE","cardinality":"single","baseType":"","correctResponse":{"value":["2.5","0","5"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="RESPONSE" base-type=""><q:qti-correct-response><q:qti-value>2.5</q:qti-value><q:qti-value>0</q:qti-value><q:qti-value>5</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="A" step="10" lower-bound="5" upper-bound="2.5"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":""},"qti-response-declaration":[{"_attributes":{"identifier":"A","cardinality":"multiple"},"qti-correct-response":{"qti-value":"𝑥Zed"}},{"_attributes":{"identifier":"SCORE","cardinality":"multiple","base-type":"float"},"qti-correct-response":{"qti-value":[{"_":">\\t\\"𝑥  é","b":"World"},"𝑥Zed\\"<","\\""]},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}}],"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s2","href":"s1.xml"}},{"_attributes":{"identifier":"","href":"s1.xml"}}],"qti-item-body":{"p":{"_":"é<","_attributes":{"xmlns":""}},"qti-media-interaction":{"_attributes":{"response-identifier":""},"qti-prompt":{"_":"<","_attributes":{"data-catalog-idref":"c2"}},"qti-simple-choice":["","<\\""]},"qti-upload-interaction":{"_attributes":{"response-identifier":"RESPONSE2"},"qti-prompt":{"_attributes":{"data-catalog-idref":""}}},"qti-feedback-block":{"_attributes":{"outcome-identifier":"SCORE","identifier":"SCORE","show-hide":"show"}}},"qti-response-processing":{"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":{"_attributes":{"identifier":"SCORE"}}},"qti-set-outcome-value":{"qti-base-value":{"_":"x < y & z𝑥","_attributes":{"base-type":"string"}}}},"qti-response-else":{"qti-set-outcome-value":[{"_attributes":{"identifier":"B"},"qti-variable":""},{"_attributes":{"identifier":"CORRECT"},"qti-base-value":{"_attributes":{"base-type":"string"}}}]}}},"qti-modal-feedback":{"_":"éé","_attributes":{"outcome-identifier":"B","identifier":"SCORE","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as multiple",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2"],
      text: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier=""><qti-response-declaration identifier="A" cardinality="multiple"><qti-correct-response><qti-value>  <!--c-->&#x1D465;Zed</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="SCORE" cardinality="multiple" base-type="float"><qti-correct-response><qti-value>&gt;\t&quot;𝑥<b>World</b>&nbsp; &#233;\t</qti-value><qti-value>&#x1D465;Zed&quot;&lt; </qti-value><qti-value>&nbsp;&quot;<?keep me?><?p?><?keep me?></qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-item-body><p xmlns=""><?keep me?>é&lt;</p><qti-media-interaction response-identifier=""><qti-prompt data-catalog-idref="c2">&lt;</qti-prompt><qti-simple-choice/><qti-simple-choice>&lt;<?keep me?>&quot;</qti-simple-choice></qti-media-interaction><qti-upload-interaction response-identifier="RESPONSE2"><qti-prompt data-catalog-idref=""/></qti-upload-interaction><qti-feedback-block outcome-identifier="SCORE" identifier="SCORE" show-hide="show"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="SCORE"/></qti-match><qti-set-outcome-value><qti-base-value base-type="string"><![CDATA[x < y & z]]>𝑥</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="B"><qti-variable/></qti-set-outcome-value><qti-set-outcome-value identifier="CORRECT"><qti-base-value base-type="string"/></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing><qti-modal-feedback outcome-identifier="B" identifier="SCORE" show-hide="hide">&eacute;&eacute;</qti-modal-feedback></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"media","responseDeclarations":[{"identifier":"A","cardinality":"multiple","baseType":"","correctResponse":{"value":["  𝑥Zed"]}},{"identifier":"SCORE","cardinality":"multiple","baseType":"float","correctResponse":{"value":[">\\t\\"𝑥","  é\\t","𝑥Zed\\"< "," \\""]}}],"outcomeDeclarations":[],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"B","correctResponseIdentifier":"x < y & z𝑥","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"SCORE"}}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier=""><qti-response-declaration identifier="A" cardinality="multiple"><qti-correct-response><qti-value>  <!--c-->&#x1D465;Zed</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="SCORE" cardinality="multiple" base-type="float"><qti-correct-response><qti-value>&gt;\t&quot;𝑥<b>World</b>&nbsp; &#233;\t</qti-value><qti-value>&#x1D465;Zed&quot;&lt; </qti-value><qti-value>&nbsp;&quot;<?keep me?><?p?><?keep me?></qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-item-body><p xmlns=""><?keep me?>é&lt;</p><qti-media-interaction response-identifier=""><qti-prompt data-catalog-idref="c2">&lt;</qti-prompt><qti-simple-choice/><qti-simple-choice>&lt;<?keep me?>&quot;</qti-simple-choice></qti-media-interaction><qti-upload-interaction response-identifier="RESPONSE2"><qti-prompt data-catalog-idref=""/></qti-upload-interaction><qti-feedback-block outcome-identifier="SCORE" identifier="SCORE" show-hide="show"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="SCORE"/></qti-match><qti-set-outcome-value><qti-base-value base-type="string"><![CDATA[x < y & z]]>𝑥</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="B"><qti-variable/></qti-set-outcome-value><qti-set-outcome-value identifier="CORRECT"><qti-base-value base-type="string"/></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing><qti-modal-feedback outcome-identifier="B" identifier="SCORE" show-hide="hide">&eacute;&eacute;</qti-modal-feedback></qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: An element named '_' cannot be stored as content",
        status: 400,
      },
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="&amp;&quot;\t" adaptive="true"><p><_/></p><qti-response-declaration cardinality="record" base-type=""><qti-correct-response/></qti-response-declaration><qti-response-declaration identifier="RESPONSE" cardinality="bogus" base-type="string"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">\n\n<![CDATA[]]></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns=""></style><p xmlns=""><!-- note -->  </p><qti-feedback-block show-hide="show">\n&quot;</qti-feedback-block><qti-feedback-inline outcome-identifier="A" identifier="CORRECT" show-hide="show">é<!-- note -->    </qti-feedback-inline><qti-custom-operator/></qti-item-body><qti-feedback-block outcome-identifier="B" identifier="RESPONSE2" show-hide="show"><![CDATA[x < y & z]]> <?keep me?></qti-feedback-block></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"item-1","title":"","adaptive":"true","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"FEEDBACK","cardinality":"single","base-type":"point"}},{"_attributes":{"identifier":"RESPONSE","cardinality":"ordered","base-type":"directedPair"},"qti-correct-response":""},{"_attributes":{"identifier":"RESPONSE","cardinality":"ordered","base-type":"directedPair"},"qti-correct-response":""}],"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s1"}},"qti-catalog-info":"","qti-item-body":{"p":{"_":"&","_attributes":{"xmlns":""}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: ["s1"],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="" adaptive="true" time-dependent="false"><qti-response-declaration identifier="FEEDBACK" cardinality="single" base-type="point"/><qti-response-declaration identifier="RESPONSE" cardinality="ordered" base-type="directedPair"><qti-correct-response/></qti-response-declaration><qti-response-declaration identifier="RESPONSE" cardinality="ordered" base-type="directedPair"><qti-correct-response/></qti-response-declaration><qti-assessment-stimulus-ref identifier="s1"/><qti-catalog-info/><qti-item-body><p xmlns="">&amp;</p></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"","type":"unknown","responseDeclarations":[{"identifier":"FEEDBACK","cardinality":"single","baseType":"point","correctResponse":{"value":[]}},{"identifier":"RESPONSE","cardinality":"ordered","baseType":"directedPair","correctResponse":{"value":[]}},{"identifier":"RESPONSE","cardinality":"ordered","baseType":"directedPair","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="" adaptive="true" time-dependent="false"><qti-response-declaration identifier="FEEDBACK" cardinality="single" base-type="point"/><qti-response-declaration identifier="RESPONSE" cardinality="ordered" base-type="directedPair"><qti-correct-response/></qti-response-declaration><qti-response-declaration identifier="RESPONSE" cardinality="ordered" base-type="directedPair"><qti-correct-response/></qti-response-declaration><qti-assessment-stimulus-ref identifier="s1"/><qti-catalog-info/><qti-item-body><p xmlns="">&amp;</p></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: XML Parse error: Only one root element is allowed",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" title="QéQ\té" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="INCORRECT" base-type="directedPair"><q:qti-correct-response><q:qti-value/></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction step="0.1" lower-bound="abc" upper-bound=""/></q:qti-item-body></q:qti-assessment-item><extra/>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","title":"Q𝑥Q&","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"A","base-type":"bogus"}},"qti-outcome-declaration":[{"_attributes":{"identifier":"B","base-type":"bogus"},"qti-default-value":{"qti-value":"a"}},{"_attributes":{"identifier":"INCORRECT","cardinality":"single","base-type":"identifier"}}],"qti-catalog-info":{"qti-catalog":[{"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"é𝑥","_attributes":{"data-catalog-idref":"c4"}}}}},{"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":">𝑥ZedZed","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"style":{"_":"a & b","_attributes":{"xmlns":""}},"p":{"_":"x < y & zé","_attributes":{"xmlns":""}},"qti-extended-text-interaction":{"qti-prompt":{"_attributes":{"data-catalog-idref":"c1"}},"qti-simple-choice":{"_":"\\"é","_attributes":{"data-catalog-idref":"c3"}}},"qti-custom-operator":{"_attributes":{"definition":"not a url"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/outcomeDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="Q𝑥Q&amp;" adaptive="false" time-dependent="false"><qti-response-declaration identifier="A" base-type="bogus"/><qti-outcome-declaration identifier="B" base-type="bogus"><qti-default-value><qti-value>a\n<!-- note --></qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="INCORRECT" cardinality="single" base-type="identifier"/><qti-catalog-info><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"> &#233;&#x1D465;</span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&gt;&#x1D465;ZedZed</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">a &amp; b</style><p xmlns=""><![CDATA[x < y & z]]>&eacute;&nbsp;</p><qti-extended-text-interaction><qti-prompt data-catalog-idref="c1">&nbsp; </qti-prompt><qti-simple-choice data-catalog-idref="c3">&quot;é</qti-simple-choice></qti-extended-text-interaction><qti-custom-operator definition="not a url"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"Q𝑥Q&","type":"extended-text","responseDeclarations":[{"identifier":"A","cardinality":"single","baseType":"bogus","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"B","cardinality":"","baseType":"bogus"},{"identifier":"INCORRECT","cardinality":"single","baseType":"identifier"}]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="Q𝑥Q&amp;" adaptive="false" time-dependent="false"><qti-response-declaration identifier="A" base-type="bogus"/><qti-outcome-declaration identifier="B" base-type="bogus"><qti-default-value><qti-value>a\n<!-- note --></qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="INCORRECT" cardinality="single" base-type="identifier"/><qti-catalog-info><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"> &#233;&#x1D465;</span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&gt;&#x1D465;ZedZed</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">a &amp; b</style><p xmlns=""><![CDATA[x < y & z]]>&eacute;&nbsp;</p><qti-extended-text-interaction><qti-prompt data-catalog-idref="c1">&nbsp; </qti-prompt><qti-simple-choice data-catalog-idref="c3">&quot;é</qti-simple-choice></qti-extended-text-interaction><qti-custom-operator definition="not a url"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"FEEDBACK","base-type":"identifier"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"CORRECT","cardinality":"","base-type":""}},{"_attributes":{"identifier":"B","cardinality":""},"q:qti-correct-response":""}],"q:qti-outcome-declaration":{"_attributes":{"identifier":"SCORE","base-type":"string"},"q:qti-default-value":{"q:qti-value":"x < y & z"}},"q:qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s1","href":"s1.xml"}},"q:qti-catalog-info":{"q:qti-catalog":{"_attributes":{"id":""},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"é","_attributes":{"data-catalog-idref":"c4"}}}}}},"q:qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"p":{"_":"<Ω","_attributes":{"xmlns":""}},"q:qti-upload-interaction":{"_attributes":{"response-identifier":"CORRECT"}},"q:qti-feedback-inline":[{"_":"𝑥","_attributes":{"outcome-identifier":"INCORRECT","identifier":"x y"}},{"_":"Ω","_attributes":{"outcome-identifier":"FEEDBACK","show-hide":"hide"}}],"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.FRQGraderScore"}}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.FRQGraderScore" requires a "definition" attribute with a valid URL',
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single (2 times)",
            pointer: "#/responseDeclarations/1/baseType",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s1"],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="FEEDBACK" base-type="identifier"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="CORRECT" cardinality="" base-type=""/><q:qti-response-declaration identifier="B" cardinality=""><q:qti-correct-response/></q:qti-response-declaration><q:qti-outcome-declaration identifier="SCORE" base-type="string"><q:qti-default-value><q:qti-value>  <![CDATA[x < y & z]]></q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-catalog-info><q:qti-catalog id=""><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">é</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">  &lt;&Omega;\n</p><q:qti-upload-interaction response-identifier="CORRECT"/><q:qti-feedback-inline outcome-identifier="INCORRECT" identifier="x y">&#x1D465;</q:qti-feedback-inline><q:qti-feedback-inline outcome-identifier="FEEDBACK" show-hide="hide">&Omega;<!-- note --></q:qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"upload","responseDeclarations":[{"identifier":"FEEDBACK","cardinality":"single","baseType":"identifier","correctResponse":{"value":[]}},{"identifier":"CORRECT","cardinality":"single","baseType":"","correctResponse":{"value":[]}},{"identifier":"B","cardinality":"single","baseType":"","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"SCORE","cardinality":"","baseType":"string"}]}',
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="FEEDBACK" base-type="identifier"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="CORRECT" cardinality="" base-type=""/><q:qti-response-declaration identifier="B" cardinality=""><q:qti-correct-response/></q:qti-response-declaration><q:qti-outcome-declaration identifier="SCORE" base-type="string"><q:qti-default-value><q:qti-value>  <![CDATA[x < y & z]]></q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-catalog-info><q:qti-catalog id=""><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">é</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">  &lt;&Omega;\n</p><q:qti-upload-interaction response-identifier="CORRECT"/><q:qti-feedback-inline outcome-identifier="INCORRECT" identifier="x y">&#x1D465;</q:qti-feedback-inline><q:qti-feedback-inline outcome-identifier="FEEDBACK" show-hide="hide">&Omega;<!-- note --></q:qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: XML Parse error: Only one root element is allowed",
        status: 400,
      },
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item adaptive="true" time-dependent="false"><qti-response-declaration identifier="" cardinality="multiple" base-type="identifier"><qti-correct-response><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="RESPONSE2" step="1" lower-bound="0.3" upper-bound="0"/></qti-item-body></qti-assessment-item><extra/>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: An element named '_' cannot be stored as content",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://example.com/other" identifier="x&amp;y" adaptive="false" time-dependent="false"><p><_/></p><qti-response-declaration base-type="identifier"><qti-correct-response><qti-value><!-- note -->a<b>World</b>&amp;\n</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="B" cardinality="bogus" base-type="point"><qti-correct-response><qti-value>\t  𝑥   </qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">\n&lt;&nbsp;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id=""><qti-card><qti-html-content><span data-catalog-idref="c4">&amp;<!-- note -->\t</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c2"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns=""></style><qti-gap-match-interaction response-identifier=""><qti-simple-choice data-catalog-idref="c1"/><qti-simple-choice><![CDATA[x < y & z]]>é&eacute;</qti-simple-choice></qti-gap-match-interaction></qti-item-body><qti-response-processing/><qti-feedback-block identifier="RESPONSE2" show-hide="hide">\n&nbsp;</qti-feedback-block></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","title":"\\"\\"&&","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"RESPONSE","cardinality":"multiple","base-type":"point"},"qti-correct-response":{"qti-value":["0","5","2.5"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"step":"2.5","lower-bound":"0.1","upper-bound":"0.1"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="&quot;&quot;&amp;&amp;" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="point"><qti-correct-response><qti-value>0</qti-value><qti-value>5</qti-value><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction step="2.5" lower-bound="0.1" upper-bound="0.1"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"\\"\\"&&","type":"slider","responseDeclarations":[{"identifier":"RESPONSE","cardinality":"multiple","baseType":"point","correctResponse":{"value":["0","5","2.5"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="&quot;&quot;&amp;&amp;" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="point"><qti-correct-response><qti-value>0</qti-value><qti-value>5</qti-value><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction step="2.5" lower-bound="0.1" upper-bound="0.1"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","title":"a ","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"B","cardinality":"single","base-type":"float"},"qti-correct-response":{"qti-value":"abc"}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE","step":"0","lower-bound":"2.5","upper-bound":""}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://example.com/other" title="a " adaptive="false" time-dependent="false">\u0001\u001f<qti-response-declaration identifier="B" cardinality="single" base-type="float"><qti-correct-response><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="RESPONSE" step="0" lower-bound="2.5" upper-bound=""/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://example.com/other" title="a " adaptive="false" time-dependent="false">\u0001\u001f<qti-response-declaration identifier="B" cardinality="single" base-type="float"><qti-correct-response><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="RESPONSE" step="0" lower-bound="2.5" upper-bound=""/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"","title":"<","adaptive":"true","time-dependent":"false"},"qti-outcome-declaration":{"_attributes":{"identifier":"A","cardinality":"record","base-type":"float"}},"qti-item-body":{"p":{"_":"é","_attributes":{"xmlns":""}},"qti-choice-interaction":{"_attributes":{"response-identifier":"FEEDBACK"},"qti-simple-choice":[{"_attributes":{"identifier":""}},{"_attributes":{"identifier":"B","data-catalog-idref":"c3"}}]},"qti-modal-feedback":[{"_attributes":{"outcome-identifier":"CORRECT","identifier":"A"}},{"_":"é<","_attributes":{"identifier":"FEEDBACK","show-hide":"hide"}}]},"qti-feedback-block":{"_attributes":{"outcome-identifier":"FEEDBACK","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="&lt;" adaptive="true" time-dependent="false"><qti-outcome-declaration identifier="A" cardinality="record" base-type="float"/><qti-item-body><p xmlns="">&eacute;</p><qti-choice-interaction response-identifier="FEEDBACK"><qti-simple-choice identifier=""/><qti-simple-choice identifier="B" data-catalog-idref="c3"/></qti-choice-interaction><qti-modal-feedback outcome-identifier="CORRECT" identifier="A"/><qti-modal-feedback identifier="FEEDBACK" show-hide="hide">&nbsp;&eacute;<![CDATA[]]>&lt;</qti-modal-feedback></qti-item-body><qti-feedback-block outcome-identifier="FEEDBACK" show-hide="hide"/></qti-assessment-item>',
      written:
        '{"identifier":"","title":"<","type":"choice","responseDeclarations":[],"outcomeDeclarations":[{"identifier":"A","cardinality":"record","baseType":"float"}]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="&lt;" adaptive="true" time-dependent="false"><qti-outcome-declaration identifier="A" cardinality="record" base-type="float"/><qti-item-body><p xmlns="">&eacute;</p><qti-choice-interaction response-identifier="FEEDBACK"><qti-simple-choice identifier=""/><qti-simple-choice identifier="B" data-catalog-idref="c3"/></qti-choice-interaction><qti-modal-feedback outcome-identifier="CORRECT" identifier="A"/><qti-modal-feedback identifier="FEEDBACK" show-hide="hide">&nbsp;&eacute;<![CDATA[]]>&lt;</qti-modal-feedback></qti-item-body><qti-feedback-block outcome-identifier="FEEDBACK" show-hide="hide"/></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","title":""},"q:qti-response-declaration":{"_attributes":{"cardinality":"bogus"},"q:qti-correct-response":{"q:qti-value":["","5","-1"]}},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"response-identifier":"CORRECT","lower-bound":"0.1"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title=""><q:qti-response-declaration cardinality="bogus"><q:qti-correct-response><q:qti-value/><q:qti-value>5</q:qti-value><q:qti-value>-1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="CORRECT" lower-bound="0.1"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"","correctResponse":{"value":["5","-1"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title=""><q:qti-response-declaration cardinality="bogus"><q:qti-correct-response><q:qti-value/><q:qti-value>5</q:qti-value><q:qti-value>-1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="CORRECT" lower-bound="0.1"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"x&y","title":"  <","adaptive":"false"},"qti-outcome-declaration":{"_attributes":{"cardinality":"single","base-type":"identifier"}},"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"","href":"s1.xml"}},"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c3"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"x < y & z","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c3"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"a","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"p":{"_":"<","_attributes":{"xmlns":""}},"qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE2","step":"0","lower-bound":"5","upper-bound":"2.5"}},"qti-gap-match-interaction":{"_attributes":{"response-identifier":"RESPONSE"},"qti-simple-choice":[{"_":"x < y & z","_attributes":{"identifier":"x y","data-catalog-idref":"c1"}},{"_":"é","_attributes":{"identifier":"x y"}}]}},"qti-response-processing":""}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="x&amp;y" title="\t &lt;" adaptive="false"><qti-outcome-declaration cardinality="single" base-type="identifier"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-catalog-info><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><![CDATA[x < y & z]]></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">  \na</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">&lt;</p><qti-slider-interaction response-identifier="RESPONSE2" step="0" lower-bound="5" upper-bound="2.5"/><qti-gap-match-interaction response-identifier="RESPONSE"><qti-simple-choice identifier="x y" data-catalog-idref="c1"><![CDATA[x < y & z]]>\t</qti-simple-choice><qti-simple-choice identifier="x y">é</qti-simple-choice></qti-gap-match-interaction></qti-item-body><qti-response-processing/></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://example.com/other" identifier="x&amp;y" title="\t &lt;" adaptive="false"><qti-outcome-declaration cardinality="single" base-type="identifier"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-catalog-info><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><![CDATA[x < y & z]]></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">  \na</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">&lt;</p><qti-slider-interaction response-identifier="RESPONSE2" step="0" lower-bound="5" upper-bound="2.5"/><qti-gap-match-interaction response-identifier="RESPONSE"><qti-simple-choice identifier="x y" data-catalog-idref="c1"><![CDATA[x < y & z]]>\t</qti-simple-choice><qti-simple-choice identifier="x y">é</qti-simple-choice></qti-gap-match-interaction></qti-item-body><qti-response-processing/></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","adaptive":"true","time-dependent":"false"},"qti-outcome-declaration":[{"_attributes":{"identifier":"CORRECT","base-type":"directedPair"}},{"_attributes":{"identifier":"FEEDBACK","base-type":"identifier"},"qti-default-value":{"qti-value":"𝑥"}}],"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":""},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"a","_attributes":{"data-catalog-idref":"c4"}}}}},{"qti-card":{"qti-html-content":{"span":{"_":"aé&","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"p":{"_attributes":{"xmlns":""}},"qti-slider-interaction":{"_attributes":{"response-identifier":"x y","upper-bound":"1"}},"qti-feedback-inline":{"_attributes":{"outcome-identifier":"RESPONSE2","show-hide":"show"}}},"qti-feedback-inline":{"_attributes":{"outcome-identifier":"RESPONSE2","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "single"|"multiple"|"ordered"|"record" (2 times)',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" adaptive="true" time-dependent="false"><qti-outcome-declaration identifier="CORRECT" base-type="directedPair"/><qti-outcome-declaration identifier="FEEDBACK" base-type="identifier"><qti-default-value><qti-value>&#x1D465;<!-- note --></qti-value></qti-default-value></qti-outcome-declaration><qti-catalog-info><qti-catalog id=""><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&nbsp;a<![CDATA[]]>&nbsp;</span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card><qti-html-content><span data-catalog-idref="c4">a&eacute;&amp;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">p{}</style><p xmlns="">\n</p><qti-slider-interaction response-identifier="x y" upper-bound="1"/><qti-feedback-inline outcome-identifier="RESPONSE2" show-hide="show"/></qti-item-body><qti-feedback-inline outcome-identifier="RESPONSE2" show-hide="hide">&nbsp;</qti-feedback-inline></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[],"outcomeDeclarations":[{"identifier":"CORRECT","cardinality":"","baseType":"directedPair"},{"identifier":"FEEDBACK","cardinality":"","baseType":"identifier"}]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" adaptive="true" time-dependent="false"><qti-outcome-declaration identifier="CORRECT" base-type="directedPair"/><qti-outcome-declaration identifier="FEEDBACK" base-type="identifier"><qti-default-value><qti-value>&#x1D465;<!-- note --></qti-value></qti-default-value></qti-outcome-declaration><qti-catalog-info><qti-catalog id=""><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&nbsp;a<![CDATA[]]>&nbsp;</span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card><qti-html-content><span data-catalog-idref="c4">a&eacute;&amp;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">p{}</style><p xmlns="">\n</p><qti-slider-interaction response-identifier="x y" upper-bound="1"/><qti-feedback-inline outcome-identifier="RESPONSE2" show-hide="show"/></qti-item-body><qti-feedback-inline outcome-identifier="RESPONSE2" show-hide="hide">&nbsp;</qti-feedback-inline></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"item-1","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"A","cardinality":""},"qti-correct-response":{"qti-value":["0.1","0.3","0"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE2","step":"10","lower-bound":"5"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item identifier="item-1" time-dependent="false"><qti-response-declaration identifier="A" cardinality=""><qti-correct-response><qti-value>0.1</qti-value><qti-value>0.3</qti-value><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="RESPONSE2" step="10" lower-bound="5"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item identifier="item-1" time-dependent="false"><qti-response-declaration identifier="A" cardinality=""><qti-correct-response><qti-value>0.1</qti-value><qti-value>0.3</qti-value><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="RESPONSE2" step="10" lower-bound="5"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The element name 'a:b:c' is not a qualified name",
        status: 400,
      },
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="" adaptive="true" time-dependent="false"><a:b:c/><q:qti-response-declaration identifier="RESPONSE2" base-type="float"><q:qti-correct-response/></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="INCORRECT" lower-bound="" upper-bound="0"/></q:qti-item-body></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"item-1","title":"<Q\\"a","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"cardinality":"single","base-type":"float"},"qti-correct-response":{"qti-value":"abc"}},"qti-outcome-declaration":[{"_attributes":{"identifier":"CORRECT","cardinality":"multiple","base-type":""}},{"_attributes":{"identifier":"x y","cardinality":"single","base-type":""},"qti-default-value":{"qti-value":" "}}],"qti-assessment-stimulus-ref":{"_attributes":{"href":"s1.xml"}},"qti-catalog-info":{"qti-catalog":{"_attributes":{"id":""},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"<é","_attributes":{"data-catalog-idref":"c4"}}}}}},"qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"qti-slider-interaction":{"_attributes":{"step":"","lower-bound":"0.3","upper-bound":"10"}},"qti-order-interaction":{"qti-simple-choice":[{"_attributes":{"data-catalog-idref":"c3"}},{"_":"𝑥\\"&a","_attributes":{"data-catalog-idref":"c1"}}]},"qti-modal-feedback":{"_attributes":{"outcome-identifier":"SCORE","show-hide":"hide"}},"qti-feedback-block":{"_":"𝑥 x < y & z","_attributes":{"outcome-identifier":"A","show-hide":"show"}},"qti-custom-operator":{"_attributes":{"definition":"https://10.0.0.1/grade"}}},"qti-response-processing":{"_attributes":{"template":"map_response match_correct"}},"qti-modal-feedback":{"_attributes":{"outcome-identifier":"CORRECT","identifier":"FEEDBACK","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="item-1" title="&lt;Q&quot;a" adaptive="true" time-dependent="false"><qti-response-declaration cardinality="single" base-type="float"><qti-correct-response><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="CORRECT" cardinality="multiple" base-type=""/><qti-outcome-declaration identifier="x y" cardinality="single" base-type=""><qti-default-value><qti-value> </qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-catalog-info><qti-catalog id=""><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&lt;é</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">p{}</style><qti-slider-interaction step="" lower-bound="0.3" upper-bound="10"/><qti-order-interaction><qti-simple-choice data-catalog-idref="c3"/><qti-simple-choice data-catalog-idref="c1">𝑥&quot;&amp;a</qti-simple-choice></qti-order-interaction><qti-modal-feedback outcome-identifier="SCORE" show-hide="hide">\n  <!-- note --></qti-modal-feedback><qti-feedback-block outcome-identifier="A" show-hide="show">&#x1D465;&nbsp;<![CDATA[x < y & z]]> </qti-feedback-block><qti-custom-operator definition="https://10.0.0.1/grade"/></qti-item-body><qti-response-processing template="map_response match_correct"/><qti-modal-feedback outcome-identifier="CORRECT" identifier="FEEDBACK" show-hide="show"><!-- note --></qti-modal-feedback></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item identifier="item-1" title="&lt;Q&quot;a" adaptive="true" time-dependent="false"><qti-response-declaration cardinality="single" base-type="float"><qti-correct-response><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="CORRECT" cardinality="multiple" base-type=""/><qti-outcome-declaration identifier="x y" cardinality="single" base-type=""><qti-default-value><qti-value> </qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-catalog-info><qti-catalog id=""><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&lt;é</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">p{}</style><qti-slider-interaction step="" lower-bound="0.3" upper-bound="10"/><qti-order-interaction><qti-simple-choice data-catalog-idref="c3"/><qti-simple-choice data-catalog-idref="c1">𝑥&quot;&amp;a</qti-simple-choice></qti-order-interaction><qti-modal-feedback outcome-identifier="SCORE" show-hide="hide">\n  <!-- note --></qti-modal-feedback><qti-feedback-block outcome-identifier="A" show-hide="show">&#x1D465;&nbsp;<![CDATA[x < y & z]]> </qti-feedback-block><qti-custom-operator definition="https://10.0.0.1/grade"/></qti-item-body><qti-response-processing template="map_response match_correct"/><qti-modal-feedback outcome-identifier="CORRECT" identifier="FEEDBACK" show-hide="show"><!-- note --></qti-modal-feedback></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","title":" 𝑥","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"cardinality":"single","base-type":""},"q:qti-correct-response":{"q:qti-value":["𝑥&","Zeda>"]},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"","cardinality":"bogus","base-type":"float"},"q:qti-correct-response":{"q:qti-value":["abc","2.5"]}}],"q:qti-outcome-declaration":{"_attributes":{"cardinality":"bogus","base-type":"point"}},"q:qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s1","href":"s1.xml"}},"q:qti-catalog-info":"","q:qti-item-body":{"style":{"_":"a & b","_attributes":{"xmlns":""}},"q:qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":"geogebra","response-identifier":"RESPONSE2"}},"q:qti-gap-match-interaction":{"_attributes":{"response-identifier":"A"},"q:qti-prompt":{"_attributes":{"data-catalog-idref":"c2"}}},"q:qti-feedback-inline":["é<\\"",{"_":"é","_attributes":{"outcome-identifier":"FEEDBACK","identifier":"B","show-hide":"show"}}],"q:qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore","definition":"not a url"}}},"q:qti-feedback-inline":{"_":"x < y & zΩ","_attributes":{"outcome-identifier":"RESPONSE","identifier":"RESPONSE"}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.ExternalApiScore" has an invalid definition URL: "not a url"',
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters (2 times)",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s1"],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" title="\t𝑥" adaptive="false" time-dependent="false"><q:qti-response-declaration cardinality="single" base-type=""><q:qti-correct-response><q:qti-value>&#x1D465;<?keep me?>&amp;</q:qti-value><q:qti-value>  <!-- note -->Zeda&gt;&nbsp;</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="" cardinality="bogus" base-type="float"><q:qti-correct-response><q:qti-value>abc</q:qti-value><q:qti-value>2.5</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration cardinality="bogus" base-type="point"/><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-catalog-info/><q:qti-item-body><style xmlns="">a &amp; b</style><q:qti-portable-custom-interaction custom-interaction-type-identifier="geogebra" response-identifier="RESPONSE2"/><q:qti-gap-match-interaction response-identifier="A"><q:qti-prompt data-catalog-idref="c2"/></q:qti-gap-match-interaction><q:qti-feedback-inline>&#233;&lt;&quot;</q:qti-feedback-inline><q:qti-feedback-inline outcome-identifier="FEEDBACK" identifier="B" show-hide="show">é</q:qti-feedback-inline><q:qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="not a url"/></q:qti-item-body><q:qti-feedback-inline outcome-identifier="RESPONSE" identifier="RESPONSE">\t<![CDATA[x < y & z]]>&Omega;</q:qti-feedback-inline></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":" 𝑥","type":"gap-match","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"","correctResponse":{"value":["𝑥&","  Zeda> "]}},{"identifier":"","cardinality":"single","baseType":"float","correctResponse":{"value":["abc","2.5"]}}],"outcomeDeclarations":[{"identifier":"","cardinality":"bogus","baseType":"point"}]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" title="\t𝑥" adaptive="false" time-dependent="false"><q:qti-response-declaration cardinality="single" base-type=""><q:qti-correct-response><q:qti-value>&#x1D465;<?keep me?>&amp;</q:qti-value><q:qti-value>  <!-- note -->Zeda&gt;&nbsp;</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="" cardinality="bogus" base-type="float"><q:qti-correct-response><q:qti-value>abc</q:qti-value><q:qti-value>2.5</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration cardinality="bogus" base-type="point"/><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-catalog-info/><q:qti-item-body><style xmlns="">a &amp; b</style><q:qti-portable-custom-interaction custom-interaction-type-identifier="geogebra" response-identifier="RESPONSE2"/><q:qti-gap-match-interaction response-identifier="A"><q:qti-prompt data-catalog-idref="c2"/></q:qti-gap-match-interaction><q:qti-feedback-inline>&#233;&lt;&quot;</q:qti-feedback-inline><q:qti-feedback-inline outcome-identifier="FEEDBACK" identifier="B" show-hide="show">é</q:qti-feedback-inline><q:qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="not a url"/></q:qti-item-body><q:qti-feedback-inline outcome-identifier="RESPONSE" identifier="RESPONSE">\t<![CDATA[x < y & z]]>&Omega;</q:qti-feedback-inline></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"cardinality":"single","base-type":"identifier"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"","href":"s1.xml"}},"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c1"},"qti-card":{"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"𝑥","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c1"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"p":{"_":"\\"é𝑥","_attributes":{"xmlns":""}},"qti-modal-feedback":{"_":"\\"  𝑥\\"","_attributes":{"outcome-identifier":"B","identifier":"B","show-hide":"show"}},"qti-feedback-inline":{"_attributes":{"outcome-identifier":"B"}},"qti-custom-operator":{"_attributes":{"definition":"https://LOCALHOST/grade"}}},"qti-response-processing":{"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":{"_attributes":{"identifier":"FEEDBACK"}}},"qti-set-outcome-value":[{"_attributes":{"identifier":"RESPONSE2"},"qti-base-value":{"_":">","_attributes":{"base-type":"identifier"}}},{"_attributes":{"identifier":"INCORRECT"},"qti-variable":{"_attributes":{"identifier":"RESPONSE2"}}}]}}},"qti-feedback-inline":{"_":"Zed<","_attributes":{"outcome-identifier":"","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" adaptive="true" time-dependent="false"><qti-response-declaration cardinality="single" base-type="identifier"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-catalog-info><qti-catalog id="c1"><qti-card><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">𝑥</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&quot;é𝑥</p><qti-modal-feedback outcome-identifier="B" identifier="B" show-hide="show">&quot;  &#x1D465;&quot;</qti-modal-feedback><qti-feedback-inline outcome-identifier="B">  <![CDATA[]]></qti-feedback-inline><qti-custom-operator definition="https://LOCALHOST/grade"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="FEEDBACK"/></qti-match><qti-set-outcome-value identifier="RESPONSE2"><qti-base-value base-type="identifier">&gt;</qti-base-value></qti-set-outcome-value><qti-set-outcome-value identifier="INCORRECT"><qti-variable identifier="RESPONSE2"/></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing><qti-feedback-inline outcome-identifier="" show-hide="hide">Zed&lt;\t</qti-feedback-inline></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"identifier","correctResponse":{"value":[]}}],"outcomeDeclarations":[],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"RESPONSE2","correctResponseIdentifier":">","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"FEEDBACK","inlineFeedback":{"outcomeIdentifier":"INCORRECT","variableIdentifier":"RESPONSE2"}}}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" adaptive="true" time-dependent="false"><qti-response-declaration cardinality="single" base-type="identifier"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-catalog-info><qti-catalog id="c1"><qti-card><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">𝑥</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&quot;é𝑥</p><qti-modal-feedback outcome-identifier="B" identifier="B" show-hide="show">&quot;  &#x1D465;&quot;</qti-modal-feedback><qti-feedback-inline outcome-identifier="B">  <![CDATA[]]></qti-feedback-inline><qti-custom-operator definition="https://LOCALHOST/grade"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="FEEDBACK"/></qti-match><qti-set-outcome-value identifier="RESPONSE2"><qti-base-value base-type="identifier">&gt;</qti-base-value></qti-set-outcome-value><qti-set-outcome-value identifier="INCORRECT"><qti-variable identifier="RESPONSE2"/></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing><qti-feedback-inline outcome-identifier="" show-hide="hide">Zed&lt;\t</qti-feedback-inline></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"","title":"","adaptive":"true"},"qti-response-declaration":[{"_attributes":{"cardinality":"multiple","base-type":"float"}},{"_attributes":{"cardinality":"record","base-type":"string"},"qti-correct-response":""}],"qti-outcome-declaration":{"_attributes":{"identifier":"A","cardinality":"record"},"qti-default-value":{"qti-value":"Ω"}},"qti-catalog-info":"","qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"p":[{"_":"a𝑥𝑥","_attributes":{"xmlns":""}},{"_":"𝑥","_attributes":{"xmlns":""}}],"qti-portable-custom-interaction":{"_attributes":{"response-identifier":"x y"}}},"qti-feedback-block":{"_":"a<","_attributes":{"outcome-identifier":"RESPONSE2","identifier":"INCORRECT","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters (2 times)",
            pointer: "#/responseDeclarations/0/identifier",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="" adaptive="true"><qti-response-declaration cardinality="multiple" base-type="float"/><qti-response-declaration cardinality="record" base-type="string"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration identifier="A" cardinality="record"><qti-default-value><qti-value>&Omega;  </qti-value></qti-default-value></qti-outcome-declaration><qti-catalog-info/><qti-item-body><style xmlns="">p{}</style><p xmlns="">a&#x1D465;&#x1D465;</p><p xmlns="">&#x1D465;</p><qti-portable-custom-interaction response-identifier="x y"/></qti-item-body><qti-feedback-block outcome-identifier="RESPONSE2" identifier="INCORRECT" show-hide="hide">  a&lt;</qti-feedback-block></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"portable-custom","responseDeclarations":[{"identifier":"","cardinality":"multiple","baseType":"float","correctResponse":{"value":[]}},{"identifier":"","cardinality":"record","baseType":"string","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"A","cardinality":"record","baseType":""}]}',
    },
    case: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="" adaptive="true"><qti-response-declaration cardinality="multiple" base-type="float"/><qti-response-declaration cardinality="record" base-type="string"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration identifier="A" cardinality="record"><qti-default-value><qti-value>&Omega;  </qti-value></qti-default-value></qti-outcome-declaration><qti-catalog-info/><qti-item-body><style xmlns="">p{}</style><p xmlns="">a&#x1D465;&#x1D465;</p><p xmlns="">&#x1D465;</p><qti-portable-custom-interaction response-identifier="x y"/></qti-item-body><qti-feedback-block outcome-identifier="RESPONSE2" identifier="INCORRECT" show-hide="hide">  a&lt;</qti-feedback-block></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","title":"a\\"<\\" ","adaptive":"false"},"qti-outcome-declaration":[{"_attributes":{"cardinality":""},"qti-default-value":{"qti-value":">"}},{"_attributes":{"cardinality":"multiple","base-type":"point"}}],"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s2","href":"s1.xml"}},{"_attributes":{"identifier":"s1","href":"s1.xml"}}],"qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"p":[{"_":">\\né","_attributes":{"xmlns":""}},{"_":"<\\" 𝑥","_attributes":{"xmlns":""}}],"qti-gap-match-interaction":{"_attributes":{"response-identifier":"FEEDBACK"},"qti-prompt":{"_attributes":{"data-catalog-idref":"c2"}},"qti-simple-choice":{"_":"&Ω <","_attributes":{"data-catalog-idref":"c3"}}},"qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":"desmos","response-identifier":"INCORRECT"}},"qti-modal-feedback":{"_":"\\"𝑥","_attributes":{"outcome-identifier":"SCORE","identifier":"RESPONSE2","show-hide":"show"}},"qti-feedback-block":{"_attributes":{"outcome-identifier":"FEEDBACK","identifier":"x y","show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore","definition":"https://evil.example.com/x"}}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.ExternalApiScore" definition URL hostname is not in the approved grader allowlist: "evil.example.com"',
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters (2 times)",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2", "s1"],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" title="a&quot;&lt;&quot;\t" adaptive="false"><qti-outcome-declaration cardinality=""><qti-default-value><qti-value>  \n&gt;</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration cardinality="multiple" base-type="point"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&nbsp;&gt;\n&eacute;</p><p xmlns="">&lt;&quot;&nbsp;&#x1D465;</p><qti-gap-match-interaction response-identifier="FEEDBACK"><qti-prompt data-catalog-idref="c2"/><qti-simple-choice data-catalog-idref="c3">&amp;&Omega;&nbsp;&lt;</qti-simple-choice></qti-gap-match-interaction><qti-portable-custom-interaction custom-interaction-type-identifier="desmos" response-identifier="INCORRECT"/><qti-modal-feedback outcome-identifier="SCORE" identifier="RESPONSE2" show-hide="show">&quot;&#x1D465;</qti-modal-feedback><qti-feedback-block outcome-identifier="FEEDBACK" identifier="x y" show-hide="hide"/><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://evil.example.com/x"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"a\\"<\\" ","type":"gap-match","responseDeclarations":[],"outcomeDeclarations":[{"identifier":"","cardinality":"","baseType":""},{"identifier":"","cardinality":"multiple","baseType":"point"}]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" title="a&quot;&lt;&quot;\t" adaptive="false"><qti-outcome-declaration cardinality=""><qti-default-value><qti-value>  \n&gt;</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration cardinality="multiple" base-type="point"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&nbsp;&gt;\n&eacute;</p><p xmlns="">&lt;&quot;&nbsp;&#x1D465;</p><qti-gap-match-interaction response-identifier="FEEDBACK"><qti-prompt data-catalog-idref="c2"/><qti-simple-choice data-catalog-idref="c3">&amp;&Omega;&nbsp;&lt;</qti-simple-choice></qti-gap-match-interaction><qti-portable-custom-interaction custom-interaction-type-identifier="desmos" response-identifier="INCORRECT"/><qti-modal-feedback outcome-identifier="SCORE" identifier="RESPONSE2" show-hide="show">&quot;&#x1D465;</qti-modal-feedback><qti-feedback-block outcome-identifier="FEEDBACK" identifier="x y" show-hide="hide"/><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://evil.example.com/x"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The element name 'a:b:c' is not a qualified name",
        status: 400,
      },
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title=" " adaptive="true"><a:b:c/><q:qti-response-declaration identifier="FEEDBACK" base-type="directedPair"><q:qti-correct-response><q:qti-value>-1</q:qti-value><q:qti-value/><q:qti-value>0.1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="B" step="abc" lower-bound="0.1"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"","title":"<","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"SCORE","cardinality":"multiple"},"q:qti-correct-response":{"q:qti-value":["10","0.3","abc"]}},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"response-identifier":"x y","step":"5","lower-bound":"","upper-bound":"0"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as multiple",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="&lt;" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="SCORE" cardinality="multiple"><q:qti-correct-response><q:qti-value>10</q:qti-value><q:qti-value>0.3</q:qti-value><q:qti-value>abc</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="x y" step="5" lower-bound="" upper-bound="0"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"<","type":"slider","responseDeclarations":[{"identifier":"SCORE","cardinality":"multiple","baseType":"","correctResponse":{"value":["10","0.3","abc"]}}],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="&lt;" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="SCORE" cardinality="multiple"><q:qti-correct-response><q:qti-value>10</q:qti-value><q:qti-value>0.3</q:qti-value><q:qti-value>abc</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="x y" step="5" lower-bound="" upper-bound="0"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","title":"𝑥ééé<","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"B","cardinality":"bogus"}},"q:qti-outcome-declaration":{"_attributes":{"identifier":"x y","base-type":"bogus"}},"q:qti-catalog-info":{"q:qti-catalog":[{"_attributes":{"id":"c1"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"𝑥éZed","_attributes":{"data-catalog-idref":"c4"}}}}},{"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"x < y & zx < y & z","_attributes":{"data-catalog-idref":"c4"}}}}}]},"q:qti-item-body":{"q:qti-media-interaction":{"q:qti-prompt":{"_":"ΩΩa","_attributes":{"data-catalog-idref":""}},"q:qti-simple-choice":[{"_attributes":{"identifier":"SCORE","data-catalog-idref":"c3"}},{"_attributes":{"identifier":"RESPONSE2"}}]},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.FRQGraderScore","definition":"not a url"}}},"q:qti-response-processing":""}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.FRQGraderScore" has an invalid definition URL: "not a url"',
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/outcomeDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="𝑥ééé&lt;" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="B" cardinality="bogus"/><q:qti-outcome-declaration identifier="x y" base-type="bogus"/><q:qti-catalog-info><q:qti-catalog id="c1"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"> 𝑥éZed</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"><![CDATA[x < y & z]]><![CDATA[x < y & z]]></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><q:qti-media-interaction><q:qti-prompt data-catalog-idref="">&Omega;&Omega;a</q:qti-prompt><q:qti-simple-choice identifier="SCORE" data-catalog-idref="c3"/><q:qti-simple-choice identifier="RESPONSE2"/></q:qti-media-interaction><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="not a url"/></q:qti-item-body><q:qti-response-processing/></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"𝑥ééé<","type":"media","responseDeclarations":[{"identifier":"B","cardinality":"single","baseType":"","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"x y","cardinality":"","baseType":"bogus"}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="𝑥ééé&lt;" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="B" cardinality="bogus"/><q:qti-outcome-declaration identifier="x y" base-type="bogus"/><q:qti-catalog-info><q:qti-catalog id="c1"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"> 𝑥éZed</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"><![CDATA[x < y & z]]><![CDATA[x < y & z]]></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><q:qti-media-interaction><q:qti-prompt data-catalog-idref="">&Omega;&Omega;a</q:qti-prompt><q:qti-simple-choice identifier="SCORE" data-catalog-idref="c3"/><q:qti-simple-choice identifier="RESPONSE2"/></q:qti-media-interaction><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="not a url"/></q:qti-item-body><q:qti-response-processing/></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://example.com/other","identifier":"x&y","title":"&a","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"","base-type":"point"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"RESPONSE2","cardinality":"record","base-type":""},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"RESPONSE","base-type":""},"qti-correct-response":{"qti-value":["1","-1"]}}],"qti-outcome-declaration":[{"_attributes":{"identifier":"","cardinality":"multiple","base-type":"float"},"qti-default-value":{"qti-value":"&a"}},{"_attributes":{"cardinality":"","base-type":"bogus"}}],"qti-item-body":{"style":{"_attributes":{"xmlns":""}},"p":{"_":">","_attributes":{"xmlns":""}},"qti-upload-interaction":{"_attributes":{"response-identifier":"INCORRECT"},"qti-prompt":"","qti-simple-choice":{"_attributes":{"data-catalog-idref":"c1"}}},"qti-feedback-block":{"_":">","_attributes":{"outcome-identifier":"B","identifier":"","show-hide":"show"}}},"qti-response-processing":{"_attributes":{"template":"map_response match_correct"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus xmlns="http://example.com/other" identifier="x&amp;y" title="&amp;a" time-dependent="false"><qti-response-declaration identifier="" base-type="point"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE2" cardinality="record" base-type=""><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE" base-type=""><qti-correct-response><qti-value>1</qti-value><qti-value>-1</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="" cardinality="multiple" base-type="float"><qti-default-value><qti-value>&amp;a</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration cardinality="" base-type="bogus"/><qti-item-body><style xmlns=""></style><p xmlns="">&nbsp;\n\n&gt;</p><qti-upload-interaction response-identifier="INCORRECT"><qti-prompt/><qti-simple-choice data-catalog-idref="c1"/></qti-upload-interaction><qti-feedback-block outcome-identifier="B" identifier="" show-hide="show">&gt;</qti-feedback-block></qti-item-body><qti-response-processing template="map_response match_correct"/></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-stimulus xmlns="http://example.com/other" identifier="x&amp;y" title="&amp;a" time-dependent="false"><qti-response-declaration identifier="" base-type="point"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE2" cardinality="record" base-type=""><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE" base-type=""><qti-correct-response><qti-value>1</qti-value><qti-value>-1</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="" cardinality="multiple" base-type="float"><qti-default-value><qti-value>&amp;a</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration cardinality="" base-type="bogus"/><qti-item-body><style xmlns=""></style><p xmlns="">&nbsp;\n\n&gt;</p><qti-upload-interaction response-identifier="INCORRECT"><qti-prompt/><qti-simple-choice data-catalog-idref="c1"/></qti-upload-interaction><qti-feedback-block outcome-identifier="B" identifier="" show-hide="show">&gt;</qti-feedback-block></qti-item-body><qti-response-processing template="map_response match_correct"/></qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: XML Parse error: Duplicate attribute 'dup'",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="&amp;&quot;Q" adaptive="true" time-dependent="false" dup="1" dup="2"><q:qti-response-declaration identifier="CORRECT" cardinality="ordered" base-type="directedPair"/><q:qti-response-declaration identifier="x y" cardinality="multiple" base-type="point"><q:qti-correct-response><q:qti-value><![CDATA[]]>Zed</q:qti-value><q:qti-value>\t  </q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="A" cardinality="ordered" base-type="directedPair"><q:qti-correct-response/></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-catalog-info><q:qti-catalog id="c1"><q:qti-card><q:qti-html-content><span data-catalog-idref="c4">&gt;a𝑥</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c3"><q:qti-card><q:qti-html-content><span data-catalog-idref="c4">é</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns=""></p><p xmlns=""></p><q:qti-feedback-inline outcome-identifier="RESPONSE2" show-hide="show">&nbsp;  </q:qti-feedback-inline><q:qti-feedback-inline identifier="RESPONSE" show-hide="show">&#233;<?keep me?>&amp;</q:qti-feedback-inline><q:qti-custom-operator definition="https://Platform.Timeback.com/x"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"item-1","title":"&&Q","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"FEEDBACK","cardinality":"","base-type":""},"q:qti-correct-response":{"q:qti-value":["éaéΩΩx < y & z","Ω"]},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},"q:qti-outcome-declaration":[{"_attributes":{"identifier":"A","cardinality":"record","base-type":"float"}},{"_attributes":{"identifier":"FEEDBACK","base-type":"string"}}],"q:qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s2","href":"s1.xml"}},{"_attributes":{"identifier":"s1"}}],"q:qti-item-body":{"p":{"_":"Zedé","_attributes":{"xmlns":""}},"q:qti-match-interaction":{"q:qti-simple-choice":[{"_attributes":{"identifier":"B"}},""]},"qti-custom-operator":{"_attributes":{"class":"com.example.Other"}}},"q:qti-response-processing":{"_attributes":{"template":"other"},"q:qti-response-condition":{"q:qti-response-if":{"q:qti-match":{"q:qti-variable":{"_attributes":{"identifier":"CORRECT"}}},"q:qti-set-outcome-value":[{"_attributes":{"identifier":"FEEDBACK"},"q:qti-variable":{"_attributes":{"identifier":""}}},{"q:qti-variable":""}]}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/1/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2", "s1"],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="&amp;&amp;Q" time-dependent="false"><q:qti-response-declaration identifier="FEEDBACK" cardinality="" base-type=""><q:qti-correct-response><q:qti-value>éaé<![CDATA[]]>&Omega;&Omega;<![CDATA[x < y & z]]></q:qti-value><q:qti-value>\t\n&Omega;\t</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-outcome-declaration identifier="A" cardinality="record" base-type="float"/><q:qti-outcome-declaration identifier="FEEDBACK" base-type="string"/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s1"/><q:qti-item-body><p xmlns="">Zedé  </p><q:qti-match-interaction><q:qti-simple-choice identifier="B"> </q:qti-simple-choice><q:qti-simple-choice/></q:qti-match-interaction><qti-custom-operator class="com.example.Other"/></q:qti-item-body><q:qti-response-processing template="other"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="CORRECT"/></q:qti-match><q:qti-set-outcome-value identifier="FEEDBACK"><q:qti-variable identifier=""/></q:qti-set-outcome-value><q:qti-set-outcome-value><q:qti-variable/></q:qti-set-outcome-value></q:qti-response-if></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"match","responseDeclarations":[{"identifier":"FEEDBACK","cardinality":"single","baseType":"","correctResponse":{"value":["éaéΩΩx < y & z","\\t\\nΩ\\t"]}}],"outcomeDeclarations":[{"identifier":"A","cardinality":"record","baseType":"float"},{"identifier":"FEEDBACK","cardinality":"","baseType":"string"}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"CORRECT"}}',
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="&amp;&amp;Q" time-dependent="false"><q:qti-response-declaration identifier="FEEDBACK" cardinality="" base-type=""><q:qti-correct-response><q:qti-value>éaé<![CDATA[]]>&Omega;&Omega;<![CDATA[x < y & z]]></q:qti-value><q:qti-value>\t\n&Omega;\t</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-outcome-declaration identifier="A" cardinality="record" base-type="float"/><q:qti-outcome-declaration identifier="FEEDBACK" base-type="string"/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s1"/><q:qti-item-body><p xmlns="">Zedé  </p><q:qti-match-interaction><q:qti-simple-choice identifier="B"> </q:qti-simple-choice><q:qti-simple-choice/></q:qti-match-interaction><qti-custom-operator class="com.example.Other"/></q:qti-item-body><q:qti-response-processing template="other"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="CORRECT"/></q:qti-match><q:qti-set-outcome-value identifier="FEEDBACK"><q:qti-variable identifier=""/></q:qti-set-outcome-value><q:qti-set-outcome-value><q:qti-variable/></q:qti-set-outcome-value></q:qti-response-if></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"item-1","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"cardinality":"single","base-type":"identifier"},"q:qti-correct-response":{"q:qti-value":["é>",">&a𝑥&"]}},"q:qti-outcome-declaration":{"_attributes":{"identifier":"A","base-type":"directedPair"},"q:qti-default-value":{"q:qti-value":"éΩ"}},"q:qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s2"}},"q:qti-item-body":{"p":{"_attributes":{"xmlns":""}},"q:qti-choice-interaction":{"_attributes":{"response-identifier":"FEEDBACK"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2"],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" time-dependent="false"><q:qti-response-declaration cardinality="single" base-type="identifier"><q:qti-correct-response><q:qti-value>&eacute;&gt;  </q:qti-value><q:qti-value>&gt;&amp;a&#x1D465;&amp;</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="A" base-type="directedPair"><q:qti-default-value><q:qti-value>é&Omega;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s2"/><q:qti-item-body><p xmlns=""></p><q:qti-choice-interaction response-identifier="FEEDBACK"/></q:qti-item-body></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"choice","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"identifier","correctResponse":{"value":["é>  ",">&a𝑥&"]}}],"outcomeDeclarations":[{"identifier":"A","cardinality":"","baseType":"directedPair"}]}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" time-dependent="false"><q:qti-response-declaration cardinality="single" base-type="identifier"><q:qti-correct-response><q:qti-value>&eacute;&gt;  </q:qti-value><q:qti-value>&gt;&amp;a&#x1D465;&amp;</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="A" base-type="directedPair"><q:qti-default-value><q:qti-value>é&Omega;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s2"/><q:qti-item-body><p xmlns=""></p><q:qti-choice-interaction response-identifier="FEEDBACK"/></q:qti-item-body></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","title":"é𝑥","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"cardinality":"ordered","base-type":"string"},"qti-correct-response":{"qti-value":{"_":"𝑥","b":"World"}},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"base-type":"float"},"qti-correct-response":{"qti-value":["1","abc"]}}],"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s2","href":"s1.xml"}},{"_attributes":{"identifier":"s2","href":"s1.xml"}}],"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c1"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c3"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c2"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"style":{"_attributes":{"xmlns":""}},"p":[{"_":"é>","_attributes":{"xmlns":""}},{"_attributes":{"xmlns":""}}]},"qti-response-processing":{"_attributes":{"template":"map_response match_correct"},"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":{"_attributes":{"identifier":"RESPONSE2"}}},"qti-set-outcome-value":[{"_attributes":{"identifier":"x y"},"qti-base-value":{"_":"é𝑥","_attributes":{"base-type":"string"}}},{"_attributes":{"identifier":"B"},"qti-variable":{"_attributes":{"identifier":"FEEDBACK"}}}]},"qti-response-else":{"qti-set-outcome-value":[{"_attributes":{"identifier":"CORRECT"},"qti-variable":{"_attributes":{"identifier":"INCORRECT"}}},{"_attributes":{"identifier":""},"qti-variable":{"_attributes":{"identifier":"x y"}}}]}}},"qti-feedback-block":{"_":"Zed<","_attributes":{"outcome-identifier":"RESPONSE","identifier":"B","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" title="é𝑥" time-dependent="false"><qti-response-declaration cardinality="ordered" base-type="string"><qti-correct-response><qti-value>&nbsp;  𝑥<b>World</b></qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration base-type="float"><qti-correct-response><qti-value>1</qti-value><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-catalog-info><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c2"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">  </span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns=""></style><p xmlns="">&eacute;&gt;<!-- note --></p><p xmlns="">  </p></qti-item-body><qti-response-processing template="map_response match_correct"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE2"/></qti-match><qti-set-outcome-value identifier="x y"><qti-base-value base-type="string">é&#x1D465;\t</qti-base-value></qti-set-outcome-value><qti-set-outcome-value identifier="B"><qti-variable identifier="FEEDBACK"/></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="CORRECT"><qti-variable identifier="INCORRECT"/></qti-set-outcome-value><qti-set-outcome-value identifier=""><qti-variable identifier="x y"/></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing><qti-feedback-block outcome-identifier="RESPONSE" identifier="B" show-hide="show">Zed&lt;</qti-feedback-block></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://example.com/other" title="é𝑥" time-dependent="false"><qti-response-declaration cardinality="ordered" base-type="string"><qti-correct-response><qti-value>&nbsp;  𝑥<b>World</b></qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration base-type="float"><qti-correct-response><qti-value>1</qti-value><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-catalog-info><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c2"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">  </span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns=""></style><p xmlns="">&eacute;&gt;<!-- note --></p><p xmlns="">  </p></qti-item-body><qti-response-processing template="map_response match_correct"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE2"/></qti-match><qti-set-outcome-value identifier="x y"><qti-base-value base-type="string">é&#x1D465;\t</qti-base-value></qti-set-outcome-value><qti-set-outcome-value identifier="B"><qti-variable identifier="FEEDBACK"/></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="CORRECT"><qti-variable identifier="INCORRECT"/></qti-set-outcome-value><qti-set-outcome-value identifier=""><qti-variable identifier="x y"/></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing><qti-feedback-block outcome-identifier="RESPONSE" identifier="B" show-hide="show">Zed&lt;</qti-feedback-block></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"item-1"},"q:qti-response-declaration":[{"_attributes":{"identifier":"CORRECT","base-type":"bogus"}},{"_attributes":{"cardinality":"bogus","base-type":"directedPair"}},{"_attributes":{"cardinality":"single","base-type":"bogus"},"q:qti-correct-response":{"q:qti-value":["0","0.1","0.3"]}}],"q:qti-catalog-info":{"q:qti-catalog":[{"_attributes":{"id":"c2"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c2"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}}]},"q:qti-item-body":{"p":{"_":"x < y & z","_attributes":{"xmlns":""}},"q:qti-upload-interaction":{"_attributes":{"response-identifier":"x y"},"q:qti-prompt":"Ω𝑥","q:qti-simple-choice":[{"_":"\\"","_attributes":{"identifier":"CORRECT"}},{"_":"é","_attributes":{"identifier":"SCORE","data-catalog-idref":"c1"}}]},"q:qti-modal-feedback":{"_":"x < y & z","_attributes":{"outcome-identifier":"A","identifier":"FEEDBACK","show-hide":"show"}},"q:qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.AsyncScore","definition":"https://10.0.0.1/grade"}}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.AsyncScore" definition URL must not use IP addresses: "10.0.0.1"',
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri" (2 times)',
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: "Too small: expected string to have >=1 characters (2 times)",
            pointer: "#/responseDeclarations/1/identifier",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1"><q:qti-response-declaration identifier="CORRECT" base-type="bogus"/><q:qti-response-declaration cardinality="bogus" base-type="directedPair"/><q:qti-response-declaration cardinality="single" base-type="bogus"><q:qti-correct-response><q:qti-value>0</q:qti-value><q:qti-value>0.1</q:qti-value><q:qti-value>0.3</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-catalog-info><q:qti-catalog id="c2"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c2"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns=""><![CDATA[x < y & z]]></p><q:qti-upload-interaction response-identifier="x y"><q:qti-prompt>&Omega;𝑥</q:qti-prompt><q:qti-simple-choice identifier="CORRECT">&quot;</q:qti-simple-choice><q:qti-simple-choice identifier="SCORE" data-catalog-idref="c1">&nbsp;&eacute;</q:qti-simple-choice></q:qti-upload-interaction><q:qti-modal-feedback outcome-identifier="A" identifier="FEEDBACK" show-hide="show"><![CDATA[x < y & z]]><![CDATA[]]></q:qti-modal-feedback><q:qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://10.0.0.1/grade"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"","type":"upload","responseDeclarations":[{"identifier":"CORRECT","cardinality":"single","baseType":"bogus","correctResponse":{"value":[]}},{"identifier":"","cardinality":"single","baseType":"directedPair","correctResponse":{"value":[]}},{"identifier":"","cardinality":"single","baseType":"bogus","correctResponse":{"value":["0","0.1","0.3"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1"><q:qti-response-declaration identifier="CORRECT" base-type="bogus"/><q:qti-response-declaration cardinality="bogus" base-type="directedPair"/><q:qti-response-declaration cardinality="single" base-type="bogus"><q:qti-correct-response><q:qti-value>0</q:qti-value><q:qti-value>0.1</q:qti-value><q:qti-value>0.3</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-catalog-info><q:qti-catalog id="c2"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c2"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns=""><![CDATA[x < y & z]]></p><q:qti-upload-interaction response-identifier="x y"><q:qti-prompt>&Omega;𝑥</q:qti-prompt><q:qti-simple-choice identifier="CORRECT">&quot;</q:qti-simple-choice><q:qti-simple-choice identifier="SCORE" data-catalog-idref="c1">&nbsp;&eacute;</q:qti-simple-choice></q:qti-upload-interaction><q:qti-modal-feedback outcome-identifier="A" identifier="FEEDBACK" show-hide="show"><![CDATA[x < y & z]]><![CDATA[]]></q:qti-modal-feedback><q:qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://10.0.0.1/grade"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"","adaptive":"false","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"x y","base-type":"bogus"}},{"_attributes":{"cardinality":"ordered","base-type":"string"},"qti-correct-response":{"qti-value":["5","2.5","abc"]}}],"qti-outcome-declaration":{"_attributes":{"cardinality":"bogus","base-type":"float"},"qti-default-value":{"qti-value":"\\t "}},"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s2","href":"s1.xml"}},"qti-item-body":{"qti-gap-match-interaction":{"_attributes":{"response-identifier":"RESPONSE"},"qti-prompt":{"_":"é","_attributes":{"data-catalog-idref":"c2"}},"qti-simple-choice":{"_":"é","_attributes":{"identifier":"RESPONSE2","data-catalog-idref":"c1"}}},"qti-slider-interaction":{"_attributes":{"step":"-1","lower-bound":"abc","upper-bound":"2.5"}}},"qti-response-processing":{"_attributes":{"template":"other"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="" adaptive="false" time-dependent="false"><qti-response-declaration identifier="x y" base-type="bogus"/><qti-response-declaration cardinality="ordered" base-type="string"><qti-correct-response><qti-value>5</qti-value><qti-value>2.5</qti-value><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration cardinality="bogus" base-type="float"><qti-default-value><qti-value>\t <![CDATA[]]></qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-item-body><qti-gap-match-interaction response-identifier="RESPONSE"><qti-prompt data-catalog-idref="c2">é</qti-prompt><qti-simple-choice identifier="RESPONSE2" data-catalog-idref="c1">é<?keep me?></qti-simple-choice></qti-gap-match-interaction><qti-slider-interaction step="-1" lower-bound="abc" upper-bound="2.5"/></qti-item-body><qti-response-processing template="other"/></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item identifier="" adaptive="false" time-dependent="false"><qti-response-declaration identifier="x y" base-type="bogus"/><qti-response-declaration cardinality="ordered" base-type="string"><qti-correct-response><qti-value>5</qti-value><qti-value>2.5</qti-value><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration cardinality="bogus" base-type="float"><qti-default-value><qti-value>\t <![CDATA[]]></qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-item-body><qti-gap-match-interaction response-identifier="RESPONSE"><qti-prompt data-catalog-idref="c2">é</qti-prompt><qti-simple-choice identifier="RESPONSE2" data-catalog-idref="c1">é<?keep me?></qti-simple-choice></qti-gap-match-interaction><qti-slider-interaction step="-1" lower-bound="abc" upper-bound="2.5"/></qti-item-body><qti-response-processing template="other"/></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: An element named '_attributes' cannot be stored as content",
        status: 400,
      },
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="&amp;aa&amp;Q"><_attributes/><q:qti-response-declaration cardinality="single"><q:qti-correct-response/></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="" step="2.5" lower-bound="0.3" upper-bound="0.3"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","title":" éé","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"RESPONSE2","cardinality":"bogus","base-type":"identifier"},"qti-correct-response":{"qti-value":["0.3","0.3"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"B","step":"2.5","upper-bound":"10"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" title="\téé" time-dependent="false"><qti-response-declaration identifier="RESPONSE2" cardinality="bogus" base-type="identifier"><qti-correct-response><qti-value>0.3</qti-value><qti-value>0.3</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="B" step="2.5" upper-bound="10"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":" éé","type":"slider","responseDeclarations":[{"identifier":"RESPONSE2","cardinality":"single","baseType":"identifier","correctResponse":{"value":["0.3","0.3"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" title="\téé" time-dependent="false"><qti-response-declaration identifier="RESPONSE2" cardinality="bogus" base-type="identifier"><qti-correct-response><qti-value>0.3</qti-value><qti-value>0.3</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="B" step="2.5" upper-bound="10"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The prefix 'z' of element 'z:p' is not declared",
        status: 400,
      },
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-stimulus title="&amp; &quot; " time-dependent="false"><z:p/><qti-response-declaration identifier="FEEDBACK" cardinality=""><qti-correct-response><qti-value>0</qti-value><qti-value>1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction step="10" lower-bound="2.5" upper-bound="0.3"/></qti-item-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":""},"q:qti-response-declaration":{"q:qti-correct-response":{"q:qti-value":["","0"]}},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"step":"0"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier=""><q:qti-response-declaration><q:qti-correct-response><q:qti-value/><q:qti-value>0</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction step="0"/></q:qti-item-body></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"","correctResponse":{"value":["0"]}}],"outcomeDeclarations":[]}',
    },
    case: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier=""><q:qti-response-declaration><q:qti-correct-response><q:qti-value/><q:qti-value>0</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction step="0"/></q:qti-item-body></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="" adaptive="true" time-dependent="false"><qti-response-declaration cardinality="record" base-type="point"/><qti-response-declaration identifier="FEEDBACK" base-type="directedPair"><qti-correct-response><qti-value>0.1</qti-value></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-assessment-stimulus-ref identifier=""/><qti-item-body><style xmlns="">]]>x</style><p xmlns=""><![CDATA[]]><![CDATA[]]>&#x1D465;é</p><p xmlns="">    <![CDATA[]]></p></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="INCORRECT"/></qti-match><qti-set-outcome-value identifier="RESPONSE2"><qti-variable identifier="A"/></qti-set-outcome-value><qti-set-outcome-value identifier="RESPONSE"><qti-base-value/></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"adaptive":"true","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"base-type":"float"},"qti-correct-response":"","qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"cardinality":"bogus","base-type":"float"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}}],"qti-outcome-declaration":{"_attributes":{"identifier":"x y","cardinality":"single","base-type":"point"}},"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"","href":"s1.xml"}},"qti-item-body":{"style":{"_attributes":{"xmlns":""}},"qti-hotspot-interaction":{"_attributes":{"response-identifier":"SCORE"},"qti-simple-choice":[{"_attributes":{"identifier":"","data-catalog-idref":"c1"}},{"_":"a\\né","_attributes":{"identifier":"CORRECT"}}]},"qti-modal-feedback":{"_attributes":{"outcome-identifier":"SCORE","identifier":"INCORRECT","show-hide":"show"}}},"qti-feedback-block":{"_":"é\\néΩ","_attributes":{"outcome-identifier":"RESPONSE2","identifier":"INCORRECT"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item adaptive="true" time-dependent="false"><qti-response-declaration base-type="float"><qti-correct-response/><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration cardinality="bogus" base-type="float"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="x y" cardinality="single" base-type="point"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-item-body><style xmlns=""></style><qti-hotspot-interaction response-identifier="SCORE"><qti-simple-choice identifier="" data-catalog-idref="c1"/><qti-simple-choice identifier="CORRECT">&nbsp;a\n&#233;</qti-simple-choice></qti-hotspot-interaction><qti-modal-feedback outcome-identifier="SCORE" identifier="INCORRECT" show-hide="show"/></qti-item-body><qti-feedback-block outcome-identifier="RESPONSE2" identifier="INCORRECT">é\n&eacute;&Omega;</qti-feedback-block></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item adaptive="true" time-dependent="false"><qti-response-declaration base-type="float"><qti-correct-response/><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration cardinality="bogus" base-type="float"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="x y" cardinality="single" base-type="point"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-item-body><style xmlns=""></style><qti-hotspot-interaction response-identifier="SCORE"><qti-simple-choice identifier="" data-catalog-idref="c1"/><qti-simple-choice identifier="CORRECT">&nbsp;a\n&#233;</qti-simple-choice></qti-hotspot-interaction><qti-modal-feedback outcome-identifier="SCORE" identifier="INCORRECT" show-hide="show"/></qti-item-body><qti-feedback-block outcome-identifier="RESPONSE2" identifier="INCORRECT">é\n&eacute;&Omega;</qti-feedback-block></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"x&y","title":"","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"B","cardinality":"record","base-type":"point"}},{"_attributes":{"identifier":"x y","cardinality":"record","base-type":"float"},"qti-correct-response":{"qti-value":["𝑥",""]},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"cardinality":"","base-type":"bogus"},"qti-correct-response":{"qti-value":["0","2.5"]}}],"qti-catalog-info":{"qti-catalog":{"_attributes":{"id":"c2"},"qti-card":{"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}}},"qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"qti-upload-interaction":{"_attributes":{"response-identifier":"B"},"qti-prompt":{"_":">","_attributes":{"data-catalog-idref":"c1"}}},"qti-feedback-block":[{"_":"é&Ω","_attributes":{"outcome-identifier":"x y","show-hide":"show"}},{"_":"𝑥","_attributes":{"outcome-identifier":"B","identifier":"INCORRECT","show-hide":"show"}}]}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="x&amp;y" title="" time-dependent="false"><qti-response-declaration identifier="B" cardinality="record" base-type="point"/><qti-response-declaration identifier="x y" cardinality="record" base-type="float"><qti-correct-response><qti-value>\n\n&#x1D465;&nbsp;<?keep me?><?keep me?></qti-value><qti-value/></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration cardinality="" base-type="bogus"><qti-correct-response><qti-value>0</qti-value><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-catalog-info><qti-catalog id="c2"><qti-card><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">p{}</style><qti-upload-interaction response-identifier="B"><qti-prompt data-catalog-idref="c1">&nbsp;&gt;</qti-prompt></qti-upload-interaction><qti-feedback-block outcome-identifier="x y" show-hide="show">é&amp;&Omega;</qti-feedback-block><qti-feedback-block outcome-identifier="B" identifier="INCORRECT" show-hide="show">𝑥  &nbsp;</qti-feedback-block></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item identifier="x&amp;y" title="" time-dependent="false"><qti-response-declaration identifier="B" cardinality="record" base-type="point"/><qti-response-declaration identifier="x y" cardinality="record" base-type="float"><qti-correct-response><qti-value>\n\n&#x1D465;&nbsp;<?keep me?><?keep me?></qti-value><qti-value/></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration cardinality="" base-type="bogus"><qti-correct-response><qti-value>0</qti-value><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-catalog-info><qti-catalog id="c2"><qti-card><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">p{}</style><qti-upload-interaction response-identifier="B"><qti-prompt data-catalog-idref="c1">&nbsp;&gt;</qti-prompt></qti-upload-interaction><qti-feedback-block outcome-identifier="x y" show-hide="show">é&amp;&Omega;</qti-feedback-block><qti-feedback-block outcome-identifier="B" identifier="INCORRECT" show-hide="show">𝑥  &nbsp;</qti-feedback-block></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"x&y","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":""},"q:qti-correct-response":{"q:qti-value":["0.3","1","0.1"]}},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"response-identifier":"x y","step":"1","upper-bound":"0"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier=""><q:qti-correct-response><q:qti-value>0.3</q:qti-value><q:qti-value>1</q:qti-value><q:qti-value>0.1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="x y" step="1" upper-bound="0"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"","type":"slider","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"","correctResponse":{"value":["0.3","1","0.1"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier=""><q:qti-correct-response><q:qti-value>0.3</q:qti-value><q:qti-value>1</q:qti-value><q:qti-value>0.1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="x y" step="1" upper-bound="0"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"x&y","title":"<𝑥 a&𝑥","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"","cardinality":"record","base-type":"bogus"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c4"},"qti-card":{"qti-html-content":{"span":{"_":"é é","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c2"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"aé","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"p":{"_attributes":{"xmlns":""}},"qti-gap-match-interaction":{"_attributes":{"response-identifier":"RESPONSE2"},"qti-simple-choice":[{"_":"x < y & z𝑥","_attributes":{"identifier":"B"}},"&>"]},"qti-slider-interaction":{"_attributes":{"step":"1","upper-bound":"5"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="x&amp;y" title="&lt;𝑥 a&amp;𝑥" adaptive="true" time-dependent="false"><qti-response-declaration identifier="" cardinality="record" base-type="bogus"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-catalog-info><qti-catalog id="c4"><qti-card><qti-html-content><span data-catalog-idref="c4">é&nbsp;<!-- note -->&eacute;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c2"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><!-- note -->aé</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns=""></p><qti-gap-match-interaction response-identifier="RESPONSE2"><qti-simple-choice identifier="B"> <![CDATA[]]><![CDATA[x < y & z]]>&#x1D465;</qti-simple-choice><qti-simple-choice>&amp;&gt;\n</qti-simple-choice></qti-gap-match-interaction><qti-slider-interaction step="1" upper-bound="5"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://example.com/other" identifier="x&amp;y" title="&lt;𝑥 a&amp;𝑥" adaptive="true" time-dependent="false"><qti-response-declaration identifier="" cardinality="record" base-type="bogus"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-catalog-info><qti-catalog id="c4"><qti-card><qti-html-content><span data-catalog-idref="c4">é&nbsp;<!-- note -->&eacute;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c2"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><!-- note -->aé</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns=""></p><qti-gap-match-interaction response-identifier="RESPONSE2"><qti-simple-choice identifier="B"> <![CDATA[]]><![CDATA[x < y & z]]>&#x1D465;</qti-simple-choice><qti-simple-choice>&amp;&gt;\n</qti-simple-choice></qti-gap-match-interaction><qti-slider-interaction step="1" upper-bound="5"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"item-1","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"x y","cardinality":"","base-type":"bogus"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"base-type":"identifier"},"q:qti-correct-response":{"q:qti-value":"a>x < y & z Zed"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"RESPONSE","cardinality":"bogus"},"q:qti-correct-response":""}],"q:qti-assessment-stimulus-ref":{"_attributes":{"href":"s1.xml"}},"q:qti-catalog-info":{"q:qti-catalog":[{"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"\\"","_attributes":{"data-catalog-idref":"c4"}}}}}]},"q:qti-item-body":{"p":{"_":"é","_attributes":{"xmlns":""}},"q:qti-upload-interaction":{"_attributes":{"response-identifier":"RESPONSE2"},"q:qti-prompt":{"_":"Ωx < y & zx < y & z","_attributes":{"data-catalog-idref":"c1"}},"q:qti-simple-choice":{"_attributes":{"identifier":"B","data-catalog-idref":"c3"}}},"q:qti-feedback-inline":{"_":"é","_attributes":{"outcome-identifier":"B","identifier":"SCORE"}}},"q:qti-response-processing":{"_attributes":{"template":"other"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/1/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/2/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="x y" cardinality="" base-type="bogus"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration base-type="identifier"><q:qti-correct-response><q:qti-value>a&gt;<![CDATA[x < y & z]]>&nbsp;Zed<!-- note --></q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="RESPONSE" cardinality="bogus"><q:qti-correct-response/></q:qti-response-declaration><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-catalog-info><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">  &quot;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns="">\t&eacute;&nbsp;  </p><q:qti-upload-interaction response-identifier="RESPONSE2"><q:qti-prompt data-catalog-idref="c1">&Omega;<![CDATA[x < y & z]]><![CDATA[x < y & z]]></q:qti-prompt><q:qti-simple-choice identifier="B" data-catalog-idref="c3">\n</q:qti-simple-choice></q:qti-upload-interaction><q:qti-feedback-inline outcome-identifier="B" identifier="SCORE">&#233;&nbsp;</q:qti-feedback-inline></q:qti-item-body><q:qti-response-processing template="other"/></q:qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"","type":"upload","responseDeclarations":[{"identifier":"x y","cardinality":"single","baseType":"bogus","correctResponse":{"value":[]}},{"identifier":"","cardinality":"single","baseType":"identifier","correctResponse":{"value":["a>x < y & z Zed"]}},{"identifier":"RESPONSE","cardinality":"single","baseType":"","correctResponse":{"value":[]}}],"outcomeDeclarations":[],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="x y" cardinality="" base-type="bogus"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration base-type="identifier"><q:qti-correct-response><q:qti-value>a&gt;<![CDATA[x < y & z]]>&nbsp;Zed<!-- note --></q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="RESPONSE" cardinality="bogus"><q:qti-correct-response/></q:qti-response-declaration><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-catalog-info><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">  &quot;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns="">\t&eacute;&nbsp;  </p><q:qti-upload-interaction response-identifier="RESPONSE2"><q:qti-prompt data-catalog-idref="c1">&Omega;<![CDATA[x < y & z]]><![CDATA[x < y & z]]></q:qti-prompt><q:qti-simple-choice identifier="B" data-catalog-idref="c3">\n</q:qti-simple-choice></q:qti-upload-interaction><q:qti-feedback-inline outcome-identifier="B" identifier="SCORE">&#233;&nbsp;</q:qti-feedback-inline></q:qti-item-body><q:qti-response-processing template="other"/></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"","title":"\\"&aaa<"},"q:qti-response-declaration":[{"_attributes":{"identifier":"B","cardinality":"bogus","base-type":"bogus"},"q:qti-correct-response":{"q:qti-value":["𝑥&","é é𝑥"]}},{"_attributes":{"cardinality":"multiple","base-type":"point"}},{"_attributes":{"cardinality":"multiple","base-type":"directedPair"},"q:qti-correct-response":{"q:qti-value":"0"}}],"q:qti-outcome-declaration":[{"_attributes":{"identifier":"RESPONSE"},"q:qti-default-value":{"q:qti-value":"><"}},{"_attributes":{"cardinality":"multiple"}}],"q:qti-assessment-stimulus-ref":{"_attributes":{"href":"s1.xml"}},"q:qti-catalog-info":"","q:qti-item-body":{"q:qti-choice-interaction":{"_attributes":{"response-identifier":""},"q:qti-simple-choice":"a"},"q:qti-slider-interaction":{"_attributes":{"response-identifier":"CORRECT","step":"-1","lower-bound":"1","upper-bound":"1"}},"q:qti-modal-feedback":{"_":"𝑥","_attributes":{"outcome-identifier":"CORRECT","identifier":"","show-hide":"show"}}},"q:qti-feedback-inline":{"_":"é x < y & z","_attributes":{"identifier":"x y","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: "Too small: expected string to have >=1 characters (2 times)",
            pointer: "#/responseDeclarations/1/identifier",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/1/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as multiple",
            pointer: "#/outcomeDeclarations/1/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="&quot;&amp;aaa&lt;"><q:qti-response-declaration identifier="B" cardinality="bogus" base-type="bogus"><q:qti-correct-response><q:qti-value>𝑥&amp;<!--c--></q:qti-value><q:qti-value><?keep me?>&eacute;&nbsp;é𝑥</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration cardinality="multiple" base-type="point"/><q:qti-response-declaration cardinality="multiple" base-type="directedPair"><q:qti-correct-response><q:qti-value>0</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="RESPONSE"><q:qti-default-value><q:qti-value><!-- note -->&gt;&lt;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-outcome-declaration cardinality="multiple"/><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-catalog-info/><q:qti-item-body><q:qti-choice-interaction response-identifier=""><q:qti-simple-choice>a</q:qti-simple-choice></q:qti-choice-interaction><q:qti-slider-interaction response-identifier="CORRECT" step="-1" lower-bound="1" upper-bound="1"/><q:qti-modal-feedback outcome-identifier="CORRECT" identifier="" show-hide="show">𝑥</q:qti-modal-feedback></q:qti-item-body><q:qti-feedback-inline identifier="x y" show-hide="hide">é <![CDATA[x < y & z]]></q:qti-feedback-inline></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"choice","responseDeclarations":[{"identifier":"B","cardinality":"single","baseType":"bogus","correctResponse":{"value":["𝑥&","é é𝑥"]}},{"identifier":"","cardinality":"multiple","baseType":"point","correctResponse":{"value":[]}},{"identifier":"","cardinality":"multiple","baseType":"directedPair","correctResponse":{"value":["0"]}}],"outcomeDeclarations":[{"identifier":"RESPONSE","cardinality":"","baseType":""},{"identifier":"","cardinality":"multiple","baseType":""}]}',
    },
    case: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="&quot;&amp;aaa&lt;"><q:qti-response-declaration identifier="B" cardinality="bogus" base-type="bogus"><q:qti-correct-response><q:qti-value>𝑥&amp;<!--c--></q:qti-value><q:qti-value><?keep me?>&eacute;&nbsp;é𝑥</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration cardinality="multiple" base-type="point"/><q:qti-response-declaration cardinality="multiple" base-type="directedPair"><q:qti-correct-response><q:qti-value>0</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="RESPONSE"><q:qti-default-value><q:qti-value><!-- note -->&gt;&lt;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-outcome-declaration cardinality="multiple"/><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-catalog-info/><q:qti-item-body><q:qti-choice-interaction response-identifier=""><q:qti-simple-choice>a</q:qti-simple-choice></q:qti-choice-interaction><q:qti-slider-interaction response-identifier="CORRECT" step="-1" lower-bound="1" upper-bound="1"/><q:qti-modal-feedback outcome-identifier="CORRECT" identifier="" show-hide="show">𝑥</q:qti-modal-feedback></q:qti-item-body><q:qti-feedback-inline identifier="x y" show-hide="hide">é <![CDATA[x < y & z]]></q:qti-feedback-inline></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"item-1","title":"é\\"𝑥 &","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"SCORE","cardinality":"ordered","base-type":"identifier"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"FEEDBACK","cardinality":"multiple","base-type":"bogus"},"q:qti-correct-response":{"q:qti-value":["x < y & z","aééa>","x < y & z"]}}],"q:qti-outcome-declaration":[{"_attributes":{"identifier":"SCORE","cardinality":"bogus","base-type":"identifier"},"q:qti-default-value":{"q:qti-value":"<"}},{"_attributes":{"identifier":"INCORRECT","cardinality":"bogus","base-type":""},"q:qti-default-value":{"q:qti-value":"Zed  &"}}],"q:qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"","href":"s1.xml"}},{"_attributes":{"href":"s1.xml"}}],"q:qti-item-body":{"style":{"_":"a & b","_attributes":{"xmlns":""}},"p":[{"_attributes":{"xmlns":""}},{"_attributes":{"xmlns":""}}],"q:qti-match-interaction":{"_attributes":{"response-identifier":"INCORRECT"},"q:qti-simple-choice":[{"_":"ZedZed 𝑥","_attributes":{"identifier":"","data-catalog-idref":"c1"}},{"_":"<𝑥Ω","_attributes":{"identifier":"A","data-catalog-idref":"c1"}}]},"q:qti-hotspot-interaction":{"q:qti-simple-choice":{"_":"<a","_attributes":{"identifier":"CORRECT","data-catalog-idref":"c1"}}},"q:qti-feedback-inline":{"_":"a","_attributes":{"outcome-identifier":"","show-hide":"show"}},"q:qti-feedback-block":{"_":"Ω  <\\"","_attributes":{"outcome-identifier":"CORRECT","identifier":""}}},"q:qti-response-processing":{"q:qti-response-condition":{"q:qti-response-if":{"q:qti-match":{"q:qti-variable":{"_attributes":{"identifier":"B"}}}},"q:qti-response-else":{"q:qti-set-outcome-value":{"_attributes":{"identifier":"RESPONSE2"},"q:qti-variable":""}}}},"q:qti-feedback-block":{"_attributes":{"outcome-identifier":"CORRECT","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/1/baseType",
          },
          {
            detail:
              'Invalid option: expected one of "single"|"multiple"|"ordered"|"record" (2 times)',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="é&quot;𝑥 &amp;" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="SCORE" cardinality="ordered" base-type="identifier"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="FEEDBACK" cardinality="multiple" base-type="bogus"><q:qti-correct-response><q:qti-value><?p?><![CDATA[x < y & z]]>\n</q:qti-value><q:qti-value><?keep me?>a&eacute;<!--c--><![CDATA[]]>éa&gt;</q:qti-value><q:qti-value>  <!-- note --><![CDATA[x < y & z]]></q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="SCORE" cardinality="bogus" base-type="identifier"><q:qti-default-value><q:qti-value><!-- note --><!-- note -->&lt;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-outcome-declaration identifier="INCORRECT" cardinality="bogus" base-type=""><q:qti-default-value><q:qti-value>Zed  &amp;  </q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-item-body><style xmlns="">a &amp; b</style><p xmlns=""></p><p xmlns=""></p><q:qti-match-interaction response-identifier="INCORRECT"><q:qti-simple-choice identifier="" data-catalog-idref="c1">ZedZed&nbsp;𝑥</q:qti-simple-choice><q:qti-simple-choice identifier="A" data-catalog-idref="c1">&lt;𝑥&Omega;</q:qti-simple-choice></q:qti-match-interaction><q:qti-hotspot-interaction><q:qti-simple-choice identifier="CORRECT" data-catalog-idref="c1">&lt;a</q:qti-simple-choice></q:qti-hotspot-interaction><q:qti-feedback-inline outcome-identifier="" show-hide="show">a<![CDATA[]]> </q:qti-feedback-inline><q:qti-feedback-block outcome-identifier="CORRECT" identifier="">&Omega;  &lt;&quot;</q:qti-feedback-block></q:qti-item-body><q:qti-response-processing><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="B"/></q:qti-match></q:qti-response-if><q:qti-response-else><q:qti-set-outcome-value identifier="RESPONSE2"><q:qti-variable/></q:qti-set-outcome-value></q:qti-response-else></q:qti-response-condition></q:qti-response-processing><q:qti-feedback-block outcome-identifier="CORRECT" show-hide="show"/></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"match","responseDeclarations":[{"identifier":"SCORE","cardinality":"ordered","baseType":"identifier","correctResponse":{"value":[]}},{"identifier":"FEEDBACK","cardinality":"multiple","baseType":"bogus","correctResponse":{"value":["x < y & z\\n","aééa>","  x < y & z"]}}],"outcomeDeclarations":[{"identifier":"SCORE","cardinality":"bogus","baseType":"identifier"},{"identifier":"INCORRECT","cardinality":"bogus","baseType":""}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"RESPONSE2","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"B"}}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="é&quot;𝑥 &amp;" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="SCORE" cardinality="ordered" base-type="identifier"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="FEEDBACK" cardinality="multiple" base-type="bogus"><q:qti-correct-response><q:qti-value><?p?><![CDATA[x < y & z]]>\n</q:qti-value><q:qti-value><?keep me?>a&eacute;<!--c--><![CDATA[]]>éa&gt;</q:qti-value><q:qti-value>  <!-- note --><![CDATA[x < y & z]]></q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="SCORE" cardinality="bogus" base-type="identifier"><q:qti-default-value><q:qti-value><!-- note --><!-- note -->&lt;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-outcome-declaration identifier="INCORRECT" cardinality="bogus" base-type=""><q:qti-default-value><q:qti-value>Zed  &amp;  </q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-item-body><style xmlns="">a &amp; b</style><p xmlns=""></p><p xmlns=""></p><q:qti-match-interaction response-identifier="INCORRECT"><q:qti-simple-choice identifier="" data-catalog-idref="c1">ZedZed&nbsp;𝑥</q:qti-simple-choice><q:qti-simple-choice identifier="A" data-catalog-idref="c1">&lt;𝑥&Omega;</q:qti-simple-choice></q:qti-match-interaction><q:qti-hotspot-interaction><q:qti-simple-choice identifier="CORRECT" data-catalog-idref="c1">&lt;a</q:qti-simple-choice></q:qti-hotspot-interaction><q:qti-feedback-inline outcome-identifier="" show-hide="show">a<![CDATA[]]> </q:qti-feedback-inline><q:qti-feedback-block outcome-identifier="CORRECT" identifier="">&Omega;  &lt;&quot;</q:qti-feedback-block></q:qti-item-body><q:qti-response-processing><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="B"/></q:qti-match></q:qti-response-if><q:qti-response-else><q:qti-set-outcome-value identifier="RESPONSE2"><q:qti-variable/></q:qti-set-outcome-value></q:qti-response-else></q:qti-response-condition></q:qti-response-processing><q:qti-feedback-block outcome-identifier="CORRECT" show-hide="show"/></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"item-1","title":"aé \\"","adaptive":"true","time-dependent":"false"},"qti-response-declaration":["",{"_attributes":{"identifier":"SCORE"},"qti-correct-response":""}],"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":""}},{"_attributes":{"href":"s1.xml"}}],"qti-catalog-info":"","qti-item-body":{"style":{"_attributes":{"xmlns":""}},"qti-feedback-block":{"_":"𝑥","_attributes":{"outcome-identifier":"x y","identifier":"FEEDBACK","show-hide":"hide"}},"qti-modal-feedback":{"_attributes":{"outcome-identifier":"FEEDBACK","show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore","definition":"https://Platform.Timeback.com/x"}}},"qti-feedback-block":{"_":"Zed","_attributes":{"outcome-identifier":"","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single (2 times)",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="aé\t&quot;" adaptive="true" time-dependent="false"><qti-response-declaration/><qti-response-declaration identifier="SCORE"><qti-correct-response/></qti-response-declaration><qti-assessment-stimulus-ref identifier=""/><qti-assessment-stimulus-ref href="s1.xml"/><qti-catalog-info/><qti-item-body><style xmlns=""></style><qti-feedback-block outcome-identifier="x y" identifier="FEEDBACK" show-hide="hide">𝑥&nbsp;<![CDATA[]]></qti-feedback-block><qti-modal-feedback outcome-identifier="FEEDBACK" show-hide="hide"/><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://Platform.Timeback.com/x"/></qti-item-body><qti-feedback-block outcome-identifier="" show-hide="hide">Zed</qti-feedback-block></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"","correctResponse":{"value":[]}},{"identifier":"SCORE","cardinality":"single","baseType":"","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="aé\t&quot;" adaptive="true" time-dependent="false"><qti-response-declaration/><qti-response-declaration identifier="SCORE"><qti-correct-response/></qti-response-declaration><qti-assessment-stimulus-ref identifier=""/><qti-assessment-stimulus-ref href="s1.xml"/><qti-catalog-info/><qti-item-body><style xmlns=""></style><qti-feedback-block outcome-identifier="x y" identifier="FEEDBACK" show-hide="hide">𝑥&nbsp;<![CDATA[]]></qti-feedback-block><qti-modal-feedback outcome-identifier="FEEDBACK" show-hide="hide"/><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://Platform.Timeback.com/x"/></qti-item-body><qti-feedback-block outcome-identifier="" show-hide="hide">Zed</qti-feedback-block></qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-stimulus xmlns="http://example.com/other" title="a&quot;"><qti-outcome-declaration cardinality="multiple" base-type="directedPair"><qti-default-value><qti-value>&amp;𝑥</qti-value></qti-default-value></qti-outcome-declaration><qti-catalog-info/><qti-item-body><style xmlns="">]]>x</style><p xmlns="">a&lt;</p><p xmlns="">𝑥</p><qti-portable-custom-interaction response-identifier="RESPONSE"/><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://10.0.0.1/grade"/></qti-item-body><qti-response-processing/><qti-feedback-block show-hide="show">&amp; </qti-feedback-block></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"item-1","title":"Q é ","adaptive":"true"},"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s1","href":"s1.xml"}},"qti-item-body":{"p":{"_attributes":{"xmlns":""}}},"qti-response-processing":{"_attributes":{"template":"map_response match_correct"}},"qti-modal-feedback":{"_":"aé<","_attributes":{"outcome-identifier":"A","identifier":"A"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: ["s1"],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="Q\té\t" adaptive="true"><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-item-body><p xmlns=""></p></qti-item-body><qti-response-processing template="map_response match_correct"/><qti-modal-feedback outcome-identifier="A" identifier="A"><![CDATA[]]>a&#233;&lt;</qti-modal-feedback></qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"Q é ","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="Q\té\t" adaptive="true"><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-item-body><p xmlns=""></p></qti-item-body><qti-response-processing template="map_response match_correct"/><qti-modal-feedback outcome-identifier="A" identifier="A"><![CDATA[]]>a&#233;&lt;</qti-modal-feedback></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"RESPONSE","base-type":"point"},"q:qti-correct-response":{"q:qti-value":["1","abc"]}},"q:qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s2"}},"q:qti-catalog-info":{"q:qti-catalog":[{"_attributes":{"id":"c1"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"a","_attributes":{"data-catalog-idref":"c4"}}}}},{"q:qti-card":{"q:qti-html-content":{"span":{"_":"é","_attributes":{"data-catalog-idref":"c4"}}}}},{"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"&Ω","_attributes":{"data-catalog-idref":"c4"}}}}}]},"q:qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"p":{"_":"a","_attributes":{"xmlns":""}},"q:qti-feedback-block":{"_":"é𝑥𝑥","_attributes":{"outcome-identifier":"CORRECT","show-hide":"hide"}},"q:qti-modal-feedback":{"_":"éΩ<Zed","_attributes":{"outcome-identifier":"CORRECT","identifier":"FEEDBACK","show-hide":"hide"}},"q:qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.AsyncScore","definition":"https://api.platform.learnwith.ai/x"}}},"q:qti-feedback-inline":{"_":">","_attributes":{"outcome-identifier":"INCORRECT","identifier":"RESPONSE","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: ["s2"],
      text: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="RESPONSE" base-type="point"><q:qti-correct-response><q:qti-value>1</q:qti-value><q:qti-value>abc</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier="s2"/><q:qti-catalog-info><q:qti-catalog id="c1"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"><![CDATA[]]>a</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card><q:qti-html-content><span data-catalog-idref="c4">&#233;</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">  &amp;&Omega;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">a</p><q:qti-feedback-block outcome-identifier="CORRECT" show-hide="hide">&eacute;&#x1D465;𝑥</q:qti-feedback-block><q:qti-modal-feedback outcome-identifier="CORRECT" identifier="FEEDBACK" show-hide="hide">&#233;&Omega;&lt;Zed</q:qti-modal-feedback><q:qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://api.platform.learnwith.ai/x"/></q:qti-item-body><q:qti-feedback-inline outcome-identifier="INCORRECT" identifier="RESPONSE" show-hide="hide">&gt;</q:qti-feedback-inline></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[{"identifier":"RESPONSE","cardinality":"single","baseType":"point","correctResponse":{"value":["1","abc"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="RESPONSE" base-type="point"><q:qti-correct-response><q:qti-value>1</q:qti-value><q:qti-value>abc</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier="s2"/><q:qti-catalog-info><q:qti-catalog id="c1"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"><![CDATA[]]>a</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card><q:qti-html-content><span data-catalog-idref="c4">&#233;</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">  &amp;&Omega;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">a</p><q:qti-feedback-block outcome-identifier="CORRECT" show-hide="hide">&eacute;&#x1D465;𝑥</q:qti-feedback-block><q:qti-modal-feedback outcome-identifier="CORRECT" identifier="FEEDBACK" show-hide="hide">&#233;&Omega;&lt;Zed</q:qti-modal-feedback><q:qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://api.platform.learnwith.ai/x"/></q:qti-item-body><q:qti-feedback-inline outcome-identifier="INCORRECT" identifier="RESPONSE" show-hide="hide">&gt;</q:qti-feedback-inline></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The element name 'a:b:c' is not a qualified name",
        status: 400,
      },
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item title="é\t&lt;𝑥" time-dependent="false"><a:b:c/><qti-response-declaration base-type="identifier"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-catalog-info/><qti-item-body><qti-match-interaction response-identifier="RESPONSE"><qti-simple-choice identifier="B" data-catalog-idref="c1">𝑥&amp;𝑥&#x1D465;</qti-simple-choice></qti-match-interaction><qti-feedback-block outcome-identifier="RESPONSE" show-hide="show">&amp;&#233;</qti-feedback-block><qti-custom-operator definition="https://alphatest.alpha.school/x"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"item-1","adaptive":"true"},"qti-response-declaration":{"_attributes":{"identifier":"RESPONSE2","base-type":"directedPair"},"qti-correct-response":{"qti-value":["0.1","5"]}},"qti-outcome-declaration":[{"_attributes":{"identifier":"CORRECT","cardinality":"","base-type":"point"}},{"_attributes":{"cardinality":"single","base-type":"directedPair"}}],"qti-item-body":"","qti-response-processing":{"_attributes":{"template":"other"},"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":""},"qti-set-outcome-value":{"_attributes":{"identifier":"x y"},"qti-variable":""}}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item identifier="item-1" adaptive="true"><qti-response-declaration identifier="RESPONSE2" base-type="directedPair"><qti-correct-response><qti-value>0.1</qti-value><qti-value>5</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="CORRECT" cardinality="" base-type="point"/><qti-outcome-declaration cardinality="single" base-type="directedPair"/><qti-item-body/><qti-response-processing template="other"><qti-response-condition><qti-response-if><qti-match><qti-variable/></qti-match><qti-set-outcome-value identifier="x y"><qti-variable/></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item identifier="item-1" adaptive="true"><qti-response-declaration identifier="RESPONSE2" base-type="directedPair"><qti-correct-response><qti-value>0.1</qti-value><qti-value>5</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="CORRECT" cardinality="" base-type="point"/><qti-outcome-declaration cardinality="single" base-type="directedPair"/><qti-item-body/><qti-response-processing template="other"><qti-response-condition><qti-response-if><qti-match><qti-variable/></qti-match><qti-set-outcome-value identifier="x y"><qti-variable/></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="a𝑥&quot;" adaptive="true" time-dependent="false"><q:qti-response-declaration cardinality="single" base-type="string"><q:qti-correct-response><q:qti-value>0.1</q:qti-value><q:qti-value/><q:qti-value>2.5</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="x y" base-type="bogus"/><q:qti-outcome-declaration identifier="" cardinality="ordered" base-type="point"><q:qti-default-value><q:qti-value>a</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-catalog-info/><q:qti-item-body><style xmlns="">]]>x</style><p xmlns="">Zed</p><q:qti-slider-interaction response-identifier="" lower-bound="-1"/></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/><q:qti-modal-feedback outcome-identifier="SCORE" identifier="B" show-hide="show">\n</q:qti-modal-feedback></q:qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item identifier="" title="𝑥a&amp;" adaptive="false" time-dependent="false"><z:p/><qti-response-declaration identifier="" cardinality="multiple"><qti-correct-response><qti-value>5</qti-value><qti-value/><qti-value>1</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="" cardinality="ordered" base-type=""/><qti-outcome-declaration identifier="FEEDBACK" cardinality="" base-type="identifier"/><qti-item-body><style xmlns="">]]>x</style><qti-feedback-inline outcome-identifier="INCORRECT">&nbsp;𝑥<!-- note --></qti-feedback-inline></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","title":"𝑥é<","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"cardinality":"single"}},"q:qti-outcome-declaration":{"_attributes":{"identifier":"","base-type":"float"}},"q:qti-assessment-stimulus-ref":[{"_attributes":{"href":"s1.xml"}},{"_attributes":{"identifier":"s2","href":"s1.xml"}}],"q:qti-catalog-info":"","q:qti-item-body":{"style":{"_attributes":{"xmlns":""}},"q:qti-portable-custom-interaction":{"_attributes":{"response-identifier":"A"}},"q:qti-modal-feedback":{"_attributes":{"outcome-identifier":"","identifier":"A","show-hide":"show"}},"qti-custom-operator":""}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2"],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="𝑥é&lt;" adaptive="false" time-dependent="false"><q:qti-response-declaration cardinality="single"/><q:qti-outcome-declaration identifier="" base-type="float"/><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-catalog-info/><q:qti-item-body><style xmlns=""></style><q:qti-portable-custom-interaction response-identifier="A"/><q:qti-modal-feedback outcome-identifier="" identifier="A" show-hide="show"/><qti-custom-operator/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"𝑥é<","type":"portable-custom","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"","cardinality":"","baseType":"float"}]}',
    },
    case: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="𝑥é&lt;" adaptive="false" time-dependent="false"><q:qti-response-declaration cardinality="single"/><q:qti-outcome-declaration identifier="" base-type="float"/><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-catalog-info/><q:qti-item-body><style xmlns=""></style><q:qti-portable-custom-interaction response-identifier="A"/><q:qti-modal-feedback outcome-identifier="" identifier="A" show-hide="show"/><qti-custom-operator/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"x&y","title":"a  ","adaptive":"true","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"SCORE","cardinality":"","base-type":"string"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"INCORRECT","base-type":"identifier"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"qti-correct-response":{"qti-value":["-1","abc"]}}],"qti-outcome-declaration":{"_attributes":{"cardinality":"ordered","base-type":"string"}},"qti-assessment-stimulus-ref":{"_attributes":{"identifier":""}},"qti-item-body":{"p":[{"_":"𝑥𝑥","_attributes":{"xmlns":""}},{"_":"é","_attributes":{"xmlns":""}}],"qti-upload-interaction":{"_attributes":{"response-identifier":"SCORE"}},"qti-gap-match-interaction":{"_attributes":{"response-identifier":"RESPONSE"}},"qti-feedback-inline":[{"_":"a<","_attributes":{"outcome-identifier":"INCORRECT","identifier":"RESPONSE","show-hide":"hide"}},{"_":"x < y & z𝑥","_attributes":{"outcome-identifier":"x y","identifier":""}}]},"qti-modal-feedback":{"_":"a","_attributes":{"show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="x&amp;y" title="a\t\t" adaptive="true" time-dependent="false"><qti-response-declaration identifier="SCORE" cardinality="" base-type="string"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="INCORRECT" base-type="identifier"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration><qti-correct-response><qti-value>-1</qti-value><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration cardinality="ordered" base-type="string"/><qti-assessment-stimulus-ref identifier=""/><qti-item-body><p xmlns=""><!-- note -->&#x1D465;&#x1D465;\t</p><p xmlns="">&eacute; </p><qti-upload-interaction response-identifier="SCORE"/><qti-gap-match-interaction response-identifier="RESPONSE"/><qti-feedback-inline outcome-identifier="INCORRECT" identifier="RESPONSE" show-hide="hide">a&lt;</qti-feedback-inline><qti-feedback-inline outcome-identifier="x y" identifier=""><![CDATA[x < y & z]]>&#x1D465;</qti-feedback-inline></qti-item-body><qti-modal-feedback show-hide="show">a\t<![CDATA[]]></qti-modal-feedback></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://example.com/other" identifier="x&amp;y" title="a\t\t" adaptive="true" time-dependent="false"><qti-response-declaration identifier="SCORE" cardinality="" base-type="string"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="INCORRECT" base-type="identifier"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration><qti-correct-response><qti-value>-1</qti-value><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration cardinality="ordered" base-type="string"/><qti-assessment-stimulus-ref identifier=""/><qti-item-body><p xmlns=""><!-- note -->&#x1D465;&#x1D465;\t</p><p xmlns="">&eacute; </p><qti-upload-interaction response-identifier="SCORE"/><qti-gap-match-interaction response-identifier="RESPONSE"/><qti-feedback-inline outcome-identifier="INCORRECT" identifier="RESPONSE" show-hide="hide">a&lt;</qti-feedback-inline><qti-feedback-inline outcome-identifier="x y" identifier=""><![CDATA[x < y & z]]>&#x1D465;</qti-feedback-inline></qti-item-body><qti-modal-feedback show-hide="show">a\t<![CDATA[]]></qti-modal-feedback></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"SCORE","cardinality":"multiple","base-type":""},"q:qti-correct-response":""},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"step":"1","lower-bound":"","upper-bound":"5"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as multiple",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="SCORE" cardinality="multiple" base-type=""><q:qti-correct-response/></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction step="1" lower-bound="" upper-bound="5"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[{"identifier":"SCORE","cardinality":"multiple","baseType":"","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="SCORE" cardinality="multiple" base-type=""><q:qti-correct-response/></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction step="1" lower-bound="" upper-bound="5"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"","cardinality":"multiple"},"qti-correct-response":""},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"CORRECT","step":"0.1"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as multiple",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" adaptive="true" time-dependent="false"><qti-response-declaration identifier="" cardinality="multiple"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="CORRECT" step="0.1"/></qti-item-body></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[{"identifier":"","cardinality":"multiple","baseType":"","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" adaptive="true" time-dependent="false"><qti-response-declaration identifier="" cardinality="multiple"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="CORRECT" step="0.1"/></qti-item-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","title":"𝑥a","adaptive":"false","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"cardinality":""},"qti-correct-response":{"qti-value":[{"_":"&\\nΩx < y & z𝑥","b":"World"},"𝑥","𝑥Ωa >  é"]},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"A","cardinality":"multiple","base-type":"point"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}}],"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"","href":"s1.xml"}},"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c2"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c3"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"éx < y & z","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"p":[{"_attributes":{"xmlns":""}},{"_":"x < y & z","_attributes":{"xmlns":""}}],"qti-hotspot-interaction":{"_attributes":{"response-identifier":"INCORRECT"},"qti-prompt":{"_":"éx < y & z\\"","_attributes":{"data-catalog-idref":""}},"qti-simple-choice":[{"_":"é  <","_attributes":{"identifier":"B","data-catalog-idref":"c3"}},""]},"qti-feedback-inline":{"_":"&","_attributes":{"outcome-identifier":"CORRECT","identifier":"A"}},"qti-modal-feedback":{"_attributes":{"outcome-identifier":"B","identifier":"RESPONSE","show-hide":"show"}}},"qti-feedback-block":{"_":"x < y & z","_attributes":{"outcome-identifier":"RESPONSE2","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://example.com/other" title="𝑥a" adaptive="false" time-dependent="false"><qti-response-declaration cardinality=""><qti-correct-response><qti-value>&amp;\n<?keep me?>&Omega;<b>World</b><![CDATA[x < y & z]]>𝑥</qti-value><qti-value>&#x1D465;<?p?></qti-value><qti-value>&#x1D465;&Omega;<!-- note -->a<?p?>&nbsp;&gt;  &#233;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="A" cardinality="multiple" base-type="point"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-catalog-info><qti-catalog id="c2"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><![CDATA[]]></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&eacute;<![CDATA[x < y & z]]></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns=""></p><p xmlns=""><![CDATA[x < y & z]]><![CDATA[]]>&nbsp;</p><qti-hotspot-interaction response-identifier="INCORRECT"><qti-prompt data-catalog-idref="">&nbsp;&eacute;<![CDATA[x < y & z]]>&quot;</qti-prompt><qti-simple-choice identifier="B" data-catalog-idref="c3">&eacute;  &lt;<!-- note --></qti-simple-choice><qti-simple-choice><!-- note --></qti-simple-choice></qti-hotspot-interaction><qti-feedback-inline outcome-identifier="CORRECT" identifier="A">&amp;</qti-feedback-inline><qti-modal-feedback outcome-identifier="B" identifier="RESPONSE" show-hide="show"/></qti-item-body><qti-feedback-block outcome-identifier="RESPONSE2" show-hide="show"><!-- note -->  &nbsp;<![CDATA[x < y & z]]></qti-feedback-block></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://example.com/other" title="𝑥a" adaptive="false" time-dependent="false"><qti-response-declaration cardinality=""><qti-correct-response><qti-value>&amp;\n<?keep me?>&Omega;<b>World</b><![CDATA[x < y & z]]>𝑥</qti-value><qti-value>&#x1D465;<?p?></qti-value><qti-value>&#x1D465;&Omega;<!-- note -->a<?p?>&nbsp;&gt;  &#233;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="A" cardinality="multiple" base-type="point"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-catalog-info><qti-catalog id="c2"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><![CDATA[]]></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&eacute;<![CDATA[x < y & z]]></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns=""></p><p xmlns=""><![CDATA[x < y & z]]><![CDATA[]]>&nbsp;</p><qti-hotspot-interaction response-identifier="INCORRECT"><qti-prompt data-catalog-idref="">&nbsp;&eacute;<![CDATA[x < y & z]]>&quot;</qti-prompt><qti-simple-choice identifier="B" data-catalog-idref="c3">&eacute;  &lt;<!-- note --></qti-simple-choice><qti-simple-choice><!-- note --></qti-simple-choice></qti-hotspot-interaction><qti-feedback-inline outcome-identifier="CORRECT" identifier="A">&amp;</qti-feedback-inline><qti-modal-feedback outcome-identifier="B" identifier="RESPONSE" show-hide="show"/></qti-item-body><qti-feedback-block outcome-identifier="RESPONSE2" show-hide="show"><!-- note -->  &nbsp;<![CDATA[x < y & z]]></qti-feedback-block></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","title":"","adaptive":"true","time-dependent":"false"},"qti-outcome-declaration":[{"_attributes":{"base-type":"directedPair"}},{"_attributes":{"identifier":"FEEDBACK","cardinality":"bogus","base-type":"directedPair"},"qti-default-value":{"qti-value":"𝑥"}}],"qti-assessment-stimulus-ref":[{"_attributes":{"href":"s1.xml"}},{"_attributes":{"identifier":"s2","href":"s1.xml"}}],"qti-item-body":{"qti-media-interaction":{"qti-simple-choice":{"_":"&","_attributes":{"identifier":"FEEDBACK"}}},"qti-feedback-inline":{"_":"&","_attributes":{"identifier":"B","show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore"}}},"qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"},"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":{"_attributes":{"identifier":"SCORE"}}},"qti-set-outcome-value":[{"qti-variable":""},{"qti-base-value":{"_":"𝑥","_attributes":{"base-type":"float"}}}]}}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.ExternalApiScore" requires a "definition" attribute with a valid URL',
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
          {
            detail:
              'Invalid option: expected one of "single"|"multiple"|"ordered"|"record" (2 times)',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2"],
      text: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="" adaptive="true" time-dependent="false"><qti-outcome-declaration base-type="directedPair"/><qti-outcome-declaration identifier="FEEDBACK" cardinality="bogus" base-type="directedPair"><qti-default-value><qti-value>&#x1D465;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-item-body><qti-media-interaction><qti-simple-choice identifier="FEEDBACK"><?keep me?>&amp;<![CDATA[]]></qti-simple-choice></qti-media-interaction><qti-feedback-inline identifier="B" show-hide="hide">&amp;</qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="SCORE"/></qti-match><qti-set-outcome-value><qti-variable/></qti-set-outcome-value><qti-set-outcome-value><qti-base-value base-type="float">𝑥</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"media","responseDeclarations":[],"outcomeDeclarations":[{"identifier":"","cardinality":"","baseType":"directedPair"},{"identifier":"FEEDBACK","cardinality":"bogus","baseType":"directedPair"}],"responseProcessing":{"templateType":"map_response","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"SCORE"}}',
    },
    case: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="" adaptive="true" time-dependent="false"><qti-outcome-declaration base-type="directedPair"/><qti-outcome-declaration identifier="FEEDBACK" cardinality="bogus" base-type="directedPair"><qti-default-value><qti-value>&#x1D465;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-item-body><qti-media-interaction><qti-simple-choice identifier="FEEDBACK"><?keep me?>&amp;<![CDATA[]]></qti-simple-choice></qti-media-interaction><qti-feedback-inline identifier="B" show-hide="hide">&amp;</qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="SCORE"/></qti-match><qti-set-outcome-value><qti-variable/></qti-set-outcome-value><qti-set-outcome-value><qti-base-value base-type="float">𝑥</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"x&y","adaptive":"true","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"B","cardinality":"","base-type":""},"qti-correct-response":""},{"_attributes":{"identifier":"FEEDBACK","base-type":"float"},"qti-correct-response":{"qti-value":["","0.1","abc"]}}],"qti-outcome-declaration":{"_attributes":{"identifier":"RESPONSE2","cardinality":""}},"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c4"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"qti-card":{"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c3"},"qti-card":{"qti-html-content":{"span":{"_":"a","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"qti-feedback-block":{"_attributes":{"identifier":"SCORE","show-hide":"hide"}},"qti-modal-feedback":{"_":"é","_attributes":{"outcome-identifier":"SCORE","identifier":"RESPONSE"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore","definition":"https://Platform.Timeback.com/x"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" adaptive="true" time-dependent="false"><qti-response-declaration identifier="B" cardinality="" base-type=""><qti-correct-response/></qti-response-declaration><qti-response-declaration identifier="FEEDBACK" base-type="float"><qti-correct-response><qti-value/><qti-value>0.1</qti-value><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="RESPONSE2" cardinality=""/><qti-catalog-info><qti-catalog id="c4"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&nbsp;</span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card><qti-html-content><span data-catalog-idref="c4"><!-- note -->  a</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">.options > * { color: red }</style><qti-feedback-block identifier="SCORE" show-hide="hide"/><qti-modal-feedback outcome-identifier="SCORE" identifier="RESPONSE">&#233;</qti-modal-feedback><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://Platform.Timeback.com/x"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"","type":"unknown","responseDeclarations":[{"identifier":"B","cardinality":"single","baseType":"","correctResponse":{"value":[]}},{"identifier":"FEEDBACK","cardinality":"single","baseType":"float","correctResponse":{"value":["0.1","abc"]}}],"outcomeDeclarations":[{"identifier":"RESPONSE2","cardinality":"","baseType":""}]}',
    },
    case: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" adaptive="true" time-dependent="false"><qti-response-declaration identifier="B" cardinality="" base-type=""><qti-correct-response/></qti-response-declaration><qti-response-declaration identifier="FEEDBACK" base-type="float"><qti-correct-response><qti-value/><qti-value>0.1</qti-value><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="RESPONSE2" cardinality=""/><qti-catalog-info><qti-catalog id="c4"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&nbsp;</span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card><qti-html-content><span data-catalog-idref="c4"><!-- note -->  a</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">.options > * { color: red }</style><qti-feedback-block identifier="SCORE" show-hide="hide"/><qti-modal-feedback outcome-identifier="SCORE" identifier="RESPONSE">&#233;</qti-modal-feedback><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://Platform.Timeback.com/x"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: An element named '_' cannot be stored as content",
        status: 400,
      },
    },
    case: '<qti-assessment-item identifier="" title=" &lt;é&lt;𝑥&amp;" adaptive="false" time-dependent="false"><p><_/></p><qti-response-declaration base-type="float"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="CORRECT" cardinality="single"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-catalog-info><qti-catalog id=""><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">a&gt;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns=""></p><p xmlns="">&nbsp;&Omega;</p><qti-slider-interaction response-identifier="" step="10" lower-bound="0.3" upper-bound="0.1"/><qti-portable-custom-interaction custom-interaction-type-identifier="desmos"/><qti-custom-operator definition="not a url"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/><qti-feedback-block outcome-identifier="RESPONSE2" identifier="SCORE" show-hide="show"><![CDATA[x < y & z]]>&eacute;</qti-feedback-block></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"item-1","title":" ","adaptive":"false","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"cardinality":"multiple"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"cardinality":"bogus"},"qti-correct-response":{"qti-value":"5"}}],"qti-outcome-declaration":[{"_attributes":{"identifier":"INCORRECT","base-type":"directedPair"}},{"_attributes":{"identifier":"CORRECT","cardinality":"ordered","base-type":"float"},"qti-default-value":{"qti-value":"𝑥"}}],"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s2","href":"s1.xml"}},{"_attributes":{"identifier":"","href":"s1.xml"}}],"qti-item-body":{"style":{"_":"a & b","_attributes":{"xmlns":""}},"p":[{"_":"é","_attributes":{"xmlns":""}},{"_":"&","_attributes":{"xmlns":""}}],"qti-gap-match-interaction":{"_attributes":{"response-identifier":"x y"},"qti-prompt":{"_":"&&","_attributes":{"data-catalog-idref":"c1"}}},"qti-slider-interaction":{"_attributes":{"response-identifier":"SCORE","step":"1","lower-bound":"abc","upper-bound":"1"}},"qti-feedback-inline":{"_":"𝑥","_attributes":{"identifier":"RESPONSE2","show-hide":"show"}},"qti-modal-feedback":{"_":"Ω","_attributes":{"identifier":"FEEDBACK","show-hide":"hide"}}},"qti-feedback-block":{"_attributes":{"outcome-identifier":"RESPONSE2"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters (2 times)",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as multiple",
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/1/baseType",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2"],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="\t" adaptive="false" time-dependent="false"><qti-response-declaration cardinality="multiple"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration cardinality="bogus"><qti-correct-response><qti-value>5</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="INCORRECT" base-type="directedPair"/><qti-outcome-declaration identifier="CORRECT" cardinality="ordered" base-type="float"><qti-default-value><qti-value>&#x1D465;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-item-body><style xmlns="">a &amp; b</style><p xmlns="">&eacute;</p><p xmlns=""> &amp; &nbsp;</p><qti-gap-match-interaction response-identifier="x y"><qti-prompt data-catalog-idref="c1">&amp;&amp;</qti-prompt></qti-gap-match-interaction><qti-slider-interaction response-identifier="SCORE" step="1" lower-bound="abc" upper-bound="1"/><qti-feedback-inline identifier="RESPONSE2" show-hide="show">𝑥</qti-feedback-inline><qti-modal-feedback identifier="FEEDBACK" show-hide="hide">&nbsp;&Omega;</qti-modal-feedback></qti-item-body><qti-feedback-block outcome-identifier="RESPONSE2"/></qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":" ","type":"slider","responseDeclarations":[{"identifier":"","cardinality":"multiple","baseType":"","correctResponse":{"value":[]}},{"identifier":"","cardinality":"single","baseType":"","correctResponse":{"value":["5"]}}],"outcomeDeclarations":[{"identifier":"INCORRECT","cardinality":"","baseType":"directedPair"},{"identifier":"CORRECT","cardinality":"ordered","baseType":"float"}]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="\t" adaptive="false" time-dependent="false"><qti-response-declaration cardinality="multiple"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration cardinality="bogus"><qti-correct-response><qti-value>5</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="INCORRECT" base-type="directedPair"/><qti-outcome-declaration identifier="CORRECT" cardinality="ordered" base-type="float"><qti-default-value><qti-value>&#x1D465;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-item-body><style xmlns="">a &amp; b</style><p xmlns="">&eacute;</p><p xmlns=""> &amp; &nbsp;</p><qti-gap-match-interaction response-identifier="x y"><qti-prompt data-catalog-idref="c1">&amp;&amp;</qti-prompt></qti-gap-match-interaction><qti-slider-interaction response-identifier="SCORE" step="1" lower-bound="abc" upper-bound="1"/><qti-feedback-inline identifier="RESPONSE2" show-hide="show">𝑥</qti-feedback-inline><qti-modal-feedback identifier="FEEDBACK" show-hide="hide">&nbsp;&Omega;</qti-modal-feedback></qti-item-body><qti-feedback-block outcome-identifier="RESPONSE2"/></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"x&y","title":""},"qti-response-declaration":{"_attributes":{"identifier":"FEEDBACK","cardinality":"bogus"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},"qti-assessment-stimulus-ref":["",{"_attributes":{"identifier":"","href":"s1.xml"}}],"qti-catalog-info":"","qti-item-body":{"p":{"_":"é","_attributes":{"xmlns":""}},"qti-media-interaction":{"_attributes":{"response-identifier":"RESPONSE"},"qti-prompt":{"_":"éa\\té","_attributes":{"data-catalog-idref":"c2"}}},"qti-feedback-inline":{"_":"aéΩ","_attributes":{"outcome-identifier":"B","identifier":"B","show-hide":"show"}},"qti-modal-feedback":{"_attributes":{"outcome-identifier":"FEEDBACK","identifier":"FEEDBACK","show-hide":"show"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title=""><qti-response-declaration identifier="FEEDBACK" cardinality="bogus"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-assessment-stimulus-ref/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-catalog-info/><qti-item-body><p xmlns="">é<?keep me?><![CDATA[]]></p><qti-media-interaction response-identifier="RESPONSE"><qti-prompt data-catalog-idref="c2">&eacute;a\t&#233;</qti-prompt></qti-media-interaction><qti-feedback-inline outcome-identifier="B" identifier="B" show-hide="show"><![CDATA[]]>aé&Omega;</qti-feedback-inline><qti-modal-feedback outcome-identifier="FEEDBACK" identifier="FEEDBACK" show-hide="show">\n</qti-modal-feedback></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"","type":"media","responseDeclarations":[{"identifier":"FEEDBACK","cardinality":"single","baseType":"","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title=""><qti-response-declaration identifier="FEEDBACK" cardinality="bogus"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-assessment-stimulus-ref/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-catalog-info/><qti-item-body><p xmlns="">é<?keep me?><![CDATA[]]></p><qti-media-interaction response-identifier="RESPONSE"><qti-prompt data-catalog-idref="c2">&eacute;a\t&#233;</qti-prompt></qti-media-interaction><qti-feedback-inline outcome-identifier="B" identifier="B" show-hide="show"><![CDATA[]]>aé&Omega;</qti-feedback-inline><qti-modal-feedback outcome-identifier="FEEDBACK" identifier="FEEDBACK" show-hide="show">\n</qti-modal-feedback></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","title":"","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"RESPONSE","base-type":""},"qti-correct-response":{"qti-value":["0.3","10","abc"]}},"qti-outcome-declaration":{"_attributes":{"identifier":"","base-type":"identifier"},"qti-default-value":{"qti-value":"éx < y & z"}},"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s2","href":"s1.xml"}},{"_attributes":{"identifier":"s2","href":"s1.xml"}}],"qti-catalog-info":"","qti-item-body":{"style":{"_":"a & b","_attributes":{"xmlns":""}},"qti-feedback-inline":{"_":"Ωx < y & z","_attributes":{"outcome-identifier":"RESPONSE","identifier":"CORRECT","show-hide":"show"}}},"qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"},"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":{"_attributes":{"identifier":"x y"}}},"qti-set-outcome-value":{"_attributes":{"identifier":"SCORE"},"qti-base-value":{"_":"a<é","_attributes":{"base-type":"string"}}}}}},"qti-modal-feedback":{"_attributes":{"outcome-identifier":"A"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" title="" adaptive="false" time-dependent="false">\u0001\u001f<qti-response-declaration identifier="RESPONSE" base-type=""><qti-correct-response><qti-value>0.3</qti-value><qti-value>10</qti-value><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="" base-type="identifier"><qti-default-value><qti-value>&#233;<![CDATA[x < y & z]]></qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-catalog-info/><qti-item-body><style xmlns="">a &amp; b</style><qti-feedback-inline outcome-identifier="RESPONSE" identifier="CORRECT" show-hide="show">&Omega;<![CDATA[x < y & z]]></qti-feedback-inline></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="x y"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="string">a&lt;&#233;</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing><qti-modal-feedback outcome-identifier="A"/></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://example.com/other" title="" adaptive="false" time-dependent="false">\u0001\u001f<qti-response-declaration identifier="RESPONSE" base-type=""><qti-correct-response><qti-value>0.3</qti-value><qti-value>10</qti-value><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="" base-type="identifier"><qti-default-value><qti-value>&#233;<![CDATA[x < y & z]]></qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-catalog-info/><qti-item-body><style xmlns="">a &amp; b</style><qti-feedback-inline outcome-identifier="RESPONSE" identifier="CORRECT" show-hide="show">&Omega;<![CDATA[x < y & z]]></qti-feedback-inline></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="x y"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="string">a&lt;&#233;</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing><qti-modal-feedback outcome-identifier="A"/></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"item-1","title":" ","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"CORRECT","base-type":"string"},"q:qti-correct-response":{"q:qti-value":["abc","abc","1"]}},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"response-identifier":"B","step":"0","upper-bound":"abc"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="\t" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="CORRECT" base-type="string"><q:qti-correct-response><q:qti-value>abc</q:qti-value><q:qti-value>abc</q:qti-value><q:qti-value>1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="B" step="0" upper-bound="abc"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":" ","type":"slider","responseDeclarations":[{"identifier":"CORRECT","cardinality":"single","baseType":"string","correctResponse":{"value":["abc","abc","1"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="\t" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="CORRECT" base-type="string"><q:qti-correct-response><q:qti-value>abc</q:qti-value><q:qti-value>abc</q:qti-value><q:qti-value>1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="B" step="0" upper-bound="abc"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: XML Parse error: Entity 'unknownEntity' is not declared",
        status: 400,
      },
    },
    case: '<qti-assessment-stimulus xmlns="http://example.com/other" title=" &lt;aéQ" adaptive="false" time-dependent="false">&unknownEntity;<qti-assessment-stimulus-ref href="s1.xml"/><qti-item-body><style xmlns="">p{}</style><p xmlns="">é<![CDATA[]]>&#233;&nbsp;</p><p xmlns="">&gt;<![CDATA[]]></p><qti-feedback-block outcome-identifier="x y" identifier="CORRECT">é&amp;a</qti-feedback-block><qti-feedback-inline outcome-identifier="SCORE" identifier="FEEDBACK" show-hide="hide">&#233;Zedé&lt;</qti-feedback-inline><qti-custom-operator class="com.example.Other" definition="https://LOCALHOST/grade"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><qti-response-condition><qti-response-if><qti-match><qti-variable/></qti-match><qti-set-outcome-value><qti-base-value>&eacute;Zed&lt;</qti-base-value></qti-set-outcome-value><qti-set-outcome-value><qti-base-value base-type="string">\n</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing><qti-feedback-block identifier="B" show-hide="show">é<!-- note -->&gt;<?keep me?></qti-feedback-block></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"x&y","title":" ","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"cardinality":"","base-type":"bogus"},"qti-correct-response":{"qti-value":["2.5","-1"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"step":"0.1","upper-bound":"0"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="x&amp;y" title=" " time-dependent="false"><qti-response-declaration cardinality="" base-type="bogus"><qti-correct-response><qti-value>2.5</qti-value><qti-value>-1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction step="0.1" upper-bound="0"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item identifier="x&amp;y" title=" " time-dependent="false"><qti-response-declaration cardinality="" base-type="bogus"><qti-correct-response><qti-value>2.5</qti-value><qti-value>-1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction step="0.1" upper-bound="0"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="a &lt;&lt;éa" adaptive="false" time-dependent="false"><qti-outcome-declaration identifier="x y" cardinality="record" base-type="float"/><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-catalog-info><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&quot;&#x1D465;<![CDATA[]]>𝑥</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">]]>x</style><p xmlns="">&eacute;&nbsp;<![CDATA[]]></p><qti-portable-custom-interaction response-identifier=""/><qti-match-interaction response-identifier="x y"><qti-simple-choice data-catalog-idref="c1"/><qti-simple-choice identifier="RESPONSE2" data-catalog-idref="c1"><![CDATA[x < y & z]]>&gt;&amp;a</qti-simple-choice></qti-match-interaction><qti-custom-operator definition="https://Platform.Timeback.com/x"/></qti-item-body><qti-feedback-block outcome-identifier="SCORE" identifier="SCORE" show-hide="hide"/></qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: An element named '_' cannot be stored as content",
        status: 400,
      },
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" adaptive="true" time-dependent="false"><_>x</_><qti-response-declaration identifier="RESPONSE" cardinality="" base-type="bogus"><qti-correct-response><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="INCORRECT" cardinality="record" base-type="string"><qti-default-value><qti-value>    </qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration cardinality="bogus" base-type=""/><qti-item-body><p xmlns=""> Zed</p><p xmlns="">\t</p><qti-upload-interaction response-identifier="x y"><qti-prompt data-catalog-idref="">&#x1D465;&quot;</qti-prompt><qti-simple-choice identifier="B" data-catalog-idref="c1"/></qti-upload-interaction><qti-portable-custom-interaction custom-interaction-type-identifier=""/><qti-modal-feedback outcome-identifier="RESPONSE2" identifier="B" show-hide="show">é</qti-modal-feedback></qti-item-body><qti-feedback-inline outcome-identifier="A" identifier="">&eacute;</qti-feedback-inline></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","title":"é ","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"B","cardinality":"multiple","base-type":"point"},"qti-correct-response":{"qti-value":["0","0","2.5"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"A","step":"10","lower-bound":"0","upper-bound":""}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://example.com/other" title="é " adaptive="false" time-dependent="false"><qti-response-declaration identifier="B" cardinality="multiple" base-type="point"><qti-correct-response><qti-value>0</qti-value><qti-value>0</qti-value><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="A" step="10" lower-bound="0" upper-bound=""/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://example.com/other" title="é " adaptive="false" time-dependent="false"><qti-response-declaration identifier="B" cardinality="multiple" base-type="point"><qti-correct-response><qti-value>0</qti-value><qti-value>0</qti-value><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="A" step="10" lower-bound="0" upper-bound=""/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","title":""},"q:qti-response-declaration":[{"_attributes":{"cardinality":"single","base-type":"bogus"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"q:qti-correct-response":""}],"q:qti-assessment-stimulus-ref":{"_attributes":{"identifier":"","href":"s1.xml"}},"q:qti-item-body":{"p":{"_":"Zedx < y & z","_attributes":{"xmlns":""}},"q:qti-feedback-inline":{"_attributes":{"outcome-identifier":"FEEDBACK","identifier":"SCORE","show-hide":"show"}}},"q:qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"}},"q:qti-feedback-inline":{"_":"é","_attributes":{"outcome-identifier":"A","identifier":""}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters (2 times)",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/1/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title=""><q:qti-response-declaration cardinality="single" base-type="bogus"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration><q:qti-correct-response/></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-item-body><p xmlns="">Zed<![CDATA[x < y & z]]></p><q:qti-feedback-inline outcome-identifier="FEEDBACK" identifier="SCORE" show-hide="show">  </q:qti-feedback-inline></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/><q:qti-feedback-inline outcome-identifier="A" identifier="">é &nbsp;</q:qti-feedback-inline></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"bogus","correctResponse":{"value":[]}},{"identifier":"","cardinality":"single","baseType":"","correctResponse":{"value":[]}}],"outcomeDeclarations":[],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title=""><q:qti-response-declaration cardinality="single" base-type="bogus"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration><q:qti-correct-response/></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-item-body><p xmlns="">Zed<![CDATA[x < y & z]]></p><q:qti-feedback-inline outcome-identifier="FEEDBACK" identifier="SCORE" show-hide="show">  </q:qti-feedback-inline></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/><q:qti-feedback-inline outcome-identifier="A" identifier="">é &nbsp;</q:qti-feedback-inline></q:qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The prefix 'z' of element 'z:p' is not declared",
        status: 400,
      },
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="&quot;𝑥&lt;" time-dependent="false"><z:p/><qti-response-declaration cardinality="multiple" base-type="float"><qti-correct-response><qti-value><?keep me?>&amp;<?keep me?><!-- note -->&#x1D465;&#233;  <![CDATA[]]></qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="" cardinality="" base-type="float"><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-outcome-declaration cardinality="ordered"/><qti-assessment-stimulus-ref identifier="s2"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog id="c2"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><![CDATA[x < y & z]]>&#233;&#233;&lt;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">\t&amp;𝑥  </p><p xmlns=""></p><qti-slider-interaction response-identifier="RESPONSE2" step="2.5" lower-bound="-1" upper-bound="0.1"/><qti-slider-interaction response-identifier="FEEDBACK" lower-bound="10" upper-bound="0"/></qti-item-body><qti-feedback-inline identifier="CORRECT" show-hide="hide">Zed</qti-feedback-inline></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: XML Parse error: Only one root element is allowed",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item adaptive="true" time-dependent="false"><qti-response-declaration cardinality="record"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction step="10" upper-bound="1"/></qti-item-body></qti-assessment-item><extra/>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","title":"& ","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"A","base-type":"float"},"q:qti-correct-response":{"q:qti-value":["aéé<",""]}},{"_attributes":{"base-type":""},"q:qti-correct-response":{"q:qti-value":["","2.5","-1"]}}],"q:qti-catalog-info":{"q:qti-catalog":[{"_attributes":{"id":""},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"é","_attributes":{"data-catalog-idref":"c4"}}}}},{"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"𝑥éΩ","_attributes":{"data-catalog-idref":"c4"}}}}},{"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"ZedΩ","_attributes":{"data-catalog-idref":"c4"}}}}}]},"q:qti-item-body":"","q:qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"},"q:qti-response-condition":{"q:qti-response-if":{"q:qti-match":{"q:qti-variable":{"_attributes":{"identifier":"INCORRECT"}}},"q:qti-set-outcome-value":[{"_attributes":{"identifier":"x y"},"q:qti-variable":{"_attributes":{"identifier":"RESPONSE"}}},{"_attributes":{"identifier":"INCORRECT"},"q:qti-variable":{"_attributes":{"identifier":"x y"}}}]},"q:qti-response-else":{"q:qti-set-outcome-value":{"q:qti-base-value":{"_":"& x < y & z","_attributes":{"base-type":"identifier"}}}}}},"q:qti-feedback-inline":{"_":"Ωé","_attributes":{"outcome-identifier":"A","identifier":"INCORRECT","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/1/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/1/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" title="&amp;\t" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="A" base-type="float"><q:qti-correct-response><q:qti-value>a<![CDATA[]]>&eacute;é&lt;</q:qti-value><q:qti-value/></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration base-type=""><q:qti-correct-response><q:qti-value/><q:qti-value>2.5</q:qti-value><q:qti-value>-1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-catalog-info><q:qti-catalog id=""><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">é</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">𝑥é&Omega;</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">\n<?keep me?>Zed&Omega;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body/><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="INCORRECT"/></q:qti-match><q:qti-set-outcome-value identifier="x y"><q:qti-variable identifier="RESPONSE"/></q:qti-set-outcome-value><q:qti-set-outcome-value identifier="INCORRECT"><q:qti-variable identifier="x y"/></q:qti-set-outcome-value></q:qti-response-if><q:qti-response-else><q:qti-set-outcome-value><q:qti-base-value base-type="identifier">&amp; <![CDATA[x < y & z]]></q:qti-base-value></q:qti-set-outcome-value></q:qti-response-else></q:qti-response-condition></q:qti-response-processing><q:qti-feedback-inline outcome-identifier="A" identifier="INCORRECT" show-hide="hide">&Omega;&#233;</q:qti-feedback-inline></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"& ","type":"unknown","responseDeclarations":[{"identifier":"A","cardinality":"single","baseType":"float","correctResponse":{"value":["aéé<"]}},{"identifier":"","cardinality":"single","baseType":"","correctResponse":{"value":["2.5","-1"]}}],"outcomeDeclarations":[],"responseProcessing":{"templateType":"map_response","outcomeIdentifier":"x y","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"& x < y & z","responseDeclarationIdentifier":"INCORRECT","inlineFeedback":{"outcomeIdentifier":"x y","variableIdentifier":"RESPONSE"}}}',
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" title="&amp;\t" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="A" base-type="float"><q:qti-correct-response><q:qti-value>a<![CDATA[]]>&eacute;é&lt;</q:qti-value><q:qti-value/></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration base-type=""><q:qti-correct-response><q:qti-value/><q:qti-value>2.5</q:qti-value><q:qti-value>-1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-catalog-info><q:qti-catalog id=""><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">é</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">𝑥é&Omega;</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">\n<?keep me?>Zed&Omega;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body/><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="INCORRECT"/></q:qti-match><q:qti-set-outcome-value identifier="x y"><q:qti-variable identifier="RESPONSE"/></q:qti-set-outcome-value><q:qti-set-outcome-value identifier="INCORRECT"><q:qti-variable identifier="x y"/></q:qti-set-outcome-value></q:qti-response-if><q:qti-response-else><q:qti-set-outcome-value><q:qti-base-value base-type="identifier">&amp; <![CDATA[x < y & z]]></q:qti-base-value></q:qti-set-outcome-value></q:qti-response-else></q:qti-response-condition></q:qti-response-processing><q:qti-feedback-inline outcome-identifier="A" identifier="INCORRECT" show-hide="hide">&Omega;&#233;</q:qti-feedback-inline></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"SCORE","cardinality":"ordered","base-type":"bogus"},"q:qti-correct-response":{"q:qti-value":["abc","-1"]}},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE2","step":"","lower-bound":"1"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="SCORE" cardinality="ordered" base-type="bogus"><q:qti-correct-response><q:qti-value>abc</q:qti-value><q:qti-value>-1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="RESPONSE2" step="" lower-bound="1"/></q:qti-item-body></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[{"identifier":"SCORE","cardinality":"ordered","baseType":"bogus","correctResponse":{"value":["abc","-1"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="SCORE" cardinality="ordered" base-type="bogus"><q:qti-correct-response><q:qti-value>abc</q:qti-value><q:qti-value>-1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="RESPONSE2" step="" lower-bound="1"/></q:qti-item-body></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","title":"","adaptive":"false","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"CORRECT","cardinality":"multiple","base-type":"point"},"qti-correct-response":{"qti-value":"<éé >"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"cardinality":"bogus","base-type":"identifier"},"qti-correct-response":{"qti-value":["ééZed","a\\"<a\\"","é é>é"]},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}}],"qti-outcome-declaration":[{"_attributes":{"identifier":"B","base-type":"float"}},{"_attributes":{"identifier":"x y","cardinality":"single","base-type":"string"}}],"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c3"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"𝑥","_attributes":{"data-catalog-idref":"c4"}}}}},{"qti-card":{"qti-html-content":{"span":{"_":"é  &","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"qti-text-entry-interaction":{"_attributes":{"response-identifier":""},"qti-prompt":"é"},"qti-slider-interaction":{"_attributes":{"step":"0.3","lower-bound":"5","upper-bound":"-1"}},"qti-modal-feedback":{"_":"\\"","_attributes":{"outcome-identifier":"RESPONSE","identifier":"RESPONSE","show-hide":"show"}},"qti-feedback-inline":{"_":"𝑥&","_attributes":{"identifier":"CORRECT","show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore","definition":"https://abc.execute-api.us-west-2.amazonaws.com/x"}}},"qti-response-processing":{"_attributes":{"template":"map_response match_correct"}},"qti-feedback-block":{"_":"é","_attributes":{"identifier":"","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/1/identifier",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="" adaptive="false" time-dependent="false"><qti-response-declaration identifier="CORRECT" cardinality="multiple" base-type="point"><qti-correct-response><qti-value>&lt;é&eacute;<?p?> &gt;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration cardinality="bogus" base-type="identifier"><qti-correct-response><qti-value>&eacute;<?keep me?>&#233;<!-- note -->Zed<![CDATA[]]></qti-value><qti-value>a&quot;&lt;a<!--c-->&quot;&nbsp;</qti-value><qti-value>é&nbsp;&eacute;&gt;&#233;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="B" base-type="float"/><qti-outcome-declaration identifier="x y" cardinality="single" base-type="string"/><qti-catalog-info><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&#x1D465;\t</span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card><qti-html-content><span data-catalog-idref="c4">&#233;  &amp; </span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><qti-text-entry-interaction response-identifier=""><qti-prompt>é</qti-prompt></qti-text-entry-interaction><qti-slider-interaction step="0.3" lower-bound="5" upper-bound="-1"/><qti-modal-feedback outcome-identifier="RESPONSE" identifier="RESPONSE" show-hide="show">&quot;   </qti-modal-feedback><qti-feedback-inline identifier="CORRECT" show-hide="hide">𝑥&amp;</qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://abc.execute-api.us-west-2.amazonaws.com/x"/></qti-item-body><qti-response-processing template="map_response match_correct"/><qti-feedback-block identifier="" show-hide="show">&#233;</qti-feedback-block></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"text-entry","responseDeclarations":[{"identifier":"CORRECT","cardinality":"multiple","baseType":"point","correctResponse":{"value":["<éé >"]}},{"identifier":"","cardinality":"single","baseType":"identifier","correctResponse":{"value":["ééZed","a\\"<a\\" ","é é>é"]}}],"outcomeDeclarations":[{"identifier":"B","cardinality":"","baseType":"float"},{"identifier":"x y","cardinality":"single","baseType":"string"}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="" adaptive="false" time-dependent="false"><qti-response-declaration identifier="CORRECT" cardinality="multiple" base-type="point"><qti-correct-response><qti-value>&lt;é&eacute;<?p?> &gt;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration cardinality="bogus" base-type="identifier"><qti-correct-response><qti-value>&eacute;<?keep me?>&#233;<!-- note -->Zed<![CDATA[]]></qti-value><qti-value>a&quot;&lt;a<!--c-->&quot;&nbsp;</qti-value><qti-value>é&nbsp;&eacute;&gt;&#233;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="B" base-type="float"/><qti-outcome-declaration identifier="x y" cardinality="single" base-type="string"/><qti-catalog-info><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&#x1D465;\t</span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card><qti-html-content><span data-catalog-idref="c4">&#233;  &amp; </span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><qti-text-entry-interaction response-identifier=""><qti-prompt>é</qti-prompt></qti-text-entry-interaction><qti-slider-interaction step="0.3" lower-bound="5" upper-bound="-1"/><qti-modal-feedback outcome-identifier="RESPONSE" identifier="RESPONSE" show-hide="show">&quot;   </qti-modal-feedback><qti-feedback-inline identifier="CORRECT" show-hide="hide">𝑥&amp;</qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://abc.execute-api.us-west-2.amazonaws.com/x"/></qti-item-body><qti-response-processing template="map_response match_correct"/><qti-feedback-block identifier="" show-hide="show">&#233;</qti-feedback-block></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","title":"","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"INCORRECT","cardinality":"","base-type":"string"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"SCORE","cardinality":"bogus"},"q:qti-correct-response":{"q:qti-value":["\\"","","x < y & z𝑥Zed Ω"]},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"CORRECT"},"q:qti-correct-response":{"q:qti-value":["0","-1",""]}}],"q:qti-outcome-declaration":{"_attributes":{"identifier":"A","cardinality":"","base-type":"point"}},"q:qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s1","href":"s1.xml"}},"q:qti-item-body":{"q:qti-modal-feedback":{"_attributes":{"identifier":"INCORRECT","show-hide":"hide"}},"q:qti-feedback-block":{"_":"𝑥","_attributes":{"outcome-identifier":"x y","identifier":"CORRECT","show-hide":"hide"}},"q:qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.FRQGraderScore","definition":"https://Platform.Timeback.com/x"}}},"q:qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"}},"q:qti-modal-feedback":{"_":">","_attributes":{"outcome-identifier":"CORRECT","identifier":"B","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single (2 times)",
            pointer: "#/responseDeclarations/1/baseType",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s1"],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="" time-dependent="false"><q:qti-response-declaration identifier="INCORRECT" cardinality="" base-type="string"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="SCORE" cardinality="bogus"><q:qti-correct-response><q:qti-value>&quot;</q:qti-value><q:qti-value/><q:qti-value><?keep me?>\n<![CDATA[x < y & z]]>&#x1D465;Zed<?keep me?>&nbsp;&Omega;</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="CORRECT"><q:qti-correct-response><q:qti-value>0</q:qti-value><q:qti-value>-1</q:qti-value><q:qti-value/></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="A" cardinality="" base-type="point"/><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-item-body><q:qti-modal-feedback identifier="INCORRECT" show-hide="hide"/><q:qti-feedback-block outcome-identifier="x y" identifier="CORRECT" show-hide="hide">&#x1D465;</q:qti-feedback-block><q:qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="https://Platform.Timeback.com/x"/></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/><q:qti-modal-feedback outcome-identifier="CORRECT" identifier="B" show-hide="show">\n&gt;</q:qti-modal-feedback></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[{"identifier":"INCORRECT","cardinality":"single","baseType":"string","correctResponse":{"value":[]}},{"identifier":"SCORE","cardinality":"single","baseType":"","correctResponse":{"value":["\\"","\\nx < y & z𝑥Zed Ω"]}},{"identifier":"CORRECT","cardinality":"single","baseType":"","correctResponse":{"value":["0","-1"]}}],"outcomeDeclarations":[{"identifier":"A","cardinality":"","baseType":"point"}],"responseProcessing":{"templateType":"map_response","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="" time-dependent="false"><q:qti-response-declaration identifier="INCORRECT" cardinality="" base-type="string"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="SCORE" cardinality="bogus"><q:qti-correct-response><q:qti-value>&quot;</q:qti-value><q:qti-value/><q:qti-value><?keep me?>\n<![CDATA[x < y & z]]>&#x1D465;Zed<?keep me?>&nbsp;&Omega;</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="CORRECT"><q:qti-correct-response><q:qti-value>0</q:qti-value><q:qti-value>-1</q:qti-value><q:qti-value/></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="A" cardinality="" base-type="point"/><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-item-body><q:qti-modal-feedback identifier="INCORRECT" show-hide="hide"/><q:qti-feedback-block outcome-identifier="x y" identifier="CORRECT" show-hide="hide">&#x1D465;</q:qti-feedback-block><q:qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="https://Platform.Timeback.com/x"/></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/><q:qti-modal-feedback outcome-identifier="CORRECT" identifier="B" show-hide="show">\n&gt;</q:qti-modal-feedback></q:qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: XML Parse error: Duplicate attribute 'dup'",
        status: 400,
      },
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="é𝑥&quot; \t&quot;" time-dependent="false" dup="1" dup="2"><qti-response-declaration identifier="SCORE" cardinality=""><qti-correct-response><qti-value>5</qti-value><qti-value>-1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><p xmlns="">&nbsp;<![CDATA[]]>&lt;</p><qti-extended-text-interaction><qti-prompt><!-- note --> &amp;  </qti-prompt><qti-simple-choice identifier="x y" data-catalog-idref="c1">𝑥&nbsp;é</qti-simple-choice><qti-simple-choice identifier="" data-catalog-idref="c3">𝑥Zed</qti-simple-choice></qti-extended-text-interaction><qti-feedback-block identifier="CORRECT">\nZed</qti-feedback-block><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"item-1","title":"𝑥<QQé","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"A","cardinality":"single","base-type":"point"},"qti-correct-response":{"qti-value":["10","abc"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"INCORRECT","step":"0.1","lower-bound":"-1","upper-bound":"5"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="𝑥&lt;QQé" time-dependent="false"><qti-response-declaration identifier="A" cardinality="single" base-type="point"><qti-correct-response><qti-value>10</qti-value><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="INCORRECT" step="0.1" lower-bound="-1" upper-bound="5"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"𝑥<QQé","type":"slider","responseDeclarations":[{"identifier":"A","cardinality":"single","baseType":"point","correctResponse":{"value":["10","abc"]}}],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="𝑥&lt;QQé" time-dependent="false"><qti-response-declaration identifier="A" cardinality="single" base-type="point"><qti-correct-response><qti-value>10</qti-value><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="INCORRECT" step="0.1" lower-bound="-1" upper-bound="5"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"x&y","title":"é<","adaptive":"false","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"RESPONSE2","cardinality":"bogus","base-type":"point"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"cardinality":"","base-type":""},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}}],"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c2"},"qti-card":{"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"qti-card":{"qti-html-content":{"span":{"_":"x < y & z","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c4"},"qti-card":{"qti-html-content":{"span":{"_":"Ω","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"p":[{"_":"a𝑥x < y & zé","_attributes":{"xmlns":""}},{"_":"a\\"","_attributes":{"xmlns":""}}],"qti-slider-interaction":{"_attributes":{"response-identifier":"SCORE","step":"1","lower-bound":"","upper-bound":"10"}},"qti-modal-feedback":{"_":"&","_attributes":{"identifier":"A","show-hide":"hide"}},"qti-feedback-block":{"_attributes":{"outcome-identifier":"RESPONSE2","identifier":"x y","show-hide":"hide"}}},"qti-response-processing":{"_attributes":{"template":"other"},"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":{"_attributes":{"identifier":"RESPONSE2"}}}},"qti-response-else":{"qti-set-outcome-value":{"_attributes":{"identifier":"RESPONSE2"},"qti-base-value":{"_":"x < y & zé\\"","_attributes":{"base-type":"float"}}}}}},"qti-modal-feedback":{"_":"𝑥𝑥 a","_attributes":{"identifier":"RESPONSE2","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="x&amp;y" title="é&lt;" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE2" cardinality="bogus" base-type="point"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration cardinality="" base-type=""><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-catalog-info><qti-catalog id="c2"><qti-card><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card><qti-html-content><span data-catalog-idref="c4"><![CDATA[x < y & z]]><?keep me?><!-- note --></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c4"><qti-card><qti-html-content><span data-catalog-idref="c4">&Omega;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">a&#x1D465;<![CDATA[x < y & z]]>&#233;</p><p xmlns="">a&quot;</p><qti-slider-interaction response-identifier="SCORE" step="1" lower-bound="" upper-bound="10"/><qti-modal-feedback identifier="A" show-hide="hide">&amp;  </qti-modal-feedback><qti-feedback-block outcome-identifier="RESPONSE2" identifier="x y" show-hide="hide"/></qti-item-body><qti-response-processing template="other"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE2"/></qti-match></qti-response-if><qti-response-else><qti-set-outcome-value identifier="RESPONSE2"><qti-base-value base-type="float"><![CDATA[x < y & z]]>&eacute;&quot;<?keep me?></qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing><qti-modal-feedback identifier="RESPONSE2" show-hide="show">𝑥𝑥&nbsp;a</qti-modal-feedback></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-item identifier="x&amp;y" title="é&lt;" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE2" cardinality="bogus" base-type="point"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration cardinality="" base-type=""><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-catalog-info><qti-catalog id="c2"><qti-card><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card><qti-html-content><span data-catalog-idref="c4"><![CDATA[x < y & z]]><?keep me?><!-- note --></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c4"><qti-card><qti-html-content><span data-catalog-idref="c4">&Omega;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">a&#x1D465;<![CDATA[x < y & z]]>&#233;</p><p xmlns="">a&quot;</p><qti-slider-interaction response-identifier="SCORE" step="1" lower-bound="" upper-bound="10"/><qti-modal-feedback identifier="A" show-hide="hide">&amp;  </qti-modal-feedback><qti-feedback-block outcome-identifier="RESPONSE2" identifier="x y" show-hide="hide"/></qti-item-body><qti-response-processing template="other"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE2"/></qti-match></qti-response-if><qti-response-else><qti-set-outcome-value identifier="RESPONSE2"><qti-base-value base-type="float"><![CDATA[x < y & z]]>&eacute;&quot;<?keep me?></qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing><qti-modal-feedback identifier="RESPONSE2" show-hide="show">𝑥𝑥&nbsp;a</qti-modal-feedback></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","title":" Q","adaptive":"false"},"qti-response-declaration":{"_attributes":{"identifier":"INCORRECT","cardinality":"single"},"qti-correct-response":{"qti-value":["0","0"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"step":"0.1","lower-bound":"2.5","upper-bound":"10"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title=" Q" adaptive="false"><qti-response-declaration identifier="INCORRECT" cardinality="single"><qti-correct-response><qti-value>0</qti-value><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction step="0.1" lower-bound="2.5" upper-bound="10"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":" Q","type":"slider","responseDeclarations":[{"identifier":"INCORRECT","cardinality":"single","baseType":"","correctResponse":{"value":["0","0"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title=" Q" adaptive="false"><qti-response-declaration identifier="INCORRECT" cardinality="single"><qti-correct-response><qti-value>0</qti-value><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction step="0.1" lower-bound="2.5" upper-bound="10"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"","title":"&Q𝑥<","adaptive":"true","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"INCORRECT","cardinality":"","base-type":"point"},"qti-correct-response":{"qti-value":["x < y & zx < y & z&a","éé"]}},{"_attributes":{"identifier":"SCORE","cardinality":""},"qti-correct-response":{"qti-value":"é"}}],"qti-outcome-declaration":{"_attributes":{"identifier":"FEEDBACK","cardinality":"single","base-type":"identifier"},"qti-default-value":{"qti-value":" "}},"qti-catalog-info":{"qti-catalog":{"_attributes":{"id":"c1"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"é𝑥é","_attributes":{"data-catalog-idref":"c4"}}}}}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE2","step":"10","lower-bound":"2.5","upper-bound":"10"}},"qti-feedback-block":[{"_attributes":{"outcome-identifier":"RESPONSE","identifier":"CORRECT","show-hide":"show"}},{"_":"é𝑥","_attributes":{"outcome-identifier":"INCORRECT","identifier":"","show-hide":"show"}}]}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="" title="&amp;Q𝑥&lt;" adaptive="true" time-dependent="false"><qti-response-declaration identifier="INCORRECT" cardinality="" base-type="point"><qti-correct-response><qti-value><![CDATA[x < y & z]]><![CDATA[x < y & z]]>&amp;<!-- note -->a&nbsp;</qti-value><qti-value>&eacute;&#233;</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="SCORE" cardinality=""><qti-correct-response><qti-value>\t<?p?>&eacute;</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"><qti-default-value><qti-value>&nbsp;</qti-value></qti-default-value></qti-outcome-declaration><qti-catalog-info><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">é&#x1D465;é</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><qti-slider-interaction response-identifier="RESPONSE2" step="10" lower-bound="2.5" upper-bound="10"/><qti-feedback-block outcome-identifier="RESPONSE" identifier="CORRECT" show-hide="show"/><qti-feedback-block outcome-identifier="INCORRECT" identifier="" show-hide="show">  &eacute;𝑥</qti-feedback-block></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://example.com/other" identifier="" title="&amp;Q𝑥&lt;" adaptive="true" time-dependent="false"><qti-response-declaration identifier="INCORRECT" cardinality="" base-type="point"><qti-correct-response><qti-value><![CDATA[x < y & z]]><![CDATA[x < y & z]]>&amp;<!-- note -->a&nbsp;</qti-value><qti-value>&eacute;&#233;</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="SCORE" cardinality=""><qti-correct-response><qti-value>\t<?p?>&eacute;</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"><qti-default-value><qti-value>&nbsp;</qti-value></qti-default-value></qti-outcome-declaration><qti-catalog-info><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">é&#x1D465;é</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><qti-slider-interaction response-identifier="RESPONSE2" step="10" lower-bound="2.5" upper-bound="10"/><qti-feedback-block outcome-identifier="RESPONSE" identifier="CORRECT" show-hide="show"/><qti-feedback-block outcome-identifier="INCORRECT" identifier="" show-hide="show">  &eacute;𝑥</qti-feedback-block></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"","title":"","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"cardinality":"single"},"qti-correct-response":{"qti-value":["-1","0.1"]}},"qti-outcome-declaration":{"_attributes":{"identifier":"SCORE"},"qti-default-value":{"qti-value":"𝑥 \\n&"}},"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":""}},{"_attributes":{"identifier":""}}],"qti-item-body":{"style":{"_":"a & b","_attributes":{"xmlns":""}},"qti-hotspot-interaction":"","qti-feedback-block":{"_":"Ω","_attributes":{"outcome-identifier":"RESPONSE","identifier":"INCORRECT"}}},"qti-modal-feedback":{"_":"a\\"","_attributes":{"identifier":"A","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="" title="" time-dependent="false"><qti-response-declaration cardinality="single"><qti-correct-response><qti-value>-1</qti-value><qti-value>0.1</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE"><qti-default-value><qti-value>&#x1D465;&nbsp;\n&amp;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier=""/><qti-assessment-stimulus-ref identifier=""/><qti-item-body><style xmlns="">a &amp; b</style><qti-hotspot-interaction/><qti-feedback-block outcome-identifier="RESPONSE" identifier="INCORRECT">&Omega;</qti-feedback-block></qti-item-body><qti-modal-feedback identifier="A" show-hide="hide">a&quot;</qti-modal-feedback></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://example.com/other" identifier="" title="" time-dependent="false"><qti-response-declaration cardinality="single"><qti-correct-response><qti-value>-1</qti-value><qti-value>0.1</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE"><qti-default-value><qti-value>&#x1D465;&nbsp;\n&amp;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier=""/><qti-assessment-stimulus-ref identifier=""/><qti-item-body><style xmlns="">a &amp; b</style><qti-hotspot-interaction/><qti-feedback-block outcome-identifier="RESPONSE" identifier="INCORRECT">&Omega;</qti-feedback-block></qti-item-body><qti-modal-feedback identifier="A" show-hide="hide">a&quot;</qti-modal-feedback></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://example.com/other","identifier":"item-1","title":"aQQ&& ","adaptive":"false","time-dependent":"false"},"qti-response-declaration":["",{"_attributes":{"cardinality":"ordered","base-type":"directedPair"},"qti-correct-response":{"qti-value":["-1","0.3","2.5"]}}],"qti-outcome-declaration":[{"_attributes":{"base-type":""},"qti-default-value":{"qti-value":"é"}},{"_attributes":{"identifier":"x y","cardinality":"ordered","base-type":"float"}}],"qti-assessment-stimulus-ref":[{"_attributes":{"href":"s1.xml"}},{"_attributes":{"identifier":"s1","href":"s1.xml"}}],"qti-catalog-info":{"qti-catalog":{"_attributes":{"id":"c3"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"𝑥>x < y & z","_attributes":{"data-catalog-idref":"c4"}}}}}},"qti-item-body":{"p":{"_":"a","_attributes":{"xmlns":""}},"qti-media-interaction":{"_attributes":{"response-identifier":"RESPONSE"},"qti-prompt":{"_":"𝑥","_attributes":{"data-catalog-idref":"c2"}},"qti-simple-choice":[{"_attributes":{"identifier":"A","data-catalog-idref":"c3"}},{"_attributes":{"data-catalog-idref":"c3"}}]},"qti-feedback-inline":{"_":"&Ω","_attributes":{"outcome-identifier":""}}},"qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus xmlns="http://example.com/other" identifier="item-1" title="aQQ&amp;&amp;\t" adaptive="false" time-dependent="false"><qti-response-declaration/><qti-response-declaration cardinality="ordered" base-type="directedPair"><qti-correct-response><qti-value>-1</qti-value><qti-value>0.3</qti-value><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration base-type=""><qti-default-value><qti-value>&eacute;</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="x y" cardinality="ordered" base-type="float"/><qti-assessment-stimulus-ref href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&#x1D465;&gt;<![CDATA[x < y & z]]></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">a\t</p><qti-media-interaction response-identifier="RESPONSE"><qti-prompt data-catalog-idref="c2">&#x1D465;</qti-prompt><qti-simple-choice identifier="A" data-catalog-idref="c3"><!-- note --> </qti-simple-choice><qti-simple-choice data-catalog-idref="c3"><![CDATA[]]><!-- note --></qti-simple-choice></qti-media-interaction><qti-feedback-inline outcome-identifier="">&amp;<!-- note -->&Omega;</qti-feedback-inline></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-stimulus xmlns="http://example.com/other" identifier="item-1" title="aQQ&amp;&amp;\t" adaptive="false" time-dependent="false"><qti-response-declaration/><qti-response-declaration cardinality="ordered" base-type="directedPair"><qti-correct-response><qti-value>-1</qti-value><qti-value>0.3</qti-value><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration base-type=""><qti-default-value><qti-value>&eacute;</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="x y" cardinality="ordered" base-type="float"/><qti-assessment-stimulus-ref href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&#x1D465;&gt;<![CDATA[x < y & z]]></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">a\t</p><qti-media-interaction response-identifier="RESPONSE"><qti-prompt data-catalog-idref="c2">&#x1D465;</qti-prompt><qti-simple-choice identifier="A" data-catalog-idref="c3"><!-- note --> </qti-simple-choice><qti-simple-choice data-catalog-idref="c3"><![CDATA[]]><!-- note --></qti-simple-choice></qti-media-interaction><qti-feedback-inline outcome-identifier="">&amp;<!-- note -->&Omega;</qti-feedback-inline></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","adaptive":"false"},"qti-response-declaration":{"_attributes":{"identifier":"INCORRECT","cardinality":"ordered","base-type":"identifier"},"qti-correct-response":{"qti-value":["0.1","abc","5"]}},"qti-item-body":{"style":{"_attributes":{"xmlns":""}},"p":[{"_attributes":{"xmlns":""}},{"_attributes":{"xmlns":""}}],"qti-portable-custom-interaction":{"_attributes":{"response-identifier":"CORRECT"}}},"qti-response-processing":{"_attributes":{"template":"other"}},"qti-feedback-inline":{"_":"x < y & z","_attributes":{"outcome-identifier":"RESPONSE2","identifier":"B","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" adaptive="false"><qti-response-declaration identifier="INCORRECT" cardinality="ordered" base-type="identifier"><qti-correct-response><qti-value>0.1</qti-value><qti-value>abc</qti-value><qti-value>5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><style xmlns=""></style><p xmlns="">\t</p><p xmlns=""></p><qti-portable-custom-interaction response-identifier="CORRECT"/></qti-item-body><qti-response-processing template="other"/><qti-feedback-inline outcome-identifier="RESPONSE2" identifier="B" show-hide="show"><![CDATA[x < y & z]]></qti-feedback-inline></qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"","type":"portable-custom","responseDeclarations":[{"identifier":"INCORRECT","cardinality":"ordered","baseType":"identifier","correctResponse":{"value":["0.1","abc","5"]}}],"outcomeDeclarations":[],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" adaptive="false"><qti-response-declaration identifier="INCORRECT" cardinality="ordered" base-type="identifier"><qti-correct-response><qti-value>0.1</qti-value><qti-value>abc</qti-value><qti-value>5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><style xmlns=""></style><p xmlns="">\t</p><p xmlns=""></p><qti-portable-custom-interaction response-identifier="CORRECT"/></qti-item-body><qti-response-processing template="other"/><qti-feedback-inline outcome-identifier="RESPONSE2" identifier="B" show-hide="show"><![CDATA[x < y & z]]></qti-feedback-inline></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: XML Parse error: Entity 'unknownEntity' is not declared",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="éQ a&lt;" time-dependent="false">&unknownEntity;<q:qti-assessment-stimulus-ref/><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-catalog-info><q:qti-catalog><q:qti-card><q:qti-html-content><span data-catalog-idref="c4">a𝑥</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns="">Zed</p><p xmlns="">Zed𝑥<?keep me?>\n</p><q:qti-extended-text-interaction response-identifier="INCORRECT"><q:qti-simple-choice data-catalog-idref="c1"><?keep me?>&eacute;</q:qti-simple-choice><q:qti-simple-choice identifier="CORRECT" data-catalog-idref="c1"><![CDATA[x < y & z]]><!-- note -->  &#233;</q:qti-simple-choice></q:qti-extended-text-interaction><q:qti-feedback-block outcome-identifier="FEEDBACK" identifier="RESPONSE" show-hide="hide"><![CDATA[x < y & z]]>\n</q:qti-feedback-block><q:qti-feedback-inline outcome-identifier="SCORE" identifier="" show-hide="show">&nbsp;&lt;\n\n</q:qti-feedback-inline><q:qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://[::1]/grade"/></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="INCORRECT"/></q:qti-match><q:qti-set-outcome-value identifier="INCORRECT"><q:qti-base-value base-type="float">&gt;  <![CDATA[x < y & z]]>\t</q:qti-base-value></q:qti-set-outcome-value><q:qti-set-outcome-value identifier="RESPONSE"><q:qti-base-value base-type="string">&#233;&#233;  </q:qti-base-value></q:qti-set-outcome-value></q:qti-response-if></q:qti-response-condition></q:qti-response-processing><q:qti-feedback-block outcome-identifier="CORRECT" identifier="RESPONSE" show-hide="hide">&eacute;<![CDATA[x < y & z]]></q:qti-feedback-block></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"identifier":"x&y","title":"&QQ&<","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"A","cardinality":"single","base-type":"directedPair"},"qti-correct-response":{"qti-value":["0","1","0.3"]}},"qti-outcome-declaration":{"_attributes":{"identifier":"FEEDBACK","cardinality":""},"qti-default-value":{"qti-value":" "}},"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c1"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":""},"qti-card":{"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"é","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"style":{"_":"a & b","_attributes":{"xmlns":""}},"p":{"_attributes":{"xmlns":""}},"qti-order-interaction":{"qti-prompt":"aé","qti-simple-choice":["𝑥&é",{"_attributes":{"identifier":"CORRECT","data-catalog-idref":"c3"}}]},"qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":"","response-identifier":"RESPONSE2"}},"qti-modal-feedback":{"_":"éé","_attributes":{"outcome-identifier":"","show-hide":"show"}},"qti-custom-operator":{"_attributes":{"class":"com.example.Other","definition":"http://abc.lambda-url.us-east-1.on.aws/"}}},"qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"},"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":""}},"qti-response-else":{"qti-set-outcome-value":[{"_attributes":{"identifier":""},"qti-base-value":{"_":"\\"é","_attributes":{"base-type":"identifier"}}},{"qti-variable":{"_attributes":{"identifier":"B"}}}]}}},"qti-modal-feedback":{"_":"Ω","_attributes":{"identifier":"FEEDBACK","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus identifier="x&amp;y" title="&amp;QQ&amp;&lt;" adaptive="false" time-dependent="false"><qti-response-declaration identifier="A" cardinality="single" base-type="directedPair"><qti-correct-response><qti-value>0</qti-value><qti-value>1</qti-value><qti-value>0.3</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality=""><qti-default-value><qti-value>&nbsp;<!-- note --></qti-value></qti-default-value></qti-outcome-declaration><qti-catalog-info><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><![CDATA[]]><!-- note --></span></qti-html-content></qti-card></qti-catalog><qti-catalog id=""><qti-card><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><![CDATA[]]>&#233;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">a &amp; b</style><p xmlns=""></p><qti-order-interaction><qti-prompt>a&eacute;</qti-prompt><qti-simple-choice>&#x1D465;&amp;é<![CDATA[]]></qti-simple-choice><qti-simple-choice identifier="CORRECT" data-catalog-idref="c3"/></qti-order-interaction><qti-portable-custom-interaction custom-interaction-type-identifier="" response-identifier="RESPONSE2"/><qti-modal-feedback outcome-identifier="" show-hide="show">&eacute;é </qti-modal-feedback><qti-custom-operator class="com.example.Other" definition="http://abc.lambda-url.us-east-1.on.aws/"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><qti-response-condition><qti-response-if><qti-match><qti-variable/></qti-match></qti-response-if><qti-response-else><qti-set-outcome-value identifier=""><qti-base-value base-type="identifier">\t  &quot;&#233;</qti-base-value></qti-set-outcome-value><qti-set-outcome-value><qti-variable identifier="B"/></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing><qti-modal-feedback identifier="FEEDBACK" show-hide="hide">&Omega;</qti-modal-feedback></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-stimulus identifier="x&amp;y" title="&amp;QQ&amp;&lt;" adaptive="false" time-dependent="false"><qti-response-declaration identifier="A" cardinality="single" base-type="directedPair"><qti-correct-response><qti-value>0</qti-value><qti-value>1</qti-value><qti-value>0.3</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality=""><qti-default-value><qti-value>&nbsp;<!-- note --></qti-value></qti-default-value></qti-outcome-declaration><qti-catalog-info><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><![CDATA[]]><!-- note --></span></qti-html-content></qti-card></qti-catalog><qti-catalog id=""><qti-card><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><![CDATA[]]>&#233;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">a &amp; b</style><p xmlns=""></p><qti-order-interaction><qti-prompt>a&eacute;</qti-prompt><qti-simple-choice>&#x1D465;&amp;é<![CDATA[]]></qti-simple-choice><qti-simple-choice identifier="CORRECT" data-catalog-idref="c3"/></qti-order-interaction><qti-portable-custom-interaction custom-interaction-type-identifier="" response-identifier="RESPONSE2"/><qti-modal-feedback outcome-identifier="" show-hide="show">&eacute;é </qti-modal-feedback><qti-custom-operator class="com.example.Other" definition="http://abc.lambda-url.us-east-1.on.aws/"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><qti-response-condition><qti-response-if><qti-match><qti-variable/></qti-match></qti-response-if><qti-response-else><qti-set-outcome-value identifier=""><qti-base-value base-type="identifier">\t  &quot;&#233;</qti-base-value></qti-set-outcome-value><qti-set-outcome-value><qti-variable identifier="B"/></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing><qti-modal-feedback identifier="FEEDBACK" show-hide="hide">&Omega;</qti-modal-feedback></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"RESPONSE","cardinality":"record","base-type":"point"},"qti-correct-response":{"qti-value":["0.3","10","-1"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE","step":"0.1","lower-bound":"1"}}}}}',
      contentRefusal:
        'Slider validation failed: Slider interaction "RESPONSE": Correct response values must align with step grid. Lower bound: 1, Step: 0.1, Correct responses: [0.3, 10, -1]',
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="record" base-type="point"><qti-correct-response><qti-value>0.3</qti-value><qti-value>10</qti-value><qti-value>-1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="RESPONSE" step="0.1" lower-bound="1"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"","type":"slider","responseDeclarations":[{"identifier":"RESPONSE","cardinality":"record","baseType":"point","correctResponse":{"value":["0.3","10","-1"]}}],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="record" base-type="point"><qti-correct-response><qti-value>0.3</qti-value><qti-value>10</qti-value><qti-value>-1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="RESPONSE" step="0.1" lower-bound="1"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: XML Parse error: Only one root element is allowed",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="𝑥a\t" time-dependent="false"><qti-response-declaration identifier="B"><qti-correct-response><qti-value><b>World</b>é\né  </qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="B" cardinality="multiple" base-type="point"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-item-body><style xmlns="">.options > * { color: red }</style><qti-slider-interaction response-identifier="RESPONSE" step=""/><qti-upload-interaction><qti-prompt data-catalog-idref="c1"><!-- note -->&#x1D465;</qti-prompt><qti-simple-choice data-catalog-idref="c1"><!-- note -->&quot;<?keep me?><!-- note --></qti-simple-choice></qti-upload-interaction></qti-item-body><qti-feedback-block identifier="INCORRECT" show-hide="show"/></qti-assessment-item><extra/>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","title":"\\"","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"","cardinality":"single","base-type":"directedPair"},"qti-correct-response":{"qti-value":"10"}},"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"","href":"s1.xml"}},{"_attributes":{"identifier":"s2","href":"s1.xml"}}],"qti-catalog-info":"","qti-item-body":{"style":{"_attributes":{"xmlns":""}},"p":{"_":"𝑥\\né","_attributes":{"xmlns":""}},"qti-feedback-block":{"_attributes":{"outcome-identifier":"INCORRECT","identifier":"FEEDBACK","show-hide":"show"}},"qti-modal-feedback":">"}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" title="&quot;" adaptive="true" time-dependent="false"><qti-response-declaration identifier="" cardinality="single" base-type="directedPair"><qti-correct-response><qti-value>10</qti-value></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-catalog-info/><qti-item-body><style xmlns=""></style><p xmlns="">&#x1D465;\né</p><qti-feedback-block outcome-identifier="INCORRECT" identifier="FEEDBACK" show-hide="show"/><qti-modal-feedback>&gt;</qti-modal-feedback></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-item xmlns="http://example.com/other" title="&quot;" adaptive="true" time-dependent="false"><qti-response-declaration identifier="" cardinality="single" base-type="directedPair"><qti-correct-response><qti-value>10</qti-value></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-catalog-info/><qti-item-body><style xmlns=""></style><p xmlns="">&#x1D465;\né</p><qti-feedback-block outcome-identifier="INCORRECT" identifier="FEEDBACK" show-hide="show"/><qti-modal-feedback>&gt;</qti-modal-feedback></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"FEEDBACK","cardinality":"multiple"},"q:qti-correct-response":{"q:qti-value":["10","10"]}},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"step":"1","upper-bound":"5"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as multiple",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="FEEDBACK" cardinality="multiple"><q:qti-correct-response><q:qti-value>10</q:qti-value><q:qti-value>10</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction step="1" upper-bound="5"/></q:qti-item-body></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[{"identifier":"FEEDBACK","cardinality":"multiple","baseType":"","correctResponse":{"value":["10","10"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="FEEDBACK" cardinality="multiple"><q:qti-correct-response><q:qti-value>10</q:qti-value><q:qti-value>10</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction step="1" upper-bound="5"/></q:qti-item-body></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"item-1","title":"<\\"𝑥","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"base-type":"bogus"},"qti-correct-response":{"qti-value":["0","","5"]}},"qti-assessment-stimulus-ref":[{"_attributes":{"href":"s1.xml"}},{"_attributes":{"href":"s1.xml"}}],"qti-catalog-info":{"qti-catalog":{"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"Zed","_attributes":{"data-catalog-idref":"c4"}}}}}},"qti-item-body":{"p":[{"_":"éé","_attributes":{"xmlns":""}},{"_":"é","_attributes":{"xmlns":""}}],"qti-slider-interaction":{"_attributes":{"step":"0","lower-bound":"0"}}},"qti-feedback-inline":{"_attributes":{"identifier":"A"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="item-1" title="&lt;&quot;𝑥" time-dependent="false"><qti-response-declaration base-type="bogus"><qti-correct-response><qti-value>0</qti-value><qti-value/><qti-value>5</qti-value></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-assessment-stimulus-ref href="s1.xml"/><qti-catalog-info><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">Zed</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">&#233;&eacute;</p><p xmlns="">  &eacute;</p><qti-slider-interaction step="0" lower-bound="0"/></qti-item-body><qti-feedback-inline identifier="A"><?keep me?></qti-feedback-inline></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item identifier="item-1" title="&lt;&quot;𝑥" time-dependent="false"><qti-response-declaration base-type="bogus"><qti-correct-response><qti-value>0</qti-value><qti-value/><qti-value>5</qti-value></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-assessment-stimulus-ref href="s1.xml"/><qti-catalog-info><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">Zed</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">&#233;&eacute;</p><p xmlns="">  &eacute;</p><qti-slider-interaction step="0" lower-bound="0"/></qti-item-body><qti-feedback-inline identifier="A"><?keep me?></qti-feedback-inline></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"item-1","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"x y","cardinality":"bogus","base-type":"identifier"},"qti-correct-response":{"qti-value":["0","0.3"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"","lower-bound":"0","upper-bound":"abc"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="item-1" adaptive="false" time-dependent="false"><qti-response-declaration identifier="x y" cardinality="bogus" base-type="identifier"><qti-correct-response><qti-value>0</qti-value><qti-value>0.3</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="" lower-bound="0" upper-bound="abc"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-item xmlns="http://example.com/other" identifier="item-1" adaptive="false" time-dependent="false"><qti-response-declaration identifier="x y" cardinality="bogus" base-type="identifier"><qti-correct-response><qti-value>0</qti-value><qti-value>0.3</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="" lower-bound="0" upper-bound="abc"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The prefix 'z' of element 'z:p' is not declared",
        status: 400,
      },
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="&lt;é&lt;" time-dependent="false"><z:p/><q:qti-response-declaration identifier="RESPONSE2" cardinality="multiple" base-type="directedPair"><q:qti-correct-response><q:qti-value>&Omega;&#233;&quot;<?keep me?>Zed\t  </q:qti-value><q:qti-value>é<b>World</b>  &#233;&quot;&#x1D465;</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="RESPONSE2" cardinality="bogus" base-type="directedPair"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-outcome-declaration identifier="" cardinality="bogus"/><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-item-body><p xmlns="">&eacute;\t&lt;</p><p xmlns="">&lt;</p><q:qti-feedback-block identifier="A" show-hide="show">&Omega;&nbsp;</q:qti-feedback-block><qti-custom-operator/></q:qti-item-body><q:qti-feedback-inline outcome-identifier="FEEDBACK" identifier="SCORE"/></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","title":"a<Q"},"q:qti-response-declaration":{"_attributes":{"identifier":"x y","cardinality":"ordered","base-type":"directedPair"},"q:qti-correct-response":{"q:qti-value":["abc","10","0.1"]}},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"response-identifier":"FEEDBACK","step":"0"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="a&lt;Q"><q:qti-response-declaration identifier="x y" cardinality="ordered" base-type="directedPair"><q:qti-correct-response><q:qti-value>abc</q:qti-value><q:qti-value>10</q:qti-value><q:qti-value>0.1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="FEEDBACK" step="0"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"a<Q","type":"slider","responseDeclarations":[{"identifier":"x y","cardinality":"ordered","baseType":"directedPair","correctResponse":{"value":["abc","10","0.1"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="a&lt;Q"><q:qti-response-declaration identifier="x y" cardinality="ordered" base-type="directedPair"><q:qti-correct-response><q:qti-value>abc</q:qti-value><q:qti-value>10</q:qti-value><q:qti-value>0.1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="FEEDBACK" step="0"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"","title":" éQ& Q","adaptive":"true","time-dependent":"false"},"q:qti-outcome-declaration":{"_attributes":{"identifier":"B","cardinality":"bogus","base-type":"identifier"},"q:qti-default-value":{"q:qti-value":"Zed"}},"q:qti-assessment-stimulus-ref":[{"_attributes":{"href":"s1.xml"}},{"_attributes":{"href":"s1.xml"}}],"q:qti-catalog-info":{"q:qti-catalog":{"_attributes":{"id":""},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}}},"q:qti-item-body":{"style":{"_":"a & b","_attributes":{"xmlns":""}},"p":[{"_":"é","_attributes":{"xmlns":""}},{"_attributes":{"xmlns":""}}],"q:qti-portable-custom-interaction":"","q:qti-text-entry-interaction":"","q:qti-modal-feedback":{"_":"<","_attributes":{"outcome-identifier":"FEEDBACK","identifier":"x y"}}},"q:qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"},"q:qti-response-condition":{"q:qti-response-if":{"q:qti-match":{"q:qti-variable":{"_attributes":{"identifier":"FEEDBACK"}}}},"q:qti-response-else":{"q:qti-set-outcome-value":[{"_attributes":{"identifier":"INCORRECT"},"q:qti-base-value":{"_attributes":{"base-type":"float"}}},{"q:qti-variable":""}]}}},"q:qti-modal-feedback":{"_":">x < y & z","_attributes":{"outcome-identifier":"RESPONSE","identifier":"RESPONSE2","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title=" éQ&amp;\tQ" adaptive="true" time-dependent="false"><q:qti-outcome-declaration identifier="B" cardinality="bogus" base-type="identifier"><q:qti-default-value><q:qti-value>  Zed</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-catalog-info><q:qti-catalog id=""><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">  </span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns="">a &amp; b</style><p xmlns=""> &#233;</p><p xmlns=""><?keep me?></p><q:qti-portable-custom-interaction/><q:qti-text-entry-interaction/><q:qti-modal-feedback outcome-identifier="FEEDBACK" identifier="x y">&lt;\n  <!-- note --></q:qti-modal-feedback></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="FEEDBACK"/></q:qti-match></q:qti-response-if><q:qti-response-else><q:qti-set-outcome-value identifier="INCORRECT"><q:qti-base-value base-type="float"/></q:qti-set-outcome-value><q:qti-set-outcome-value><q:qti-variable/></q:qti-set-outcome-value></q:qti-response-else></q:qti-response-condition></q:qti-response-processing><q:qti-modal-feedback outcome-identifier="RESPONSE" identifier="RESPONSE2" show-hide="hide">&gt;<![CDATA[x < y & z]]></q:qti-modal-feedback></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":" éQ& Q","type":"text-entry","responseDeclarations":[],"outcomeDeclarations":[{"identifier":"B","cardinality":"bogus","baseType":"identifier"}],"responseProcessing":{"templateType":"map_response","outcomeIdentifier":"INCORRECT","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"FEEDBACK"}}',
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title=" éQ&amp;\tQ" adaptive="true" time-dependent="false"><q:qti-outcome-declaration identifier="B" cardinality="bogus" base-type="identifier"><q:qti-default-value><q:qti-value>  Zed</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-catalog-info><q:qti-catalog id=""><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">  </span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns="">a &amp; b</style><p xmlns=""> &#233;</p><p xmlns=""><?keep me?></p><q:qti-portable-custom-interaction/><q:qti-text-entry-interaction/><q:qti-modal-feedback outcome-identifier="FEEDBACK" identifier="x y">&lt;\n  <!-- note --></q:qti-modal-feedback></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="FEEDBACK"/></q:qti-match></q:qti-response-if><q:qti-response-else><q:qti-set-outcome-value identifier="INCORRECT"><q:qti-base-value base-type="float"/></q:qti-set-outcome-value><q:qti-set-outcome-value><q:qti-variable/></q:qti-set-outcome-value></q:qti-response-else></q:qti-response-condition></q:qti-response-processing><q:qti-modal-feedback outcome-identifier="RESPONSE" identifier="RESPONSE2" show-hide="hide">&gt;<![CDATA[x < y & z]]></q:qti-modal-feedback></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://example.com/other","title":" éa","adaptive":"false","time-dependent":"false"},"qti-outcome-declaration":[{"_attributes":{"identifier":"A","cardinality":"record","base-type":"directedPair"}},{"_attributes":{"identifier":"FEEDBACK","base-type":"bogus"}}],"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s1","href":"s1.xml"}},{"_attributes":{"identifier":"s1","href":"s1.xml"}}],"qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"p":{"_":"&é","_attributes":{"xmlns":""}},"qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE2","step":"","lower-bound":"2.5","upper-bound":"0.3"}},"qti-feedback-block":{"_":"\\"x < y & zé","_attributes":{"outcome-identifier":"RESPONSE","show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.FRQGraderScore"}}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.FRQGraderScore" requires a "definition" attribute with a valid URL',
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus xmlns="http://example.com/other" title="\téa" adaptive="false" time-dependent="false"><qti-outcome-declaration identifier="A" cardinality="record" base-type="directedPair"/><qti-outcome-declaration identifier="FEEDBACK" base-type="bogus"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-item-body><style xmlns="">p{}</style><p xmlns="">&amp;&#233;</p><qti-slider-interaction response-identifier="RESPONSE2" step="" lower-bound="2.5" upper-bound="0.3"/><qti-feedback-block outcome-identifier="RESPONSE" show-hide="hide">&nbsp;&quot;<![CDATA[x < y & z]]>&eacute;</qti-feedback-block><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore"/></qti-item-body></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-stimulus xmlns="http://example.com/other" title="\téa" adaptive="false" time-dependent="false"><qti-outcome-declaration identifier="A" cardinality="record" base-type="directedPair"/><qti-outcome-declaration identifier="FEEDBACK" base-type="bogus"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-item-body><style xmlns="">p{}</style><p xmlns="">&amp;&#233;</p><qti-slider-interaction response-identifier="RESPONSE2" step="" lower-bound="2.5" upper-bound="0.3"/><qti-feedback-block outcome-identifier="RESPONSE" show-hide="hide">&nbsp;&quot;<![CDATA[x < y & z]]>&eacute;</qti-feedback-block><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore"/></qti-item-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","title":"a\\"a𝑥","time-dependent":"false"},"q:qti-outcome-declaration":[{"_attributes":{"cardinality":"bogus","base-type":"string"}},{"_attributes":{"identifier":"INCORRECT","cardinality":"ordered","base-type":"bogus"},"q:qti-default-value":{"q:qti-value":"aé"}}],"q:qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s2","href":"s1.xml"}},{"_attributes":{"identifier":"","href":"s1.xml"}}],"q:qti-item-body":{"p":[{"_":"&é","_attributes":{"xmlns":""}},{"_attributes":{"xmlns":""}}],"q:qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.FRQGraderScore","definition":"https://my-store.inceptstore.com/x"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/outcomeDeclarations/1/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2"],
      text: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="a&quot;a𝑥" time-dependent="false"><q:qti-outcome-declaration cardinality="bogus" base-type="string"/><q:qti-outcome-declaration identifier="INCORRECT" cardinality="ordered" base-type="bogus"><q:qti-default-value><q:qti-value>a&#233;<![CDATA[]]></q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-item-body><p xmlns="">\n&amp;&#233;</p><p xmlns="">    <![CDATA[]]></p><q:qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="https://my-store.inceptstore.com/x"/></q:qti-item-body></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[{"identifier":"","cardinality":"bogus","baseType":"string"},{"identifier":"INCORRECT","cardinality":"ordered","baseType":"bogus"}]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="a&quot;a𝑥" time-dependent="false"><q:qti-outcome-declaration cardinality="bogus" base-type="string"/><q:qti-outcome-declaration identifier="INCORRECT" cardinality="ordered" base-type="bogus"><q:qti-default-value><q:qti-value>a&#233;<![CDATA[]]></q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-item-body><p xmlns="">\n&amp;&#233;</p><p xmlns="">    <![CDATA[]]></p><q:qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="https://my-store.inceptstore.com/x"/></q:qti-item-body></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"item-1","title":"𝑥\\"𝑥&\\"<","adaptive":"false"},"qti-response-declaration":{"_attributes":{"identifier":"B","base-type":"string"},"qti-correct-response":{"qti-value":["-1","0.1","0.3"]}},"qti-item-body":{"p":{"_":"<","_attributes":{"xmlns":""}},"qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":""}},"qti-feedback-inline":[{"_attributes":{"outcome-identifier":"INCORRECT","identifier":"CORRECT","show-hide":"hide"}},{"_":"&","_attributes":{"outcome-identifier":"RESPONSE2","identifier":"SCORE"}}],"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore","definition":"https://alphatest.alpha.school/x"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="𝑥&quot;𝑥&amp;&quot;&lt;" adaptive="false"><qti-response-declaration identifier="B" base-type="string"><qti-correct-response><qti-value>-1</qti-value><qti-value>0.1</qti-value><qti-value>0.3</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><p xmlns="">&lt;</p><qti-portable-custom-interaction custom-interaction-type-identifier=""/><qti-feedback-inline outcome-identifier="INCORRECT" identifier="CORRECT" show-hide="hide"> &nbsp;\t</qti-feedback-inline><qti-feedback-inline outcome-identifier="RESPONSE2" identifier="SCORE">  &amp;</qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://alphatest.alpha.school/x"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"𝑥\\"𝑥&\\"<","type":"portable-custom","responseDeclarations":[{"identifier":"B","cardinality":"single","baseType":"string","correctResponse":{"value":["-1","0.1","0.3"]}}],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="𝑥&quot;𝑥&amp;&quot;&lt;" adaptive="false"><qti-response-declaration identifier="B" base-type="string"><qti-correct-response><qti-value>-1</qti-value><qti-value>0.1</qti-value><qti-value>0.3</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><p xmlns="">&lt;</p><qti-portable-custom-interaction custom-interaction-type-identifier=""/><qti-feedback-inline outcome-identifier="INCORRECT" identifier="CORRECT" show-hide="hide"> &nbsp;\t</qti-feedback-inline><qti-feedback-inline outcome-identifier="RESPONSE2" identifier="SCORE">  &amp;</qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://alphatest.alpha.school/x"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"identifier":"","title":" &\\"&","time-dependent":"false"},"qti-response-declaration":{"qti-correct-response":""},"qti-outcome-declaration":{"_attributes":{"cardinality":"single","base-type":"directedPair"},"qti-default-value":{"qti-value":"é"}},"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s1","href":"s1.xml"}},{"_attributes":{"href":"s1.xml"}}],"qti-catalog-info":{"qti-catalog":{"_attributes":{"id":"c1"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"𝑥é","_attributes":{"data-catalog-idref":"c4"}}}}}},"qti-item-body":{"style":{"_":"a & b","_attributes":{"xmlns":""}},"p":[{"_":"\\"","_attributes":{"xmlns":""}},{"_":"<éé&","_attributes":{"xmlns":""}}],"qti-feedback-block":{"_attributes":{"outcome-identifier":"FEEDBACK","identifier":"B"}},"qti-custom-operator":""},"qti-response-processing":{"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":{"_attributes":{"identifier":"SCORE"}}},"qti-set-outcome-value":{"_attributes":{"identifier":"RESPONSE"},"qti-base-value":{"_":"Zed","_attributes":{"base-type":"float"}}}}}},"qti-feedback-inline":{"_attributes":{"outcome-identifier":"SCORE","identifier":"","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus identifier="" title=" &amp;&quot;&amp;" time-dependent="false"><qti-response-declaration><qti-correct-response/></qti-response-declaration><qti-outcome-declaration cardinality="single" base-type="directedPair"><qti-default-value><qti-value>&eacute;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-assessment-stimulus-ref href="s1.xml"/><qti-catalog-info><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&#x1D465;&eacute;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">a &amp; b</style><p xmlns="">&quot;</p><p xmlns="">&lt;&eacute;é&amp;</p><qti-feedback-block outcome-identifier="FEEDBACK" identifier="B"><!-- note --></qti-feedback-block><qti-custom-operator/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="SCORE"/></qti-match><qti-set-outcome-value identifier="RESPONSE"><qti-base-value base-type="float"> Zed<![CDATA[]]></qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing><qti-feedback-inline outcome-identifier="SCORE" identifier="" show-hide="hide"><![CDATA[]]>&nbsp;</qti-feedback-inline></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-stimulus identifier="" title=" &amp;&quot;&amp;" time-dependent="false"><qti-response-declaration><qti-correct-response/></qti-response-declaration><qti-outcome-declaration cardinality="single" base-type="directedPair"><qti-default-value><qti-value>&eacute;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-assessment-stimulus-ref href="s1.xml"/><qti-catalog-info><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&#x1D465;&eacute;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">a &amp; b</style><p xmlns="">&quot;</p><p xmlns="">&lt;&eacute;é&amp;</p><qti-feedback-block outcome-identifier="FEEDBACK" identifier="B"><!-- note --></qti-feedback-block><qti-custom-operator/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="SCORE"/></qti-match><qti-set-outcome-value identifier="RESPONSE"><qti-base-value base-type="float"> Zed<![CDATA[]]></qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing><qti-feedback-inline outcome-identifier="SCORE" identifier="" show-hide="hide"><![CDATA[]]>&nbsp;</qti-feedback-inline></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"x&y","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"","cardinality":"single","base-type":"string"},"q:qti-correct-response":{"q:qti-value":">"}},{"_attributes":{"identifier":"FEEDBACK","cardinality":"multiple","base-type":"float"},"q:qti-correct-response":{"q:qti-value":"é"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}}],"q:qti-assessment-stimulus-ref":{"_attributes":{"identifier":""}},"q:qti-catalog-info":"","q:qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"q:qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":"geogebra","response-identifier":"CORRECT"}},"q:qti-modal-feedback":{"_":"é𝑥 &","_attributes":{"outcome-identifier":"A","identifier":"CORRECT","show-hide":"hide"}},"q:qti-feedback-block":{"_":"\\"𝑥","_attributes":{"outcome-identifier":"x y","identifier":"","show-hide":"show"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" time-dependent="false"><q:qti-response-declaration identifier="" cardinality="single" base-type="string"><q:qti-correct-response><q:qti-value><?keep me?>&gt;<!-- note --></q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="FEEDBACK" cardinality="multiple" base-type="float"><q:qti-correct-response><q:qti-value> é&nbsp;<![CDATA[]]>  </q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier=""/><q:qti-catalog-info/><q:qti-item-body><style xmlns="">p{}</style><q:qti-portable-custom-interaction custom-interaction-type-identifier="geogebra" response-identifier="CORRECT"/><q:qti-modal-feedback outcome-identifier="A" identifier="CORRECT" show-hide="hide">&#233;&#x1D465;&nbsp;&amp;</q:qti-modal-feedback><q:qti-feedback-block outcome-identifier="x y" identifier="" show-hide="show"><![CDATA[]]>&quot;<?keep me?>&#x1D465;</q:qti-feedback-block></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"","type":"portable-custom","customInteractionTypeIdentifier":"geogebra","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"string","correctResponse":{"value":[">"]}},{"identifier":"FEEDBACK","cardinality":"multiple","baseType":"float","correctResponse":{"value":[" é   "]}}],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" time-dependent="false"><q:qti-response-declaration identifier="" cardinality="single" base-type="string"><q:qti-correct-response><q:qti-value><?keep me?>&gt;<!-- note --></q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="FEEDBACK" cardinality="multiple" base-type="float"><q:qti-correct-response><q:qti-value> é&nbsp;<![CDATA[]]>  </q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier=""/><q:qti-catalog-info/><q:qti-item-body><style xmlns="">p{}</style><q:qti-portable-custom-interaction custom-interaction-type-identifier="geogebra" response-identifier="CORRECT"/><q:qti-modal-feedback outcome-identifier="A" identifier="CORRECT" show-hide="hide">&#233;&#x1D465;&nbsp;&amp;</q:qti-modal-feedback><q:qti-feedback-block outcome-identifier="x y" identifier="" show-hide="show"><![CDATA[]]>&quot;<?keep me?>&#x1D465;</q:qti-feedback-block></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: Expected closing tag </p> but found </qti-response-declaration>",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus identifier="item-1" title="&quot;aQ" time-dependent="false"><qti-response-declaration identifier="B" cardinality="multiple" base-type="bogus"><qti-correct-response/><p></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="INCORRECT" lower-bound="2.5"/></qti-item-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"item-1","adaptive":"true","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"RESPONSE","base-type":"identifier"},"qti-correct-response":{"qti-value":"x < y & zé"}},{"_attributes":{"identifier":"CORRECT","cardinality":"","base-type":""},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}}],"qti-outcome-declaration":[{"_attributes":{"identifier":"A","cardinality":"single","base-type":""}},{"_attributes":{"identifier":"x y","base-type":"bogus"},"qti-default-value":{"qti-value":""}}],"qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"p":[{"_":"é𝑥","_attributes":{"xmlns":""}},{"_":"𝑥","_attributes":{"xmlns":""}}],"qti-feedback-inline":{"_attributes":{"outcome-identifier":"CORRECT","identifier":"","show-hide":"show"}},"qti-modal-feedback":{"_attributes":{"identifier":"B","show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.AsyncScore","definition":"not a url"}}},"qti-response-processing":{"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":{"_attributes":{"identifier":""}}},"qti-set-outcome-value":{"qti-variable":{"_attributes":{"identifier":"RESPONSE"}}}}}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.AsyncScore" has an invalid definition URL: "not a url"',
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="item-1" adaptive="true" time-dependent="false"><qti-response-declaration identifier="RESPONSE" base-type="identifier"><qti-correct-response><qti-value>&nbsp;   <![CDATA[x < y & z]]>&#233;</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="CORRECT" cardinality="" base-type=""><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="A" cardinality="single" base-type=""/><qti-outcome-declaration identifier="x y" base-type="bogus"><qti-default-value><qti-value><!-- note --></qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><style xmlns="">p{}</style><p xmlns="">é&#x1D465;</p><p xmlns=""><?keep me?>&#x1D465;</p><qti-feedback-inline outcome-identifier="CORRECT" identifier="" show-hide="show"/><qti-modal-feedback identifier="B" show-hide="hide"><?keep me?></qti-modal-feedback><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="not a url"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier=""/></qti-match><qti-set-outcome-value><qti-variable identifier="RESPONSE"/></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://example.com/other" identifier="item-1" adaptive="true" time-dependent="false"><qti-response-declaration identifier="RESPONSE" base-type="identifier"><qti-correct-response><qti-value>&nbsp;   <![CDATA[x < y & z]]>&#233;</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="CORRECT" cardinality="" base-type=""><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="A" cardinality="single" base-type=""/><qti-outcome-declaration identifier="x y" base-type="bogus"><qti-default-value><qti-value><!-- note --></qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><style xmlns="">p{}</style><p xmlns="">é&#x1D465;</p><p xmlns=""><?keep me?>&#x1D465;</p><qti-feedback-inline outcome-identifier="CORRECT" identifier="" show-hide="show"/><qti-modal-feedback identifier="B" show-hide="hide"><?keep me?></qti-modal-feedback><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="not a url"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier=""/></qti-match><qti-set-outcome-value><qti-variable identifier="RESPONSE"/></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","title":"éQa","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"cardinality":"ordered"},"qti-correct-response":"","qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"","cardinality":"record","base-type":"float"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"RESPONSE2","base-type":""},"qti-correct-response":""}],"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"","href":"s1.xml"}},"qti-item-body":{"p":[{"_":"a","_attributes":{"xmlns":""}},{"_":"<","_attributes":{"xmlns":""}}]},"qti-response-processing":"","qti-modal-feedback":{"_attributes":{"show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters (2 times)",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as ordered",
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/2/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="éQa" time-dependent="false"><qti-response-declaration cardinality="ordered"><qti-correct-response/><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="" cardinality="record" base-type="float"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE2" base-type=""><qti-correct-response/></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-item-body><p xmlns="">a</p><p xmlns="">&lt;\n</p></qti-item-body><qti-response-processing/><qti-modal-feedback show-hide="hide"/></qti-assessment-item>',
      written:
        '{"identifier":"","title":"éQa","type":"unknown","responseDeclarations":[{"identifier":"","cardinality":"ordered","baseType":"","correctResponse":{"value":[]}},{"identifier":"","cardinality":"record","baseType":"float","correctResponse":{"value":[]}},{"identifier":"RESPONSE2","cardinality":"single","baseType":"","correctResponse":{"value":[]}}],"outcomeDeclarations":[],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="éQa" time-dependent="false"><qti-response-declaration cardinality="ordered"><qti-correct-response/><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="" cardinality="record" base-type="float"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE2" base-type=""><qti-correct-response/></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-item-body><p xmlns="">a</p><p xmlns="">&lt;\n</p></qti-item-body><qti-response-processing/><qti-modal-feedback show-hide="hide"/></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"item-1","adaptive":"false","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"INCORRECT","base-type":"directedPair"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"B","cardinality":"multiple","base-type":"float"},"qti-correct-response":""}],"qti-outcome-declaration":[{"_attributes":{"identifier":"B","cardinality":"bogus"},"qti-default-value":{"qti-value":"&éa"}},{"_attributes":{"cardinality":"ordered","base-type":"identifier"}}],"qti-catalog-info":{"qti-catalog":[{"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c1"},"qti-card":{"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c4"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"𝑥&","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"p":[{"_":"éé𝑥","_attributes":{"xmlns":""}},{"_attributes":{"xmlns":""}}],"qti-text-entry-interaction":{"_attributes":{"response-identifier":"x y"},"qti-prompt":""},"qti-modal-feedback":[{"_":"x < y & z","_attributes":{"outcome-identifier":"RESPONSE","identifier":"INCORRECT","show-hide":"show"}},{"_":"&𝑥<","_attributes":{"outcome-identifier":"x y","show-hide":"hide"}}]},"qti-feedback-block":{"_":"&Ω><","_attributes":{"outcome-identifier":"B","identifier":"CORRECT","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/1/identifier",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" adaptive="false" time-dependent="false"><qti-response-declaration identifier="INCORRECT" base-type="directedPair"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="B" cardinality="multiple" base-type="float"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration identifier="B" cardinality="bogus"><qti-default-value><qti-value><!-- note -->&amp;&eacute;a</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration cardinality="ordered" base-type="identifier"/><qti-catalog-info><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">  </span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card><qti-html-content><span data-catalog-idref="c4">\n</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c4"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><?keep me?>&#x1D465;&amp;<!-- note --></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&eacute;&eacute;𝑥</p><p xmlns=""><!-- note --></p><qti-text-entry-interaction response-identifier="x y"><qti-prompt/></qti-text-entry-interaction><qti-modal-feedback outcome-identifier="RESPONSE" identifier="INCORRECT" show-hide="show"><![CDATA[x < y & z]]><?keep me?></qti-modal-feedback><qti-modal-feedback outcome-identifier="x y" show-hide="hide">&amp;&#x1D465;&lt;<![CDATA[]]></qti-modal-feedback></qti-item-body><qti-feedback-block outcome-identifier="B" identifier="CORRECT" show-hide="hide">&amp;&Omega;&gt;&lt;</qti-feedback-block></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"text-entry","responseDeclarations":[{"identifier":"INCORRECT","cardinality":"single","baseType":"directedPair","correctResponse":{"value":[]}},{"identifier":"B","cardinality":"multiple","baseType":"float","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"B","cardinality":"bogus","baseType":""},{"identifier":"","cardinality":"ordered","baseType":"identifier"}]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" adaptive="false" time-dependent="false"><qti-response-declaration identifier="INCORRECT" base-type="directedPair"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="B" cardinality="multiple" base-type="float"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration identifier="B" cardinality="bogus"><qti-default-value><qti-value><!-- note -->&amp;&eacute;a</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration cardinality="ordered" base-type="identifier"/><qti-catalog-info><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">  </span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card><qti-html-content><span data-catalog-idref="c4">\n</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c4"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><?keep me?>&#x1D465;&amp;<!-- note --></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&eacute;&eacute;𝑥</p><p xmlns=""><!-- note --></p><qti-text-entry-interaction response-identifier="x y"><qti-prompt/></qti-text-entry-interaction><qti-modal-feedback outcome-identifier="RESPONSE" identifier="INCORRECT" show-hide="show"><![CDATA[x < y & z]]><?keep me?></qti-modal-feedback><qti-modal-feedback outcome-identifier="x y" show-hide="hide">&amp;&#x1D465;&lt;<![CDATA[]]></qti-modal-feedback></qti-item-body><qti-feedback-block outcome-identifier="B" identifier="CORRECT" show-hide="hide">&amp;&Omega;&gt;&lt;</qti-feedback-block></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"item-1","title":"&\\"Q<𝑥Q","adaptive":"false"},"qti-response-declaration":{"_attributes":{"identifier":"SCORE","cardinality":"multiple"},"qti-correct-response":{"qti-value":"0"}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"SCORE","step":"1","lower-bound":"","upper-bound":"-1"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="item-1" title="&amp;&quot;Q&lt;𝑥Q" adaptive="false"><qti-response-declaration identifier="SCORE" cardinality="multiple"><qti-correct-response><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="SCORE" step="1" lower-bound="" upper-bound="-1"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-item xmlns="http://example.com/other" identifier="item-1" title="&amp;&quot;Q&lt;𝑥Q" adaptive="false"><qti-response-declaration identifier="SCORE" cardinality="multiple"><qti-correct-response><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="SCORE" step="1" lower-bound="" upper-bound="-1"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"identifier":"","title":" ","adaptive":"true","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"SCORE","cardinality":"single","base-type":"identifier"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"cardinality":"multiple","base-type":""},"qti-correct-response":""}],"qti-outcome-declaration":[{"_attributes":{"identifier":"FEEDBACK","cardinality":"","base-type":"point"},"qti-default-value":{"qti-value":"x < y & zZedé"}},{"_attributes":{"identifier":"RESPONSE2","base-type":"directedPair"}}],"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s2","href":"s1.xml"}},{"_attributes":{"identifier":"s1","href":"s1.xml"}}],"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c2"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c1"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"p":[{"_":"éΩé","_attributes":{"xmlns":""}},{"_":"éΩ","_attributes":{"xmlns":""}}],"qti-hotspot-interaction":{"_attributes":{"response-identifier":"RESPONSE2"},"qti-prompt":{"_attributes":{"data-catalog-idref":"c1"}},"qti-simple-choice":[{"_attributes":{"identifier":"x y","data-catalog-idref":"c1"}},{"_":"<","_attributes":{"data-catalog-idref":"c1"}}]},"qti-gap-match-interaction":{"_attributes":{"response-identifier":"SCORE"},"qti-prompt":{"_attributes":{"data-catalog-idref":"c2"}},"qti-simple-choice":[{"_":"\\"\\nZed","_attributes":{"identifier":"INCORRECT"}},{"_":"<é","_attributes":{"identifier":"x y"}}]},"qti-modal-feedback":{"_attributes":{"outcome-identifier":"A","identifier":"SCORE"}}},"qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"},"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":""},"qti-set-outcome-value":{"_attributes":{"identifier":"INCORRECT"},"qti-base-value":{"_":"a","_attributes":{"base-type":"identifier"}}}}}},"qti-feedback-inline":{"_":"x < y & z\\né","_attributes":{"outcome-identifier":"B","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus identifier="" title=" " adaptive="true" time-dependent="false"><qti-response-declaration identifier="SCORE" cardinality="single" base-type="identifier"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration cardinality="multiple" base-type=""><qti-correct-response/></qti-response-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality="" base-type="point"><qti-default-value><qti-value><![CDATA[x < y & z]]><?keep me?>Zed&eacute;</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="RESPONSE2" base-type="directedPair"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog id="c2"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">\t</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">  <?keep me?></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">&#233;&Omega;&#233;</p><p xmlns="">&#233;&Omega;\t<![CDATA[]]></p><qti-hotspot-interaction response-identifier="RESPONSE2"><qti-prompt data-catalog-idref="c1"><?keep me?>&nbsp;</qti-prompt><qti-simple-choice identifier="x y" data-catalog-idref="c1"/><qti-simple-choice data-catalog-idref="c1">&lt;</qti-simple-choice></qti-hotspot-interaction><qti-gap-match-interaction response-identifier="SCORE"><qti-prompt data-catalog-idref="c2"/><qti-simple-choice identifier="INCORRECT">&quot;\nZed</qti-simple-choice><qti-simple-choice identifier="x y">&lt;&#233;  </qti-simple-choice></qti-gap-match-interaction><qti-modal-feedback outcome-identifier="A" identifier="SCORE"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><qti-response-condition><qti-response-if><qti-match><qti-variable/></qti-match><qti-set-outcome-value identifier="INCORRECT"><qti-base-value base-type="identifier">a</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing><qti-feedback-inline outcome-identifier="B" show-hide="show"><![CDATA[x < y & z]]>\n&#233;</qti-feedback-inline></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-stimulus identifier="" title=" " adaptive="true" time-dependent="false"><qti-response-declaration identifier="SCORE" cardinality="single" base-type="identifier"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration cardinality="multiple" base-type=""><qti-correct-response/></qti-response-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality="" base-type="point"><qti-default-value><qti-value><![CDATA[x < y & z]]><?keep me?>Zed&eacute;</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="RESPONSE2" base-type="directedPair"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog id="c2"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">\t</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">  <?keep me?></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">&#233;&Omega;&#233;</p><p xmlns="">&#233;&Omega;\t<![CDATA[]]></p><qti-hotspot-interaction response-identifier="RESPONSE2"><qti-prompt data-catalog-idref="c1"><?keep me?>&nbsp;</qti-prompt><qti-simple-choice identifier="x y" data-catalog-idref="c1"/><qti-simple-choice data-catalog-idref="c1">&lt;</qti-simple-choice></qti-hotspot-interaction><qti-gap-match-interaction response-identifier="SCORE"><qti-prompt data-catalog-idref="c2"/><qti-simple-choice identifier="INCORRECT">&quot;\nZed</qti-simple-choice><qti-simple-choice identifier="x y">&lt;&#233;  </qti-simple-choice></qti-gap-match-interaction><qti-modal-feedback outcome-identifier="A" identifier="SCORE"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><qti-response-condition><qti-response-if><qti-match><qti-variable/></qti-match><qti-set-outcome-value identifier="INCORRECT"><qti-base-value base-type="identifier">a</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing><qti-feedback-inline outcome-identifier="B" show-hide="show"><![CDATA[x < y & z]]>\n&#233;</qti-feedback-inline></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"INCORRECT","cardinality":"record","base-type":"point"}},{"_attributes":{"identifier":"RESPONSE","cardinality":"multiple"},"qti-correct-response":""}],"qti-outcome-declaration":{"_attributes":{"identifier":"RESPONSE2","cardinality":"multiple","base-type":"directedPair"},"qti-default-value":{"qti-value":"é"}},"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":""},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"é","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c1"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c1"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"\\"é","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"style":{"_":"a & b","_attributes":{"xmlns":""}},"p":[{"_":"a𝑥a>","_attributes":{"xmlns":""}},{"_":"<<","_attributes":{"xmlns":""}}],"qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":"geogebra"}},"qti-gap-match-interaction":{"qti-prompt":"x < y & z>"},"qti-feedback-inline":{"_":"𝑥Ω&","_attributes":{"outcome-identifier":"RESPONSE2","identifier":"INCORRECT","show-hide":"show"}},"qti-modal-feedback":{"_":"Zed","_attributes":{"outcome-identifier":"SCORE","identifier":"FEEDBACK","show-hide":"show"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore"}}},"qti-response-processing":{"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":""}},"qti-response-else":""}},"qti-feedback-inline":{"_":"𝑥x < y & za","_attributes":{"identifier":"CORRECT","show-hide":"show"}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.ExternalApiScore" requires a "definition" attribute with a valid URL',
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as multiple",
            pointer: "#/responseDeclarations/1/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" time-dependent="false"><qti-response-declaration identifier="INCORRECT" cardinality="record" base-type="point"/><qti-response-declaration identifier="RESPONSE" cardinality="multiple"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration identifier="RESPONSE2" cardinality="multiple" base-type="directedPair"><qti-default-value><qti-value><![CDATA[]]>&eacute;</qti-value></qti-default-value></qti-outcome-declaration><qti-catalog-info><qti-catalog id=""><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><?keep me?>é<!-- note --><![CDATA[]]></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><!-- note -->&quot;&eacute;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">a &amp; b</style><p xmlns="">a𝑥a&gt;</p><p xmlns="">&lt;&lt;</p><qti-portable-custom-interaction custom-interaction-type-identifier="geogebra"/><qti-gap-match-interaction><qti-prompt><![CDATA[x < y & z]]>&gt;</qti-prompt></qti-gap-match-interaction><qti-feedback-inline outcome-identifier="RESPONSE2" identifier="INCORRECT" show-hide="show">𝑥&Omega;&amp;</qti-feedback-inline><qti-modal-feedback outcome-identifier="SCORE" identifier="FEEDBACK" show-hide="show">Zed</qti-modal-feedback><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable/></qti-match></qti-response-if><qti-response-else/></qti-response-condition></qti-response-processing><qti-feedback-inline identifier="CORRECT" show-hide="show">&#x1D465;<![CDATA[]]><![CDATA[x < y & z]]>a</qti-feedback-inline></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"gap-match","responseDeclarations":[{"identifier":"INCORRECT","cardinality":"record","baseType":"point","correctResponse":{"value":[]}},{"identifier":"RESPONSE","cardinality":"multiple","baseType":"","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"RESPONSE2","cardinality":"multiple","baseType":"directedPair"}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" time-dependent="false"><qti-response-declaration identifier="INCORRECT" cardinality="record" base-type="point"/><qti-response-declaration identifier="RESPONSE" cardinality="multiple"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration identifier="RESPONSE2" cardinality="multiple" base-type="directedPair"><qti-default-value><qti-value><![CDATA[]]>&eacute;</qti-value></qti-default-value></qti-outcome-declaration><qti-catalog-info><qti-catalog id=""><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><?keep me?>é<!-- note --><![CDATA[]]></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><!-- note -->&quot;&eacute;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">a &amp; b</style><p xmlns="">a𝑥a&gt;</p><p xmlns="">&lt;&lt;</p><qti-portable-custom-interaction custom-interaction-type-identifier="geogebra"/><qti-gap-match-interaction><qti-prompt><![CDATA[x < y & z]]>&gt;</qti-prompt></qti-gap-match-interaction><qti-feedback-inline outcome-identifier="RESPONSE2" identifier="INCORRECT" show-hide="show">𝑥&Omega;&amp;</qti-feedback-inline><qti-modal-feedback outcome-identifier="SCORE" identifier="FEEDBACK" show-hide="show">Zed</qti-modal-feedback><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable/></qti-match></qti-response-if><qti-response-else/></qti-response-condition></qti-response-processing><qti-feedback-inline identifier="CORRECT" show-hide="show">&#x1D465;<![CDATA[]]><![CDATA[x < y & z]]>a</qti-feedback-inline></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"x&y","title":" &é","adaptive":"false"},"q:qti-response-declaration":["",{"_attributes":{"cardinality":"ordered"}}],"q:qti-assessment-stimulus-ref":{"_attributes":{"href":"s1.xml"}},"q:qti-catalog-info":{"q:qti-catalog":{"_attributes":{"id":"c4"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"aZedΩ","_attributes":{"data-catalog-idref":"c4"}}}}}},"q:qti-item-body":{"p":{"_attributes":{"xmlns":""}},"q:qti-slider-interaction":{"_attributes":{"step":"1","lower-bound":"0.3","upper-bound":"0.3"}},"q:qti-feedback-inline":{"_":"a","_attributes":{"outcome-identifier":"","identifier":"B","show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"definition":""}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters (2 times)",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as ordered",
            pointer: "#/responseDeclarations/1/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title=" &amp;é" adaptive="false"><q:qti-response-declaration/><q:qti-response-declaration cardinality="ordered"/><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-catalog-info><q:qti-catalog id="c4"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">a<?keep me?>Zed&Omega;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns=""></p><q:qti-slider-interaction step="1" lower-bound="0.3" upper-bound="0.3"/><q:qti-feedback-inline outcome-identifier="" identifier="B" show-hide="hide">a</q:qti-feedback-inline><qti-custom-operator definition=""/></q:qti-item-body></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"","correctResponse":{"value":[]}},{"identifier":"","cardinality":"ordered","baseType":"","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title=" &amp;é" adaptive="false"><q:qti-response-declaration/><q:qti-response-declaration cardinality="ordered"/><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-catalog-info><q:qti-catalog id="c4"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">a<?keep me?>Zed&Omega;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns=""></p><q:qti-slider-interaction step="1" lower-bound="0.3" upper-bound="0.3"/><q:qti-feedback-inline outcome-identifier="" identifier="B" show-hide="hide">a</q:qti-feedback-inline><qti-custom-operator definition=""/></q:qti-item-body></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"item-1","title":"aa\\"<<","adaptive":"true","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"RESPONSE","cardinality":"single","base-type":"bogus"}},{"_attributes":{"cardinality":"single","base-type":"bogus"},"qti-correct-response":{"qti-value":["abc","1","2.5"]}}],"qti-outcome-declaration":{"_attributes":{"identifier":"CORRECT","cardinality":"multiple","base-type":"identifier"},"qti-default-value":{"qti-value":"Ωé"}},"qti-assessment-stimulus-ref":{"_attributes":{"href":"s1.xml"}},"qti-item-body":{"p":{"_attributes":{"xmlns":""}},"qti-text-entry-interaction":{"_attributes":{"response-identifier":"SCORE"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.AsyncScore"}}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.AsyncScore" requires a "definition" attribute with a valid URL',
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri" (2 times)',
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/1/identifier",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="aa&quot;&lt;&lt;" adaptive="true" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="bogus"/><qti-response-declaration cardinality="single" base-type="bogus"><qti-correct-response><qti-value>abc</qti-value><qti-value>1</qti-value><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="CORRECT" cardinality="multiple" base-type="identifier"><qti-default-value><qti-value>&Omega;&eacute;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-item-body><p xmlns=""></p><qti-text-entry-interaction response-identifier="SCORE"/><qti-custom-operator class="com.alpha-1edtech.AsyncScore"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"aa\\"<<","type":"text-entry","responseDeclarations":[{"identifier":"RESPONSE","cardinality":"single","baseType":"bogus","correctResponse":{"value":[]}},{"identifier":"","cardinality":"single","baseType":"bogus","correctResponse":{"value":["abc","1","2.5"]}}],"outcomeDeclarations":[{"identifier":"CORRECT","cardinality":"multiple","baseType":"identifier"}]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="aa&quot;&lt;&lt;" adaptive="true" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="bogus"/><qti-response-declaration cardinality="single" base-type="bogus"><qti-correct-response><qti-value>abc</qti-value><qti-value>1</qti-value><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="CORRECT" cardinality="multiple" base-type="identifier"><qti-default-value><qti-value>&Omega;&eacute;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-item-body><p xmlns=""></p><qti-text-entry-interaction response-identifier="SCORE"/><qti-custom-operator class="com.alpha-1edtech.AsyncScore"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"A","cardinality":"record","base-type":"point"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"FEEDBACK","cardinality":"single"},"q:qti-correct-response":{"q:qti-value":["Zed","\\"<é","\\"é>"]},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"","cardinality":"","base-type":""},"q:qti-correct-response":{"q:qti-value":["-1",""]}}],"q:qti-outcome-declaration":[{"_attributes":{"identifier":"FEEDBACK","cardinality":"record","base-type":"string"},"q:qti-default-value":{"q:qti-value":"é"}},{"_attributes":{"identifier":"","cardinality":"ordered","base-type":"directedPair"},"q:qti-default-value":{"q:qti-value":"Zed"}}],"q:qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s2","href":"s1.xml"}},"q:qti-item-body":{"p":{"_":">\\né","_attributes":{"xmlns":""}},"q:qti-feedback-inline":{"_":"𝑥é","_attributes":{"outcome-identifier":"RESPONSE2","identifier":"INCORRECT","show-hide":"show"}}},"q:qti-modal-feedback":{"_attributes":{"show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single (2 times)",
            pointer: "#/responseDeclarations/1/baseType",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/2/identifier",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/1/identifier",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2"],
      text: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" time-dependent="false"><q:qti-response-declaration identifier="A" cardinality="record" base-type="point"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="FEEDBACK" cardinality="single"><q:qti-correct-response><q:qti-value>&nbsp;Zed</q:qti-value><q:qti-value><?keep me?>&quot;&lt;&eacute;</q:qti-value><q:qti-value>&quot;&#233;&gt;</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="" cardinality="" base-type=""><q:qti-correct-response><q:qti-value>-1</q:qti-value><q:qti-value/></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="FEEDBACK" cardinality="record" base-type="string"><q:qti-default-value><q:qti-value>&#233; </q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-outcome-declaration identifier="" cardinality="ordered" base-type="directedPair"><q:qti-default-value><q:qti-value>Zed<!-- note -->&nbsp;<!-- note --></q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-item-body><p xmlns="">&gt;\n&eacute;</p><q:qti-feedback-inline outcome-identifier="RESPONSE2" identifier="INCORRECT" show-hide="show">&#x1D465;&eacute;\t</q:qti-feedback-inline></q:qti-item-body><q:qti-modal-feedback show-hide="show"/></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[{"identifier":"A","cardinality":"record","baseType":"point","correctResponse":{"value":[]}},{"identifier":"FEEDBACK","cardinality":"single","baseType":"","correctResponse":{"value":[" Zed","\\"<é","\\"é>"]}},{"identifier":"","cardinality":"single","baseType":"","correctResponse":{"value":["-1"]}}],"outcomeDeclarations":[{"identifier":"FEEDBACK","cardinality":"record","baseType":"string"},{"identifier":"","cardinality":"ordered","baseType":"directedPair"}]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" time-dependent="false"><q:qti-response-declaration identifier="A" cardinality="record" base-type="point"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="FEEDBACK" cardinality="single"><q:qti-correct-response><q:qti-value>&nbsp;Zed</q:qti-value><q:qti-value><?keep me?>&quot;&lt;&eacute;</q:qti-value><q:qti-value>&quot;&#233;&gt;</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="" cardinality="" base-type=""><q:qti-correct-response><q:qti-value>-1</q:qti-value><q:qti-value/></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="FEEDBACK" cardinality="record" base-type="string"><q:qti-default-value><q:qti-value>&#233; </q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-outcome-declaration identifier="" cardinality="ordered" base-type="directedPair"><q:qti-default-value><q:qti-value>Zed<!-- note -->&nbsp;<!-- note --></q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-item-body><p xmlns="">&gt;\n&eacute;</p><q:qti-feedback-inline outcome-identifier="RESPONSE2" identifier="INCORRECT" show-hide="show">&#x1D465;&eacute;\t</q:qti-feedback-inline></q:qti-item-body><q:qti-modal-feedback show-hide="show"/></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"x&y","title":" ","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"RESPONSE","cardinality":"single","base-type":"bogus"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"B","base-type":"point"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}}],"q:qti-outcome-declaration":[{"_attributes":{"identifier":"A","cardinality":"","base-type":"directedPair"},"q:qti-default-value":{"q:qti-value":"x < y & z"}},{"_attributes":{"identifier":"x y","cardinality":"","base-type":"float"}}],"q:qti-item-body":{"p":{"_":"&  éé","_attributes":{"xmlns":""}},"q:qti-portable-custom-interaction":"","q:qti-modal-feedback":{"_":"Zed","_attributes":{"identifier":"RESPONSE2","show-hide":"show"}},"q:qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.FRQGraderScore"}}},"q:qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"}},"q:qti-feedback-block":{"_":"x < y & z>","_attributes":{"outcome-identifier":"RESPONSE2","identifier":"SCORE","show-hide":"hide"}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.FRQGraderScore" requires a "definition" attribute with a valid URL',
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail:
              'Invalid option: expected one of "single"|"multiple"|"ordered"|"record" (2 times)',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title=" " adaptive="true" time-dependent="false">\u0001\u001f<q:qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="bogus"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="B" base-type="point"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-outcome-declaration identifier="A" cardinality="" base-type="directedPair"><q:qti-default-value><q:qti-value><![CDATA[x < y & z]]></q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-outcome-declaration identifier="x y" cardinality="" base-type="float"/><q:qti-item-body><p xmlns="">&amp;  &#233;&eacute;</p><q:qti-portable-custom-interaction/><q:qti-modal-feedback identifier="RESPONSE2" show-hide="show">  \tZed </q:qti-modal-feedback><q:qti-custom-operator class="com.alpha-1edtech.FRQGraderScore"/></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/><q:qti-feedback-block outcome-identifier="RESPONSE2" identifier="SCORE" show-hide="hide">\t<![CDATA[x < y & z]]>&gt;<?keep me?></q:qti-feedback-block></q:qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":" ","type":"portable-custom","responseDeclarations":[{"identifier":"RESPONSE","cardinality":"single","baseType":"bogus","correctResponse":{"value":[]}},{"identifier":"B","cardinality":"single","baseType":"point","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"A","cardinality":"","baseType":"directedPair"},{"identifier":"x y","cardinality":"","baseType":"float"}],"responseProcessing":{"templateType":"map_response","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title=" " adaptive="true" time-dependent="false">\u0001\u001f<q:qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="bogus"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="B" base-type="point"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-outcome-declaration identifier="A" cardinality="" base-type="directedPair"><q:qti-default-value><q:qti-value><![CDATA[x < y & z]]></q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-outcome-declaration identifier="x y" cardinality="" base-type="float"/><q:qti-item-body><p xmlns="">&amp;  &#233;&eacute;</p><q:qti-portable-custom-interaction/><q:qti-modal-feedback identifier="RESPONSE2" show-hide="show">  \tZed </q:qti-modal-feedback><q:qti-custom-operator class="com.alpha-1edtech.FRQGraderScore"/></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/><q:qti-feedback-block outcome-identifier="RESPONSE2" identifier="SCORE" show-hide="hide">\t<![CDATA[x < y & z]]>&gt;<?keep me?></q:qti-feedback-block></q:qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: XML Parse error: Only one root element is allowed",
        status: 400,
      },
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" adaptive="true"><q:qti-response-declaration identifier="INCORRECT" cardinality="single" base-type="point"><q:qti-correct-response><q:qti-value>abc</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="B" cardinality="bogus" base-type="string"/><q:qti-item-body><p xmlns="">&quot;a&Omega;</p><p xmlns="">&Omega;</p><qti-custom-operator/></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></q:qti-assessment-item><extra/>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus title="Q\t" adaptive="false"><qti-response-declaration identifier="INCORRECT" cardinality=""><qti-correct-response/><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="B" base-type="point"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-item-body><style xmlns="">]]>x</style><p xmlns=""><![CDATA[]]>𝑥</p><qti-media-interaction response-identifier="CORRECT"/><qti-feedback-block outcome-identifier="x y" identifier="x y" show-hide="hide"><![CDATA[]]></qti-feedback-block><qti-feedback-inline outcome-identifier="INCORRECT" show-hide="hide">&lt;\n<?keep me?></qti-feedback-inline></qti-item-body><qti-feedback-inline outcome-identifier="B" show-hide="show">é&gt;</qti-feedback-inline></qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The prefix 'z' of element 'z:p' is not declared",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" title="&quot;&amp;&quot;" time-dependent="false"><z:p/><q:qti-response-declaration cardinality="ordered"><q:qti-correct-response><q:qti-value>1</q:qti-value><q:qti-value>-1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="SCORE" step="abc" lower-bound="-1" upper-bound="10"/></q:qti-item-body></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The element name 'a:b:c' is not a qualified name",
        status: 400,
      },
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="a"><a:b:c/><qti-response-declaration cardinality="bogus" base-type="string"><qti-correct-response><qti-value>-1</qti-value><qti-value/><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="FEEDBACK" step="10" lower-bound="2.5" upper-bound="2.5"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The element name 'a:b:c' is not a qualified name",
        status: 400,
      },
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="Q" adaptive="false"><a:b:c/><qti-response-declaration identifier="B" cardinality="multiple" base-type="point"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE" cardinality="ordered" base-type="identifier"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="B" cardinality="bogus"/><qti-outcome-declaration cardinality="bogus" base-type="directedPair"><qti-default-value><qti-value>  </qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><style xmlns="">.options > * { color: red }</style><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://10.0.0.1/grade"/></qti-item-body><qti-feedback-inline outcome-identifier="CORRECT" identifier="" show-hide="show"/></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":""},"q:qti-outcome-declaration":[{"_attributes":{"identifier":"B","cardinality":"ordered","base-type":"identifier"}},{"_attributes":{"cardinality":""},"q:qti-default-value":{"q:qti-value":""}}],"q:qti-catalog-info":{"q:qti-catalog":[{"_attributes":{"id":"c3"},"q:qti-card":{"q:qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c4"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"a","_attributes":{"data-catalog-idref":"c4"}}}}}]},"q:qti-item-body":{"style":{"_":"a & b","_attributes":{"xmlns":""}},"p":[{"_":"a","_attributes":{"xmlns":""}},{"_":">","_attributes":{"xmlns":""}}],"q:qti-media-interaction":{"_attributes":{"response-identifier":"FEEDBACK"},"q:qti-simple-choice":{"_attributes":{"identifier":"INCORRECT","data-catalog-idref":"c1"}}},"q:qti-feedback-inline":{"_":"é","_attributes":{"outcome-identifier":"RESPONSE","identifier":"SCORE","show-hide":"show"}},"q:qti-feedback-block":{"_":"<","_attributes":{"outcome-identifier":"CORRECT","identifier":"","show-hide":"show"}}},"q:qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"}},"q:qti-modal-feedback":{"_":"𝑥é&","_attributes":{"outcome-identifier":"SCORE","identifier":"CORRECT","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/1/identifier",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/1/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier=""><q:qti-outcome-declaration identifier="B" cardinality="ordered" base-type="identifier"/><q:qti-outcome-declaration cardinality=""><q:qti-default-value><q:qti-value/></q:qti-default-value></q:qti-outcome-declaration><q:qti-catalog-info><q:qti-catalog id="c3"><q:qti-card><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c4"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">a</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns="">a &amp; b</style><p xmlns="">a  </p><p xmlns=""> &gt;  <![CDATA[]]></p><q:qti-media-interaction response-identifier="FEEDBACK"><q:qti-simple-choice identifier="INCORRECT" data-catalog-idref="c1"/></q:qti-media-interaction><q:qti-feedback-inline outcome-identifier="RESPONSE" identifier="SCORE" show-hide="show">&eacute;  </q:qti-feedback-inline><q:qti-feedback-block outcome-identifier="CORRECT" identifier="" show-hide="show">&lt;\t<![CDATA[]]></q:qti-feedback-block></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/><q:qti-modal-feedback outcome-identifier="SCORE" identifier="CORRECT" show-hide="show">&#x1D465;&#233;&amp;</q:qti-modal-feedback></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"media","responseDeclarations":[],"outcomeDeclarations":[{"identifier":"B","cardinality":"ordered","baseType":"identifier"},{"identifier":"","cardinality":"","baseType":""}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier=""><q:qti-outcome-declaration identifier="B" cardinality="ordered" base-type="identifier"/><q:qti-outcome-declaration cardinality=""><q:qti-default-value><q:qti-value/></q:qti-default-value></q:qti-outcome-declaration><q:qti-catalog-info><q:qti-catalog id="c3"><q:qti-card><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c4"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">a</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns="">a &amp; b</style><p xmlns="">a  </p><p xmlns=""> &gt;  <![CDATA[]]></p><q:qti-media-interaction response-identifier="FEEDBACK"><q:qti-simple-choice identifier="INCORRECT" data-catalog-idref="c1"/></q:qti-media-interaction><q:qti-feedback-inline outcome-identifier="RESPONSE" identifier="SCORE" show-hide="show">&eacute;  </q:qti-feedback-inline><q:qti-feedback-block outcome-identifier="CORRECT" identifier="" show-hide="show">&lt;\t<![CDATA[]]></q:qti-feedback-block></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/><q:qti-modal-feedback outcome-identifier="SCORE" identifier="CORRECT" show-hide="show">&#x1D465;&#233;&amp;</q:qti-modal-feedback></q:qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-stimulus xmlns="http://example.com/other" identifier="x&amp;y" title="𝑥" adaptive="true"><qti-response-declaration identifier="" cardinality="single"><qti-correct-response><qti-value>&amp;&amp;<![CDATA[]]>&eacute;\t&#x1D465;<!-- note --></qti-value><qti-value><b>World</b></qti-value><qti-value>a\n\t  </qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="RESPONSE" base-type="directedPair"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration base-type="bogus"><qti-default-value><qti-value><?keep me?>𝑥</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-item-body><style xmlns="">]]>x</style><qti-slider-interaction lower-bound="abc" upper-bound="0.1"/><qti-feedback-inline outcome-identifier="RESPONSE2" identifier="INCORRECT" show-hide="hide">&gt;𝑥  </qti-feedback-inline><qti-feedback-block identifier="CORRECT" show-hide="show">\t&amp;Zed</qti-feedback-block><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="https://10.0.0.1/grade"/></qti-item-body><qti-feedback-inline outcome-identifier="CORRECT">&Omega;&#233;&amp;</qti-feedback-inline></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"x&y","adaptive":"true","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"A","cardinality":"bogus","base-type":"identifier"},"qti-correct-response":{"qti-value":"𝑥𝑥éé"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"cardinality":"record","base-type":"directedPair"},"qti-correct-response":{"qti-value":["Ω"," "]},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}}],"qti-outcome-declaration":[{"_attributes":{"identifier":"INCORRECT","cardinality":"ordered","base-type":""}},{"_attributes":{"identifier":"B","cardinality":"ordered","base-type":"bogus"}}],"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s2","href":"s1.xml"}},"qti-catalog-info":"","qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"qti-slider-interaction":{"_attributes":{"response-identifier":"INCORRECT","step":"1","lower-bound":"0.1"}},"qti-text-entry-interaction":{"_attributes":{"response-identifier":"B"},"qti-simple-choice":{"_":"ΩZed","_attributes":{"data-catalog-idref":"c3"}}},"qti-feedback-block":{"_attributes":{"identifier":"A","show-hide":"hide"}},"qti-feedback-inline":{"_":"é\\"\\"","_attributes":{"outcome-identifier":"B","identifier":"RESPONSE"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore"}}},"qti-response-processing":{"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":{"_attributes":{"identifier":"FEEDBACK"}}},"qti-set-outcome-value":[{"_attributes":{"identifier":"A"},"qti-variable":{"_attributes":{"identifier":""}}},{"_attributes":{"identifier":"A"},"qti-variable":""}]}}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.ExternalApiScore" requires a "definition" attribute with a valid URL',
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item identifier="x&amp;y" adaptive="true" time-dependent="false"><qti-response-declaration identifier="A" cardinality="bogus" base-type="identifier"><qti-correct-response><qti-value>𝑥&#x1D465;&#233;&#233;<!-- note --></qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration cardinality="record" base-type="directedPair"><qti-correct-response><qti-value>\t&Omega;</qti-value><qti-value> </qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="INCORRECT" cardinality="ordered" base-type=""/><qti-outcome-declaration identifier="B" cardinality="ordered" base-type="bogus"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-catalog-info/><qti-item-body><style xmlns="">p{}</style><qti-slider-interaction response-identifier="INCORRECT" step="1" lower-bound="0.1"/><qti-text-entry-interaction response-identifier="B"><qti-simple-choice data-catalog-idref="c3"><![CDATA[]]>&Omega;Zed</qti-simple-choice></qti-text-entry-interaction><qti-feedback-block identifier="A" show-hide="hide"/><qti-feedback-inline outcome-identifier="B" identifier="RESPONSE">&#233;&quot;&quot;</qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="FEEDBACK"/></qti-match><qti-set-outcome-value identifier="A"><qti-variable identifier=""/></qti-set-outcome-value><qti-set-outcome-value identifier="A"><qti-variable/></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item identifier="x&amp;y" adaptive="true" time-dependent="false"><qti-response-declaration identifier="A" cardinality="bogus" base-type="identifier"><qti-correct-response><qti-value>𝑥&#x1D465;&#233;&#233;<!-- note --></qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration cardinality="record" base-type="directedPair"><qti-correct-response><qti-value>\t&Omega;</qti-value><qti-value> </qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="INCORRECT" cardinality="ordered" base-type=""/><qti-outcome-declaration identifier="B" cardinality="ordered" base-type="bogus"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-catalog-info/><qti-item-body><style xmlns="">p{}</style><qti-slider-interaction response-identifier="INCORRECT" step="1" lower-bound="0.1"/><qti-text-entry-interaction response-identifier="B"><qti-simple-choice data-catalog-idref="c3"><![CDATA[]]>&Omega;Zed</qti-simple-choice></qti-text-entry-interaction><qti-feedback-block identifier="A" show-hide="hide"/><qti-feedback-inline outcome-identifier="B" identifier="RESPONSE">&#233;&quot;&quot;</qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="FEEDBACK"/></qti-match><qti-set-outcome-value identifier="A"><qti-variable identifier=""/></qti-set-outcome-value><qti-set-outcome-value identifier="A"><qti-variable/></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","title":"&","adaptive":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"SCORE","cardinality":"record","base-type":"bogus"},"qti-correct-response":{"qti-value":["<","\\""]},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"base-type":"bogus"},"qti-correct-response":{"qti-value":["𝑥 𝑥é",{"b":"World"},"&"]},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"RESPONSE","cardinality":"bogus","base-type":"directedPair"},"qti-correct-response":{"qti-value":["10","0.3","0"]}}],"qti-outcome-declaration":{"_attributes":{"cardinality":"bogus"}},"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s1","href":"s1.xml"}},{"_attributes":{"identifier":"s2","href":"s1.xml"}}],"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c3"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"> >a","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c2"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"Ω \\n𝑥","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c3"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"p":{"_attributes":{"xmlns":""}},"qti-slider-interaction":{"_attributes":{"response-identifier":"x y","lower-bound":"-1","upper-bound":"2.5"}},"qti-hotspot-interaction":{"_attributes":{"response-identifier":"RESPONSE"},"qti-simple-choice":{"_attributes":{"identifier":"B","data-catalog-idref":"c1"}}}},"qti-response-processing":""}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri" (2 times)',
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/1/identifier",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s1", "s2"],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="&amp;" adaptive="false"><qti-response-declaration identifier="SCORE" cardinality="record" base-type="bogus"><qti-correct-response><qti-value>&lt;<![CDATA[]]></qti-value><qti-value>&quot;\t</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration base-type="bogus"><qti-correct-response><qti-value>&#x1D465;&nbsp;&#x1D465;<?p?>&#233;</qti-value><qti-value><b>World</b></qti-value><qti-value>&nbsp;&amp;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE" cardinality="bogus" base-type="directedPair"><qti-correct-response><qti-value>10</qti-value><qti-value>0.3</qti-value><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration cardinality="bogus"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-catalog-info><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&gt;&nbsp;&gt;a</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c2"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&Omega; \n𝑥</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns=""><?keep me?></p><qti-slider-interaction response-identifier="x y" lower-bound="-1" upper-bound="2.5"/><qti-hotspot-interaction response-identifier="RESPONSE"><qti-simple-choice identifier="B" data-catalog-idref="c1"/></qti-hotspot-interaction></qti-item-body><qti-response-processing/></qti-assessment-item>',
      written:
        '{"identifier":"","title":"&","type":"hotspot","responseDeclarations":[{"identifier":"SCORE","cardinality":"record","baseType":"bogus","correctResponse":{"value":["<","\\"\\t"]}},{"identifier":"","cardinality":"single","baseType":"bogus","correctResponse":{"value":["𝑥 𝑥é"," &"]}},{"identifier":"RESPONSE","cardinality":"single","baseType":"directedPair","correctResponse":{"value":["10","0.3","0"]}}],"outcomeDeclarations":[{"identifier":"","cardinality":"bogus","baseType":""}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="&amp;" adaptive="false"><qti-response-declaration identifier="SCORE" cardinality="record" base-type="bogus"><qti-correct-response><qti-value>&lt;<![CDATA[]]></qti-value><qti-value>&quot;\t</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration base-type="bogus"><qti-correct-response><qti-value>&#x1D465;&nbsp;&#x1D465;<?p?>&#233;</qti-value><qti-value><b>World</b></qti-value><qti-value>&nbsp;&amp;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE" cardinality="bogus" base-type="directedPair"><qti-correct-response><qti-value>10</qti-value><qti-value>0.3</qti-value><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration cardinality="bogus"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-catalog-info><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&gt;&nbsp;&gt;a</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c2"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&Omega; \n𝑥</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns=""><?keep me?></p><qti-slider-interaction response-identifier="x y" lower-bound="-1" upper-bound="2.5"/><qti-hotspot-interaction response-identifier="RESPONSE"><qti-simple-choice identifier="B" data-catalog-idref="c1"/></qti-hotspot-interaction></qti-item-body><qti-response-processing/></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","title":"Q ","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"B","cardinality":"multiple"},"qti-correct-response":{"qti-value":"Ω\\">x < y & z   é"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},"qti-outcome-declaration":[{"_attributes":{"base-type":"directedPair"}},{"_attributes":{"identifier":"RESPONSE","cardinality":"multiple"},"qti-default-value":{"qti-value":"é"}}],"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s1"}},{"_attributes":{"identifier":"s1","href":"s1.xml"}}],"qti-catalog-info":{"qti-catalog":{"_attributes":{"id":""},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"&\\"","_attributes":{"data-catalog-idref":"c4"}}}}}},"qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"qti-slider-interaction":{"_attributes":{"response-identifier":"A","lower-bound":"-1"}},"qti-media-interaction":{"_attributes":{"response-identifier":"RESPONSE2"},"qti-prompt":{"_":"Ω","_attributes":{"data-catalog-idref":"c2"}}},"qti-modal-feedback":[{"_":"Ωé","_attributes":{"outcome-identifier":"CORRECT","show-hide":"hide"}},{"_attributes":{"outcome-identifier":"RESPONSE"}}],"qti-custom-operator":{"_attributes":{"class":"com.example.Other","definition":"https://evil.example.com/x"}}},"qti-modal-feedback":{"_attributes":{"outcome-identifier":"SCORE","identifier":"RESPONSE","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as multiple",
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as multiple",
            pointer: "#/outcomeDeclarations/1/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s1", "s1"],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" title="Q\t" adaptive="false" time-dependent="false"><qti-response-declaration identifier="B" cardinality="multiple"><qti-correct-response><qti-value>&Omega;&quot;&gt;<![CDATA[x < y & z]]><![CDATA[]]>   &#233;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration base-type="directedPair"/><qti-outcome-declaration identifier="RESPONSE" cardinality="multiple"><qti-default-value><qti-value>é\n</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s1"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog id=""><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&amp;&quot;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">.options > * { color: red }</style><qti-slider-interaction response-identifier="A" lower-bound="-1"/><qti-media-interaction response-identifier="RESPONSE2"><qti-prompt data-catalog-idref="c2">&Omega;</qti-prompt></qti-media-interaction><qti-modal-feedback outcome-identifier="CORRECT" show-hide="hide">&Omega;<?keep me?>&#233;</qti-modal-feedback><qti-modal-feedback outcome-identifier="RESPONSE"/><qti-custom-operator class="com.example.Other" definition="https://evil.example.com/x"/></qti-item-body><qti-modal-feedback outcome-identifier="SCORE" identifier="RESPONSE" show-hide="hide"><![CDATA[]]><![CDATA[]]></qti-modal-feedback></qti-assessment-item>',
      written:
        '{"identifier":"","title":"Q ","type":"slider","responseDeclarations":[{"identifier":"B","cardinality":"multiple","baseType":"","correctResponse":{"value":["Ω\\">x < y & z   é"]}}],"outcomeDeclarations":[{"identifier":"","cardinality":"","baseType":"directedPair"},{"identifier":"RESPONSE","cardinality":"multiple","baseType":""}]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" title="Q\t" adaptive="false" time-dependent="false"><qti-response-declaration identifier="B" cardinality="multiple"><qti-correct-response><qti-value>&Omega;&quot;&gt;<![CDATA[x < y & z]]><![CDATA[]]>   &#233;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration base-type="directedPair"/><qti-outcome-declaration identifier="RESPONSE" cardinality="multiple"><qti-default-value><qti-value>é\n</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s1"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog id=""><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&amp;&quot;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">.options > * { color: red }</style><qti-slider-interaction response-identifier="A" lower-bound="-1"/><qti-media-interaction response-identifier="RESPONSE2"><qti-prompt data-catalog-idref="c2">&Omega;</qti-prompt></qti-media-interaction><qti-modal-feedback outcome-identifier="CORRECT" show-hide="hide">&Omega;<?keep me?>&#233;</qti-modal-feedback><qti-modal-feedback outcome-identifier="RESPONSE"/><qti-custom-operator class="com.example.Other" definition="https://evil.example.com/x"/></qti-item-body><qti-modal-feedback outcome-identifier="SCORE" identifier="RESPONSE" show-hide="hide"><![CDATA[]]><![CDATA[]]></qti-modal-feedback></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The prefix 'z' of element 'z:p' is not declared",
        status: 400,
      },
    },
    case: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="\t𝑥&amp;&quot;" adaptive="true" time-dependent="false"><z:p/><q:qti-response-declaration identifier="A" cardinality="" base-type="bogus"><q:qti-correct-response><q:qti-value>&eacute;Zed\né</q:qti-value><q:qti-value><![CDATA[x < y & z]]><!-- note --><b>World</b>&#233;</q:qti-value><q:qti-value>Zed\n<b>World</b>  </q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="CORRECT" base-type="float"/><q:qti-response-declaration identifier="FEEDBACK" base-type="string"><q:qti-correct-response><q:qti-value>-1</q:qti-value><q:qti-value>0.1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration cardinality="" base-type="string"/><q:qti-outcome-declaration identifier="" base-type="bogus"/><q:qti-item-body><p xmlns="">  </p></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"CORRECT","cardinality":"multiple","base-type":"float"},"qti-correct-response":""},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"step":"0","lower-bound":"0.1","upper-bound":"1"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" time-dependent="false"><qti-response-declaration identifier="CORRECT" cardinality="multiple" base-type="float"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction step="0" lower-bound="0.1" upper-bound="1"/></qti-item-body></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[{"identifier":"CORRECT","cardinality":"multiple","baseType":"float","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" time-dependent="false"><qti-response-declaration identifier="CORRECT" cardinality="multiple" base-type="float"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction step="0" lower-bound="0.1" upper-bound="1"/></qti-item-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The processing instruction target 'a:b' contains a colon",
        status: 400,
      },
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item identifier="" title="" adaptive="true" time-dependent="false"><qti-response-declaration identifier="SCORE" cardinality=""><qti-correct-response><qti-value>-1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction step="0.3" lower-bound="2.5" upper-bound="0.3"/></qti-item-body></qti-assessment-item><?a:b data?>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"","title":"a& Q","adaptive":"false","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"A","cardinality":"","base-type":"identifier"},"qti-correct-response":""},{"_attributes":{"cardinality":"ordered","base-type":"float"},"qti-correct-response":{"qti-value":"é<𝑥 a"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"A"},"qti-correct-response":{"qti-value":"1"}}],"qti-outcome-declaration":{"_attributes":{"identifier":"INCORRECT","cardinality":"ordered","base-type":"float"}},"qti-item-body":{"p":[{"_attributes":{"xmlns":""}},{"_attributes":{"xmlns":""}}],"qti-text-entry-interaction":{"_attributes":{"response-identifier":"RESPONSE2"}},"qti-modal-feedback":""},"qti-feedback-block":{"_attributes":{"show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/1/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/2/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="a&amp;\tQ" adaptive="false" time-dependent="false"><qti-response-declaration identifier="A" cardinality="" base-type="identifier"><qti-correct-response/></qti-response-declaration><qti-response-declaration cardinality="ordered" base-type="float"><qti-correct-response><qti-value>&#233;&lt;&#x1D465; a\n</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="A"><qti-correct-response><qti-value>1</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="INCORRECT" cardinality="ordered" base-type="float"/><qti-item-body><p xmlns=""></p><p xmlns=""><!-- note --></p><qti-text-entry-interaction response-identifier="RESPONSE2"/><qti-modal-feedback/></qti-item-body><qti-feedback-block show-hide="hide">\t</qti-feedback-block></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"text-entry","responseDeclarations":[{"identifier":"A","cardinality":"single","baseType":"identifier","correctResponse":{"value":[]}},{"identifier":"","cardinality":"ordered","baseType":"float","correctResponse":{"value":["é<𝑥 a\\n"]}},{"identifier":"A","cardinality":"single","baseType":"","correctResponse":{"value":["1"]}}],"outcomeDeclarations":[{"identifier":"INCORRECT","cardinality":"ordered","baseType":"float"}]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="a&amp;\tQ" adaptive="false" time-dependent="false"><qti-response-declaration identifier="A" cardinality="" base-type="identifier"><qti-correct-response/></qti-response-declaration><qti-response-declaration cardinality="ordered" base-type="float"><qti-correct-response><qti-value>&#233;&lt;&#x1D465; a\n</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="A"><qti-correct-response><qti-value>1</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="INCORRECT" cardinality="ordered" base-type="float"/><qti-item-body><p xmlns=""></p><p xmlns=""><!-- note --></p><qti-text-entry-interaction response-identifier="RESPONSE2"/><qti-modal-feedback/></qti-item-body><qti-feedback-block show-hide="hide">\t</qti-feedback-block></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"identifier":"item-1","title":"&ééQQ𝑥","adaptive":"true"},"qti-response-declaration":[{"_attributes":{"base-type":"directedPair"},"qti-correct-response":{"qti-value":"é"}},{"_attributes":{"identifier":"INCORRECT","base-type":"point"}}],"qti-outcome-declaration":{"_attributes":{"identifier":"A","base-type":"float"}},"qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"p":{"_":"a","_attributes":{"xmlns":""}},"qti-modal-feedback":[{"_":"𝑥<","_attributes":{"outcome-identifier":"FEEDBACK","identifier":"B","show-hide":"hide"}},{"_":"𝑥","_attributes":{"outcome-identifier":"FEEDBACK","identifier":"x y","show-hide":"show"}}]},"qti-response-processing":"","qti-feedback-block":{"_":"é𝑥","_attributes":{"show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus identifier="item-1" title="&amp;ééQQ𝑥" adaptive="true"><qti-response-declaration base-type="directedPair"><qti-correct-response><qti-value><?p?>é</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="INCORRECT" base-type="point"/><qti-outcome-declaration identifier="A" base-type="float"/><qti-item-body><style xmlns="">p{}</style><p xmlns="">a</p><qti-modal-feedback outcome-identifier="FEEDBACK" identifier="B" show-hide="hide">&#x1D465;&lt;</qti-modal-feedback><qti-modal-feedback outcome-identifier="FEEDBACK" identifier="x y" show-hide="show">𝑥</qti-modal-feedback></qti-item-body><qti-response-processing/><qti-feedback-block show-hide="show">é&#x1D465;<!-- note --></qti-feedback-block></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-stimulus identifier="item-1" title="&amp;ééQQ𝑥" adaptive="true"><qti-response-declaration base-type="directedPair"><qti-correct-response><qti-value><?p?>é</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="INCORRECT" base-type="point"/><qti-outcome-declaration identifier="A" base-type="float"/><qti-item-body><style xmlns="">p{}</style><p xmlns="">a</p><qti-modal-feedback outcome-identifier="FEEDBACK" identifier="B" show-hide="hide">&#x1D465;&lt;</qti-modal-feedback><qti-modal-feedback outcome-identifier="FEEDBACK" identifier="x y" show-hide="show">𝑥</qti-modal-feedback></qti-item-body><qti-response-processing/><qti-feedback-block show-hide="show">é&#x1D465;<!-- note --></qti-feedback-block></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"item-1","adaptive":"true","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"RESPONSE","cardinality":"bogus","base-type":"bogus"},"qti-correct-response":{"qti-value":["\\"é  Ω","Ω>"]},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"SCORE","cardinality":"multiple","base-type":"float"},"qti-correct-response":""}],"qti-outcome-declaration":{"_attributes":{"base-type":""},"qti-default-value":{"qti-value":"a"}},"qti-assessment-stimulus-ref":[{"_attributes":{"href":"s1.xml"}},{"_attributes":{"href":"s1.xml"}}],"qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"p":[{"_attributes":{"xmlns":""}},{"_":"a","_attributes":{"xmlns":""}}],"qti-order-interaction":{"_attributes":{"response-identifier":"RESPONSE2"},"qti-simple-choice":[{"_":">Ω","_attributes":{"data-catalog-idref":"c1"}},{"_attributes":{"identifier":"x y","data-catalog-idref":"c1"}}]},"qti-custom-operator":{"_attributes":{"class":"com.example.Other","definition":"https://alphatest.alpha.school/x"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" adaptive="true" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="bogus" base-type="bogus"><qti-correct-response><qti-value>&quot;&eacute;  <!--c-->&Omega;\n&nbsp;<?keep me?></qti-value><qti-value>&Omega;<?keep me?><?p?>&gt;<![CDATA[]]></qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="SCORE" cardinality="multiple" base-type="float"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration base-type=""><qti-default-value><qti-value>a  </qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-assessment-stimulus-ref href="s1.xml"/><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns=""> </p><p xmlns="">  a</p><qti-order-interaction response-identifier="RESPONSE2"><qti-simple-choice data-catalog-idref="c1">&nbsp;&gt;&Omega;</qti-simple-choice><qti-simple-choice identifier="x y" data-catalog-idref="c1"/></qti-order-interaction><qti-custom-operator class="com.example.Other" definition="https://alphatest.alpha.school/x"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"","type":"order","responseDeclarations":[{"identifier":"RESPONSE","cardinality":"single","baseType":"bogus","correctResponse":{"value":["\\"é  Ω\\n ","Ω>"]}},{"identifier":"SCORE","cardinality":"multiple","baseType":"float","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"","cardinality":"","baseType":""}]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" adaptive="true" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="bogus" base-type="bogus"><qti-correct-response><qti-value>&quot;&eacute;  <!--c-->&Omega;\n&nbsp;<?keep me?></qti-value><qti-value>&Omega;<?keep me?><?p?>&gt;<![CDATA[]]></qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="SCORE" cardinality="multiple" base-type="float"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration base-type=""><qti-default-value><qti-value>a  </qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-assessment-stimulus-ref href="s1.xml"/><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns=""> </p><p xmlns="">  a</p><qti-order-interaction response-identifier="RESPONSE2"><qti-simple-choice data-catalog-idref="c1">&nbsp;&gt;&Omega;</qti-simple-choice><qti-simple-choice identifier="x y" data-catalog-idref="c1"/></qti-order-interaction><qti-custom-operator class="com.example.Other" definition="https://alphatest.alpha.school/x"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","title":"aa ","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"B","cardinality":"single","base-type":"point"}},{"_attributes":{"cardinality":"bogus"},"q:qti-correct-response":""}],"q:qti-outcome-declaration":[{"_attributes":{"identifier":"SCORE"}},{"_attributes":{"identifier":"RESPONSE","cardinality":"","base-type":"point"},"q:qti-default-value":{"q:qti-value":""}}],"q:qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s2","href":"s1.xml"}},{"_attributes":{"identifier":"s1","href":"s1.xml"}}],"q:qti-item-body":{"p":[{"_":"𝑥  <𝑥","_attributes":{"xmlns":""}},{"_":"Ω","_attributes":{"xmlns":""}}],"q:qti-choice-interaction":{"_attributes":{"response-identifier":"B"}}},"q:qti-response-processing":{"_attributes":{"template":"other"},"q:qti-response-condition":{"q:qti-response-if":{"q:qti-match":{"q:qti-variable":{"_attributes":{"identifier":"INCORRECT"}}},"q:qti-set-outcome-value":{"_attributes":{"identifier":"FEEDBACK"},"q:qti-base-value":{"_attributes":{"base-type":"string"}}}}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/1/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/1/baseType",
          },
          {
            detail:
              'Invalid option: expected one of "single"|"multiple"|"ordered"|"record" (2 times)',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2", "s1"],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="aa\t" time-dependent="false"><q:qti-response-declaration identifier="B" cardinality="single" base-type="point"/><q:qti-response-declaration cardinality="bogus"><q:qti-correct-response/></q:qti-response-declaration><q:qti-outcome-declaration identifier="SCORE"/><q:qti-outcome-declaration identifier="RESPONSE" cardinality="" base-type="point"><q:qti-default-value><q:qti-value/></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-item-body><p xmlns="">&#x1D465;  &lt;&#x1D465;</p><p xmlns=""> &Omega;</p><q:qti-choice-interaction response-identifier="B"/></q:qti-item-body><q:qti-response-processing template="other"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="INCORRECT"/></q:qti-match><q:qti-set-outcome-value identifier="FEEDBACK"><q:qti-base-value base-type="string"><!-- note --> \n</q:qti-base-value></q:qti-set-outcome-value></q:qti-response-if></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"aa ","type":"choice","responseDeclarations":[{"identifier":"B","cardinality":"single","baseType":"point","correctResponse":{"value":[]}},{"identifier":"","cardinality":"single","baseType":"","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"SCORE","cardinality":"","baseType":""},{"identifier":"RESPONSE","cardinality":"","baseType":"point"}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":" \\n","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"INCORRECT"}}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="aa\t" time-dependent="false"><q:qti-response-declaration identifier="B" cardinality="single" base-type="point"/><q:qti-response-declaration cardinality="bogus"><q:qti-correct-response/></q:qti-response-declaration><q:qti-outcome-declaration identifier="SCORE"/><q:qti-outcome-declaration identifier="RESPONSE" cardinality="" base-type="point"><q:qti-default-value><q:qti-value/></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-item-body><p xmlns="">&#x1D465;  &lt;&#x1D465;</p><p xmlns=""> &Omega;</p><q:qti-choice-interaction response-identifier="B"/></q:qti-item-body><q:qti-response-processing template="other"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="INCORRECT"/></q:qti-match><q:qti-set-outcome-value identifier="FEEDBACK"><q:qti-base-value base-type="string"><!-- note --> \n</q:qti-base-value></q:qti-set-outcome-value></q:qti-response-if></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"A","cardinality":"multiple"},"qti-correct-response":{"qti-value":["éx < y & zé","x < y & z","é Ω"]},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"base-type":"point"}}],"qti-outcome-declaration":[{"_attributes":{"identifier":"","cardinality":"","base-type":"identifier"},"qti-default-value":{"qti-value":"éΩ𝑥𝑥"}},{"_attributes":{"identifier":"","cardinality":"ordered","base-type":""},"qti-default-value":{"qti-value":""}}],"qti-assessment-stimulus-ref":[{"_attributes":{"href":"s1.xml"}},{"_attributes":{"identifier":"s2","href":"s1.xml"}}],"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c4"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"𝑥\\tZed","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":""},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"x < y & zéx < y & z","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c3"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"a","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"p":[{"_":"é","_attributes":{"xmlns":""}},{"_":"<\\t𝑥","_attributes":{"xmlns":""}}],"qti-gap-match-interaction":{"_attributes":{"response-identifier":"INCORRECT"}},"qti-match-interaction":{"_attributes":{"response-identifier":"A"},"qti-simple-choice":[{"_":"&","_attributes":{"identifier":""}},{"_":"<","_attributes":{"identifier":"A","data-catalog-idref":"c1"}}]},"qti-modal-feedback":{"_":"x < y & z<","_attributes":{"outcome-identifier":"RESPONSE","identifier":"x y","show-hide":"show"}},"qti-feedback-inline":{"_":"a","_attributes":{"outcome-identifier":"B","identifier":"RESPONSE2","show-hide":"show"}}},"qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"}},"qti-modal-feedback":{"_":"<  Ω","_attributes":{"outcome-identifier":"x y","identifier":"A"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as multiple",
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/1/identifier",
          },
          {
            detail: "Too small: expected string to have >=1 characters (2 times)",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as ordered",
            pointer: "#/outcomeDeclarations/1/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2"],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" time-dependent="false"><qti-response-declaration identifier="A" cardinality="multiple"><qti-correct-response><qti-value>&#233;<![CDATA[x < y & z]]><?p?>&#233;</qti-value><qti-value>&nbsp;<!-- note --><![CDATA[x < y & z]]></qti-value><qti-value>&eacute; &Omega;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration base-type="point"/><qti-outcome-declaration identifier="" cardinality="" base-type="identifier"><qti-default-value><qti-value>é&Omega;𝑥𝑥</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="" cardinality="ordered" base-type=""><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-catalog-info><qti-catalog id="c4"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&#x1D465;\tZed</span></qti-html-content></qti-card></qti-catalog><qti-catalog id=""><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><![CDATA[x < y & z]]>&#233;<![CDATA[x < y & z]]></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">a</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">&nbsp;&eacute;</p><p xmlns="">&lt;\t&#x1D465;</p><qti-gap-match-interaction response-identifier="INCORRECT"/><qti-match-interaction response-identifier="A"><qti-simple-choice identifier="">&amp;</qti-simple-choice><qti-simple-choice identifier="A" data-catalog-idref="c1">&lt;&nbsp;</qti-simple-choice></qti-match-interaction><qti-modal-feedback outcome-identifier="RESPONSE" identifier="x y" show-hide="show">  <![CDATA[x < y & z]]>&lt;<![CDATA[]]></qti-modal-feedback><qti-feedback-inline outcome-identifier="B" identifier="RESPONSE2" show-hide="show">a<![CDATA[]]></qti-feedback-inline></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/><qti-modal-feedback outcome-identifier="x y" identifier="A">&lt;  &Omega;</qti-modal-feedback></qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"","type":"match","responseDeclarations":[{"identifier":"A","cardinality":"multiple","baseType":"","correctResponse":{"value":["éx < y & zé"," x < y & z","é Ω"]}},{"identifier":"","cardinality":"single","baseType":"point","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"","cardinality":"","baseType":"identifier"},{"identifier":"","cardinality":"ordered","baseType":""}],"responseProcessing":{"templateType":"map_response","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" time-dependent="false"><qti-response-declaration identifier="A" cardinality="multiple"><qti-correct-response><qti-value>&#233;<![CDATA[x < y & z]]><?p?>&#233;</qti-value><qti-value>&nbsp;<!-- note --><![CDATA[x < y & z]]></qti-value><qti-value>&eacute; &Omega;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration base-type="point"/><qti-outcome-declaration identifier="" cardinality="" base-type="identifier"><qti-default-value><qti-value>é&Omega;𝑥𝑥</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="" cardinality="ordered" base-type=""><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-catalog-info><qti-catalog id="c4"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&#x1D465;\tZed</span></qti-html-content></qti-card></qti-catalog><qti-catalog id=""><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><![CDATA[x < y & z]]>&#233;<![CDATA[x < y & z]]></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">a</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">&nbsp;&eacute;</p><p xmlns="">&lt;\t&#x1D465;</p><qti-gap-match-interaction response-identifier="INCORRECT"/><qti-match-interaction response-identifier="A"><qti-simple-choice identifier="">&amp;</qti-simple-choice><qti-simple-choice identifier="A" data-catalog-idref="c1">&lt;&nbsp;</qti-simple-choice></qti-match-interaction><qti-modal-feedback outcome-identifier="RESPONSE" identifier="x y" show-hide="show">  <![CDATA[x < y & z]]>&lt;<![CDATA[]]></qti-modal-feedback><qti-feedback-inline outcome-identifier="B" identifier="RESPONSE2" show-hide="show">a<![CDATA[]]></qti-feedback-inline></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/><qti-modal-feedback outcome-identifier="x y" identifier="A">&lt;  &Omega;</qti-modal-feedback></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"item-1","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"B","base-type":"float"},"qti-correct-response":{"qti-value":["0.3",""]}},"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"","href":"s1.xml"}},"qti-item-body":{"style":{"_attributes":{"xmlns":""}},"qti-match-interaction":{"_attributes":{"response-identifier":"B"},"qti-prompt":{"_":"Zed𝑥","_attributes":{"data-catalog-idref":"c1"}}},"qti-feedback-inline":{"_":"𝑥","_attributes":{"outcome-identifier":"FEEDBACK","identifier":"","show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.AsyncScore"}}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.AsyncScore" requires a "definition" attribute with a valid URL',
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" adaptive="true" time-dependent="false"><qti-response-declaration identifier="B" base-type="float"><qti-correct-response><qti-value>0.3</qti-value><qti-value/></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-item-body><style xmlns=""></style><qti-match-interaction response-identifier="B"><qti-prompt data-catalog-idref="c1">Zed𝑥</qti-prompt></qti-match-interaction><qti-feedback-inline outcome-identifier="FEEDBACK" identifier="" show-hide="hide">&#x1D465;</qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.AsyncScore"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"","type":"match","responseDeclarations":[{"identifier":"B","cardinality":"single","baseType":"float","correctResponse":{"value":["0.3"]}}],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" adaptive="true" time-dependent="false"><qti-response-declaration identifier="B" base-type="float"><qti-correct-response><qti-value>0.3</qti-value><qti-value/></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-item-body><style xmlns=""></style><qti-match-interaction response-identifier="B"><qti-prompt data-catalog-idref="c1">Zed𝑥</qti-prompt></qti-match-interaction><qti-feedback-inline outcome-identifier="FEEDBACK" identifier="" show-hide="hide">&#x1D465;</qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.AsyncScore"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","title":"&< ","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"cardinality":"single","base-type":"identifier"},"qti-correct-response":{"qti-value":["10","0.1"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE2","lower-bound":"0.1"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://example.com/other" title="&amp;&lt;\t" time-dependent="false"><qti-response-declaration cardinality="single" base-type="identifier"><qti-correct-response><qti-value>10</qti-value><qti-value>0.1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="RESPONSE2" lower-bound="0.1"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://example.com/other" title="&amp;&lt;\t" time-dependent="false"><qti-response-declaration cardinality="single" base-type="identifier"><qti-correct-response><qti-value>10</qti-value><qti-value>0.1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="RESPONSE2" lower-bound="0.1"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","title":"𝑥 ","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"","base-type":"bogus"},"q:qti-correct-response":{"q:qti-value":"ax < y & zéa"}},{"_attributes":{"identifier":"SCORE","cardinality":"ordered","base-type":"point"},"q:qti-correct-response":{"q:qti-value":["<&é","é\\téé"]}}],"q:qti-outcome-declaration":[{"_attributes":{"identifier":"B","cardinality":"single","base-type":"float"}},{"_attributes":{"identifier":"RESPONSE","cardinality":"","base-type":"identifier"}}],"q:qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s2","href":"s1.xml"}},"q:qti-item-body":{"style":{"_":"a & b","_attributes":{"xmlns":""}},"q:qti-slider-interaction":{"_attributes":{"response-identifier":"SCORE"}},"q:qti-modal-feedback":{"_":"éZed\\"","_attributes":{"outcome-identifier":"FEEDBACK","identifier":"","show-hide":"hide"}}},"q:qti-response-processing":{"q:qti-response-condition":{"q:qti-response-if":{"q:qti-match":{"q:qti-variable":""}},"q:qti-response-else":{"q:qti-set-outcome-value":{"q:qti-base-value":{"_attributes":{"base-type":"string"}}}}}},"q:qti-feedback-block":{"_":"< >","_attributes":{"outcome-identifier":"SCORE","identifier":"x y"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/1/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2"],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="𝑥\t" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="" base-type="bogus"><q:qti-correct-response><q:qti-value>a<![CDATA[x < y & z]]>&eacute;a</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="SCORE" cardinality="ordered" base-type="point"><q:qti-correct-response><q:qti-value>&lt;<?keep me?>&amp;&#233;</q:qti-value><q:qti-value>é\té&#233;</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="B" cardinality="single" base-type="float"/><q:qti-outcome-declaration identifier="RESPONSE" cardinality="" base-type="identifier"/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-item-body><style xmlns="">a &amp; b</style><q:qti-slider-interaction response-identifier="SCORE"/><q:qti-modal-feedback outcome-identifier="FEEDBACK" identifier="" show-hide="hide">&eacute;Zed&quot;</q:qti-modal-feedback></q:qti-item-body><q:qti-response-processing><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable/></q:qti-match></q:qti-response-if><q:qti-response-else><q:qti-set-outcome-value><q:qti-base-value base-type="string"/></q:qti-set-outcome-value></q:qti-response-else></q:qti-response-condition></q:qti-response-processing><q:qti-feedback-block outcome-identifier="SCORE" identifier="x y">&lt;&nbsp;&gt;</q:qti-feedback-block></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"𝑥 ","type":"slider","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"bogus","correctResponse":{"value":["ax < y & zéa"]}},{"identifier":"SCORE","cardinality":"ordered","baseType":"point","correctResponse":{"value":["<&é","é\\téé"]}}],"outcomeDeclarations":[{"identifier":"B","cardinality":"single","baseType":"float"},{"identifier":"RESPONSE","cardinality":"","baseType":"identifier"}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="𝑥\t" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="" base-type="bogus"><q:qti-correct-response><q:qti-value>a<![CDATA[x < y & z]]>&eacute;a</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="SCORE" cardinality="ordered" base-type="point"><q:qti-correct-response><q:qti-value>&lt;<?keep me?>&amp;&#233;</q:qti-value><q:qti-value>é\té&#233;</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="B" cardinality="single" base-type="float"/><q:qti-outcome-declaration identifier="RESPONSE" cardinality="" base-type="identifier"/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-item-body><style xmlns="">a &amp; b</style><q:qti-slider-interaction response-identifier="SCORE"/><q:qti-modal-feedback outcome-identifier="FEEDBACK" identifier="" show-hide="hide">&eacute;Zed&quot;</q:qti-modal-feedback></q:qti-item-body><q:qti-response-processing><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable/></q:qti-match></q:qti-response-if><q:qti-response-else><q:qti-set-outcome-value><q:qti-base-value base-type="string"/></q:qti-set-outcome-value></q:qti-response-else></q:qti-response-condition></q:qti-response-processing><q:qti-feedback-block outcome-identifier="SCORE" identifier="x y">&lt;&nbsp;&gt;</q:qti-feedback-block></q:qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="INCORRECT" cardinality="bogus" base-type="directedPair"><q:qti-correct-response/></q:qti-response-declaration><q:qti-response-declaration cardinality="bogus" base-type="bogus"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="RESPONSE" base-type="identifier"><q:qti-correct-response><q:qti-value>0</q:qti-value><q:qti-value>0.3</q:qti-value><q:qti-value>5</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="SCORE" cardinality="bogus"><q:qti-default-value><q:qti-value>a&lt;<!-- note -->  </q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-item-body><style xmlns="">]]>x</style><p xmlns="">&lt;</p><p xmlns=""></p><q:qti-portable-custom-interaction custom-interaction-type-identifier="" response-identifier="x y"/><q:qti-match-interaction response-identifier="B"><q:qti-prompt>&nbsp;&nbsp;&Omega;&eacute;</q:qti-prompt><q:qti-simple-choice identifier="" data-catalog-idref="c1">&Omega;  </q:qti-simple-choice><q:qti-simple-choice identifier="FEEDBACK" data-catalog-idref="c3">&#233;<![CDATA[x < y & z]]><!-- note -->&Omega;</q:qti-simple-choice></q:qti-match-interaction><q:qti-feedback-inline outcome-identifier="CORRECT" identifier="A" show-hide="show"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"title":"","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"","cardinality":"bogus","base-type":"float"},"qti-correct-response":{"qti-value":""}},"qti-outcome-declaration":{"_attributes":{"identifier":"B","cardinality":"","base-type":"bogus"},"qti-default-value":{"qti-value":""}},"qti-catalog-info":"","qti-item-body":{"p":{"_":"Ωé\\té","_attributes":{"xmlns":""}},"qti-slider-interaction":{"_attributes":{"response-identifier":"INCORRECT","step":"abc","lower-bound":"2.5","upper-bound":"0.1"}},"qti-feedback-block":{"_":"\\"","_attributes":{"outcome-identifier":"","identifier":"INCORRECT","show-hide":"hide"}}},"qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"}},"qti-feedback-inline":{"_":"aé","_attributes":{"outcome-identifier":"A"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item title="" adaptive="false" time-dependent="false"><qti-response-declaration identifier="" cardinality="bogus" base-type="float"><qti-correct-response><qti-value><!--c--></qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="B" cardinality="" base-type="bogus"><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-catalog-info/><qti-item-body><p xmlns="">&Omega;é\t&eacute;</p><qti-slider-interaction response-identifier="INCORRECT" step="abc" lower-bound="2.5" upper-bound="0.1"/><qti-feedback-block outcome-identifier="" identifier="INCORRECT" show-hide="hide"><?keep me?>&quot;</qti-feedback-block></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/><qti-feedback-inline outcome-identifier="A">a&eacute;</qti-feedback-inline></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item title="" adaptive="false" time-dependent="false"><qti-response-declaration identifier="" cardinality="bogus" base-type="float"><qti-correct-response><qti-value><!--c--></qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="B" cardinality="" base-type="bogus"><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-catalog-info/><qti-item-body><p xmlns="">&Omega;é\t&eacute;</p><qti-slider-interaction response-identifier="INCORRECT" step="abc" lower-bound="2.5" upper-bound="0.1"/><qti-feedback-block outcome-identifier="" identifier="INCORRECT" show-hide="hide"><?keep me?>&quot;</qti-feedback-block></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/><qti-feedback-inline outcome-identifier="A">a&eacute;</qti-feedback-inline></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"SCORE","cardinality":"single","base-type":"point"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"cardinality":"ordered","base-type":"bogus"}}],"qti-outcome-declaration":[{"_attributes":{"identifier":"A","cardinality":"record","base-type":"bogus"},"qti-default-value":{"qti-value":"𝑥é"}},{"_attributes":{"identifier":"x y","cardinality":"bogus","base-type":"string"}}],"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s1","href":"s1.xml"}},"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":""},"qti-card":{"qti-html-content":{"span":{"_":"\\">\\n<","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c4"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"a 𝑥é","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"qti-choice-interaction":{"_attributes":{"response-identifier":"INCORRECT"},"qti-prompt":"a\\"","qti-simple-choice":[{"_":"<","_attributes":{"identifier":"RESPONSE2","data-catalog-idref":"c3"}},{"_":"Ω<","_attributes":{"identifier":"CORRECT","data-catalog-idref":"c1"}}]},"qti-match-interaction":{"_attributes":{"response-identifier":"CORRECT"},"qti-prompt":{"_":"\\"é\\"<","_attributes":{"data-catalog-idref":""}},"qti-simple-choice":{"_":">\\t𝑥","_attributes":{"identifier":"RESPONSE2","data-catalog-idref":"c1"}}},"qti-feedback-inline":[{"_attributes":{"outcome-identifier":"","identifier":"RESPONSE2","show-hide":"hide"}},{"_":"𝑥  é","_attributes":{"outcome-identifier":"FEEDBACK","identifier":"x y"}}],"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.AsyncScore"}}},"qti-response-processing":{"_attributes":{"template":"other"},"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":{"_attributes":{"identifier":"INCORRECT"}}}}}},"qti-modal-feedback":{"_attributes":{"outcome-identifier":"","identifier":"RESPONSE","show-hide":"show"}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.AsyncScore" requires a "definition" attribute with a valid URL',
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="" time-dependent="false"><qti-response-declaration identifier="SCORE" cardinality="single" base-type="point"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration cardinality="ordered" base-type="bogus"/><qti-outcome-declaration identifier="A" cardinality="record" base-type="bogus"><qti-default-value><qti-value><?keep me?>𝑥&eacute;\n</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="x y" cardinality="bogus" base-type="string"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog id=""><qti-card><qti-html-content><span data-catalog-idref="c4">&quot;&gt;\n&lt;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c4"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">a&nbsp;&#x1D465;&#233;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><qti-choice-interaction response-identifier="INCORRECT"><qti-prompt><![CDATA[]]>a&quot;</qti-prompt><qti-simple-choice identifier="RESPONSE2" data-catalog-idref="c3"><?keep me?><!-- note -->&lt;</qti-simple-choice><qti-simple-choice identifier="CORRECT" data-catalog-idref="c1">&Omega;&lt;\n</qti-simple-choice></qti-choice-interaction><qti-match-interaction response-identifier="CORRECT"><qti-prompt data-catalog-idref="">&quot;&eacute;&quot;&lt;</qti-prompt><qti-simple-choice identifier="RESPONSE2" data-catalog-idref="c1">&gt;\t𝑥 </qti-simple-choice></qti-match-interaction><qti-feedback-inline outcome-identifier="" identifier="RESPONSE2" show-hide="hide">&nbsp;</qti-feedback-inline><qti-feedback-inline outcome-identifier="FEEDBACK" identifier="x y">&#x1D465;  &eacute;</qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.AsyncScore"/></qti-item-body><qti-response-processing template="other"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="INCORRECT"/></qti-match></qti-response-if></qti-response-condition></qti-response-processing><qti-modal-feedback outcome-identifier="" identifier="RESPONSE" show-hide="show"><?keep me?></qti-modal-feedback></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://example.com/other" identifier="" time-dependent="false"><qti-response-declaration identifier="SCORE" cardinality="single" base-type="point"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration cardinality="ordered" base-type="bogus"/><qti-outcome-declaration identifier="A" cardinality="record" base-type="bogus"><qti-default-value><qti-value><?keep me?>𝑥&eacute;\n</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="x y" cardinality="bogus" base-type="string"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog id=""><qti-card><qti-html-content><span data-catalog-idref="c4">&quot;&gt;\n&lt;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c4"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">a&nbsp;&#x1D465;&#233;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><qti-choice-interaction response-identifier="INCORRECT"><qti-prompt><![CDATA[]]>a&quot;</qti-prompt><qti-simple-choice identifier="RESPONSE2" data-catalog-idref="c3"><?keep me?><!-- note -->&lt;</qti-simple-choice><qti-simple-choice identifier="CORRECT" data-catalog-idref="c1">&Omega;&lt;\n</qti-simple-choice></qti-choice-interaction><qti-match-interaction response-identifier="CORRECT"><qti-prompt data-catalog-idref="">&quot;&eacute;&quot;&lt;</qti-prompt><qti-simple-choice identifier="RESPONSE2" data-catalog-idref="c1">&gt;\t𝑥 </qti-simple-choice></qti-match-interaction><qti-feedback-inline outcome-identifier="" identifier="RESPONSE2" show-hide="hide">&nbsp;</qti-feedback-inline><qti-feedback-inline outcome-identifier="FEEDBACK" identifier="x y">&#x1D465;  &eacute;</qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.AsyncScore"/></qti-item-body><qti-response-processing template="other"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="INCORRECT"/></qti-match></qti-response-if></qti-response-condition></qti-response-processing><qti-modal-feedback outcome-identifier="" identifier="RESPONSE" show-hide="show"><?keep me?></qti-modal-feedback></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","title":"","adaptive":"true","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"","base-type":"string"},"qti-correct-response":{"qti-value":["éx < y & z\\t&","x < y & z",">"]}},{"_attributes":{"cardinality":"record"},"qti-correct-response":{"qti-value":["",""]}}],"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s1","href":"s1.xml"}},"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c4"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"é","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c2"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"𝑥𝑥𝑥","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"p":{"_":"éa","_attributes":{"xmlns":""}}},"qti-response-processing":{"_attributes":{"template":"other"},"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":{"_attributes":{"identifier":""}}},"qti-set-outcome-value":{"_attributes":{"identifier":"x y"},"qti-variable":{"_attributes":{"identifier":"INCORRECT"}}}}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" title="" adaptive="true" time-dependent="false"><qti-response-declaration identifier="" base-type="string"><qti-correct-response><qti-value>&eacute;<![CDATA[x < y & z]]>\t<![CDATA[]]>&amp;<?keep me?></qti-value><qti-value> <![CDATA[]]><![CDATA[x < y & z]]>&nbsp;</qti-value><qti-value><?keep me?>&gt;</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration cardinality="record"><qti-correct-response><qti-value/><qti-value/></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog id="c4"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&eacute;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c2"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"> &#x1D465;𝑥𝑥</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">p{}</style><p xmlns="">&eacute;a&nbsp;\n</p></qti-item-body><qti-response-processing template="other"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier=""/></qti-match><qti-set-outcome-value identifier="x y"><qti-variable identifier="INCORRECT"/></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://example.com/other" title="" adaptive="true" time-dependent="false"><qti-response-declaration identifier="" base-type="string"><qti-correct-response><qti-value>&eacute;<![CDATA[x < y & z]]>\t<![CDATA[]]>&amp;<?keep me?></qti-value><qti-value> <![CDATA[]]><![CDATA[x < y & z]]>&nbsp;</qti-value><qti-value><?keep me?>&gt;</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration cardinality="record"><qti-correct-response><qti-value/><qti-value/></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog id="c4"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&eacute;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c2"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"> &#x1D465;𝑥𝑥</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">p{}</style><p xmlns="">&eacute;a&nbsp;\n</p></qti-item-body><qti-response-processing template="other"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier=""/></qti-match><qti-set-outcome-value identifier="x y"><qti-variable identifier="INCORRECT"/></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","title":"aa&","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"cardinality":"single","base-type":"string"},"q:qti-correct-response":{"q:qti-value":["2.5","5","-1"]}},"q:qti-outcome-declaration":[{"_attributes":{"cardinality":"ordered","base-type":""},"q:qti-default-value":{"q:qti-value":""}},{"_attributes":{"identifier":"SCORE","cardinality":"single"}}],"q:qti-catalog-info":"","q:qti-item-body":{"p":[{"_":"\\"𝑥é","_attributes":{"xmlns":""}},{"_":"𝑥","_attributes":{"xmlns":""}}],"q:qti-portable-custom-interaction":"","q:qti-modal-feedback":{"_":"é<𝑥𝑥","_attributes":{"identifier":"x y"}},"qti-custom-operator":{"_attributes":{"class":"com.example.Other","definition":"https://abc.execute-api.us-west-2.amazonaws.com/x"}}},"q:qti-feedback-inline":{"_":"Zed","_attributes":{"outcome-identifier":"A","identifier":"RESPONSE","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as ordered",
            pointer: "#/outcomeDeclarations/0/baseType",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/outcomeDeclarations/1/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="aa&amp;" adaptive="false" time-dependent="false"><q:qti-response-declaration cardinality="single" base-type="string"><q:qti-correct-response><q:qti-value>2.5</q:qti-value><q:qti-value>5</q:qti-value><q:qti-value>-1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration cardinality="ordered" base-type=""><q:qti-default-value><q:qti-value/></q:qti-default-value></q:qti-outcome-declaration><q:qti-outcome-declaration identifier="SCORE" cardinality="single"/><q:qti-catalog-info/><q:qti-item-body><p xmlns="">&quot;&#x1D465;é&nbsp;</p><p xmlns="">&#x1D465;</p><q:qti-portable-custom-interaction/><q:qti-modal-feedback identifier="x y">&#233;&lt;𝑥&#x1D465;</q:qti-modal-feedback><qti-custom-operator class="com.example.Other" definition="https://abc.execute-api.us-west-2.amazonaws.com/x"/></q:qti-item-body><q:qti-feedback-inline outcome-identifier="A" identifier="RESPONSE" show-hide="hide">Zed<![CDATA[]]>\n</q:qti-feedback-inline></q:qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"aa&","type":"portable-custom","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"string","correctResponse":{"value":["2.5","5","-1"]}}],"outcomeDeclarations":[{"identifier":"","cardinality":"ordered","baseType":""},{"identifier":"SCORE","cardinality":"single","baseType":""}]}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="aa&amp;" adaptive="false" time-dependent="false"><q:qti-response-declaration cardinality="single" base-type="string"><q:qti-correct-response><q:qti-value>2.5</q:qti-value><q:qti-value>5</q:qti-value><q:qti-value>-1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration cardinality="ordered" base-type=""><q:qti-default-value><q:qti-value/></q:qti-default-value></q:qti-outcome-declaration><q:qti-outcome-declaration identifier="SCORE" cardinality="single"/><q:qti-catalog-info/><q:qti-item-body><p xmlns="">&quot;&#x1D465;é&nbsp;</p><p xmlns="">&#x1D465;</p><q:qti-portable-custom-interaction/><q:qti-modal-feedback identifier="x y">&#233;&lt;𝑥&#x1D465;</q:qti-modal-feedback><qti-custom-operator class="com.example.Other" definition="https://abc.execute-api.us-west-2.amazonaws.com/x"/></q:qti-item-body><q:qti-feedback-inline outcome-identifier="A" identifier="RESPONSE" show-hide="hide">Zed<![CDATA[]]>\n</q:qti-feedback-inline></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","title":"&Q𝑥𝑥 𝑥","adaptive":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"A"},"q:qti-correct-response":{"q:qti-value":["0","10",""]}},"q:qti-outcome-declaration":{"_attributes":{"identifier":"B","cardinality":"multiple","base-type":""},"q:qti-default-value":{"q:qti-value":" "}},"q:qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s1","href":"s1.xml"}},{"_attributes":{"identifier":"s1","href":"s1.xml"}}],"q:qti-item-body":{"p":{"_attributes":{"xmlns":""}}},"q:qti-feedback-block":{"_":">éΩ","_attributes":{"identifier":"x y"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as multiple",
            pointer: "#/outcomeDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s1", "s1"],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="&amp;Q𝑥𝑥\t𝑥" adaptive="false"><q:qti-response-declaration identifier="A"><q:qti-correct-response><q:qti-value>0</q:qti-value><q:qti-value>10</q:qti-value><q:qti-value/></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="B" cardinality="multiple" base-type=""><q:qti-default-value><q:qti-value>&nbsp;<!-- note --></q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-item-body><p xmlns="">  </p></q:qti-item-body><q:qti-feedback-block identifier="x y">&gt;&#233;&Omega;</q:qti-feedback-block></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[{"identifier":"A","cardinality":"single","baseType":"","correctResponse":{"value":["0","10"]}}],"outcomeDeclarations":[{"identifier":"B","cardinality":"multiple","baseType":""}]}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="&amp;Q𝑥𝑥\t𝑥" adaptive="false"><q:qti-response-declaration identifier="A"><q:qti-correct-response><q:qti-value>0</q:qti-value><q:qti-value>10</q:qti-value><q:qti-value/></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="B" cardinality="multiple" base-type=""><q:qti-default-value><q:qti-value>&nbsp;<!-- note --></q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-item-body><p xmlns="">  </p></q:qti-item-body><q:qti-feedback-block identifier="x y">&gt;&#233;&Omega;</q:qti-feedback-block></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"identifier":"item-1","title":"\\"","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"base-type":"bogus"},"qti-correct-response":{"qti-value":["ééé","ΩéaΩZed"]}},{"_attributes":{"identifier":"x y","cardinality":"single"},"qti-correct-response":{"qti-value":["𝑥Ω𝑥","é  é𝑥"]}}],"qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"p":{"_":"\\"","_attributes":{"xmlns":""}},"qti-slider-interaction":{"_attributes":{"response-identifier":"B","step":"-1","lower-bound":"0.1"}},"qti-feedback-inline":{"_":"é>","_attributes":{"show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.FRQGraderScore","definition":"http://abc.lambda-url.us-east-1.on.aws/"}}},"qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"}},"qti-modal-feedback":{"_":"é","_attributes":{"outcome-identifier":"INCORRECT","identifier":"RESPONSE2","show-hide":"hide"}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.FRQGraderScore" definition URL must use HTTPS, got: "http:"',
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus identifier="item-1" title="&quot;" time-dependent="false"><qti-response-declaration base-type="bogus"><qti-correct-response><qti-value>é&#233;&#233;</qti-value><qti-value>&nbsp;<!-- note -->&Omega;<?p?>&#233;a&Omega;Zed</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="x y" cardinality="single"><qti-correct-response><qti-value>&#x1D465;<!--c-->&Omega;𝑥</qti-value><qti-value>&#233;<?p?>  &eacute;𝑥</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&quot;</p><qti-slider-interaction response-identifier="B" step="-1" lower-bound="0.1"/><qti-feedback-inline show-hide="hide">&#233;<?keep me?>&gt;</qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="http://abc.lambda-url.us-east-1.on.aws/"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/><qti-modal-feedback outcome-identifier="INCORRECT" identifier="RESPONSE2" show-hide="hide">&eacute;</qti-modal-feedback></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-stimulus identifier="item-1" title="&quot;" time-dependent="false"><qti-response-declaration base-type="bogus"><qti-correct-response><qti-value>é&#233;&#233;</qti-value><qti-value>&nbsp;<!-- note -->&Omega;<?p?>&#233;a&Omega;Zed</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="x y" cardinality="single"><qti-correct-response><qti-value>&#x1D465;<!--c-->&Omega;𝑥</qti-value><qti-value>&#233;<?p?>  &eacute;𝑥</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&quot;</p><qti-slider-interaction response-identifier="B" step="-1" lower-bound="0.1"/><qti-feedback-inline show-hide="hide">&#233;<?keep me?>&gt;</qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="http://abc.lambda-url.us-east-1.on.aws/"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/><qti-modal-feedback outcome-identifier="INCORRECT" identifier="RESPONSE2" show-hide="hide">&eacute;</qti-modal-feedback></qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: An element named '_' cannot be stored as content",
        status: 400,
      },
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="&lt;é&quot;" adaptive="true" time-dependent="false"><p><_/></p><qti-response-declaration identifier="" base-type="bogus"><qti-correct-response><qti-value>\t&quot;  &eacute;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="INCORRECT" cardinality="bogus" base-type="string"><qti-correct-response><qti-value><![CDATA[x < y & z]]>\tZed<!--c-->𝑥<!-- note -->&eacute; </qti-value><qti-value><?keep me?>&quot;\nZed</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-item-body><style xmlns="">.options > * { color: red }</style><qti-portable-custom-interaction custom-interaction-type-identifier="" response-identifier="x y"/><qti-order-interaction><qti-simple-choice data-catalog-idref="c1"/><qti-simple-choice identifier="RESPONSE" data-catalog-idref="c1">&quot;&amp;<!-- note --></qti-simple-choice></qti-order-interaction><qti-feedback-inline identifier="FEEDBACK" show-hide="hide">\n&gt;</qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="https://alphatest.alpha.school/x"/></qti-item-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The processing instruction target 'a:b' contains a colon",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="&amp;&amp;a aQ" adaptive="false" time-dependent="false"><qti-response-declaration cardinality="bogus" base-type="identifier"><qti-correct-response><qti-value>&eacute;<?keep me?>&gt;&Omega;<b>World</b>&amp;&#x1D465;<![CDATA[]]><!-- note --></qti-value><qti-value><!-- note --><?p?>&#233;&eacute; </qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration cardinality="bogus" base-type="float"><qti-correct-response><qti-value>0</qti-value><qti-value>0.1</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="RESPONSE" cardinality="multiple" base-type="float"><qti-default-value><qti-value> a&amp;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-item-body><p xmlns="">&gt;&amp;&eacute;<!-- note --></p><qti-text-entry-interaction><qti-simple-choice identifier="x y" data-catalog-idref="c3"><!-- note --><![CDATA[x < y & z]]></qti-simple-choice><qti-simple-choice identifier="RESPONSE2" data-catalog-idref="c3">&gt;a&lt;</qti-simple-choice></qti-text-entry-interaction><qti-portable-custom-interaction custom-interaction-type-identifier="desmos" response-identifier=""/><qti-feedback-block outcome-identifier="INCORRECT" identifier=""/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/></qti-assessment-item><?a:b data?>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: An element named '_' cannot be stored as content",
        status: 400,
      },
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" adaptive="false" time-dependent="false"><_>x</_><qti-response-declaration identifier="B" cardinality="record" base-type="identifier"/><qti-response-declaration base-type="point"><qti-correct-response/></qti-response-declaration><qti-response-declaration identifier="INCORRECT" cardinality="single" base-type="float"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration cardinality=""/><qti-outcome-declaration identifier="RESPONSE" cardinality="" base-type="bogus"><qti-default-value><qti-value>  é&gt;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-assessment-stimulus-ref identifier=""/><qti-catalog-info><qti-catalog><qti-card><qti-html-content><span data-catalog-idref="c4"><![CDATA[x < y & z]]><![CDATA[x < y & z]]>é<![CDATA[x < y & z]]></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">𝑥&eacute;\n&eacute;</p><p xmlns="">\na𝑥</p><qti-feedback-block show-hide="hide">&Omega;  </qti-feedback-block><qti-modal-feedback outcome-identifier="A" identifier="CORRECT"><!-- note --></qti-modal-feedback></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/><qti-feedback-block outcome-identifier="x y" identifier="FEEDBACK" show-hide="show">&gt;&#x1D465; 𝑥</qti-feedback-block></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: An element named '_' cannot be stored as content",
        status: 400,
      },
    },
    case: '<qti-assessment-stimulus xmlns="http://example.com/other" identifier="" title="&amp;\t" adaptive="false" time-dependent="false"><p><_/></p><qti-response-declaration cardinality="" base-type="identifier"><qti-correct-response><qti-value>1</qti-value><qti-value>-1</qti-value><qti-value>10</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="INCORRECT" step="-1" lower-bound="2.5" upper-bound="abc"/></qti-item-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","title":"","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"x y","base-type":"float"},"q:qti-correct-response":""},"q:qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s1","href":"s1.xml"}},{"_attributes":{"identifier":"s2","href":"s1.xml"}}],"q:qti-item-body":{"q:qti-choice-interaction":{"_attributes":{"response-identifier":"RESPONSE2"}},"q:qti-hotspot-interaction":{"_attributes":{"response-identifier":"FEEDBACK"},"q:qti-simple-choice":[{"_attributes":{"identifier":"A"}},{"_":"𝑥Zed","_attributes":{"data-catalog-idref":"c1"}}]}},"q:qti-response-processing":{"q:qti-response-condition":{"q:qti-response-if":{"q:qti-match":{"q:qti-variable":""}}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: ["s1", "s2"],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="x y" base-type="float"><q:qti-correct-response/></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-item-body><q:qti-choice-interaction response-identifier="RESPONSE2"/><q:qti-hotspot-interaction response-identifier="FEEDBACK"><q:qti-simple-choice identifier="A"/><q:qti-simple-choice data-catalog-idref="c1">&#x1D465;Zed</q:qti-simple-choice></q:qti-hotspot-interaction></q:qti-item-body><q:qti-response-processing><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable/></q:qti-match></q:qti-response-if></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"choice","responseDeclarations":[{"identifier":"x y","cardinality":"single","baseType":"float","correctResponse":{"value":[]}}],"outcomeDeclarations":[],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="x y" base-type="float"><q:qti-correct-response/></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-item-body><q:qti-choice-interaction response-identifier="RESPONSE2"/><q:qti-hotspot-interaction response-identifier="FEEDBACK"><q:qti-simple-choice identifier="A"/><q:qti-simple-choice data-catalog-idref="c1">&#x1D465;Zed</q:qti-simple-choice></q:qti-hotspot-interaction></q:qti-item-body><q:qti-response-processing><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable/></q:qti-match></q:qti-response-if></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","title":"Q 𝑥","adaptive":"false"},"q:qti-outcome-declaration":{"_attributes":{"identifier":"FEEDBACK","cardinality":""},"q:qti-default-value":{"q:qti-value":"a"}},"q:qti-catalog-info":{"q:qti-catalog":[{"_attributes":{"id":"c3"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"Zedé","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c1"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"é","_attributes":{"data-catalog-idref":"c4"}}}}}]},"q:qti-item-body":{"p":{"_":"\\"","_attributes":{"xmlns":""}},"q:qti-choice-interaction":{"q:qti-simple-choice":{"_":">","_attributes":{"identifier":"x y","data-catalog-idref":"c1"}}},"q:qti-feedback-inline":[{"_":"&<x < y & za","_attributes":{"outcome-identifier":"SCORE","identifier":"INCORRECT","show-hide":"show"}},{"_":"Zed𝑥  Zed","_attributes":{"outcome-identifier":"RESPONSE","identifier":"FEEDBACK","show-hide":"show"}}],"q:qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.FRQGraderScore","definition":"https://api.platform.learnwith.ai/x"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="Q\t𝑥" adaptive="false"><q:qti-outcome-declaration identifier="FEEDBACK" cardinality=""><q:qti-default-value><q:qti-value>a</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-catalog-info><q:qti-catalog id="c3"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">Zed&eacute;\n&nbsp;</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c1"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"><?keep me?>&#233;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns="">&quot;<!-- note -->\n</p><q:qti-choice-interaction><q:qti-simple-choice identifier="x y" data-catalog-idref="c1">&gt;</q:qti-simple-choice></q:qti-choice-interaction><q:qti-feedback-inline outcome-identifier="SCORE" identifier="INCORRECT" show-hide="show">&amp;&lt;<![CDATA[x < y & z]]>a</q:qti-feedback-inline><q:qti-feedback-inline outcome-identifier="RESPONSE" identifier="FEEDBACK" show-hide="show">Zed𝑥  Zed</q:qti-feedback-inline><q:qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="https://api.platform.learnwith.ai/x"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"Q 𝑥","type":"choice","responseDeclarations":[],"outcomeDeclarations":[{"identifier":"FEEDBACK","cardinality":"","baseType":""}]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="Q\t𝑥" adaptive="false"><q:qti-outcome-declaration identifier="FEEDBACK" cardinality=""><q:qti-default-value><q:qti-value>a</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-catalog-info><q:qti-catalog id="c3"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">Zed&eacute;\n&nbsp;</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c1"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"><?keep me?>&#233;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns="">&quot;<!-- note -->\n</p><q:qti-choice-interaction><q:qti-simple-choice identifier="x y" data-catalog-idref="c1">&gt;</q:qti-simple-choice></q:qti-choice-interaction><q:qti-feedback-inline outcome-identifier="SCORE" identifier="INCORRECT" show-hide="show">&amp;&lt;<![CDATA[x < y & z]]>a</q:qti-feedback-inline><q:qti-feedback-inline outcome-identifier="RESPONSE" identifier="FEEDBACK" show-hide="show">Zed𝑥  Zed</q:qti-feedback-inline><q:qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="https://api.platform.learnwith.ai/x"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"","title":" é","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"CORRECT","base-type":"string"},"q:qti-correct-response":{"q:qti-value":["2.5","0.1"]}},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE2","step":"0.1","upper-bound":"-1"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="\té" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="CORRECT" base-type="string"><q:qti-correct-response><q:qti-value>2.5</q:qti-value><q:qti-value>0.1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="RESPONSE2" step="0.1" upper-bound="-1"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":" é","type":"slider","responseDeclarations":[{"identifier":"CORRECT","cardinality":"single","baseType":"string","correctResponse":{"value":["2.5","0.1"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="\té" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="CORRECT" base-type="string"><q:qti-correct-response><q:qti-value>2.5</q:qti-value><q:qti-value>0.1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="RESPONSE2" step="0.1" upper-bound="-1"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"item-1","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"x y","cardinality":"single","base-type":"bogus"},"qti-correct-response":{"qti-value":["abc","0"]}},"qti-outcome-declaration":[{"_attributes":{"identifier":"x y","cardinality":"bogus","base-type":"bogus"}},{"_attributes":{"identifier":"FEEDBACK","cardinality":"","base-type":"float"},"qti-default-value":{"qti-value":"<"}}],"qti-catalog-info":{"qti-catalog":{"_attributes":{"id":"c3"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"<\\"","_attributes":{"data-catalog-idref":"c4"}}}}}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE2","step":"","lower-bound":"10"}},"qti-order-interaction":{"_attributes":{"response-identifier":"RESPONSE2"},"qti-simple-choice":[{"_":"𝑥","_attributes":{"identifier":"x y"}},{"_attributes":{"identifier":"CORRECT","data-catalog-idref":"c3"}}]},"qti-custom-operator":""},"qti-feedback-block":{"_attributes":{"outcome-identifier":"","identifier":"A","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail:
              'Invalid option: expected one of "single"|"multiple"|"ordered"|"record" (2 times)',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/outcomeDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" adaptive="true" time-dependent="false"><qti-response-declaration identifier="x y" cardinality="single" base-type="bogus"><qti-correct-response><qti-value>abc</qti-value><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="x y" cardinality="bogus" base-type="bogus"/><qti-outcome-declaration identifier="FEEDBACK" cardinality="" base-type="float"><qti-default-value><qti-value>\t&lt;</qti-value></qti-default-value></qti-outcome-declaration><qti-catalog-info><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&lt;&quot;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><qti-slider-interaction response-identifier="RESPONSE2" step="" lower-bound="10"/><qti-order-interaction response-identifier="RESPONSE2"><qti-simple-choice identifier="x y">𝑥<!-- note -->  <![CDATA[]]></qti-simple-choice><qti-simple-choice identifier="CORRECT" data-catalog-idref="c3"/></qti-order-interaction><qti-custom-operator/></qti-item-body><qti-feedback-block outcome-identifier="" identifier="A" show-hide="hide"/></qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"","type":"order","responseDeclarations":[{"identifier":"x y","cardinality":"single","baseType":"bogus","correctResponse":{"value":["abc","0"]}}],"outcomeDeclarations":[{"identifier":"x y","cardinality":"bogus","baseType":"bogus"},{"identifier":"FEEDBACK","cardinality":"","baseType":"float"}]}',
    },
    case: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" adaptive="true" time-dependent="false"><qti-response-declaration identifier="x y" cardinality="single" base-type="bogus"><qti-correct-response><qti-value>abc</qti-value><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="x y" cardinality="bogus" base-type="bogus"/><qti-outcome-declaration identifier="FEEDBACK" cardinality="" base-type="float"><qti-default-value><qti-value>\t&lt;</qti-value></qti-default-value></qti-outcome-declaration><qti-catalog-info><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&lt;&quot;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><qti-slider-interaction response-identifier="RESPONSE2" step="" lower-bound="10"/><qti-order-interaction response-identifier="RESPONSE2"><qti-simple-choice identifier="x y">𝑥<!-- note -->  <![CDATA[]]></qti-simple-choice><qti-simple-choice identifier="CORRECT" data-catalog-idref="c3"/></qti-order-interaction><qti-custom-operator/></qti-item-body><qti-feedback-block outcome-identifier="" identifier="A" show-hide="hide"/></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","title":"Q\\"& a","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"base-type":"bogus"},"qti-correct-response":{"qti-value":"𝑥\\nZeda"}},{"_attributes":{"base-type":"string"},"qti-correct-response":{"qti-value":"ΩééΩ\\né&Zed"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}}],"qti-outcome-declaration":[{"_attributes":{"identifier":"RESPONSE2","cardinality":"bogus","base-type":"bogus"}},{"_attributes":{"identifier":"CORRECT","cardinality":"ordered"}}],"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"","href":"s1.xml"}},"qti-item-body":{"p":[{"_attributes":{"xmlns":""}},{"_":"&","_attributes":{"xmlns":""}}],"qti-feedback-inline":{"_attributes":{"outcome-identifier":"x y","identifier":"RESPONSE","show-hide":"hide"}},"qti-feedback-block":{"_attributes":{"outcome-identifier":"SCORE","identifier":"INCORRECT","show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.AsyncScore","definition":""}}},"qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.AsyncScore" requires a "definition" attribute with a valid URL',
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" title="Q&quot;&amp;\ta" time-dependent="false"><qti-response-declaration base-type="bogus"><qti-correct-response><qti-value><![CDATA[]]>𝑥\nZeda</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration base-type="string"><qti-correct-response><qti-value>&Omega;&#233;é&Omega;\n&#233;&amp;Zed</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="RESPONSE2" cardinality="bogus" base-type="bogus"/><qti-outcome-declaration identifier="CORRECT" cardinality="ordered"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-item-body><p xmlns=""></p><p xmlns="">&amp;</p><qti-feedback-inline outcome-identifier="x y" identifier="RESPONSE" show-hide="hide"/><qti-feedback-block outcome-identifier="SCORE" identifier="INCORRECT" show-hide="hide"/><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition=""/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-item xmlns="http://example.com/other" title="Q&quot;&amp;\ta" time-dependent="false"><qti-response-declaration base-type="bogus"><qti-correct-response><qti-value><![CDATA[]]>𝑥\nZeda</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration base-type="string"><qti-correct-response><qti-value>&Omega;&#233;é&Omega;\n&#233;&amp;Zed</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="RESPONSE2" cardinality="bogus" base-type="bogus"/><qti-outcome-declaration identifier="CORRECT" cardinality="ordered"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-item-body><p xmlns=""></p><p xmlns="">&amp;</p><qti-feedback-inline outcome-identifier="x y" identifier="RESPONSE" show-hide="hide"/><qti-feedback-block outcome-identifier="SCORE" identifier="INCORRECT" show-hide="hide"/><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition=""/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: XML Parse error: Entity 'unknownEntity' is not declared",
        status: 400,
      },
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="Qé&lt; &quot;\t">&unknownEntity;<qti-response-declaration identifier="CORRECT" cardinality="record" base-type="bogus"/><qti-response-declaration identifier="CORRECT" base-type="bogus"><qti-correct-response><qti-value><?p?>&amp;&lt;\n&amp;</qti-value><qti-value><![CDATA[x < y & z]]>&#233;&gt;Zed<!--c-->éé&#233;</qti-value><qti-value>a&gt;&quot;a<b>World</b>\t&nbsp;<?keep me?></qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration base-type="float"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="directedPair"/><qti-catalog-info><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">𝑥&#x1D465;&quot;\n</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">]]>x</style><p xmlns=""></p><p xmlns="">&nbsp;a&lt;</p></qti-item-body><qti-response-processing template="map_response match_correct"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="B"/></qti-match><qti-set-outcome-value identifier="RESPONSE2"><qti-variable identifier="x y"/></qti-set-outcome-value><qti-set-outcome-value identifier="A"><qti-variable/></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The document has a DOCTYPE declaration, which is not allowed",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><!DOCTYPE qti-assessment-item><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="Qa 𝑥a\t" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="B" base-type="point"/><q:qti-response-declaration base-type="identifier"><q:qti-correct-response><q:qti-value>é&lt;&gt;<![CDATA[x < y & z]]>&eacute;&nbsp;&#x1D465;</q:qti-value><q:qti-value>&#233;&eacute;&lt;&Omega;<!--c-->&lt;é</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="RESPONSE2" cardinality="ordered"><q:qti-correct-response><q:qti-value>10</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-item-body><q:qti-feedback-block outcome-identifier="CORRECT"><?keep me?>  &#233;\n</q:qti-feedback-block></q:qti-item-body><q:qti-feedback-inline outcome-identifier="INCORRECT" show-hide="show">&Omega;&gt;<![CDATA[x < y & z]]></q:qti-feedback-inline></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://example.com/other","identifier":"x&y","title":" 𝑥\\"","adaptive":"true","time-dependent":"false"},"qti-outcome-declaration":[{"_attributes":{"identifier":"B","cardinality":"record","base-type":""},"qti-default-value":{"qti-value":"𝑥&"}},{"_attributes":{"base-type":"bogus"}}],"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"","href":"s1.xml"}},{"_attributes":{"identifier":"s2","href":"s1.xml"}}],"qti-item-body":{"p":{"_":"é\\"\\"","_attributes":{"xmlns":""}},"qti-slider-interaction":{"_attributes":{"response-identifier":"CORRECT","step":"10","lower-bound":"1","upper-bound":"1"}},"qti-modal-feedback":{"_attributes":{"outcome-identifier":"RESPONSE2","identifier":"RESPONSE2","show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore","definition":"https://api.platform.learnwith.ai/x"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus xmlns="http://example.com/other" identifier="x&amp;y" title="\t𝑥&quot;" adaptive="true" time-dependent="false"><qti-outcome-declaration identifier="B" cardinality="record" base-type=""><qti-default-value><qti-value>𝑥&amp;&nbsp;<?keep me?></qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration base-type="bogus"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-item-body><p xmlns="">  &#233;&quot;&quot;</p><qti-slider-interaction response-identifier="CORRECT" step="10" lower-bound="1" upper-bound="1"/><qti-modal-feedback outcome-identifier="RESPONSE2" identifier="RESPONSE2" show-hide="hide"/><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://api.platform.learnwith.ai/x"/></qti-item-body></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-stimulus xmlns="http://example.com/other" identifier="x&amp;y" title="\t𝑥&quot;" adaptive="true" time-dependent="false"><qti-outcome-declaration identifier="B" cardinality="record" base-type=""><qti-default-value><qti-value>𝑥&amp;&nbsp;<?keep me?></qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration base-type="bogus"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-item-body><p xmlns="">  &#233;&quot;&quot;</p><qti-slider-interaction response-identifier="CORRECT" step="10" lower-bound="1" upper-bound="1"/><qti-modal-feedback outcome-identifier="RESPONSE2" identifier="RESPONSE2" show-hide="hide"/><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://api.platform.learnwith.ai/x"/></qti-item-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The processing instruction target 'a:b' contains a colon",
        status: 400,
      },
    },
    case: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title=" \t&lt;&lt;Q" adaptive="true"><q:qti-response-declaration identifier="RESPONSE" cardinality="bogus" base-type="point"><q:qti-correct-response/></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction step="abc" lower-bound="0.3" upper-bound=""/></q:qti-item-body></q:qti-assessment-item><?a:b data?>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"x&y","title":"&","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"B","cardinality":"","base-type":"directedPair"},"q:qti-correct-response":{"q:qti-value":"\\"Ωé  Ωé"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"cardinality":"","base-type":"bogus"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"","cardinality":"bogus","base-type":"directedPair"},"q:qti-correct-response":{"q:qti-value":["2.5","","10"]}}],"q:qti-catalog-info":{"q:qti-catalog":[{"_attributes":{"id":"c3"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c3"},"q:qti-card":{"q:qti-html-content":{"span":{"_":">","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c3"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}}]},"q:qti-item-body":{"p":[{"_":"x < y & zé𝑥a","_attributes":{"xmlns":""}},{"_attributes":{"xmlns":""}}],"q:qti-feedback-block":{"_":"\\"x < y & z","_attributes":{"outcome-identifier":"x y","identifier":"A","show-hide":"show"}},"q:qti-modal-feedback":{"_":"é","_attributes":{"outcome-identifier":"","show-hide":"hide"}}},"q:qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters (2 times)",
            pointer: "#/responseDeclarations/1/identifier",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/1/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="&amp;" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="B" cardinality="" base-type="directedPair"><q:qti-correct-response><q:qti-value>&quot;&Omega;&eacute;  &Omega;<![CDATA[]]>&eacute;</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration cardinality="" base-type="bogus"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="" cardinality="bogus" base-type="directedPair"><q:qti-correct-response><q:qti-value>2.5</q:qti-value><q:qti-value/><q:qti-value>10</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-catalog-info><q:qti-catalog id="c3"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c3"><q:qti-card><q:qti-html-content><span data-catalog-idref="c4">\t &gt;</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c3"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns=""><![CDATA[x < y & z]]>&eacute;𝑥a</p><p xmlns=""><![CDATA[]]>&nbsp;</p><q:qti-feedback-block outcome-identifier="x y" identifier="A" show-hide="show">&quot;<![CDATA[x < y & z]]></q:qti-feedback-block><q:qti-modal-feedback outcome-identifier="" show-hide="hide"><![CDATA[]]>&#233;</q:qti-modal-feedback></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/></q:qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"&","type":"unknown","responseDeclarations":[{"identifier":"B","cardinality":"single","baseType":"directedPair","correctResponse":{"value":["\\"Ωé  Ωé"]}},{"identifier":"","cardinality":"single","baseType":"bogus","correctResponse":{"value":[]}},{"identifier":"","cardinality":"single","baseType":"directedPair","correctResponse":{"value":["2.5","10"]}}],"outcomeDeclarations":[],"responseProcessing":{"templateType":"map_response","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="&amp;" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="B" cardinality="" base-type="directedPair"><q:qti-correct-response><q:qti-value>&quot;&Omega;&eacute;  &Omega;<![CDATA[]]>&eacute;</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration cardinality="" base-type="bogus"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="" cardinality="bogus" base-type="directedPair"><q:qti-correct-response><q:qti-value>2.5</q:qti-value><q:qti-value/><q:qti-value>10</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-catalog-info><q:qti-catalog id="c3"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c3"><q:qti-card><q:qti-html-content><span data-catalog-idref="c4">\t &gt;</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c3"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns=""><![CDATA[x < y & z]]>&eacute;𝑥a</p><p xmlns=""><![CDATA[]]>&nbsp;</p><q:qti-feedback-block outcome-identifier="x y" identifier="A" show-hide="show">&quot;<![CDATA[x < y & z]]></q:qti-feedback-block><q:qti-modal-feedback outcome-identifier="" show-hide="hide"><![CDATA[]]>&#233;</q:qti-modal-feedback></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"x&y","title":"Q\\"","adaptive":"false","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"A"}},{"_attributes":{"identifier":"CORRECT","base-type":"point"}}],"qti-outcome-declaration":{"_attributes":{"identifier":"SCORE","cardinality":"ordered","base-type":"directedPair"},"qti-default-value":{"qti-value":"é"}},"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"","href":"s1.xml"}},{"_attributes":{"href":"s1.xml"}}],"qti-item-body":{"style":{"_attributes":{"xmlns":""}},"p":[{"_":"éa","_attributes":{"xmlns":""}},{"_":"é𝑥","_attributes":{"xmlns":""}}],"qti-slider-interaction":{"_attributes":{"step":"10","upper-bound":"0"}},"qti-match-interaction":{"_attributes":{"response-identifier":"INCORRECT"},"qti-prompt":{"_attributes":{"data-catalog-idref":"c1"}},"qti-simple-choice":"Zed&"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="x&amp;y" title="Q&quot;" adaptive="false" time-dependent="false"><qti-response-declaration identifier="A"/><qti-response-declaration identifier="CORRECT" base-type="point"/><qti-outcome-declaration identifier="SCORE" cardinality="ordered" base-type="directedPair"><qti-default-value><qti-value>  &#233;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-assessment-stimulus-ref href="s1.xml"/><qti-item-body><style xmlns=""></style><p xmlns="">&eacute;a<?keep me?></p><p xmlns="">&eacute;𝑥</p><qti-slider-interaction step="10" upper-bound="0"/><qti-match-interaction response-identifier="INCORRECT"><qti-prompt data-catalog-idref="c1">\t  </qti-prompt><qti-simple-choice>Zed&amp;</qti-simple-choice></qti-match-interaction></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item identifier="x&amp;y" title="Q&quot;" adaptive="false" time-dependent="false"><qti-response-declaration identifier="A"/><qti-response-declaration identifier="CORRECT" base-type="point"/><qti-outcome-declaration identifier="SCORE" cardinality="ordered" base-type="directedPair"><qti-default-value><qti-value>  &#233;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-assessment-stimulus-ref href="s1.xml"/><qti-item-body><style xmlns=""></style><p xmlns="">&eacute;a<?keep me?></p><p xmlns="">&eacute;𝑥</p><qti-slider-interaction step="10" upper-bound="0"/><qti-match-interaction response-identifier="INCORRECT"><qti-prompt data-catalog-idref="c1">\t  </qti-prompt><qti-simple-choice>Zed&amp;</qti-simple-choice></qti-match-interaction></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"x y"},"q:qti-correct-response":{"q:qti-value":["10","0.3"]}},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"response-identifier":"CORRECT","lower-bound":"2.5","upper-bound":"-1"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="x y"><q:qti-correct-response><q:qti-value>10</q:qti-value><q:qti-value>0.3</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="CORRECT" lower-bound="2.5" upper-bound="-1"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"","type":"slider","responseDeclarations":[{"identifier":"x y","cardinality":"single","baseType":"","correctResponse":{"value":["10","0.3"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="x y"><q:qti-correct-response><q:qti-value>10</q:qti-value><q:qti-value>0.3</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="CORRECT" lower-bound="2.5" upper-bound="-1"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"","title":"aa  ","adaptive":"false","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"RESPONSE","cardinality":"multiple","base-type":"float"},"qti-correct-response":{"qti-value":["éa<Zed","<𝑥\\n>\\n𝑥Ω",{"b":"World"}]}},{"_attributes":{"base-type":"directedPair"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}}],"qti-item-body":{"style":{"_":"a & b","_attributes":{"xmlns":""}},"p":{"_":"\\"","_attributes":{"xmlns":""}},"qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":""}},"qti-feedback-block":{"_":"&𝑥x < y & z","_attributes":{"outcome-identifier":"x y","identifier":"FEEDBACK","show-hide":"show"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/1/identifier",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="aa\t\t" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="float"><qti-correct-response><qti-value>éa&lt;Zed&nbsp;  </qti-value><qti-value>&lt;𝑥\n&gt;\n𝑥&Omega;</qti-value><qti-value><b>World</b></qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration base-type="directedPair"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-item-body><style xmlns="">a &amp; b</style><p xmlns=""><![CDATA[]]>&quot;</p><qti-portable-custom-interaction custom-interaction-type-identifier=""/><qti-feedback-block outcome-identifier="x y" identifier="FEEDBACK" show-hide="show">&amp;𝑥<![CDATA[x < y & z]]>  </qti-feedback-block></qti-item-body></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"portable-custom","responseDeclarations":[{"identifier":"RESPONSE","cardinality":"multiple","baseType":"float","correctResponse":{"value":["éa<Zed   ","<𝑥\\n>\\n𝑥Ω"]}},{"identifier":"","cardinality":"single","baseType":"directedPair","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="aa\t\t" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="float"><qti-correct-response><qti-value>éa&lt;Zed&nbsp;  </qti-value><qti-value>&lt;𝑥\n&gt;\n𝑥&Omega;</qti-value><qti-value><b>World</b></qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration base-type="directedPair"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-item-body><style xmlns="">a &amp; b</style><p xmlns=""><![CDATA[]]>&quot;</p><qti-portable-custom-interaction custom-interaction-type-identifier=""/><qti-feedback-block outcome-identifier="x y" identifier="FEEDBACK" show-hide="show">&amp;𝑥<![CDATA[x < y & z]]>  </qti-feedback-block></qti-item-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://example.com/other","adaptive":"false"},"qti-outcome-declaration":[{"_attributes":{"identifier":"INCORRECT","cardinality":"","base-type":"string"}},{"_attributes":{"identifier":"CORRECT","cardinality":""}}],"qti-assessment-stimulus-ref":[{"_attributes":{"href":"s1.xml"}},{"_attributes":{"identifier":"s2"}}],"qti-item-body":{"p":[{"_":"Zed","_attributes":{"xmlns":""}},{"_":"𝑥  𝑥","_attributes":{"xmlns":""}}],"qti-custom-operator":{"_attributes":{"class":"com.example.Other","definition":"https://alphatest.alpha.school/x"}}},"qti-response-processing":""}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://example.com/other" adaptive="false"><qti-outcome-declaration identifier="INCORRECT" cardinality="" base-type="string"/><qti-outcome-declaration identifier="CORRECT" cardinality=""/><qti-assessment-stimulus-ref href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2"/><qti-item-body><p xmlns="">Zed\t</p><p xmlns="">&#x1D465;  &#x1D465;\n</p><qti-custom-operator class="com.example.Other" definition="https://alphatest.alpha.school/x"/></qti-item-body><qti-response-processing/></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://example.com/other" adaptive="false"><qti-outcome-declaration identifier="INCORRECT" cardinality="" base-type="string"/><qti-outcome-declaration identifier="CORRECT" cardinality=""/><qti-assessment-stimulus-ref href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2"/><qti-item-body><p xmlns="">Zed\t</p><p xmlns="">&#x1D465;  &#x1D465;\n</p><qti-custom-operator class="com.example.Other" definition="https://alphatest.alpha.school/x"/></qti-item-body><qti-response-processing/></qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: An element named '_attributes' cannot be stored as content",
        status: 400,
      },
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" adaptive="false"><_attributes/><q:qti-response-declaration identifier="CORRECT" cardinality="record"><q:qti-correct-response><q:qti-value>1</q:qti-value><q:qti-value>0.3</q:qti-value><q:qti-value>0</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-catalog-info><q:qti-catalog id=""><q:qti-card><q:qti-html-content><span data-catalog-idref="c4">&lt;é</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">𝑥&#233;a<?keep me?></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns="">𝑥&amp;</p><p xmlns=""> &eacute;</p></q:qti-item-body><q:qti-response-processing template="other"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="RESPONSE"/></q:qti-match></q:qti-response-if><q:qti-response-else/></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item title="&quot;" adaptive="false" time-dependent="false"><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1"/><qti-item-body><style xmlns="">]]>x</style><p xmlns="">&#x1D465;<![CDATA[]]></p><qti-portable-custom-interaction response-identifier="FEEDBACK"/><qti-custom-operator class="com.example.Other" definition="http://abc.lambda-url.us-east-1.on.aws/"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://example.com/other","identifier":"","title":"𝑥 &\\"𝑥 ","adaptive":"true","time-dependent":"false"},"qti-outcome-declaration":[{"_attributes":{"identifier":"x y","cardinality":"bogus","base-type":"identifier"},"qti-default-value":{"qti-value":"&"}},{"_attributes":{"identifier":"RESPONSE2","cardinality":"","base-type":"identifier"},"qti-default-value":{"qti-value":"a"}}],"qti-item-body":{"p":[{"_":">","_attributes":{"xmlns":""}},{"_":"Zed","_attributes":{"xmlns":""}}],"qti-upload-interaction":{"_attributes":{"response-identifier":"SCORE"},"qti-simple-choice":[{"_":"Zedé\\"","_attributes":{"identifier":"FEEDBACK"}},"𝑥\\nZed𝑥"]},"qti-feedback-inline":{"_attributes":{"show-hide":"hide"}},"qti-modal-feedback":{"_attributes":{"outcome-identifier":"x y","identifier":"INCORRECT","show-hide":"hide"}},"qti-custom-operator":""},"qti-response-processing":{"_attributes":{"template":"map_response match_correct"},"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":""},"qti-set-outcome-value":{"qti-base-value":""}},"qti-response-else":""}},"qti-feedback-block":{"_":"x < y & zé","_attributes":{"identifier":"SCORE","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus xmlns="http://example.com/other" identifier="" title="𝑥\t&amp;&quot;𝑥\t" adaptive="true" time-dependent="false"><qti-outcome-declaration identifier="x y" cardinality="bogus" base-type="identifier"><qti-default-value><qti-value>&amp;</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="RESPONSE2" cardinality="" base-type="identifier"><qti-default-value><qti-value>a</qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><p xmlns="">&gt;</p><p xmlns=""><![CDATA[]]>Zed</p><qti-upload-interaction response-identifier="SCORE"><qti-simple-choice identifier="FEEDBACK">Zed&#233;&quot;</qti-simple-choice><qti-simple-choice>𝑥\nZed&#x1D465;</qti-simple-choice></qti-upload-interaction><qti-feedback-inline show-hide="hide"><!-- note -->&nbsp;</qti-feedback-inline><qti-modal-feedback outcome-identifier="x y" identifier="INCORRECT" show-hide="hide">&nbsp;</qti-modal-feedback><qti-custom-operator/></qti-item-body><qti-response-processing template="map_response match_correct"><qti-response-condition><qti-response-if><qti-match><qti-variable/></qti-match><qti-set-outcome-value><qti-base-value/></qti-set-outcome-value></qti-response-if><qti-response-else/></qti-response-condition></qti-response-processing><qti-feedback-block identifier="SCORE" show-hide="hide">  <![CDATA[x < y & z]]>é</qti-feedback-block></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-stimulus xmlns="http://example.com/other" identifier="" title="𝑥\t&amp;&quot;𝑥\t" adaptive="true" time-dependent="false"><qti-outcome-declaration identifier="x y" cardinality="bogus" base-type="identifier"><qti-default-value><qti-value>&amp;</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="RESPONSE2" cardinality="" base-type="identifier"><qti-default-value><qti-value>a</qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><p xmlns="">&gt;</p><p xmlns=""><![CDATA[]]>Zed</p><qti-upload-interaction response-identifier="SCORE"><qti-simple-choice identifier="FEEDBACK">Zed&#233;&quot;</qti-simple-choice><qti-simple-choice>𝑥\nZed&#x1D465;</qti-simple-choice></qti-upload-interaction><qti-feedback-inline show-hide="hide"><!-- note -->&nbsp;</qti-feedback-inline><qti-modal-feedback outcome-identifier="x y" identifier="INCORRECT" show-hide="hide">&nbsp;</qti-modal-feedback><qti-custom-operator/></qti-item-body><qti-response-processing template="map_response match_correct"><qti-response-condition><qti-response-if><qti-match><qti-variable/></qti-match><qti-set-outcome-value><qti-base-value/></qti-set-outcome-value></qti-response-if><qti-response-else/></qti-response-condition></qti-response-processing><qti-feedback-block identifier="SCORE" show-hide="hide">  <![CDATA[x < y & z]]>é</qti-feedback-block></qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: An element named '_attributes' cannot be stored as content",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://example.com/other" adaptive="true"><_attributes/><qti-outcome-declaration identifier="x y" base-type="identifier"/><qti-catalog-info><qti-catalog id="c2"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">Zed&lt;&gt;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c2"><qti-card><qti-html-content><span data-catalog-idref="c4">ZedZed&#x1D465;𝑥</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">&gt;  </p><p xmlns="">&amp;&amp;</p><qti-text-entry-interaction response-identifier="INCORRECT"><qti-prompt data-catalog-idref="c2"/></qti-text-entry-interaction><qti-feedback-block outcome-identifier="x y" identifier="RESPONSE2" show-hide="hide"><!-- note --></qti-feedback-block></qti-item-body><qti-modal-feedback identifier="FEEDBACK" show-hide="show"><?keep me?></qti-modal-feedback></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: XML Parse error: Only one root element is allowed",
        status: 400,
      },
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item identifier="" title="&quot;" adaptive="false" time-dependent="false"><qti-response-declaration identifier="B" cardinality="multiple"><qti-correct-response><qti-value>5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="" lower-bound="5" upper-bound="0.3"/></qti-item-body></qti-assessment-item><extra/>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","title":"a𝑥Q&&","adaptive":"true"},"q:qti-response-declaration":[{"_attributes":{"cardinality":"ordered"},"q:qti-correct-response":{"q:qti-value":"Zedé"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"base-type":"float"}},{"_attributes":{"identifier":"x y","cardinality":"single","base-type":"bogus"},"q:qti-correct-response":""}],"q:qti-outcome-declaration":{"_attributes":{"identifier":"","cardinality":"single","base-type":""},"q:qti-default-value":{"q:qti-value":"𝑥>"}},"q:qti-assessment-stimulus-ref":{"_attributes":{"identifier":"","href":"s1.xml"}},"q:qti-catalog-info":{"q:qti-catalog":[{"_attributes":{"id":"c3"},"q:qti-card":{"q:qti-html-content":{"span":{"_":"x < y & zZed","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":""},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"x < y & zé","_attributes":{"data-catalog-idref":"c4"}}}}}]},"q:qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"p":{"_":"<","_attributes":{"xmlns":""}},"q:qti-feedback-block":{"_attributes":{"outcome-identifier":"INCORRECT","identifier":"FEEDBACK","show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.FRQGraderScore","definition":"https://abc.execute-api.us-west-2.amazonaws.com/x"}}},"q:qti-response-processing":{"_attributes":{"template":"map_response match_correct"},"q:qti-response-condition":{"q:qti-response-if":{"q:qti-match":{"q:qti-variable":""},"q:qti-set-outcome-value":[{"_attributes":{"identifier":"A"},"q:qti-variable":""},{"_attributes":{"identifier":"RESPONSE"},"q:qti-base-value":{"_attributes":{"base-type":"float"}}}]},"q:qti-response-else":{"q:qti-set-outcome-value":[{"_attributes":{"identifier":"B"},"q:qti-variable":{"_attributes":{"identifier":"x y"}}},{"_attributes":{"identifier":"A"},"q:qti-variable":{"_attributes":{"identifier":"x y"}}}]}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters (2 times)",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as ordered",
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/2/baseType",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/outcomeDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="a𝑥Q&amp;&amp;" adaptive="true"><q:qti-response-declaration cardinality="ordered"><q:qti-correct-response><q:qti-value>Zedé</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration base-type="float"/><q:qti-response-declaration identifier="x y" cardinality="single" base-type="bogus"><q:qti-correct-response/></q:qti-response-declaration><q:qti-outcome-declaration identifier="" cardinality="single" base-type=""><q:qti-default-value><q:qti-value>&#x1D465;&gt;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-catalog-info><q:qti-catalog id="c3"><q:qti-card><q:qti-html-content><span data-catalog-idref="c4"><![CDATA[x < y & z]]>Zed</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id=""><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"> <![CDATA[x < y & z]]>&eacute;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns="">p{}</style><p xmlns="">&lt;</p><q:qti-feedback-block outcome-identifier="INCORRECT" identifier="FEEDBACK" show-hide="hide"/><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="https://abc.execute-api.us-west-2.amazonaws.com/x"/></q:qti-item-body><q:qti-response-processing template="map_response match_correct"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable/></q:qti-match><q:qti-set-outcome-value identifier="A"><q:qti-variable/></q:qti-set-outcome-value><q:qti-set-outcome-value identifier="RESPONSE"><q:qti-base-value base-type="float">\t </q:qti-base-value></q:qti-set-outcome-value></q:qti-response-if><q:qti-response-else><q:qti-set-outcome-value identifier="B"><q:qti-variable identifier="x y"/></q:qti-set-outcome-value><q:qti-set-outcome-value identifier="A"><q:qti-variable identifier="x y"/></q:qti-set-outcome-value></q:qti-response-else></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"a𝑥Q&&","type":"unknown","responseDeclarations":[{"identifier":"","cardinality":"ordered","baseType":"","correctResponse":{"value":["Zedé"]}},{"identifier":"","cardinality":"single","baseType":"float","correctResponse":{"value":[]}},{"identifier":"x y","cardinality":"single","baseType":"bogus","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"","cardinality":"single","baseType":""}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"A","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"x y"}}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="a𝑥Q&amp;&amp;" adaptive="true"><q:qti-response-declaration cardinality="ordered"><q:qti-correct-response><q:qti-value>Zedé</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration base-type="float"/><q:qti-response-declaration identifier="x y" cardinality="single" base-type="bogus"><q:qti-correct-response/></q:qti-response-declaration><q:qti-outcome-declaration identifier="" cardinality="single" base-type=""><q:qti-default-value><q:qti-value>&#x1D465;&gt;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-catalog-info><q:qti-catalog id="c3"><q:qti-card><q:qti-html-content><span data-catalog-idref="c4"><![CDATA[x < y & z]]>Zed</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id=""><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"> <![CDATA[x < y & z]]>&eacute;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns="">p{}</style><p xmlns="">&lt;</p><q:qti-feedback-block outcome-identifier="INCORRECT" identifier="FEEDBACK" show-hide="hide"/><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="https://abc.execute-api.us-west-2.amazonaws.com/x"/></q:qti-item-body><q:qti-response-processing template="map_response match_correct"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable/></q:qti-match><q:qti-set-outcome-value identifier="A"><q:qti-variable/></q:qti-set-outcome-value><q:qti-set-outcome-value identifier="RESPONSE"><q:qti-base-value base-type="float">\t </q:qti-base-value></q:qti-set-outcome-value></q:qti-response-if><q:qti-response-else><q:qti-set-outcome-value identifier="B"><q:qti-variable identifier="x y"/></q:qti-set-outcome-value><q:qti-set-outcome-value identifier="A"><q:qti-variable identifier="x y"/></q:qti-set-outcome-value></q:qti-response-else></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"INCORRECT","base-type":"point"},"q:qti-correct-response":{"q:qti-value":"ééZed"}},{"_attributes":{"identifier":"CORRECT","cardinality":"ordered","base-type":"string"}}],"q:qti-catalog-info":"","q:qti-item-body":{"p":[{"_":"&éa","_attributes":{"xmlns":""}},{"_attributes":{"xmlns":""}}],"q:qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":"desmos","response-identifier":"RESPONSE"}},"q:qti-gap-match-interaction":{"_attributes":{"response-identifier":"x y"},"q:qti-prompt":"\\n   ","q:qti-simple-choice":[{"_":">é","_attributes":{"identifier":"RESPONSE","data-catalog-idref":"c3"}},{"_attributes":{"identifier":"","data-catalog-idref":"c1"}}]},"q:qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.AsyncScore","definition":"https://abc123.lambda-url.us-east-1.on.aws/grade"}}},"q:qti-response-processing":"","q:qti-modal-feedback":{"_":"&x < y & z","_attributes":{"outcome-identifier":"","identifier":"RESPONSE","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" time-dependent="false"><q:qti-response-declaration identifier="INCORRECT" base-type="point"><q:qti-correct-response><q:qti-value>é<!--c-->&eacute;<!-- note -->Zed</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="CORRECT" cardinality="ordered" base-type="string"/><q:qti-catalog-info/><q:qti-item-body><p xmlns="">&amp;éa</p><p xmlns=""></p><q:qti-portable-custom-interaction custom-interaction-type-identifier="desmos" response-identifier="RESPONSE"/><q:qti-gap-match-interaction response-identifier="x y"><q:qti-prompt><?keep me?>\n&nbsp;  </q:qti-prompt><q:qti-simple-choice identifier="RESPONSE" data-catalog-idref="c3">  &gt;&eacute;</q:qti-simple-choice><q:qti-simple-choice identifier="" data-catalog-idref="c1">&nbsp;&nbsp;<![CDATA[]]></q:qti-simple-choice></q:qti-gap-match-interaction><q:qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://abc123.lambda-url.us-east-1.on.aws/grade"/></q:qti-item-body><q:qti-response-processing/><q:qti-modal-feedback outcome-identifier="" identifier="RESPONSE" show-hide="show">&amp;<![CDATA[x < y & z]]></q:qti-modal-feedback></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"gap-match","responseDeclarations":[{"identifier":"INCORRECT","cardinality":"single","baseType":"point","correctResponse":{"value":["ééZed"]}},{"identifier":"CORRECT","cardinality":"ordered","baseType":"string","correctResponse":{"value":[]}}],"outcomeDeclarations":[],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" time-dependent="false"><q:qti-response-declaration identifier="INCORRECT" base-type="point"><q:qti-correct-response><q:qti-value>é<!--c-->&eacute;<!-- note -->Zed</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="CORRECT" cardinality="ordered" base-type="string"/><q:qti-catalog-info/><q:qti-item-body><p xmlns="">&amp;éa</p><p xmlns=""></p><q:qti-portable-custom-interaction custom-interaction-type-identifier="desmos" response-identifier="RESPONSE"/><q:qti-gap-match-interaction response-identifier="x y"><q:qti-prompt><?keep me?>\n&nbsp;  </q:qti-prompt><q:qti-simple-choice identifier="RESPONSE" data-catalog-idref="c3">  &gt;&eacute;</q:qti-simple-choice><q:qti-simple-choice identifier="" data-catalog-idref="c1">&nbsp;&nbsp;<![CDATA[]]></q:qti-simple-choice></q:qti-gap-match-interaction><q:qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://abc123.lambda-url.us-east-1.on.aws/grade"/></q:qti-item-body><q:qti-response-processing/><q:qti-modal-feedback outcome-identifier="" identifier="RESPONSE" show-hide="show">&amp;<![CDATA[x < y & z]]></q:qti-modal-feedback></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"item-1","title":"  a","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"","cardinality":"record","base-type":"bogus"},"qti-correct-response":{"qti-value":["2.5","10","0.3"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"lower-bound":"5"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="\t\ta" adaptive="true" time-dependent="false"><qti-response-declaration identifier="" cardinality="record" base-type="bogus"><qti-correct-response><qti-value>2.5</qti-value><qti-value>10</qti-value><qti-value>0.3</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction lower-bound="5"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"  a","type":"slider","responseDeclarations":[{"identifier":"","cardinality":"record","baseType":"bogus","correctResponse":{"value":["2.5","10","0.3"]}}],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="\t\ta" adaptive="true" time-dependent="false"><qti-response-declaration identifier="" cardinality="record" base-type="bogus"><qti-correct-response><qti-value>2.5</qti-value><qti-value>10</qti-value><qti-value>0.3</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction lower-bound="5"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"item-1","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"SCORE","cardinality":"ordered","base-type":"string"},"q:qti-correct-response":"","q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"x y","base-type":"bogus"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}}],"q:qti-outcome-declaration":{"_attributes":{"identifier":"SCORE","cardinality":"","base-type":"bogus"},"q:qti-default-value":{"q:qti-value":""}},"q:qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s2","href":"s1.xml"}},"q:qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"p":[{"_":"&Zed\\"","_attributes":{"xmlns":""}},{"_":"<  𝑥","_attributes":{"xmlns":""}}],"q:qti-portable-custom-interaction":[{"_attributes":{"custom-interaction-type-identifier":"","response-identifier":"B"}},""],"q:qti-custom-operator":{"_attributes":{"definition":"https://abc123.lambda-url.us-east-1.on.aws/grade"}}},"q:qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"},"q:qti-response-condition":{"q:qti-response-if":{"q:qti-match":{"q:qti-variable":{"_attributes":{"identifier":"B"}}}}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/1/baseType",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/outcomeDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2"],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="SCORE" cardinality="ordered" base-type="string"><q:qti-correct-response/><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="x y" base-type="bogus"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-outcome-declaration identifier="SCORE" cardinality="" base-type="bogus"><q:qti-default-value><q:qti-value/></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&amp;Zed<!-- note -->&quot;</p><p xmlns="">&lt;  𝑥</p><q:qti-portable-custom-interaction custom-interaction-type-identifier="" response-identifier="B"/><q:qti-portable-custom-interaction/><q:qti-custom-operator definition="https://abc123.lambda-url.us-east-1.on.aws/grade"/></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="B"/></q:qti-match></q:qti-response-if></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"portable-custom","responseDeclarations":[{"identifier":"SCORE","cardinality":"ordered","baseType":"string","correctResponse":{"value":[]}},{"identifier":"x y","cardinality":"single","baseType":"bogus","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"SCORE","cardinality":"","baseType":"bogus"}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"B"}}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="SCORE" cardinality="ordered" base-type="string"><q:qti-correct-response/><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="x y" base-type="bogus"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-outcome-declaration identifier="SCORE" cardinality="" base-type="bogus"><q:qti-default-value><q:qti-value/></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&amp;Zed<!-- note -->&quot;</p><p xmlns="">&lt;  𝑥</p><q:qti-portable-custom-interaction custom-interaction-type-identifier="" response-identifier="B"/><q:qti-portable-custom-interaction/><q:qti-custom-operator definition="https://abc123.lambda-url.us-east-1.on.aws/grade"/></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="B"/></q:qti-match></q:qti-response-if></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","title":"QQaaa","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"qti-correct-response":{"qti-value":["","0"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"","step":""}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" title="QQaaa" adaptive="false" time-dependent="false"><qti-response-declaration><qti-correct-response><qti-value/><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="" step=""/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-item xmlns="http://example.com/other" title="QQaaa" adaptive="false" time-dependent="false"><qti-response-declaration><qti-correct-response><qti-value/><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="" step=""/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"x&y","title":"a\\"a"},"qti-outcome-declaration":{"_attributes":{"identifier":"B","cardinality":"","base-type":"directedPair"}},"qti-item-body":{"p":[{"_":"é","_attributes":{"xmlns":""}},{"_attributes":{"xmlns":""}}],"qti-portable-custom-interaction":[{"_attributes":{"custom-interaction-type-identifier":"","response-identifier":"INCORRECT"}},{"_attributes":{"custom-interaction-type-identifier":"desmos","response-identifier":"A"}}]},"qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"},"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":{"_attributes":{"identifier":""}}},"qti-set-outcome-value":[{"qti-base-value":"<\\""},{"_attributes":{"identifier":"SCORE"},"qti-base-value":{"_":">","_attributes":{"base-type":"identifier"}}}]}}},"qti-modal-feedback":{"_attributes":{"outcome-identifier":"RESPONSE2","identifier":"x y","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="a&quot;a"><qti-outcome-declaration identifier="B" cardinality="" base-type="directedPair"/><qti-item-body><p xmlns="">&#233;</p><p xmlns=""></p><qti-portable-custom-interaction custom-interaction-type-identifier="" response-identifier="INCORRECT"/><qti-portable-custom-interaction custom-interaction-type-identifier="desmos" response-identifier="A"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier=""/></qti-match><qti-set-outcome-value><qti-base-value>&lt;<?keep me?>&quot;<!-- note --></qti-base-value></qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="identifier">&gt;<!-- note --><![CDATA[]]></qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing><qti-modal-feedback outcome-identifier="RESPONSE2" identifier="x y" show-hide="hide"/></qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"a\\"a","type":"portable-custom","responseDeclarations":[],"outcomeDeclarations":[{"identifier":"B","cardinality":"","baseType":"directedPair"}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"<","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="a&quot;a"><qti-outcome-declaration identifier="B" cardinality="" base-type="directedPair"/><qti-item-body><p xmlns="">&#233;</p><p xmlns=""></p><qti-portable-custom-interaction custom-interaction-type-identifier="" response-identifier="INCORRECT"/><qti-portable-custom-interaction custom-interaction-type-identifier="desmos" response-identifier="A"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier=""/></qti-match><qti-set-outcome-value><qti-base-value>&lt;<?keep me?>&quot;<!-- note --></qti-base-value></qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="identifier">&gt;<!-- note --><![CDATA[]]></qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing><qti-modal-feedback outcome-identifier="RESPONSE2" identifier="x y" show-hide="hide"/></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"item-1","adaptive":"true","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"RESPONSE","cardinality":"single","base-type":"directedPair"}},{"_attributes":{"cardinality":"record"},"qti-correct-response":{"qti-value":["abc","0.3","1"]}}],"qti-outcome-declaration":{"_attributes":{"identifier":"FEEDBACK","cardinality":"multiple","base-type":"point"}},"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s1","href":"s1.xml"}},"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c4"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"Zed","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c3"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"é","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c1"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"qti-gap-match-interaction":{"_attributes":{"response-identifier":"A"},"qti-simple-choice":[{"_":"é<","_attributes":{"identifier":"INCORRECT","data-catalog-idref":"c3"}},{"_":"éé<","_attributes":{"data-catalog-idref":"c3"}}]},"qti-feedback-inline":{"_":"&é\\tx < y & z","_attributes":{"outcome-identifier":"B","show-hide":"hide"}},"qti-modal-feedback":{"_attributes":{"outcome-identifier":"CORRECT","identifier":"","show-hide":"show"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.AsyncScore","definition":"https://my-store.inceptstore.com/x"}}},"qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"}},"qti-feedback-block":{"_":"> Ω","_attributes":{"outcome-identifier":"B","identifier":"RESPONSE2","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/1/identifier",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s1"],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" adaptive="true" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="directedPair"/><qti-response-declaration cardinality="record"><qti-correct-response><qti-value>abc</qti-value><qti-value>0.3</qti-value><qti-value>1</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality="multiple" base-type="point"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog id="c4"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&nbsp;&nbsp;Zed </span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><?keep me?><![CDATA[]]>&eacute;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">.options > * { color: red }</style><qti-gap-match-interaction response-identifier="A"><qti-simple-choice identifier="INCORRECT" data-catalog-idref="c3"><![CDATA[]]>&eacute;&lt;</qti-simple-choice><qti-simple-choice data-catalog-idref="c3">\t&eacute;&#233;&lt;</qti-simple-choice></qti-gap-match-interaction><qti-feedback-inline outcome-identifier="B" show-hide="hide">&amp;&#233;\t<![CDATA[x < y & z]]></qti-feedback-inline><qti-modal-feedback outcome-identifier="CORRECT" identifier="" show-hide="show"/><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://my-store.inceptstore.com/x"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/><qti-feedback-block outcome-identifier="B" identifier="RESPONSE2" show-hide="show">&gt; &Omega;</qti-feedback-block></qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"","type":"gap-match","responseDeclarations":[{"identifier":"RESPONSE","cardinality":"single","baseType":"directedPair","correctResponse":{"value":[]}},{"identifier":"","cardinality":"record","baseType":"","correctResponse":{"value":["abc","0.3","1"]}}],"outcomeDeclarations":[{"identifier":"FEEDBACK","cardinality":"multiple","baseType":"point"}],"responseProcessing":{"templateType":"map_response","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" adaptive="true" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="directedPair"/><qti-response-declaration cardinality="record"><qti-correct-response><qti-value>abc</qti-value><qti-value>0.3</qti-value><qti-value>1</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality="multiple" base-type="point"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog id="c4"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&nbsp;&nbsp;Zed </span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><?keep me?><![CDATA[]]>&eacute;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">.options > * { color: red }</style><qti-gap-match-interaction response-identifier="A"><qti-simple-choice identifier="INCORRECT" data-catalog-idref="c3"><![CDATA[]]>&eacute;&lt;</qti-simple-choice><qti-simple-choice data-catalog-idref="c3">\t&eacute;&#233;&lt;</qti-simple-choice></qti-gap-match-interaction><qti-feedback-inline outcome-identifier="B" show-hide="hide">&amp;&#233;\t<![CDATA[x < y & z]]></qti-feedback-inline><qti-modal-feedback outcome-identifier="CORRECT" identifier="" show-hide="show"/><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://my-store.inceptstore.com/x"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/><qti-feedback-block outcome-identifier="B" identifier="RESPONSE2" show-hide="show">&gt; &Omega;</qti-feedback-block></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"x&y","title":"𝑥","adaptive":"true"},"qti-response-declaration":{"_attributes":{"cardinality":"","base-type":"string"},"qti-correct-response":{"qti-value":["10","10"]}},"qti-outcome-declaration":{"_attributes":{"identifier":"FEEDBACK","cardinality":"","base-type":"float"},"qti-default-value":{"qti-value":"Zedx < y & z"}},"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s2","href":"s1.xml"}},{"_attributes":{"identifier":"","href":"s1.xml"}}],"qti-item-body":{"p":{"_":"𝑥","_attributes":{"xmlns":""}},"qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":"geogebra","response-identifier":"FEEDBACK"}},"qti-feedback-block":{"_":"&","_attributes":{"outcome-identifier":"CORRECT","identifier":"x y","show-hide":"hide"}}},"qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"},"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":{"_attributes":{"identifier":"INCORRECT"}}},"qti-set-outcome-value":[{"_attributes":{"identifier":""},"qti-variable":{"_attributes":{"identifier":"A"}}},{"_attributes":{"identifier":""},"qti-base-value":"<>"}]}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://example.com/other" identifier="x&amp;y" title="𝑥" adaptive="true"><qti-response-declaration cardinality="" base-type="string"><qti-correct-response><qti-value>10</qti-value><qti-value>10</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality="" base-type="float"><qti-default-value><qti-value>Zed<?keep me?><![CDATA[x < y & z]]>\t</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-item-body><p xmlns="">\n&nbsp;&#x1D465;</p><qti-portable-custom-interaction custom-interaction-type-identifier="geogebra" response-identifier="FEEDBACK"/><qti-feedback-block outcome-identifier="CORRECT" identifier="x y" show-hide="hide">&amp;</qti-feedback-block></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="INCORRECT"/></qti-match><qti-set-outcome-value identifier=""><qti-variable identifier="A"/></qti-set-outcome-value><qti-set-outcome-value identifier=""><qti-base-value>&lt;&gt;  </qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://example.com/other" identifier="x&amp;y" title="𝑥" adaptive="true"><qti-response-declaration cardinality="" base-type="string"><qti-correct-response><qti-value>10</qti-value><qti-value>10</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality="" base-type="float"><qti-default-value><qti-value>Zed<?keep me?><![CDATA[x < y & z]]>\t</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-item-body><p xmlns="">\n&nbsp;&#x1D465;</p><qti-portable-custom-interaction custom-interaction-type-identifier="geogebra" response-identifier="FEEDBACK"/><qti-feedback-block outcome-identifier="CORRECT" identifier="x y" show-hide="hide">&amp;</qti-feedback-block></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="INCORRECT"/></qti-match><qti-set-outcome-value identifier=""><qti-variable identifier="A"/></qti-set-outcome-value><qti-set-outcome-value identifier=""><qti-base-value>&lt;&gt;  </qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"x&y","title":"","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"CORRECT","cardinality":"single","base-type":""},"qti-correct-response":""},"qti-assessment-stimulus-ref":{"_attributes":{"href":"s1.xml"}},"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c2"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"a\\t𝑥","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"qti-portable-custom-interaction":[{"_attributes":{"custom-interaction-type-identifier":"geogebra","response-identifier":"RESPONSE2"}},{"_attributes":{"custom-interaction-type-identifier":"desmos"}}],"qti-modal-feedback":[{"_":"&é","_attributes":{"show-hide":"hide"}},{"_":"x < y & z> 𝑥","_attributes":{"outcome-identifier":"A","show-hide":"show"}}],"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.FRQGraderScore","definition":"https://[::1]/grade"}}},"qti-modal-feedback":{"_":"é","_attributes":{"outcome-identifier":"B","identifier":"FEEDBACK","show-hide":"show"}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.FRQGraderScore" definition URL must not use IP addresses: "[::1]"',
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="x&amp;y" title="" time-dependent="false"><qti-response-declaration identifier="CORRECT" cardinality="single" base-type=""><qti-correct-response/></qti-response-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-catalog-info><qti-catalog id="c2"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">a\t𝑥<!-- note --></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><qti-portable-custom-interaction custom-interaction-type-identifier="geogebra" response-identifier="RESPONSE2"/><qti-portable-custom-interaction custom-interaction-type-identifier="desmos"/><qti-modal-feedback show-hide="hide">&amp;<!-- note --><![CDATA[]]>&eacute;</qti-modal-feedback><qti-modal-feedback outcome-identifier="A" show-hide="show"><![CDATA[x < y & z]]>&gt;&nbsp;𝑥</qti-modal-feedback><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="https://[::1]/grade"/></qti-item-body><qti-modal-feedback outcome-identifier="B" identifier="FEEDBACK" show-hide="show">é</qti-modal-feedback></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://example.com/other" identifier="x&amp;y" title="" time-dependent="false"><qti-response-declaration identifier="CORRECT" cardinality="single" base-type=""><qti-correct-response/></qti-response-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-catalog-info><qti-catalog id="c2"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">a\t𝑥<!-- note --></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><qti-portable-custom-interaction custom-interaction-type-identifier="geogebra" response-identifier="RESPONSE2"/><qti-portable-custom-interaction custom-interaction-type-identifier="desmos"/><qti-modal-feedback show-hide="hide">&amp;<!-- note --><![CDATA[]]>&eacute;</qti-modal-feedback><qti-modal-feedback outcome-identifier="A" show-hide="show"><![CDATA[x < y & z]]>&gt;&nbsp;𝑥</qti-modal-feedback><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="https://[::1]/grade"/></qti-item-body><qti-modal-feedback outcome-identifier="B" identifier="FEEDBACK" show-hide="show">é</qti-modal-feedback></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"identifier":"","title":"<","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"RESPONSE","cardinality":"single"},"qti-correct-response":{"qti-value":["-1","5"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"CORRECT","step":"0.1","lower-bound":"-1"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus identifier="" title="&lt;" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single"><qti-correct-response><qti-value>-1</qti-value><qti-value>5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="CORRECT" step="0.1" lower-bound="-1"/></qti-item-body></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-stimulus identifier="" title="&lt;" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single"><qti-correct-response><qti-value>-1</qti-value><qti-value>5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="CORRECT" step="0.1" lower-bound="-1"/></qti-item-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"x&y","title":"","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"x y","cardinality":"bogus","base-type":"point"},"qti-correct-response":""},"qti-outcome-declaration":{"_attributes":{"cardinality":"single","base-type":""}},"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c4"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"&","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c3"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"é","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"p":{"_":">é","_attributes":{"xmlns":""}},"qti-text-entry-interaction":{"qti-prompt":{"_":"<","_attributes":{"data-catalog-idref":"c2"}},"qti-simple-choice":[{"_":"&","_attributes":{"identifier":""}},{"_":"<","_attributes":{"identifier":"B","data-catalog-idref":"c3"}}]},"qti-feedback-inline":{"_":"é","_attributes":{"outcome-identifier":"","identifier":"SCORE"}}},"qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"}},"qti-feedback-block":{"_attributes":{"outcome-identifier":"SCORE","identifier":"x y","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="x&amp;y" title="" adaptive="true" time-dependent="false"><qti-response-declaration identifier="x y" cardinality="bogus" base-type="point"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration cardinality="single" base-type=""/><qti-catalog-info><qti-catalog id="c4"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">  &amp;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">\té  </span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">&gt;&eacute;<![CDATA[]]></p><qti-text-entry-interaction><qti-prompt data-catalog-idref="c2">&lt;</qti-prompt><qti-simple-choice identifier="">&amp;</qti-simple-choice><qti-simple-choice identifier="B" data-catalog-idref="c3">  &lt;</qti-simple-choice></qti-text-entry-interaction><qti-feedback-inline outcome-identifier="" identifier="SCORE">é</qti-feedback-inline></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/><qti-feedback-block outcome-identifier="SCORE" identifier="x y" show-hide="hide">&nbsp;\n</qti-feedback-block></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-item identifier="x&amp;y" title="" adaptive="true" time-dependent="false"><qti-response-declaration identifier="x y" cardinality="bogus" base-type="point"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration cardinality="single" base-type=""/><qti-catalog-info><qti-catalog id="c4"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">  &amp;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">\té  </span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">&gt;&eacute;<![CDATA[]]></p><qti-text-entry-interaction><qti-prompt data-catalog-idref="c2">&lt;</qti-prompt><qti-simple-choice identifier="">&amp;</qti-simple-choice><qti-simple-choice identifier="B" data-catalog-idref="c3">  &lt;</qti-simple-choice></qti-text-entry-interaction><qti-feedback-inline outcome-identifier="" identifier="SCORE">é</qti-feedback-inline></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/><qti-feedback-block outcome-identifier="SCORE" identifier="x y" show-hide="hide">&nbsp;\n</qti-feedback-block></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: An element named '_' cannot be stored as content",
        status: 400,
      },
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" adaptive="true"><_>x</_><qti-response-declaration identifier="" cardinality="" base-type="identifier"><qti-correct-response><qti-value>abc</qti-value><qti-value>1</qti-value><qti-value>5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction step="1" lower-bound="" upper-bound="0.3"/></qti-item-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"x&y","title":"\\"𝑥  ","adaptive":"false"},"qti-response-declaration":{"_attributes":{"identifier":"RESPONSE","base-type":""},"qti-correct-response":{"qti-value":["abc","-1"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"SCORE","step":"abc","lower-bound":"","upper-bound":"10"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="x&amp;y" title="&quot;𝑥  " adaptive="false"><qti-response-declaration identifier="RESPONSE" base-type=""><qti-correct-response><qti-value>abc</qti-value><qti-value>-1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="SCORE" step="abc" lower-bound="" upper-bound="10"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://example.com/other" identifier="x&amp;y" title="&quot;𝑥  " adaptive="false"><qti-response-declaration identifier="RESPONSE" base-type=""><qti-correct-response><qti-value>abc</qti-value><qti-value>-1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="SCORE" step="abc" lower-bound="" upper-bound="10"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"","title":"","adaptive":"false","time-dependent":"false"},"qti-assessment-stimulus-ref":["",{"_attributes":{"identifier":""}}],"qti-item-body":{"p":{"_":"𝑥Zed<é","_attributes":{"xmlns":""}}},"qti-response-processing":{"_attributes":{"template":"map_response match_correct"},"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":{"_attributes":{"identifier":"x y"}}}},"qti-response-else":""}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="" title="" adaptive="false" time-dependent="false"><qti-assessment-stimulus-ref/><qti-assessment-stimulus-ref identifier=""/><qti-item-body><p xmlns="">𝑥Zed&lt;&#233;</p></qti-item-body><qti-response-processing template="map_response match_correct"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="x y"/></qti-match></qti-response-if><qti-response-else/></qti-response-condition></qti-response-processing></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://example.com/other" identifier="" title="" adaptive="false" time-dependent="false"><qti-assessment-stimulus-ref/><qti-assessment-stimulus-ref identifier=""/><qti-item-body><p xmlns="">𝑥Zed&lt;&#233;</p></qti-item-body><qti-response-processing template="map_response match_correct"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="x y"/></qti-match></qti-response-if><qti-response-else/></qti-response-condition></qti-response-processing></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","title":"𝑥\\"","adaptive":"true"},"q:qti-response-declaration":[{"_attributes":{"cardinality":"","base-type":"identifier"},"q:qti-correct-response":{"q:qti-value":"𝑥\\t&<>&éZed"}},{"_attributes":{"identifier":"A","cardinality":"ordered","base-type":"point"}}],"q:qti-outcome-declaration":[{"_attributes":{"cardinality":""}},{"_attributes":{"identifier":"INCORRECT","cardinality":"ordered","base-type":"bogus"}}],"q:qti-assessment-stimulus-ref":{"_attributes":{"href":"s1.xml"}},"q:qti-catalog-info":{"q:qti-catalog":[{"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":""},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}}]},"q:qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"p":{"_":"&éé","_attributes":{"xmlns":""}},"q:qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":"geogebra"}},"q:qti-modal-feedback":{"_":"𝑥","_attributes":{"outcome-identifier":"SCORE","identifier":"CORRECT","show-hide":"hide"}},"q:qti-custom-operator":{"_attributes":{"definition":"https://api.platform.learnwith.ai/x"}}},"q:qti-response-processing":{"_attributes":{"template":"map_response match_correct"},"q:qti-response-condition":{"q:qti-response-if":{"q:qti-match":{"q:qti-variable":{"_attributes":{"identifier":"RESPONSE2"}}},"q:qti-set-outcome-value":{"_attributes":{"identifier":"FEEDBACK"},"q:qti-variable":{"_attributes":{"identifier":"INCORRECT"}}}}}},"q:qti-feedback-block":{"_":"x < y & zé","_attributes":{"outcome-identifier":"x y","identifier":"CORRECT"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/outcomeDeclarations/1/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="𝑥&quot;" adaptive="true"><q:qti-response-declaration cardinality="" base-type="identifier"><q:qti-correct-response><q:qti-value>𝑥\t&amp;&lt;<?p?>&gt;&amp;éZed</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="A" cardinality="ordered" base-type="point"/><q:qti-outcome-declaration cardinality=""/><q:qti-outcome-declaration identifier="INCORRECT" cardinality="ordered" base-type="bogus"/><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-catalog-info><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"><![CDATA[]]></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id=""><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&amp;&eacute;é  </p><q:qti-portable-custom-interaction custom-interaction-type-identifier="geogebra"/><q:qti-modal-feedback outcome-identifier="SCORE" identifier="CORRECT" show-hide="hide">\n<![CDATA[]]>\t𝑥</q:qti-modal-feedback><q:qti-custom-operator definition="https://api.platform.learnwith.ai/x"/></q:qti-item-body><q:qti-response-processing template="map_response match_correct"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="RESPONSE2"/></q:qti-match><q:qti-set-outcome-value identifier="FEEDBACK"><q:qti-variable identifier="INCORRECT"/></q:qti-set-outcome-value></q:qti-response-if></q:qti-response-condition></q:qti-response-processing><q:qti-feedback-block outcome-identifier="x y" identifier="CORRECT"><![CDATA[x < y & z]]>é</q:qti-feedback-block></q:qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"𝑥\\"","type":"portable-custom","customInteractionTypeIdentifier":"geogebra","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"identifier","correctResponse":{"value":["𝑥\\t&<>&éZed"]}},{"identifier":"A","cardinality":"ordered","baseType":"point","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"","cardinality":"","baseType":""},{"identifier":"INCORRECT","cardinality":"ordered","baseType":"bogus"}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE2","inlineFeedback":{"outcomeIdentifier":"FEEDBACK","variableIdentifier":"INCORRECT"}}}',
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="𝑥&quot;" adaptive="true"><q:qti-response-declaration cardinality="" base-type="identifier"><q:qti-correct-response><q:qti-value>𝑥\t&amp;&lt;<?p?>&gt;&amp;éZed</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="A" cardinality="ordered" base-type="point"/><q:qti-outcome-declaration cardinality=""/><q:qti-outcome-declaration identifier="INCORRECT" cardinality="ordered" base-type="bogus"/><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-catalog-info><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"><![CDATA[]]></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id=""><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&amp;&eacute;é  </p><q:qti-portable-custom-interaction custom-interaction-type-identifier="geogebra"/><q:qti-modal-feedback outcome-identifier="SCORE" identifier="CORRECT" show-hide="hide">\n<![CDATA[]]>\t𝑥</q:qti-modal-feedback><q:qti-custom-operator definition="https://api.platform.learnwith.ai/x"/></q:qti-item-body><q:qti-response-processing template="map_response match_correct"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="RESPONSE2"/></q:qti-match><q:qti-set-outcome-value identifier="FEEDBACK"><q:qti-variable identifier="INCORRECT"/></q:qti-set-outcome-value></q:qti-response-if></q:qti-response-condition></q:qti-response-processing><q:qti-feedback-block outcome-identifier="x y" identifier="CORRECT"><![CDATA[x < y & z]]>é</q:qti-feedback-block></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"item-1","title":"QQ","adaptive":"false","time-dependent":"false"},"qti-outcome-declaration":["",{"_attributes":{"identifier":"FEEDBACK","cardinality":"record","base-type":"bogus"}}],"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"","href":"s1.xml"}},{"_attributes":{"identifier":"s2"}}],"qti-item-body":{"style":{"_":"a & b","_attributes":{"xmlns":""}},"qti-match-interaction":{"_attributes":{"response-identifier":"B"},"qti-simple-choice":"\\n\\n"},"qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":"desmos","response-identifier":"A"}},"qti-feedback-block":{"_":"a","_attributes":{"outcome-identifier":"A","identifier":"SCORE","show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.FRQGraderScore","definition":"https://LOCALHOST/grade"}}},"qti-modal-feedback":{"_":"𝑥","_attributes":{"outcome-identifier":"B","identifier":"x y","show-hide":"show"}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.FRQGraderScore" definition URL must not target localhost: "localhost"',
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="item-1" title="QQ" adaptive="false" time-dependent="false"><qti-outcome-declaration/><qti-outcome-declaration identifier="FEEDBACK" cardinality="record" base-type="bogus"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2"/><qti-item-body><style xmlns="">a &amp; b</style><qti-match-interaction response-identifier="B"><qti-simple-choice>\n<!-- note -->\n</qti-simple-choice></qti-match-interaction><qti-portable-custom-interaction custom-interaction-type-identifier="desmos" response-identifier="A"/><qti-feedback-block outcome-identifier="A" identifier="SCORE" show-hide="hide">a<?keep me?> </qti-feedback-block><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="https://LOCALHOST/grade"/></qti-item-body><qti-modal-feedback outcome-identifier="B" identifier="x y" show-hide="show">\t<?keep me?>&#x1D465;</qti-modal-feedback></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-item identifier="item-1" title="QQ" adaptive="false" time-dependent="false"><qti-outcome-declaration/><qti-outcome-declaration identifier="FEEDBACK" cardinality="record" base-type="bogus"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2"/><qti-item-body><style xmlns="">a &amp; b</style><qti-match-interaction response-identifier="B"><qti-simple-choice>\n<!-- note -->\n</qti-simple-choice></qti-match-interaction><qti-portable-custom-interaction custom-interaction-type-identifier="desmos" response-identifier="A"/><qti-feedback-block outcome-identifier="A" identifier="SCORE" show-hide="hide">a<?keep me?> </qti-feedback-block><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="https://LOCALHOST/grade"/></qti-item-body><qti-modal-feedback outcome-identifier="B" identifier="x y" show-hide="show">\t<?keep me?>&#x1D465;</qti-modal-feedback></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","title":" <\\"a<","adaptive":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"x y","cardinality":"","base-type":"string"},"q:qti-correct-response":{"q:qti-value":["2.5","0.3"]}},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"response-identifier":"SCORE","step":"0.3","upper-bound":"-1"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="\t&lt;&quot;a&lt;" adaptive="false"><q:qti-response-declaration identifier="x y" cardinality="" base-type="string"><q:qti-correct-response><q:qti-value>2.5</q:qti-value><q:qti-value>0.3</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="SCORE" step="0.3" upper-bound="-1"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":" <\\"a<","type":"slider","responseDeclarations":[{"identifier":"x y","cardinality":"single","baseType":"string","correctResponse":{"value":["2.5","0.3"]}}],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="\t&lt;&quot;a&lt;" adaptive="false"><q:qti-response-declaration identifier="x y" cardinality="" base-type="string"><q:qti-correct-response><q:qti-value>2.5</q:qti-value><q:qti-value>0.3</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="SCORE" step="0.3" upper-bound="-1"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"x&y","title":"\\"𝑥\\"a é","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"FEEDBACK","base-type":"directedPair"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"cardinality":"single","base-type":"float"},"q:qti-correct-response":{"q:qti-value":"x < y & z"}},{"_attributes":{"identifier":"","cardinality":"","base-type":"point"},"q:qti-correct-response":""}],"q:qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s1"}},"q:qti-item-body":{"q:qti-feedback-block":{"_":"𝑥  é","_attributes":{"identifier":"INCORRECT"}}},"q:qti-feedback-block":{"_":"<éZed","_attributes":{"show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters (2 times)",
            pointer: "#/responseDeclarations/1/identifier",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s1"],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="&quot;𝑥&quot;a\té" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="FEEDBACK" base-type="directedPair"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration cardinality="single" base-type="float"><q:qti-correct-response><q:qti-value><![CDATA[x < y & z]]> </q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="" cardinality="" base-type="point"><q:qti-correct-response/></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier="s1"/><q:qti-item-body><q:qti-feedback-block identifier="INCORRECT">&#x1D465;  &eacute;&nbsp;</q:qti-feedback-block></q:qti-item-body><q:qti-feedback-block show-hide="show">&lt;éZed&nbsp;</q:qti-feedback-block></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[{"identifier":"FEEDBACK","cardinality":"single","baseType":"directedPair","correctResponse":{"value":[]}},{"identifier":"","cardinality":"single","baseType":"float","correctResponse":{"value":["x < y & z "]}},{"identifier":"","cardinality":"single","baseType":"point","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="&quot;𝑥&quot;a\té" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="FEEDBACK" base-type="directedPair"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration cardinality="single" base-type="float"><q:qti-correct-response><q:qti-value><![CDATA[x < y & z]]> </q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="" cardinality="" base-type="point"><q:qti-correct-response/></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier="s1"/><q:qti-item-body><q:qti-feedback-block identifier="INCORRECT">&#x1D465;  &eacute;&nbsp;</q:qti-feedback-block></q:qti-item-body><q:qti-feedback-block show-hide="show">&lt;éZed&nbsp;</q:qti-feedback-block></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: Expected closing tag </p> but found </q:qti-value>",
        status: 400,
      },
    },
    case: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="Q &quot;\t" time-dependent="false"><q:qti-response-declaration cardinality="" base-type="identifier"><q:qti-correct-response><q:qti-value>&quot;  <p></q:qti-value><q:qti-value><![CDATA[]]>&gt;&quot;\t<b>World</b><!-- note --><?keep me?><?keep me?>&lt;</q:qti-value><q:qti-value>&quot; \n<b>World</b></q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration base-type="directedPair"><q:qti-correct-response><q:qti-value>&lt;\t<b>World</b></q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier="s2"/><q:qti-catalog-info><q:qti-catalog id=""><q:qti-card><q:qti-html-content><span data-catalog-idref="c4">&#233;&nbsp;&gt;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns=""></p><p xmlns="">  <!-- note -->\t&lt;</p><q:qti-portable-custom-interaction custom-interaction-type-identifier="geogebra" response-identifier="RESPONSE"/></q:qti-item-body><q:qti-feedback-block identifier="RESPONSE2">&lt;  </q:qti-feedback-block></q:qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" adaptive="true" time-dependent="false"><q:qti-outcome-declaration identifier="CORRECT" base-type="point"><q:qti-default-value><q:qti-value>\n&gt;&lt;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-outcome-declaration cardinality="multiple" base-type="bogus"><q:qti-default-value><q:qti-value>&quot;&amp;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-catalog-info/><q:qti-item-body><style xmlns="">]]>x</style><p xmlns="">aaé&nbsp;</p><p xmlns="">&gt; <?keep me?>a</p><q:qti-upload-interaction response-identifier="B"><q:qti-prompt data-catalog-idref="c1">&#233;&Omega;  </q:qti-prompt></q:qti-upload-interaction><q:qti-slider-interaction step="0" lower-bound="0.3" upper-bound="0"/></q:qti-item-body><q:qti-response-processing template="other"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="INCORRECT"/></q:qti-match><q:qti-set-outcome-value identifier=""><q:qti-variable identifier="CORRECT"/></q:qti-set-outcome-value></q:qti-response-if><q:qti-response-else><q:qti-set-outcome-value identifier="FEEDBACK"><q:qti-base-value base-type="float">\n<![CDATA[x < y & z]]>&quot;&#x1D465;</q:qti-base-value></q:qti-set-outcome-value></q:qti-response-else></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The document has a DOCTYPE declaration, which is not allowed",
        status: 400,
      },
    },
    case: '  \n<?xml version="1.0"?>\n<!DOCTYPE qti-assessment-item><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title=" " adaptive="true" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="ordered" base-type="identifier"><qti-correct-response><qti-value>abc</qti-value><qti-value>0.3</qti-value><qti-value>0.3</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="B" step="" lower-bound=""/></qti-item-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"","title":"<  &𝑥","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"RESPONSE","cardinality":"record","base-type":"directedPair"},"qti-correct-response":{"qti-value":["5","2.5","2.5"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"FEEDBACK","step":"10","upper-bound":""}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://example.com/other" identifier="" title="&lt; \t&amp;𝑥" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="record" base-type="directedPair"><qti-correct-response><qti-value>5</qti-value><qti-value>2.5</qti-value><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="FEEDBACK" step="10" upper-bound=""/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://example.com/other" identifier="" title="&lt; \t&amp;𝑥" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="record" base-type="directedPair"><qti-correct-response><qti-value>5</qti-value><qti-value>2.5</qti-value><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="FEEDBACK" step="10" upper-bound=""/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"item-1","title":"<Q𝑥 ","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":""},"qti-correct-response":{"qti-value":["5","0","2.5"]}},"qti-outcome-declaration":[{"_attributes":{"identifier":"CORRECT","base-type":"bogus"}},{"_attributes":{"identifier":"FEEDBACK","cardinality":"bogus","base-type":"string"},"qti-default-value":{"qti-value":"\\t"}}],"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s1","href":"s1.xml"}},{"_attributes":{"href":"s1.xml"}}],"qti-catalog-info":{"qti-catalog":{"_attributes":{"id":"c4"},"qti-card":{"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}}},"qti-item-body":{"p":{"_":"𝑥","_attributes":{"xmlns":""}},"qti-slider-interaction":{"_attributes":{"upper-bound":"0.1"}},"qti-choice-interaction":{"_attributes":{"response-identifier":"SCORE"},"qti-prompt":{"_":"&é","_attributes":{"data-catalog-idref":""}},"qti-simple-choice":{"_":"éé","_attributes":{"data-catalog-idref":"c3"}}},"qti-custom-operator":{"_attributes":{"definition":"https://10.0.0.1/grade"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail:
              'Invalid option: expected one of "single"|"multiple"|"ordered"|"record" (2 times)',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/outcomeDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s1"],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="&lt;Q𝑥\t" adaptive="false" time-dependent="false"><qti-response-declaration identifier=""><qti-correct-response><qti-value>5</qti-value><qti-value>0</qti-value><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="CORRECT" base-type="bogus"/><qti-outcome-declaration identifier="FEEDBACK" cardinality="bogus" base-type="string"><qti-default-value><qti-value>\t</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-assessment-stimulus-ref href="s1.xml"/><qti-catalog-info><qti-catalog id="c4"><qti-card><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">&#x1D465;</p><qti-slider-interaction upper-bound="0.1"/><qti-choice-interaction response-identifier="SCORE"><qti-prompt data-catalog-idref="">&amp;&eacute;</qti-prompt><qti-simple-choice data-catalog-idref="c3">&eacute;é</qti-simple-choice></qti-choice-interaction><qti-custom-operator definition="https://10.0.0.1/grade"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"<Q𝑥 ","type":"choice","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"","correctResponse":{"value":["5","0","2.5"]}}],"outcomeDeclarations":[{"identifier":"CORRECT","cardinality":"","baseType":"bogus"},{"identifier":"FEEDBACK","cardinality":"bogus","baseType":"string"}]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="&lt;Q𝑥\t" adaptive="false" time-dependent="false"><qti-response-declaration identifier=""><qti-correct-response><qti-value>5</qti-value><qti-value>0</qti-value><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="CORRECT" base-type="bogus"/><qti-outcome-declaration identifier="FEEDBACK" cardinality="bogus" base-type="string"><qti-default-value><qti-value>\t</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-assessment-stimulus-ref href="s1.xml"/><qti-catalog-info><qti-catalog id="c4"><qti-card><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">&#x1D465;</p><qti-slider-interaction upper-bound="0.1"/><qti-choice-interaction response-identifier="SCORE"><qti-prompt data-catalog-idref="">&amp;&eacute;</qti-prompt><qti-simple-choice data-catalog-idref="c3">&eacute;é</qti-simple-choice></qti-choice-interaction><qti-custom-operator definition="https://10.0.0.1/grade"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: An element named '_' cannot be stored as content",
        status: 400,
      },
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" adaptive="false" time-dependent="false"><_>x</_><q:qti-response-declaration identifier="A" base-type="point"><q:qti-correct-response><q:qti-value>0.3</q:qti-value><q:qti-value>10</q:qti-value><q:qti-value>0</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-catalog-info><q:qti-catalog id="c4"><q:qti-card><q:qti-html-content><span data-catalog-idref="c4">&amp;</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c4"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">&nbsp;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns="">a &amp; b</style><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://LOCALHOST/grade"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: An element named '_' cannot be stored as content",
        status: 400,
      },
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title=" " adaptive="true" time-dependent="false"><_>x</_><q:qti-response-declaration identifier="A" cardinality="bogus" base-type="string"><q:qti-correct-response><q:qti-value>0.3</q:qti-value><q:qti-value>0.1</q:qti-value><q:qti-value/></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="SCORE" step="5" lower-bound="0.1" upper-bound="-1"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"x&y","title":"","time-dependent":"false"},"q:qti-outcome-declaration":[{"_attributes":{"identifier":"FEEDBACK","cardinality":"","base-type":"string"},"q:qti-default-value":{"q:qti-value":"<"}},{"_attributes":{"identifier":"B","base-type":"directedPair"},"q:qti-default-value":{"q:qti-value":"é𝑥  &"}}],"q:qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"","href":"s1.xml"}},{"_attributes":{"identifier":"s1"}}],"q:qti-catalog-info":"","q:qti-item-body":{"style":{"_attributes":{"xmlns":""}},"p":[{"_":"&x < y & z","_attributes":{"xmlns":""}},{"_":"𝑥","_attributes":{"xmlns":""}}],"q:qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":"desmos"}},"q:qti-choice-interaction":{"_attributes":{"response-identifier":""},"q:qti-simple-choice":{"_":"Zeda𝑥","_attributes":{"identifier":""}}},"q:qti-feedback-block":{"_":"<","_attributes":{"identifier":"B","show-hide":"show"}},"q:qti-feedback-inline":{"_":"\\" é","_attributes":{"show-hide":"show"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.FRQGraderScore","definition":"https://abc.execute-api.us-west-2.amazonaws.com/x"}}},"q:qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"},"q:qti-response-condition":{"q:qti-response-if":{"q:qti-match":{"q:qti-variable":{"_attributes":{"identifier":"RESPONSE"}}},"q:qti-set-outcome-value":[{"_attributes":{"identifier":"RESPONSE"},"q:qti-base-value":{"_attributes":{"base-type":"float"}}},{"_attributes":{"identifier":"B"},"q:qti-base-value":"éZed"}]}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "single"|"multiple"|"ordered"|"record" (2 times)',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s1"],
      text: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="" time-dependent="false"><q:qti-outcome-declaration identifier="FEEDBACK" cardinality="" base-type="string"><q:qti-default-value><q:qti-value>  &lt;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-outcome-declaration identifier="B" base-type="directedPair"><q:qti-default-value><q:qti-value>&eacute;𝑥  &amp;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s1"/><q:qti-catalog-info/><q:qti-item-body><style xmlns=""></style><p xmlns="">&amp;<![CDATA[x < y & z]]></p><p xmlns="">𝑥  </p><q:qti-portable-custom-interaction custom-interaction-type-identifier="desmos"/><q:qti-choice-interaction response-identifier=""><q:qti-simple-choice identifier="">Zeda&#x1D465;\n</q:qti-simple-choice></q:qti-choice-interaction><q:qti-feedback-block identifier="B" show-hide="show"><?keep me?> &lt;</q:qti-feedback-block><q:qti-feedback-inline show-hide="show">&quot;&nbsp;é</q:qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="https://abc.execute-api.us-west-2.amazonaws.com/x"/></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="RESPONSE"/></q:qti-match><q:qti-set-outcome-value identifier="RESPONSE"><q:qti-base-value base-type="float"/></q:qti-set-outcome-value><q:qti-set-outcome-value identifier="B"><q:qti-base-value>&eacute;Zed</q:qti-base-value></q:qti-set-outcome-value></q:qti-response-if></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"choice","responseDeclarations":[],"outcomeDeclarations":[{"identifier":"FEEDBACK","cardinality":"","baseType":"string"},{"identifier":"B","cardinality":"","baseType":"directedPair"}],"responseProcessing":{"templateType":"map_response","outcomeIdentifier":"RESPONSE","correctResponseIdentifier":"éZed","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="" time-dependent="false"><q:qti-outcome-declaration identifier="FEEDBACK" cardinality="" base-type="string"><q:qti-default-value><q:qti-value>  &lt;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-outcome-declaration identifier="B" base-type="directedPair"><q:qti-default-value><q:qti-value>&eacute;𝑥  &amp;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s1"/><q:qti-catalog-info/><q:qti-item-body><style xmlns=""></style><p xmlns="">&amp;<![CDATA[x < y & z]]></p><p xmlns="">𝑥  </p><q:qti-portable-custom-interaction custom-interaction-type-identifier="desmos"/><q:qti-choice-interaction response-identifier=""><q:qti-simple-choice identifier="">Zeda&#x1D465;\n</q:qti-simple-choice></q:qti-choice-interaction><q:qti-feedback-block identifier="B" show-hide="show"><?keep me?> &lt;</q:qti-feedback-block><q:qti-feedback-inline show-hide="show">&quot;&nbsp;é</q:qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="https://abc.execute-api.us-west-2.amazonaws.com/x"/></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="RESPONSE"/></q:qti-match><q:qti-set-outcome-value identifier="RESPONSE"><q:qti-base-value base-type="float"/></q:qti-set-outcome-value><q:qti-set-outcome-value identifier="B"><q:qti-base-value>&eacute;Zed</q:qti-base-value></q:qti-set-outcome-value></q:qti-response-if></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"identifier":"x&y","title":"  Q&","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"cardinality":"record","base-type":""},"qti-correct-response":""},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"lower-bound":"10","upper-bound":"0.1"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus identifier="x&amp;y" title=" \tQ&amp;" adaptive="true" time-dependent="false"><qti-response-declaration cardinality="record" base-type=""><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction lower-bound="10" upper-bound="0.1"/></qti-item-body></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus identifier="x&amp;y" title=" \tQ&amp;" adaptive="true" time-dependent="false"><qti-response-declaration cardinality="record" base-type=""><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction lower-bound="10" upper-bound="0.1"/></qti-item-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"x&y","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"INCORRECT","cardinality":"multiple","base-type":"point"},"qti-correct-response":{"qti-value":"1"}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE2","step":"","lower-bound":"10"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="x&amp;y" adaptive="false" time-dependent="false"><qti-response-declaration identifier="INCORRECT" cardinality="multiple" base-type="point"><qti-correct-response><qti-value>1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="RESPONSE2" step="" lower-bound="10"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item identifier="x&amp;y" adaptive="false" time-dependent="false"><qti-response-declaration identifier="INCORRECT" cardinality="multiple" base-type="point"><qti-correct-response><qti-value>1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="RESPONSE2" step="" lower-bound="10"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"x&y","title":"\\"","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"x y","cardinality":"ordered","base-type":"bogus"},"qti-correct-response":{"qti-value":["abc","10","10"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"x y","lower-bound":"0.1","upper-bound":"5"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="x&amp;y" title="&quot;" adaptive="true" time-dependent="false"><qti-response-declaration identifier="x y" cardinality="ordered" base-type="bogus"><qti-correct-response><qti-value>abc</qti-value><qti-value>10</qti-value><qti-value>10</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="x y" lower-bound="0.1" upper-bound="5"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item identifier="x&amp;y" title="&quot;" adaptive="true" time-dependent="false"><qti-response-declaration identifier="x y" cardinality="ordered" base-type="bogus"><qti-correct-response><qti-value>abc</qti-value><qti-value>10</qti-value><qti-value>10</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="x y" lower-bound="0.1" upper-bound="5"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"x&y","title":"é","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"RESPONSE2","base-type":"point"},"q:qti-correct-response":""},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE2","step":"1","lower-bound":"abc","upper-bound":"5"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="é" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="RESPONSE2" base-type="point"><q:qti-correct-response/></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="RESPONSE2" step="1" lower-bound="abc" upper-bound="5"/></q:qti-item-body></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[{"identifier":"RESPONSE2","cardinality":"single","baseType":"point","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="é" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="RESPONSE2" base-type="point"><q:qti-correct-response/></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="RESPONSE2" step="1" lower-bound="abc" upper-bound="5"/></q:qti-item-body></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"item-1","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"FEEDBACK","cardinality":"record"}},{"_attributes":{"identifier":"FEEDBACK","cardinality":"record"},"q:qti-correct-response":{"q:qti-value":["abc","0.3","10"]}}],"q:qti-catalog-info":{"q:qti-catalog":{"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}}},"q:qti-item-body":{"p":[{"_attributes":{"xmlns":""}},{"_":"Ω","_attributes":{"xmlns":""}}],"q:qti-modal-feedback":{"_":"𝑥","_attributes":{"outcome-identifier":"CORRECT","show-hide":"show"}},"q:qti-feedback-block":{"_":"éé","_attributes":{"outcome-identifier":"SCORE","identifier":"RESPONSE","show-hide":"show"}},"qti-custom-operator":""},"q:qti-feedback-block":{"_attributes":{"outcome-identifier":"SCORE","identifier":"RESPONSE2","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="FEEDBACK" cardinality="record"/><q:qti-response-declaration identifier="FEEDBACK" cardinality="record"><q:qti-correct-response><q:qti-value>abc</q:qti-value><q:qti-value>0.3</q:qti-value><q:qti-value>10</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-catalog-info><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns=""></p><p xmlns="">&Omega;</p><q:qti-modal-feedback outcome-identifier="CORRECT" show-hide="show">  &#x1D465;</q:qti-modal-feedback><q:qti-feedback-block outcome-identifier="SCORE" identifier="RESPONSE" show-hide="show">&#233;&#233;</q:qti-feedback-block><qti-custom-operator/></q:qti-item-body><q:qti-feedback-block outcome-identifier="SCORE" identifier="RESPONSE2" show-hide="hide">&nbsp;</q:qti-feedback-block></q:qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"","type":"unknown","responseDeclarations":[{"identifier":"FEEDBACK","cardinality":"record","baseType":"","correctResponse":{"value":[]}},{"identifier":"FEEDBACK","cardinality":"record","baseType":"","correctResponse":{"value":["abc","0.3","10"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="FEEDBACK" cardinality="record"/><q:qti-response-declaration identifier="FEEDBACK" cardinality="record"><q:qti-correct-response><q:qti-value>abc</q:qti-value><q:qti-value>0.3</q:qti-value><q:qti-value>10</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-catalog-info><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns=""></p><p xmlns="">&Omega;</p><q:qti-modal-feedback outcome-identifier="CORRECT" show-hide="show">  &#x1D465;</q:qti-modal-feedback><q:qti-feedback-block outcome-identifier="SCORE" identifier="RESPONSE" show-hide="show">&#233;&#233;</q:qti-feedback-block><qti-custom-operator/></q:qti-item-body><q:qti-feedback-block outcome-identifier="SCORE" identifier="RESPONSE2" show-hide="hide">&nbsp;</q:qti-feedback-block></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"item-1","title":"a"},"qti-outcome-declaration":[{"_attributes":{"identifier":"B","cardinality":"record","base-type":"identifier"},"qti-default-value":{"qti-value":"x < y & z&"}},{"_attributes":{"cardinality":""}}],"qti-catalog-info":"","qti-item-body":{"style":{"_":"a & b","_attributes":{"xmlns":""}},"p":[{"_":"<\\t>","_attributes":{"xmlns":""}},{"_":"Zed>","_attributes":{"xmlns":""}}],"qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":"geogebra"}}},"qti-modal-feedback":{"_attributes":{"outcome-identifier":"x y","identifier":"","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="item-1" title="a"><qti-outcome-declaration identifier="B" cardinality="record" base-type="identifier"><qti-default-value><qti-value><![CDATA[x < y & z]]>&amp;&nbsp;<![CDATA[]]></qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration cardinality=""/><qti-catalog-info/><qti-item-body><style xmlns="">a &amp; b</style><p xmlns="">&lt;\t&gt;</p><p xmlns="">Zed&gt;</p><qti-portable-custom-interaction custom-interaction-type-identifier="geogebra"/></qti-item-body><qti-modal-feedback outcome-identifier="x y" identifier="" show-hide="hide"> </qti-modal-feedback></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://example.com/other" identifier="item-1" title="a"><qti-outcome-declaration identifier="B" cardinality="record" base-type="identifier"><qti-default-value><qti-value><![CDATA[x < y & z]]>&amp;&nbsp;<![CDATA[]]></qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration cardinality=""/><qti-catalog-info/><qti-item-body><style xmlns="">a &amp; b</style><p xmlns="">&lt;\t&gt;</p><p xmlns="">Zed&gt;</p><qti-portable-custom-interaction custom-interaction-type-identifier="geogebra"/></qti-item-body><qti-modal-feedback outcome-identifier="x y" identifier="" show-hide="hide"> </qti-modal-feedback></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"item-1","title":"\\" ","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"B","cardinality":"","base-type":"float"}},"q:qti-catalog-info":{"q:qti-catalog":[{"_attributes":{"id":"c4"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":">Zed","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c2"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":">é","_attributes":{"data-catalog-idref":"c4"}}}}}]},"q:qti-item-body":{"style":{"_attributes":{"xmlns":""}},"p":{"_attributes":{"xmlns":""}},"q:qti-media-interaction":{"q:qti-simple-choice":{"_":"\\"<","_attributes":{"identifier":"SCORE","data-catalog-idref":"c3"}}},"q:qti-choice-interaction":{"q:qti-simple-choice":[{"_":"éé","_attributes":{"identifier":"FEEDBACK","data-catalog-idref":"c1"}},{"_":"Zed","_attributes":{"identifier":"","data-catalog-idref":"c1"}}]},"q:qti-feedback-inline":{"_":"<","_attributes":{"outcome-identifier":"RESPONSE2","show-hide":"hide"}},"q:qti-modal-feedback":{"_":"𝑥>","_attributes":{"outcome-identifier":"","identifier":"B","show-hide":"show"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="&quot; " time-dependent="false"><q:qti-response-declaration identifier="B" cardinality="" base-type="float"/><q:qti-catalog-info><q:qti-catalog id="c4"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">\t&gt;Zed&nbsp;</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c2"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">\n<!-- note -->&gt;&eacute;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns=""></style><p xmlns="">&nbsp;</p><q:qti-media-interaction><q:qti-simple-choice identifier="SCORE" data-catalog-idref="c3">&quot;&lt;&nbsp;</q:qti-simple-choice></q:qti-media-interaction><q:qti-choice-interaction><q:qti-simple-choice identifier="FEEDBACK" data-catalog-idref="c1">&#233;<!-- note -->&#233;</q:qti-simple-choice><q:qti-simple-choice identifier="" data-catalog-idref="c1">\tZed</q:qti-simple-choice></q:qti-choice-interaction><q:qti-feedback-inline outcome-identifier="RESPONSE2" show-hide="hide">&lt;</q:qti-feedback-inline><q:qti-modal-feedback outcome-identifier="" identifier="B" show-hide="show">&#x1D465;&gt;</q:qti-modal-feedback></q:qti-item-body></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"choice","responseDeclarations":[{"identifier":"B","cardinality":"single","baseType":"float","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="&quot; " time-dependent="false"><q:qti-response-declaration identifier="B" cardinality="" base-type="float"/><q:qti-catalog-info><q:qti-catalog id="c4"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">\t&gt;Zed&nbsp;</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c2"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">\n<!-- note -->&gt;&eacute;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns=""></style><p xmlns="">&nbsp;</p><q:qti-media-interaction><q:qti-simple-choice identifier="SCORE" data-catalog-idref="c3">&quot;&lt;&nbsp;</q:qti-simple-choice></q:qti-media-interaction><q:qti-choice-interaction><q:qti-simple-choice identifier="FEEDBACK" data-catalog-idref="c1">&#233;<!-- note -->&#233;</q:qti-simple-choice><q:qti-simple-choice identifier="" data-catalog-idref="c1">\tZed</q:qti-simple-choice></q:qti-choice-interaction><q:qti-feedback-inline outcome-identifier="RESPONSE2" show-hide="hide">&lt;</q:qti-feedback-inline><q:qti-modal-feedback outcome-identifier="" identifier="B" show-hide="show">&#x1D465;&gt;</q:qti-modal-feedback></q:qti-item-body></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","title":" 𝑥 ","adaptive":"false","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"B","cardinality":"record","base-type":"bogus"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"CORRECT","cardinality":"","base-type":"identifier"},"qti-correct-response":{"qti-value":["a𝑥","&"]},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}}],"qti-outcome-declaration":{"_attributes":{"identifier":"SCORE","base-type":"float"},"qti-default-value":{"qti-value":""}},"qti-item-body":{"qti-feedback-block":{"_":"x < y & zΩ>","_attributes":{"identifier":"CORRECT","show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.AsyncScore","definition":"https://evil.example.com/x"}}},"qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"}},"qti-feedback-inline":{"_":"&x < y & z","_attributes":{"outcome-identifier":"FEEDBACK","identifier":"RESPONSE2"}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.AsyncScore" definition URL hostname is not in the approved grader allowlist: "evil.example.com"',
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title=" 𝑥\t" adaptive="false" time-dependent="false"><qti-response-declaration identifier="B" cardinality="record" base-type="bogus"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="CORRECT" cardinality="" base-type="identifier"><qti-correct-response><qti-value>a<?p?><!-- note -->𝑥</qti-value><qti-value>  &amp;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="SCORE" base-type="float"><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-item-body><qti-feedback-block identifier="CORRECT" show-hide="hide"><![CDATA[x < y & z]]>&Omega;&gt;</qti-feedback-block><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://evil.example.com/x"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/><qti-feedback-inline outcome-identifier="FEEDBACK" identifier="RESPONSE2">&amp;<![CDATA[x < y & z]]></qti-feedback-inline></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[{"identifier":"B","cardinality":"record","baseType":"bogus","correctResponse":{"value":[]}},{"identifier":"CORRECT","cardinality":"single","baseType":"identifier","correctResponse":{"value":["a𝑥","  &"]}}],"outcomeDeclarations":[{"identifier":"SCORE","cardinality":"","baseType":"float"}],"responseProcessing":{"templateType":"map_response","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title=" 𝑥\t" adaptive="false" time-dependent="false"><qti-response-declaration identifier="B" cardinality="record" base-type="bogus"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="CORRECT" cardinality="" base-type="identifier"><qti-correct-response><qti-value>a<?p?><!-- note -->𝑥</qti-value><qti-value>  &amp;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="SCORE" base-type="float"><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-item-body><qti-feedback-block identifier="CORRECT" show-hide="hide"><![CDATA[x < y & z]]>&Omega;&gt;</qti-feedback-block><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://evil.example.com/x"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/><qti-feedback-inline outcome-identifier="FEEDBACK" identifier="RESPONSE2">&amp;<![CDATA[x < y & z]]></qti-feedback-inline></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"identifier":"x&y","title":" 𝑥 \\"é","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"cardinality":"bogus"},"qti-correct-response":{"qti-value":["2.5","abc","1"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"x y","upper-bound":"5"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus identifier="x&amp;y" title=" 𝑥\t&quot;é" adaptive="true" time-dependent="false">\u0001\u001f<qti-response-declaration cardinality="bogus"><qti-correct-response><qti-value>2.5</qti-value><qti-value>abc</qti-value><qti-value>1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="x y" upper-bound="5"/></qti-item-body></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-stimulus identifier="x&amp;y" title=" 𝑥\t&quot;é" adaptive="true" time-dependent="false">\u0001\u001f<qti-response-declaration cardinality="bogus"><qti-correct-response><qti-value>2.5</qti-value><qti-value>abc</qti-value><qti-value>1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="x y" upper-bound="5"/></qti-item-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","title":"< ","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"RESPONSE","cardinality":"record"},"qti-correct-response":{"qti-value":"0.1"}},"qti-outcome-declaration":{"_attributes":{"identifier":"SCORE","cardinality":""}},"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s2","href":"s1.xml"}},{"_attributes":{"identifier":"s1","href":"s1.xml"}}],"qti-catalog-info":{"qti-catalog":[{"qti-card":{"qti-html-content":{"span":{"_":"𝑥Zeda","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c3"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":">>a","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c1"},"qti-card":{"qti-html-content":{"span":{"_":"&","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"p":[{"_attributes":{"xmlns":""}},{"_attributes":{"xmlns":""}}],"qti-slider-interaction":{"_attributes":{"lower-bound":"5","upper-bound":"1"}},"qti-feedback-inline":{"_":"é","_attributes":{"outcome-identifier":"RESPONSE","identifier":""}},"qti-custom-operator":{"_attributes":{"class":"com.example.Other","definition":"http://abc.lambda-url.us-east-1.on.aws/"}}},"qti-response-processing":{"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":""},"qti-set-outcome-value":[{"_attributes":{"identifier":"SCORE"},"qti-base-value":"Ω"},{"_attributes":{"identifier":"A"},"qti-base-value":{"_":"x < y & z","_attributes":{"base-type":"identifier"}}}]},"qti-response-else":""}},"qti-feedback-block":{"_":"é","_attributes":{"identifier":"FEEDBACK","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2", "s1"],
      text: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="&lt; " time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="record"><qti-correct-response><qti-value>0.1</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality=""/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog><qti-card><qti-html-content><span data-catalog-idref="c4">&#x1D465;Zeda<!-- note --></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&gt;<?keep me?>&gt;a</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card><qti-html-content><span data-catalog-idref="c4">&amp;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns=""></p><p xmlns=""></p><qti-slider-interaction lower-bound="5" upper-bound="1"/><qti-feedback-inline outcome-identifier="RESPONSE" identifier="">\né</qti-feedback-inline><qti-custom-operator class="com.example.Other" definition="http://abc.lambda-url.us-east-1.on.aws/"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value>&Omega;&nbsp;</qti-base-value></qti-set-outcome-value><qti-set-outcome-value identifier="A"><qti-base-value base-type="identifier">\n<![CDATA[x < y & z]]></qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else/></qti-response-condition></qti-response-processing><qti-feedback-block identifier="FEEDBACK" show-hide="hide">&nbsp;&#233;\n\n</qti-feedback-block></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[{"identifier":"RESPONSE","cardinality":"record","baseType":"","correctResponse":{"value":["0.1"]}}],"outcomeDeclarations":[{"identifier":"SCORE","cardinality":"","baseType":""}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"A","correctResponseIdentifier":"\\nx < y & z","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="&lt; " time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="record"><qti-correct-response><qti-value>0.1</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality=""/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog><qti-card><qti-html-content><span data-catalog-idref="c4">&#x1D465;Zeda<!-- note --></span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&gt;<?keep me?>&gt;a</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card><qti-html-content><span data-catalog-idref="c4">&amp;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns=""></p><p xmlns=""></p><qti-slider-interaction lower-bound="5" upper-bound="1"/><qti-feedback-inline outcome-identifier="RESPONSE" identifier="">\né</qti-feedback-inline><qti-custom-operator class="com.example.Other" definition="http://abc.lambda-url.us-east-1.on.aws/"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value>&Omega;&nbsp;</qti-base-value></qti-set-outcome-value><qti-set-outcome-value identifier="A"><qti-base-value base-type="identifier">\n<![CDATA[x < y & z]]></qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else/></qti-response-condition></qti-response-processing><qti-feedback-block identifier="FEEDBACK" show-hide="hide">&nbsp;&#233;\n\n</qti-feedback-block></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"","adaptive":"false","time-dependent":"false"},"qti-response-declaration":[{"qti-correct-response":{"qti-value":[{"_":"𝑥éé","b":"World"},">𝑥"]},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"RESPONSE"}}],"qti-outcome-declaration":{"_attributes":{"identifier":"RESPONSE2","base-type":"bogus"},"qti-default-value":{"qti-value":""}},"qti-assessment-stimulus-ref":{"_attributes":{"identifier":""}},"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c1"},"qti-card":{"qti-html-content":{"span":{"_":">é","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c1"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"𝑥é\\"","_attributes":{"data-catalog-idref":"c4"}}}}},{"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":">","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"p":[{"_":">","_attributes":{"xmlns":""}},{"_":"a","_attributes":{"xmlns":""}}],"qti-feedback-inline":{"_":"𝑥Zed\\"","_attributes":{"outcome-identifier":"x y","show-hide":"show"}},"qti-modal-feedback":{"_":"a","_attributes":{"outcome-identifier":"FEEDBACK","show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"class":"com.example.Other","definition":"https://[::1]/grade"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="" adaptive="false" time-dependent="false"><qti-response-declaration><qti-correct-response><qti-value>\t𝑥&#233;<![CDATA[]]><b>World</b><!-- note -->&eacute;</qti-value><qti-value>&gt;<!-- note --><!--c-->𝑥</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE"/><qti-outcome-declaration identifier="RESPONSE2" base-type="bogus"><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier=""/><qti-catalog-info><qti-catalog id="c1"><qti-card><qti-html-content><span data-catalog-idref="c4">&gt;&eacute;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&#x1D465;&eacute;&quot;<!-- note --></span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&gt;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">  &gt;</p><p xmlns="">a  </p><qti-feedback-inline outcome-identifier="x y" show-hide="show">𝑥<?keep me?>Zed&quot;</qti-feedback-inline><qti-modal-feedback outcome-identifier="FEEDBACK" show-hide="hide"><!-- note -->a</qti-modal-feedback><qti-custom-operator class="com.example.Other" definition="https://[::1]/grade"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item identifier="" adaptive="false" time-dependent="false"><qti-response-declaration><qti-correct-response><qti-value>\t𝑥&#233;<![CDATA[]]><b>World</b><!-- note -->&eacute;</qti-value><qti-value>&gt;<!-- note --><!--c-->𝑥</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE"/><qti-outcome-declaration identifier="RESPONSE2" base-type="bogus"><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier=""/><qti-catalog-info><qti-catalog id="c1"><qti-card><qti-html-content><span data-catalog-idref="c4">&gt;&eacute;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&#x1D465;&eacute;&quot;<!-- note --></span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&gt;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns="">  &gt;</p><p xmlns="">a  </p><qti-feedback-inline outcome-identifier="x y" show-hide="show">𝑥<?keep me?>Zed&quot;</qti-feedback-inline><qti-modal-feedback outcome-identifier="FEEDBACK" show-hide="hide"><!-- note -->a</qti-modal-feedback><qti-custom-operator class="com.example.Other" definition="https://[::1]/grade"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","title":" <<  ","adaptive":"true","time-dependent":"false"},"q:qti-outcome-declaration":[{"_attributes":{"identifier":"CORRECT","cardinality":"single","base-type":"float"}},{"_attributes":{"identifier":"FEEDBACK","cardinality":"multiple"}}],"q:qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"","href":"s1.xml"}},{"_attributes":{"identifier":""}}],"q:qti-item-body":{"q:qti-modal-feedback":{"_attributes":{"outcome-identifier":"RESPONSE","identifier":"INCORRECT","show-hide":"hide"}},"q:qti-feedback-inline":{"_":"\\"","_attributes":{"outcome-identifier":"A","identifier":"A","show-hide":"show"}}},"q:qti-response-processing":{"_attributes":{"template":"map_response match_correct"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as multiple",
            pointer: "#/outcomeDeclarations/1/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title=" &lt;&lt;  " adaptive="true" time-dependent="false"><q:qti-outcome-declaration identifier="CORRECT" cardinality="single" base-type="float"/><q:qti-outcome-declaration identifier="FEEDBACK" cardinality="multiple"/><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier=""/><q:qti-item-body><q:qti-modal-feedback outcome-identifier="RESPONSE" identifier="INCORRECT" show-hide="hide"> </q:qti-modal-feedback><q:qti-feedback-inline outcome-identifier="A" identifier="A" show-hide="show">&quot;</q:qti-feedback-inline></q:qti-item-body><q:qti-response-processing template="map_response match_correct"/></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":" <<  ","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[{"identifier":"CORRECT","cardinality":"single","baseType":"float"},{"identifier":"FEEDBACK","cardinality":"multiple","baseType":""}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title=" &lt;&lt;  " adaptive="true" time-dependent="false"><q:qti-outcome-declaration identifier="CORRECT" cardinality="single" base-type="float"/><q:qti-outcome-declaration identifier="FEEDBACK" cardinality="multiple"/><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier=""/><q:qti-item-body><q:qti-modal-feedback outcome-identifier="RESPONSE" identifier="INCORRECT" show-hide="hide"> </q:qti-modal-feedback><q:qti-feedback-inline outcome-identifier="A" identifier="A" show-hide="show">&quot;</q:qti-feedback-inline></q:qti-item-body><q:qti-response-processing template="map_response match_correct"/></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"x&y","title":"<𝑥QQ","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"RESPONSE2","base-type":"directedPair"}},{"_attributes":{"identifier":"x y","cardinality":"","base-type":"float"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}}],"q:qti-outcome-declaration":[{"_attributes":{"cardinality":"record","base-type":"directedPair"}},{"_attributes":{"base-type":""},"q:qti-default-value":{"q:qti-value":"<>"}}],"q:qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s1","href":"s1.xml"}},""],"q:qti-catalog-info":"","q:qti-item-body":{"style":{"_":"a & b","_attributes":{"xmlns":""}},"p":{"_":"éé","_attributes":{"xmlns":""}},"q:qti-feedback-block":[{"_attributes":{"outcome-identifier":"","identifier":"SCORE"}},{"_":"é","_attributes":{"identifier":"CORRECT","show-hide":"show"}}],"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore","definition":"not a url"}}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.ExternalApiScore" has an invalid definition URL: "not a url"',
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters (2 times)",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/1/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s1"],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="&lt;𝑥QQ" adaptive="false" time-dependent="false">\u0001\u001f<q:qti-response-declaration identifier="RESPONSE2" base-type="directedPair"/><q:qti-response-declaration identifier="x y" cardinality="" base-type="float"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-outcome-declaration cardinality="record" base-type="directedPair"/><q:qti-outcome-declaration base-type=""><q:qti-default-value><q:qti-value>&lt;&gt;  <!-- note --></q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-assessment-stimulus-ref/><q:qti-catalog-info/><q:qti-item-body><style xmlns="">a &amp; b</style><p xmlns="">&#233;é&nbsp;</p><q:qti-feedback-block outcome-identifier="" identifier="SCORE"/><q:qti-feedback-block identifier="CORRECT" show-hide="show">\n <![CDATA[]]>é</q:qti-feedback-block><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="not a url"/></q:qti-item-body></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[{"identifier":"RESPONSE2","cardinality":"single","baseType":"directedPair","correctResponse":{"value":[]}},{"identifier":"x y","cardinality":"single","baseType":"float","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"","cardinality":"record","baseType":"directedPair"},{"identifier":"","cardinality":"","baseType":""}]}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="&lt;𝑥QQ" adaptive="false" time-dependent="false">\u0001\u001f<q:qti-response-declaration identifier="RESPONSE2" base-type="directedPair"/><q:qti-response-declaration identifier="x y" cardinality="" base-type="float"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-outcome-declaration cardinality="record" base-type="directedPair"/><q:qti-outcome-declaration base-type=""><q:qti-default-value><q:qti-value>&lt;&gt;  <!-- note --></q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-assessment-stimulus-ref/><q:qti-catalog-info/><q:qti-item-body><style xmlns="">a &amp; b</style><p xmlns="">&#233;é&nbsp;</p><q:qti-feedback-block outcome-identifier="" identifier="SCORE"/><q:qti-feedback-block identifier="CORRECT" show-hide="show">\n <![CDATA[]]>é</q:qti-feedback-block><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="not a url"/></q:qti-item-body></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"cardinality":"single"},"qti-correct-response":{"qti-value":["10","10","1"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE2","lower-bound":"","upper-bound":"0.1"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" adaptive="false" time-dependent="false"><qti-response-declaration cardinality="single"><qti-correct-response><qti-value>10</qti-value><qti-value>10</qti-value><qti-value>1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="RESPONSE2" lower-bound="" upper-bound="0.1"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"","correctResponse":{"value":["10","10","1"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" adaptive="false" time-dependent="false"><qti-response-declaration cardinality="single"><qti-correct-response><qti-value>10</qti-value><qti-value>10</qti-value><qti-value>1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="RESPONSE2" lower-bound="" upper-bound="0.1"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","title":"<Q\\"\\"&","adaptive":"true"},"qti-outcome-declaration":[{"_attributes":{"identifier":"A","base-type":""},"qti-default-value":{"qti-value":""}},{"_attributes":{"identifier":"B","cardinality":"record","base-type":"bogus"}}],"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s2","href":"s1.xml"}},"qti-catalog-info":{"qti-catalog":{"_attributes":{"id":"c2"},"qti-card":{"qti-html-content":{"span":{"_":">","_attributes":{"data-catalog-idref":"c4"}}}}}},"qti-item-body":{"style":{"_attributes":{"xmlns":""}},"p":{"_":"𝑥","_attributes":{"xmlns":""}},"qti-portable-custom-interaction":{"_attributes":{"response-identifier":"RESPONSE"}},"qti-feedback-block":{"_attributes":{"outcome-identifier":"","identifier":"INCORRECT","show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.AsyncScore"}}},"qti-response-processing":{"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":""},"qti-set-outcome-value":{"_attributes":{"identifier":"A"},"qti-base-value":{"_attributes":{"base-type":"float"}}}},"qti-response-else":""}},"qti-feedback-block":{"_":"é","_attributes":{"identifier":"SCORE","show-hide":"show"}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.AsyncScore" requires a "definition" attribute with a valid URL',
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" title="&lt;Q&quot;&quot;&amp;" adaptive="true"><qti-outcome-declaration identifier="A" base-type=""><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="B" cardinality="record" base-type="bogus"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-catalog-info><qti-catalog id="c2"><qti-card><qti-html-content><span data-catalog-idref="c4">&nbsp;&gt;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns=""></style><p xmlns="">&#x1D465;</p><qti-portable-custom-interaction response-identifier="RESPONSE"/><qti-feedback-block outcome-identifier="" identifier="INCORRECT" show-hide="hide"/><qti-custom-operator class="com.alpha-1edtech.AsyncScore"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable/></qti-match><qti-set-outcome-value identifier="A"><qti-base-value base-type="float">  </qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else/></qti-response-condition></qti-response-processing><qti-feedback-block identifier="SCORE" show-hide="show">\né</qti-feedback-block></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://example.com/other" title="&lt;Q&quot;&quot;&amp;" adaptive="true"><qti-outcome-declaration identifier="A" base-type=""><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="B" cardinality="record" base-type="bogus"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-catalog-info><qti-catalog id="c2"><qti-card><qti-html-content><span data-catalog-idref="c4">&nbsp;&gt;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns=""></style><p xmlns="">&#x1D465;</p><qti-portable-custom-interaction response-identifier="RESPONSE"/><qti-feedback-block outcome-identifier="" identifier="INCORRECT" show-hide="hide"/><qti-custom-operator class="com.alpha-1edtech.AsyncScore"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable/></qti-match><qti-set-outcome-value identifier="A"><qti-base-value base-type="float">  </qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else/></qti-response-condition></qti-response-processing><qti-feedback-block identifier="SCORE" show-hide="show">\né</qti-feedback-block></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","adaptive":"true"},"q:qti-response-declaration":[{"_attributes":{"base-type":"point"},"q:qti-correct-response":{"q:qti-value":"𝑥Zed"}},{"_attributes":{"cardinality":"multiple","base-type":"point"}},{"_attributes":{"cardinality":"ordered","base-type":"directedPair"},"q:qti-correct-response":{"q:qti-value":"10"}}],"q:qti-outcome-declaration":[{"_attributes":{"identifier":"","base-type":""}},{"_attributes":{"identifier":"SCORE","cardinality":"bogus","base-type":"point"}}],"q:qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s2","href":"s1.xml"}},"q:qti-item-body":{"p":[{"_attributes":{"xmlns":""}},{"_":"é","_attributes":{"xmlns":""}}],"q:qti-gap-match-interaction":""},"q:qti-feedback-inline":{"_":"Zed","_attributes":{"outcome-identifier":"","identifier":"SCORE"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters (3 times)",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
          {
            detail:
              'Invalid option: expected one of "single"|"multiple"|"ordered"|"record" (2 times)',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2"],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" adaptive="true"><q:qti-response-declaration base-type="point"><q:qti-correct-response><q:qti-value>𝑥<![CDATA[]]><?p?>Zed</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration cardinality="multiple" base-type="point"/><q:qti-response-declaration cardinality="ordered" base-type="directedPair"><q:qti-correct-response><q:qti-value>10</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="" base-type=""/><q:qti-outcome-declaration identifier="SCORE" cardinality="bogus" base-type="point"/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-item-body><p xmlns="">&nbsp;<![CDATA[]]>&nbsp;</p><p xmlns="">&eacute;\t</p><q:qti-gap-match-interaction/></q:qti-item-body><q:qti-feedback-inline outcome-identifier="" identifier="SCORE">  Zed</q:qti-feedback-inline></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"gap-match","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"point","correctResponse":{"value":["𝑥Zed"]}},{"identifier":"","cardinality":"multiple","baseType":"point","correctResponse":{"value":[]}},{"identifier":"","cardinality":"ordered","baseType":"directedPair","correctResponse":{"value":["10"]}}],"outcomeDeclarations":[{"identifier":"","cardinality":"","baseType":""},{"identifier":"SCORE","cardinality":"bogus","baseType":"point"}]}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" adaptive="true"><q:qti-response-declaration base-type="point"><q:qti-correct-response><q:qti-value>𝑥<![CDATA[]]><?p?>Zed</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration cardinality="multiple" base-type="point"/><q:qti-response-declaration cardinality="ordered" base-type="directedPair"><q:qti-correct-response><q:qti-value>10</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="" base-type=""/><q:qti-outcome-declaration identifier="SCORE" cardinality="bogus" base-type="point"/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-item-body><p xmlns="">&nbsp;<![CDATA[]]>&nbsp;</p><p xmlns="">&eacute;\t</p><q:qti-gap-match-interaction/></q:qti-item-body><q:qti-feedback-inline outcome-identifier="" identifier="SCORE">  Zed</q:qti-feedback-inline></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"item-1","title":"\\"&é\\"é ","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"FEEDBACK","cardinality":"ordered","base-type":"directedPair"},"qti-correct-response":""},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"x y","step":"5","lower-bound":"-1","upper-bound":"10"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="item-1" title="&quot;&amp;é&quot;é\t" time-dependent="false"><qti-response-declaration identifier="FEEDBACK" cardinality="ordered" base-type="directedPair"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="x y" step="5" lower-bound="-1" upper-bound="10"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item identifier="item-1" title="&quot;&amp;é&quot;é\t" time-dependent="false"><qti-response-declaration identifier="FEEDBACK" cardinality="ordered" base-type="directedPair"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="x y" step="5" lower-bound="-1" upper-bound="10"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"title":"é𝑥","adaptive":"true"},"qti-response-declaration":{"_attributes":{"identifier":"RESPONSE","cardinality":"single","base-type":"string"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},"qti-assessment-stimulus-ref":{"_attributes":{"identifier":""}},"qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"p":[{"_attributes":{"xmlns":""}},{"_":"é","_attributes":{"xmlns":""}}],"qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":"desmos","response-identifier":"CORRECT"}}},"qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item title="é𝑥" adaptive="true"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-assessment-stimulus-ref identifier=""/><qti-item-body><style xmlns="">p{}</style><p xmlns=""></p><p xmlns="">&eacute;<!-- note --></p><qti-portable-custom-interaction custom-interaction-type-identifier="desmos" response-identifier="CORRECT"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item title="é𝑥" adaptive="true"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-assessment-stimulus-ref identifier=""/><qti-item-body><style xmlns="">p{}</style><p xmlns=""></p><p xmlns="">&eacute;<!-- note --></p><qti-portable-custom-interaction custom-interaction-type-identifier="desmos" response-identifier="CORRECT"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://example.com/other","identifier":"x&y","title":"","adaptive":"true","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"x y","cardinality":"single","base-type":"point"}},{"_attributes":{"cardinality":"bogus"}},{"_attributes":{"cardinality":""},"qti-correct-response":{"qti-value":"0.1"}}],"qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"qti-slider-interaction":{"_attributes":{"step":"5","lower-bound":"-1"}},"qti-modal-feedback":{"_":"\\"\\"","_attributes":{"outcome-identifier":"A","show-hide":"show"}},"qti-feedback-block":{"_":"<","_attributes":{"outcome-identifier":"CORRECT","identifier":"INCORRECT","show-hide":"hide"}}},"qti-modal-feedback":{"_attributes":{"outcome-identifier":"INCORRECT","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus xmlns="http://example.com/other" identifier="x&amp;y" title="" adaptive="true" time-dependent="false"><qti-response-declaration identifier="x y" cardinality="single" base-type="point"/><qti-response-declaration cardinality="bogus"/><qti-response-declaration cardinality=""><qti-correct-response><qti-value>0.1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><style xmlns="">p{}</style><qti-slider-interaction step="5" lower-bound="-1"/><qti-modal-feedback outcome-identifier="A" show-hide="show">&quot;&quot;</qti-modal-feedback><qti-feedback-block outcome-identifier="CORRECT" identifier="INCORRECT" show-hide="hide">&lt;<!-- note --></qti-feedback-block></qti-item-body><qti-modal-feedback outcome-identifier="INCORRECT" show-hide="show"/></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-stimulus xmlns="http://example.com/other" identifier="x&amp;y" title="" adaptive="true" time-dependent="false"><qti-response-declaration identifier="x y" cardinality="single" base-type="point"/><qti-response-declaration cardinality="bogus"/><qti-response-declaration cardinality=""><qti-correct-response><qti-value>0.1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><style xmlns="">p{}</style><qti-slider-interaction step="5" lower-bound="-1"/><qti-modal-feedback outcome-identifier="A" show-hide="show">&quot;&quot;</qti-modal-feedback><qti-feedback-block outcome-identifier="CORRECT" identifier="INCORRECT" show-hide="hide">&lt;<!-- note --></qti-feedback-block></qti-item-body><qti-modal-feedback outcome-identifier="INCORRECT" show-hide="show"/></qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="" adaptive="false" time-dependent="false"><q:qti-response-declaration cardinality="bogus"/><q:qti-outcome-declaration identifier="x y" cardinality="record"/><q:qti-outcome-declaration identifier="SCORE" cardinality="ordered" base-type="bogus"/><q:qti-catalog-info><q:qti-catalog id=""><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">&lt;<![CDATA[]]>&#233;</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c1"><q:qti-card><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id=""><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">&nbsp;</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns="">]]>x</style><q:qti-media-interaction response-identifier="CORRECT"/></q:qti-item-body><q:qti-modal-feedback outcome-identifier="CORRECT" identifier="" show-hide="hide"> &nbsp;\t</q:qti-modal-feedback></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"","title":"𝑥<<\\"","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"SCORE","cardinality":"bogus","base-type":"directedPair"},"q:qti-correct-response":{"q:qti-value":[{"_":"\\"&","b":"World"},"éé\\nZedZed"]}},{"_attributes":{"identifier":"RESPONSE2","base-type":"float"},"q:qti-correct-response":{"q:qti-value":["x < y & z <é","é"]},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"","cardinality":"bogus","base-type":""},"q:qti-correct-response":{"q:qti-value":"-1"}}],"q:qti-outcome-declaration":"","q:qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"q:qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE2","step":"","lower-bound":"","upper-bound":"1"}},"q:qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":"","response-identifier":""}},"q:qti-feedback-block":{"_":"\\"\\"&","_attributes":{"identifier":"","show-hide":"hide"}},"q:qti-feedback-inline":{"_attributes":{"show-hide":"show"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/2/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/2/baseType",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="𝑥&lt;&lt;&quot;" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="SCORE" cardinality="bogus" base-type="directedPair"><q:qti-correct-response><q:qti-value><b>World</b>&quot;&amp;</q:qti-value><q:qti-value><![CDATA[]]>&#233;<!--c-->é\nZedZed</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="RESPONSE2" base-type="float"><q:qti-correct-response><q:qti-value><![CDATA[x < y & z]]><!--c--> &lt;é</q:qti-value><q:qti-value>é\n</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="" cardinality="bogus" base-type=""><q:qti-correct-response><q:qti-value>-1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration/><q:qti-item-body><style xmlns="">.options > * { color: red }</style><q:qti-slider-interaction response-identifier="RESPONSE2" step="" lower-bound="" upper-bound="1"/><q:qti-portable-custom-interaction custom-interaction-type-identifier="" response-identifier=""/><q:qti-feedback-block identifier="" show-hide="hide">&quot;&quot;&amp;</q:qti-feedback-block><q:qti-feedback-inline show-hide="show"><!-- note --></q:qti-feedback-inline></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"𝑥<<\\"","type":"slider","responseDeclarations":[{"identifier":"SCORE","cardinality":"single","baseType":"directedPair","correctResponse":{"value":["\\"&","éé\\nZedZed"]}},{"identifier":"RESPONSE2","cardinality":"single","baseType":"float","correctResponse":{"value":["x < y & z <é","é\\n"]}},{"identifier":"","cardinality":"single","baseType":"","correctResponse":{"value":["-1"]}}],"outcomeDeclarations":[{"identifier":"","cardinality":"","baseType":""}]}',
    },
    case: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="𝑥&lt;&lt;&quot;" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="SCORE" cardinality="bogus" base-type="directedPair"><q:qti-correct-response><q:qti-value><b>World</b>&quot;&amp;</q:qti-value><q:qti-value><![CDATA[]]>&#233;<!--c-->é\nZedZed</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="RESPONSE2" base-type="float"><q:qti-correct-response><q:qti-value><![CDATA[x < y & z]]><!--c--> &lt;é</q:qti-value><q:qti-value>é\n</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="" cardinality="bogus" base-type=""><q:qti-correct-response><q:qti-value>-1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration/><q:qti-item-body><style xmlns="">.options > * { color: red }</style><q:qti-slider-interaction response-identifier="RESPONSE2" step="" lower-bound="" upper-bound="1"/><q:qti-portable-custom-interaction custom-interaction-type-identifier="" response-identifier=""/><q:qti-feedback-block identifier="" show-hide="hide">&quot;&quot;&amp;</q:qti-feedback-block><q:qti-feedback-inline show-hide="show"><!-- note --></q:qti-feedback-inline></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"item-1","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"A","cardinality":"single","base-type":"identifier"},"qti-correct-response":{"qti-value":"é\\té"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"","href":"s1.xml"}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"step":"","lower-bound":"2.5"}},"qti-modal-feedback":{"_":"é","_attributes":{"outcome-identifier":"x y","identifier":"A","show-hide":"show"}}},"qti-response-processing":""}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="item-1" adaptive="true" time-dependent="false"><qti-response-declaration identifier="A" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>&eacute;\t&eacute;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-item-body><qti-slider-interaction step="" lower-bound="2.5"/><qti-modal-feedback outcome-identifier="x y" identifier="A" show-hide="show">&#233;</qti-modal-feedback></qti-item-body><qti-response-processing/></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item identifier="item-1" adaptive="true" time-dependent="false"><qti-response-declaration identifier="A" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>&eacute;\t&eacute;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-item-body><qti-slider-interaction step="" lower-bound="2.5"/><qti-modal-feedback outcome-identifier="x y" identifier="A" show-hide="show">&#233;</qti-modal-feedback></qti-item-body><qti-response-processing/></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","adaptive":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"","base-type":"bogus"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},"q:qti-outcome-declaration":[{"_attributes":{"identifier":"x y","cardinality":"single","base-type":"float"}},{"_attributes":{"cardinality":"single","base-type":"identifier"}}],"q:qti-assessment-stimulus-ref":{"_attributes":{"identifier":"","href":"s1.xml"}},"q:qti-catalog-info":"","q:qti-item-body":{"style":{"_attributes":{"xmlns":""}},"q:qti-hotspot-interaction":{"_attributes":{"response-identifier":"RESPONSE"},"q:qti-prompt":"","q:qti-simple-choice":{"_":"𝑥","_attributes":{"identifier":"A","data-catalog-idref":"c3"}}},"q:qti-slider-interaction":{"_attributes":{"response-identifier":"FEEDBACK","step":"0","lower-bound":"-1","upper-bound":"-1"}},"q:qti-feedback-block":{"_":"\\"","_attributes":{"outcome-identifier":"A","identifier":"x y","show-hide":"hide"}},"q:qti-custom-operator":{"_attributes":{"class":"com.example.Other","definition":"https://[::1]/grade"}}},"q:qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/1/identifier",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" adaptive="false"><q:qti-response-declaration identifier="" base-type="bogus"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-outcome-declaration identifier="x y" cardinality="single" base-type="float"/><q:qti-outcome-declaration cardinality="single" base-type="identifier"/><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-catalog-info/><q:qti-item-body><style xmlns=""></style><q:qti-hotspot-interaction response-identifier="RESPONSE"><q:qti-prompt/><q:qti-simple-choice identifier="A" data-catalog-idref="c3">&#x1D465;</q:qti-simple-choice></q:qti-hotspot-interaction><q:qti-slider-interaction response-identifier="FEEDBACK" step="0" lower-bound="-1" upper-bound="-1"/><q:qti-feedback-block outcome-identifier="A" identifier="x y" show-hide="hide">\t &quot;</q:qti-feedback-block><q:qti-custom-operator class="com.example.Other" definition="https://[::1]/grade"/></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"hotspot","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"bogus","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"x y","cardinality":"single","baseType":"float"},{"identifier":"","cardinality":"single","baseType":"identifier"}],"responseProcessing":{"templateType":"map_response","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" adaptive="false"><q:qti-response-declaration identifier="" base-type="bogus"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-outcome-declaration identifier="x y" cardinality="single" base-type="float"/><q:qti-outcome-declaration cardinality="single" base-type="identifier"/><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-catalog-info/><q:qti-item-body><style xmlns=""></style><q:qti-hotspot-interaction response-identifier="RESPONSE"><q:qti-prompt/><q:qti-simple-choice identifier="A" data-catalog-idref="c3">&#x1D465;</q:qti-simple-choice></q:qti-hotspot-interaction><q:qti-slider-interaction response-identifier="FEEDBACK" step="0" lower-bound="-1" upper-bound="-1"/><q:qti-feedback-block outcome-identifier="A" identifier="x y" show-hide="hide">\t &quot;</q:qti-feedback-block><q:qti-custom-operator class="com.example.Other" definition="https://[::1]/grade"/></q:qti-item-body><q:qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","title":"<&Qé","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"cardinality":"single","base-type":"point"},"qti-correct-response":{"qti-value":["1","5","abc"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"SCORE","step":"0.3"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="&lt;&amp;Qé" time-dependent="false"><qti-response-declaration cardinality="single" base-type="point"><qti-correct-response><qti-value>1</qti-value><qti-value>5</qti-value><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="SCORE" step="0.3"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"<&Qé","type":"slider","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"point","correctResponse":{"value":["1","5","abc"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="&lt;&amp;Qé" time-dependent="false"><qti-response-declaration cardinality="single" base-type="point"><qti-correct-response><qti-value>1</qti-value><qti-value>5</qti-value><qti-value>abc</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="SCORE" step="0.3"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"item-1","title":"","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"SCORE","cardinality":"multiple","base-type":"float"},"q:qti-correct-response":{"q:qti-value":["abc","0.3","10"]}},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE2","step":"0.3","lower-bound":"10","upper-bound":"abc"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="SCORE" cardinality="multiple" base-type="float"><q:qti-correct-response><q:qti-value>abc</q:qti-value><q:qti-value>0.3</q:qti-value><q:qti-value>10</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="RESPONSE2" step="0.3" lower-bound="10" upper-bound="abc"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"","type":"slider","responseDeclarations":[{"identifier":"SCORE","cardinality":"multiple","baseType":"float","correctResponse":{"value":["abc","0.3","10"]}}],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="SCORE" cardinality="multiple" base-type="float"><q:qti-correct-response><q:qti-value>abc</q:qti-value><q:qti-value>0.3</q:qti-value><q:qti-value>10</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="RESPONSE2" step="0.3" lower-bound="10" upper-bound="abc"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: An element named '_' cannot be stored as content",
        status: 400,
      },
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="" time-dependent="false"><p><_/></p><qti-response-declaration identifier="B" cardinality="bogus" base-type=""><qti-correct-response/></qti-response-declaration><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">  &eacute;&#x1D465;</p><qti-modal-feedback outcome-identifier="INCORRECT" identifier="CORRECT"/><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition=""/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="x y"/></qti-match></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-variable identifier="A"/></qti-set-outcome-value><qti-set-outcome-value identifier="A"><qti-variable identifier="RESPONSE"/></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing><qti-feedback-inline outcome-identifier="FEEDBACK" identifier="RESPONSE" show-hide="show"><![CDATA[x < y & z]]>&nbsp;𝑥&Omega;</qti-feedback-inline></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","adaptive":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"x y","base-type":"string"},"q:qti-correct-response":""},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE2","step":"0.3","lower-bound":"0.1","upper-bound":"-1"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" adaptive="false"><q:qti-response-declaration identifier="x y" base-type="string"><q:qti-correct-response/></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="RESPONSE2" step="0.3" lower-bound="0.1" upper-bound="-1"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[{"identifier":"x y","cardinality":"single","baseType":"string","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" adaptive="false"><q:qti-response-declaration identifier="x y" base-type="string"><q:qti-correct-response/></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="RESPONSE2" step="0.3" lower-bound="0.1" upper-bound="-1"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"CORRECT","cardinality":"ordered","base-type":"directedPair"},"qti-correct-response":{"qti-value":["","2.5"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"FEEDBACK","step":"5","lower-bound":"2.5","upper-bound":"-1"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" time-dependent="false"><qti-response-declaration identifier="CORRECT" cardinality="ordered" base-type="directedPair"><qti-correct-response><qti-value/><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="FEEDBACK" step="5" lower-bound="2.5" upper-bound="-1"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-item xmlns="http://example.com/other" time-dependent="false"><qti-response-declaration identifier="CORRECT" cardinality="ordered" base-type="directedPair"><qti-correct-response><qti-value/><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="FEEDBACK" step="5" lower-bound="2.5" upper-bound="-1"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"item-1","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"INCORRECT","base-type":"bogus"},"qti-correct-response":""},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"CORRECT","step":"10","lower-bound":"10","upper-bound":"0.3"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" adaptive="false" time-dependent="false"><qti-response-declaration identifier="INCORRECT" base-type="bogus"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="CORRECT" step="10" lower-bound="10" upper-bound="0.3"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"","type":"slider","responseDeclarations":[{"identifier":"INCORRECT","cardinality":"single","baseType":"bogus","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" adaptive="false" time-dependent="false"><qti-response-declaration identifier="INCORRECT" base-type="bogus"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="CORRECT" step="10" lower-bound="10" upper-bound="0.3"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"","title":"a"},"qti-response-declaration":{"_attributes":{"identifier":"","cardinality":"ordered"},"qti-correct-response":""},"qti-outcome-declaration":[{"_attributes":{"identifier":"RESPONSE","cardinality":"ordered","base-type":"float"},"qti-default-value":{"qti-value":"é"}},{"_attributes":{"identifier":"x y"}}],"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s1"}},"qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"qti-portable-custom-interaction":{"_attributes":{"response-identifier":"A"}},"qti-match-interaction":{"qti-prompt":{"_attributes":{"data-catalog-idref":"c1"}},"qti-simple-choice":{"_attributes":{"data-catalog-idref":"c1"}}}},"qti-response-processing":{"_attributes":{"template":"other"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="" title="a"><qti-response-declaration identifier="" cardinality="ordered"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration identifier="RESPONSE" cardinality="ordered" base-type="float"><qti-default-value><qti-value><?keep me?>&eacute;</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="x y"/><qti-assessment-stimulus-ref identifier="s1"/><qti-item-body><style xmlns="">p{}</style><qti-portable-custom-interaction response-identifier="A"/><qti-match-interaction><qti-prompt data-catalog-idref="c1"/><qti-simple-choice data-catalog-idref="c1"/></qti-match-interaction></qti-item-body><qti-response-processing template="other"/></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://example.com/other" identifier="" title="a"><qti-response-declaration identifier="" cardinality="ordered"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration identifier="RESPONSE" cardinality="ordered" base-type="float"><qti-default-value><qti-value><?keep me?>&eacute;</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="x y"/><qti-assessment-stimulus-ref identifier="s1"/><qti-item-body><style xmlns="">p{}</style><qti-portable-custom-interaction response-identifier="A"/><qti-match-interaction><qti-prompt data-catalog-idref="c1"/><qti-simple-choice data-catalog-idref="c1"/></qti-match-interaction></qti-item-body><qti-response-processing template="other"/></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y"},"qti-response-declaration":{"_attributes":{"identifier":"","cardinality":"ordered","base-type":"point"},"qti-correct-response":{"qti-value":["𝑥𝑥","𝑥\\tZed𝑥"]},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},"qti-item-body":{"style":{"_attributes":{"xmlns":""}},"p":{"_attributes":{"xmlns":""}},"qti-modal-feedback":{"_":"a","_attributes":{"outcome-identifier":"RESPONSE2","identifier":"RESPONSE2","show-hide":"hide"}},"qti-feedback-inline":{"_attributes":{"outcome-identifier":"CORRECT","identifier":"x y"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore","definition":"http://abc.lambda-url.us-east-1.on.aws/"}}},"qti-modal-feedback":{"_":">𝑥","_attributes":{"outcome-identifier":"A","identifier":"CORRECT","show-hide":"show"}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.ExternalApiScore" definition URL must use HTTPS, got: "http:"',
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y"><qti-response-declaration identifier="" cardinality="ordered" base-type="point"><qti-correct-response><qti-value>𝑥<?keep me?>&#x1D465;<?p?><![CDATA[]]></qti-value><qti-value>&#x1D465;\t<!--c--><![CDATA[]]>Zed𝑥</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-item-body><style xmlns=""></style><p xmlns=""></p><qti-modal-feedback outcome-identifier="RESPONSE2" identifier="RESPONSE2" show-hide="hide">a</qti-modal-feedback><qti-feedback-inline outcome-identifier="CORRECT" identifier="x y"/><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="http://abc.lambda-url.us-east-1.on.aws/"/></qti-item-body><qti-modal-feedback outcome-identifier="A" identifier="CORRECT" show-hide="show">&gt;&#x1D465;</qti-modal-feedback></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[{"identifier":"","cardinality":"ordered","baseType":"point","correctResponse":{"value":["𝑥𝑥","𝑥\\tZed𝑥"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y"><qti-response-declaration identifier="" cardinality="ordered" base-type="point"><qti-correct-response><qti-value>𝑥<?keep me?>&#x1D465;<?p?><![CDATA[]]></qti-value><qti-value>&#x1D465;\t<!--c--><![CDATA[]]>Zed𝑥</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-item-body><style xmlns=""></style><p xmlns=""></p><qti-modal-feedback outcome-identifier="RESPONSE2" identifier="RESPONSE2" show-hide="hide">a</qti-modal-feedback><qti-feedback-inline outcome-identifier="CORRECT" identifier="x y"/><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="http://abc.lambda-url.us-east-1.on.aws/"/></qti-item-body><qti-modal-feedback outcome-identifier="A" identifier="CORRECT" show-hide="show">&gt;&#x1D465;</qti-modal-feedback></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"item-1","title":"é","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"RESPONSE","cardinality":"single"},"q:qti-correct-response":{"q:qti-value":["2.5","0.3","abc"]}},"q:qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s1","href":"s1.xml"}},{"_attributes":{"identifier":"s2","href":"s1.xml"}}],"q:qti-item-body":{"style":{"_attributes":{"xmlns":""}},"p":{"_":"é>","_attributes":{"xmlns":""}},"q:qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":"geogebra"}},"q:qti-text-entry-interaction":{"_attributes":{"response-identifier":"FEEDBACK"},"q:qti-simple-choice":[{"_":"x < y & z  𝑥","_attributes":{"identifier":"RESPONSE2"}},{"_":"x < y & z","_attributes":{"identifier":"INCORRECT"}}]},"q:qti-feedback-block":{"_":"x < y & z\\n<","_attributes":{"outcome-identifier":"B"}},"qti-custom-operator":{"_attributes":{"definition":"https://10.0.0.1/grade"}}},"q:qti-response-processing":{"_attributes":{"template":"other"},"q:qti-response-condition":{"q:qti-response-if":{"q:qti-match":{"q:qti-variable":{"_attributes":{"identifier":"INCORRECT"}}}},"q:qti-response-else":{"q:qti-set-outcome-value":{"_attributes":{"identifier":"RESPONSE"},"q:qti-variable":{"_attributes":{"identifier":"RESPONSE"}}}}}},"q:qti-feedback-inline":{"_":"é","_attributes":{"outcome-identifier":"INCORRECT","identifier":"","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s1", "s2"],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="é" time-dependent="false"><q:qti-response-declaration identifier="RESPONSE" cardinality="single"><q:qti-correct-response><q:qti-value>2.5</q:qti-value><q:qti-value>0.3</q:qti-value><q:qti-value>abc</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-item-body><style xmlns=""></style><p xmlns="">&eacute;&gt;\n</p><q:qti-portable-custom-interaction custom-interaction-type-identifier="geogebra"/><q:qti-text-entry-interaction response-identifier="FEEDBACK"><q:qti-simple-choice identifier="RESPONSE2"><![CDATA[x < y & z]]>  𝑥</q:qti-simple-choice><q:qti-simple-choice identifier="INCORRECT"><![CDATA[x < y & z]]> </q:qti-simple-choice></q:qti-text-entry-interaction><q:qti-feedback-block outcome-identifier="B"><![CDATA[x < y & z]]>\n&lt;<!-- note --></q:qti-feedback-block><qti-custom-operator definition="https://10.0.0.1/grade"/></q:qti-item-body><q:qti-response-processing template="other"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="INCORRECT"/></q:qti-match></q:qti-response-if><q:qti-response-else><q:qti-set-outcome-value identifier="RESPONSE"><q:qti-variable identifier="RESPONSE"/></q:qti-set-outcome-value></q:qti-response-else></q:qti-response-condition></q:qti-response-processing><q:qti-feedback-inline outcome-identifier="INCORRECT" identifier="" show-hide="show"><?keep me?>é</q:qti-feedback-inline></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"text-entry","responseDeclarations":[{"identifier":"RESPONSE","cardinality":"single","baseType":"","correctResponse":{"value":["2.5","0.3","abc"]}}],"outcomeDeclarations":[],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"RESPONSE","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"INCORRECT","inlineFeedback":{"outcomeIdentifier":"RESPONSE","variableIdentifier":"RESPONSE"}}}',
    },
    case: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="é" time-dependent="false"><q:qti-response-declaration identifier="RESPONSE" cardinality="single"><q:qti-correct-response><q:qti-value>2.5</q:qti-value><q:qti-value>0.3</q:qti-value><q:qti-value>abc</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-item-body><style xmlns=""></style><p xmlns="">&eacute;&gt;\n</p><q:qti-portable-custom-interaction custom-interaction-type-identifier="geogebra"/><q:qti-text-entry-interaction response-identifier="FEEDBACK"><q:qti-simple-choice identifier="RESPONSE2"><![CDATA[x < y & z]]>  𝑥</q:qti-simple-choice><q:qti-simple-choice identifier="INCORRECT"><![CDATA[x < y & z]]> </q:qti-simple-choice></q:qti-text-entry-interaction><q:qti-feedback-block outcome-identifier="B"><![CDATA[x < y & z]]>\n&lt;<!-- note --></q:qti-feedback-block><qti-custom-operator definition="https://10.0.0.1/grade"/></q:qti-item-body><q:qti-response-processing template="other"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="INCORRECT"/></q:qti-match></q:qti-response-if><q:qti-response-else><q:qti-set-outcome-value identifier="RESPONSE"><q:qti-variable identifier="RESPONSE"/></q:qti-set-outcome-value></q:qti-response-else></q:qti-response-condition></q:qti-response-processing><q:qti-feedback-inline outcome-identifier="INCORRECT" identifier="" show-hide="show"><?keep me?>é</q:qti-feedback-inline></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"","title":"  𝑥 ","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"SCORE","cardinality":"","base-type":"string"},"qti-correct-response":{"qti-value":"10"}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"","step":"5","upper-bound":""}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item identifier="" title="  𝑥 " adaptive="true" time-dependent="false"><qti-response-declaration identifier="SCORE" cardinality="" base-type="string"><qti-correct-response><qti-value>10</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="" step="5" upper-bound=""/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item identifier="" title="  𝑥 " adaptive="true" time-dependent="false"><qti-response-declaration identifier="SCORE" cardinality="" base-type="string"><qti-correct-response><qti-value>10</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="" step="5" upper-bound=""/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"x&y","adaptive":"true"},"qti-response-declaration":[{"_attributes":{"identifier":"RESPONSE2","cardinality":"ordered","base-type":"point"},"qti-correct-response":{"qti-value":["Zed\\"é",{"_":"\\"","b":"World"}]},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"x y","base-type":"string"},"qti-correct-response":{"qti-value":{"_":"&ax < y & zΩ","b":"World"}},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"RESPONSE2","cardinality":"single","base-type":"bogus"},"qti-correct-response":""}],"qti-outcome-declaration":{"_attributes":{"cardinality":"ordered"},"qti-default-value":{"qti-value":""}},"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s1"}},{"_attributes":{"identifier":"","href":"s1.xml"}}],"qti-catalog-info":"","qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"qti-text-entry-interaction":{"qti-prompt":"aé","qti-simple-choice":{"_attributes":{"data-catalog-idref":"c3"}}},"qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE2","lower-bound":"0.1"}},"qti-feedback-block":{"_":"é","_attributes":{"outcome-identifier":"RESPONSE","identifier":"INCORRECT","show-hide":"show"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore"}}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.ExternalApiScore" requires a "definition" attribute with a valid URL',
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://example.com/other" identifier="x&amp;y" adaptive="true"><qti-response-declaration identifier="RESPONSE2" cardinality="ordered" base-type="point"><qti-correct-response><qti-value>Zed&quot;<?keep me?>&eacute;</qti-value><qti-value><b>World</b> &quot;<!-- note --></qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="x y" base-type="string"><qti-correct-response><qti-value>  &amp;<b>World</b>a<![CDATA[x < y & z]]>&Omega;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE2" cardinality="single" base-type="bogus"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration cardinality="ordered"><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s1"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-catalog-info/><qti-item-body><style xmlns="">.options > * { color: red }</style><qti-text-entry-interaction><qti-prompt>a<!-- note -->&#233;</qti-prompt><qti-simple-choice data-catalog-idref="c3"/></qti-text-entry-interaction><qti-slider-interaction response-identifier="RESPONSE2" lower-bound="0.1"/><qti-feedback-block outcome-identifier="RESPONSE" identifier="INCORRECT" show-hide="show"><?keep me?>é\t</qti-feedback-block><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://example.com/other" identifier="x&amp;y" adaptive="true"><qti-response-declaration identifier="RESPONSE2" cardinality="ordered" base-type="point"><qti-correct-response><qti-value>Zed&quot;<?keep me?>&eacute;</qti-value><qti-value><b>World</b> &quot;<!-- note --></qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="x y" base-type="string"><qti-correct-response><qti-value>  &amp;<b>World</b>a<![CDATA[x < y & z]]>&Omega;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE2" cardinality="single" base-type="bogus"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration cardinality="ordered"><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="s1"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-catalog-info/><qti-item-body><style xmlns="">.options > * { color: red }</style><qti-text-entry-interaction><qti-prompt>a<!-- note -->&#233;</qti-prompt><qti-simple-choice data-catalog-idref="c3"/></qti-text-entry-interaction><qti-slider-interaction response-identifier="RESPONSE2" lower-bound="0.1"/><qti-feedback-block outcome-identifier="RESPONSE" identifier="INCORRECT" show-hide="show"><?keep me?>é\t</qti-feedback-block><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"item-1","title":"𝑥","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"base-type":"point"},"qti-correct-response":{"qti-value":"5"}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"CORRECT","step":"5","lower-bound":"-1","upper-bound":"5"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="𝑥" adaptive="false" time-dependent="false"><qti-response-declaration base-type="point"><qti-correct-response><qti-value>5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="CORRECT" step="5" lower-bound="-1" upper-bound="5"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"𝑥","type":"slider","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"point","correctResponse":{"value":["5"]}}],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" title="𝑥" adaptive="false" time-dependent="false"><qti-response-declaration base-type="point"><qti-correct-response><qti-value>5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="CORRECT" step="5" lower-bound="-1" upper-bound="5"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"item-1","adaptive":"false","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"FEEDBACK","cardinality":"record","base-type":""},"qti-correct-response":{"qti-value":[{"b":"World"},{"_":"é","b":"World"},"é\\"a\\">"]}},{"qti-correct-response":""}],"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s1","href":"s1.xml"}},"qti-catalog-info":{"qti-catalog":[{"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"x < y & z\\" é","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":""},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"é𝑥","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c1"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"p":{"_attributes":{"xmlns":""}},"qti-slider-interaction":{"_attributes":{"response-identifier":"FEEDBACK","step":"2.5","lower-bound":"1","upper-bound":"0.1"}},"qti-upload-interaction":{"_attributes":{"response-identifier":"RESPONSE"},"qti-simple-choice":[{"_":"Zed","_attributes":{"data-catalog-idref":"c3"}},{"_attributes":{"identifier":"A","data-catalog-idref":"c1"}}]},"qti-modal-feedback":{"_":"Zed\\na","_attributes":{"outcome-identifier":"","identifier":"A","show-hide":"show"}},"qti-feedback-block":{"_":"𝑥Ω&","_attributes":{"outcome-identifier":"x y","identifier":"CORRECT","show-hide":"show"}}},"qti-feedback-block":{"_attributes":{"outcome-identifier":"","identifier":"FEEDBACK","show-hide":"show"}}}}',
      contentRefusal:
        'Slider validation failed: Slider interaction "FEEDBACK": Correct response values must align with step grid. Lower bound: 1, Step: 2.5, Correct responses: [ , é, é"a">]',
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/1/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/1/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s1"],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" adaptive="false" time-dependent="false"><qti-response-declaration identifier="FEEDBACK" cardinality="record" base-type=""><qti-correct-response><qti-value><b>World</b>&nbsp;<!-- note --></qti-value><qti-value><![CDATA[]]><b>World</b><![CDATA[]]>&eacute;</qti-value><qti-value>é&quot;a&quot;&gt;</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration><qti-correct-response/></qti-response-declaration><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><![CDATA[x < y & z]]>&quot; é</span></qti-html-content></qti-card></qti-catalog><qti-catalog id=""><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">  &#233;𝑥</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">  </span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns=""></p><qti-slider-interaction response-identifier="FEEDBACK" step="2.5" lower-bound="1" upper-bound="0.1"/><qti-upload-interaction response-identifier="RESPONSE"><qti-simple-choice data-catalog-idref="c3">Zed</qti-simple-choice><qti-simple-choice identifier="A" data-catalog-idref="c1"><![CDATA[]]></qti-simple-choice></qti-upload-interaction><qti-modal-feedback outcome-identifier="" identifier="A" show-hide="show"><!-- note -->Zed\na</qti-modal-feedback><qti-feedback-block outcome-identifier="x y" identifier="CORRECT" show-hide="show">&#x1D465;&Omega;&amp;</qti-feedback-block></qti-item-body><qti-feedback-block outcome-identifier="" identifier="FEEDBACK" show-hide="show"/></qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"","type":"slider","responseDeclarations":[{"identifier":"FEEDBACK","cardinality":"record","baseType":"","correctResponse":{"value":[" ","é","é\\"a\\">"]}},{"identifier":"","cardinality":"single","baseType":"","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item-1" adaptive="false" time-dependent="false"><qti-response-declaration identifier="FEEDBACK" cardinality="record" base-type=""><qti-correct-response><qti-value><b>World</b>&nbsp;<!-- note --></qti-value><qti-value><![CDATA[]]><b>World</b><![CDATA[]]>&eacute;</qti-value><qti-value>é&quot;a&quot;&gt;</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration><qti-correct-response/></qti-response-declaration><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><![CDATA[x < y & z]]>&quot; é</span></qti-html-content></qti-card></qti-catalog><qti-catalog id=""><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">  &#233;𝑥</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">  </span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><p xmlns=""></p><qti-slider-interaction response-identifier="FEEDBACK" step="2.5" lower-bound="1" upper-bound="0.1"/><qti-upload-interaction response-identifier="RESPONSE"><qti-simple-choice data-catalog-idref="c3">Zed</qti-simple-choice><qti-simple-choice identifier="A" data-catalog-idref="c1"><![CDATA[]]></qti-simple-choice></qti-upload-interaction><qti-modal-feedback outcome-identifier="" identifier="A" show-hide="show"><!-- note -->Zed\na</qti-modal-feedback><qti-feedback-block outcome-identifier="x y" identifier="CORRECT" show-hide="show">&#x1D465;&Omega;&amp;</qti-feedback-block></qti-item-body><qti-feedback-block outcome-identifier="" identifier="FEEDBACK" show-hide="show"/></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","adaptive":"false","time-dependent":"false"},"qti-outcome-declaration":{"_attributes":{"identifier":"RESPONSE2","cardinality":"record","base-type":""},"qti-default-value":{"qti-value":"é"}},"qti-assessment-stimulus-ref":[{"_attributes":{"href":"s1.xml"}},{"_attributes":{"identifier":"s2"}}],"qti-catalog-info":"","qti-item-body":{"p":{"_":"Zed","_attributes":{"xmlns":""}},"qti-upload-interaction":{"_attributes":{"response-identifier":"RESPONSE"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: ["s2"],
      text: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" adaptive="false" time-dependent="false"><qti-outcome-declaration identifier="RESPONSE2" cardinality="record" base-type=""><qti-default-value><qti-value>&#233;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2"/><qti-catalog-info/><qti-item-body><p xmlns="">Zed<!-- note -->  </p><qti-upload-interaction response-identifier="RESPONSE"/></qti-item-body></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"upload","responseDeclarations":[],"outcomeDeclarations":[{"identifier":"RESPONSE2","cardinality":"record","baseType":""}]}',
    },
    case: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" adaptive="false" time-dependent="false"><qti-outcome-declaration identifier="RESPONSE2" cardinality="record" base-type=""><qti-default-value><qti-value>&#233;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2"/><qti-catalog-info/><qti-item-body><p xmlns="">Zed<!-- note -->  </p><qti-upload-interaction response-identifier="RESPONSE"/></qti-item-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"","title":"𝑥","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"INCORRECT","cardinality":"","base-type":"string"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"FEEDBACK","cardinality":"ordered","base-type":"string"},"q:qti-correct-response":""}],"q:qti-outcome-declaration":[{"_attributes":{"identifier":"","cardinality":"ordered","base-type":"point"}},{"_attributes":{"identifier":"CORRECT","cardinality":"multiple","base-type":"point"},"q:qti-default-value":{"q:qti-value":"é"}}],"q:qti-assessment-stimulus-ref":[{"_attributes":{"href":"s1.xml"}},{"_attributes":{"identifier":"","href":"s1.xml"}}],"q:qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"p":[{"_":"\\"&","_attributes":{"xmlns":""}},{"_attributes":{"xmlns":""}}],"q:qti-feedback-inline":{"_attributes":{"outcome-identifier":"RESPONSE2","show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore","definition":"https://my-store.inceptstore.com/x"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="𝑥" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="INCORRECT" cardinality="" base-type="string"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="FEEDBACK" cardinality="ordered" base-type="string"><q:qti-correct-response/></q:qti-response-declaration><q:qti-outcome-declaration identifier="" cardinality="ordered" base-type="point"/><q:qti-outcome-declaration identifier="CORRECT" cardinality="multiple" base-type="point"><q:qti-default-value><q:qti-value> &eacute;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-item-body><style xmlns="">p{}</style><p xmlns="">&quot;&amp;</p><p xmlns=""> </p><q:qti-feedback-inline outcome-identifier="RESPONSE2" show-hide="hide"/><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://my-store.inceptstore.com/x"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"𝑥","type":"unknown","responseDeclarations":[{"identifier":"INCORRECT","cardinality":"single","baseType":"string","correctResponse":{"value":[]}},{"identifier":"FEEDBACK","cardinality":"ordered","baseType":"string","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"","cardinality":"ordered","baseType":"point"},{"identifier":"CORRECT","cardinality":"multiple","baseType":"point"}]}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="𝑥" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="INCORRECT" cardinality="" base-type="string"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="FEEDBACK" cardinality="ordered" base-type="string"><q:qti-correct-response/></q:qti-response-declaration><q:qti-outcome-declaration identifier="" cardinality="ordered" base-type="point"/><q:qti-outcome-declaration identifier="CORRECT" cardinality="multiple" base-type="point"><q:qti-default-value><q:qti-value> &eacute;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-item-body><style xmlns="">p{}</style><p xmlns="">&quot;&amp;</p><p xmlns=""> </p><q:qti-feedback-inline outcome-identifier="RESPONSE2" show-hide="hide"/><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://my-store.inceptstore.com/x"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"item-1","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"RESPONSE2","cardinality":"ordered","base-type":""},"q:qti-correct-response":""},"q:qti-assessment-stimulus-ref":{"_attributes":{"identifier":"","href":"s1.xml"}},"q:qti-item-body":{"style":{"_attributes":{"xmlns":""}},"p":[{"_":"Ωé","_attributes":{"xmlns":""}},{"_":"&","_attributes":{"xmlns":""}}],"q:qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore"}}},"q:qti-feedback-block":{"_attributes":{"outcome-identifier":"RESPONSE2"}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.ExternalApiScore" requires a "definition" attribute with a valid URL',
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as ordered",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" time-dependent="false"><q:qti-response-declaration identifier="RESPONSE2" cardinality="ordered" base-type=""><q:qti-correct-response/></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-item-body><style xmlns=""></style><p xmlns="">&Omega;é</p><p xmlns=""><?keep me?>&amp;</p><q:qti-custom-operator class="com.alpha-1edtech.ExternalApiScore"/></q:qti-item-body><q:qti-feedback-block outcome-identifier="RESPONSE2"/></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[{"identifier":"RESPONSE2","cardinality":"ordered","baseType":"","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" time-dependent="false"><q:qti-response-declaration identifier="RESPONSE2" cardinality="ordered" base-type=""><q:qti-correct-response/></q:qti-response-declaration><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-item-body><style xmlns=""></style><p xmlns="">&Omega;é</p><p xmlns=""><?keep me?>&amp;</p><q:qti-custom-operator class="com.alpha-1edtech.ExternalApiScore"/></q:qti-item-body><q:qti-feedback-block outcome-identifier="RESPONSE2"/></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The document has a DOCTYPE declaration, which is not allowed",
        status: 400,
      },
    },
    case: '<qti-assessment-item identifier="x&amp;y" title="\té&amp;Qé&amp;" adaptive="true" time-dependent="false">\u0001<!DOCTYPE x><qti-response-declaration identifier="INCORRECT" cardinality="multiple" base-type="bogus"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="" step="abc" lower-bound="0.1" upper-bound="abc"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","title":"𝑥&Q  ","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"RESPONSE","cardinality":"single","base-type":"string"},"qti-correct-response":{"qti-value":["2.5","10","-1"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"","upper-bound":""}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" title="𝑥&amp;Q\t\t" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"><qti-correct-response><qti-value>2.5</qti-value><qti-value>10</qti-value><qti-value>-1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="" upper-bound=""/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://example.com/other" title="𝑥&amp;Q\t\t" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"><qti-correct-response><qti-value>2.5</qti-value><qti-value>10</qti-value><qti-value>-1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="" upper-bound=""/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"A","cardinality":"single","base-type":"point"}},{"_attributes":{"cardinality":"record","base-type":"bogus"},"q:qti-correct-response":{"q:qti-value":"1"}}],"q:qti-outcome-declaration":[{"_attributes":{"cardinality":""},"q:qti-default-value":{"q:qti-value":"\\n"}},{"_attributes":{"identifier":"x y","base-type":"bogus"},"q:qti-default-value":{"q:qti-value":"𝑥  Ω"}}],"q:qti-assessment-stimulus-ref":{"_attributes":{"identifier":"","href":"s1.xml"}},"q:qti-catalog-info":{"q:qti-catalog":[{"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c3"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c3"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"𝑥","_attributes":{"data-catalog-idref":"c4"}}}}}]},"q:qti-item-body":{"p":{"_":"a","_attributes":{"xmlns":""}},"q:qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE","step":"-1","lower-bound":"0.3"}},"q:qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":""}}},"q:qti-response-processing":{"_attributes":{"template":"other"},"q:qti-response-condition":{"q:qti-response-if":{"q:qti-match":{"q:qti-variable":{"_attributes":{"identifier":"A"}}}},"q:qti-response-else":{"q:qti-set-outcome-value":[{"q:qti-base-value":{"_attributes":{"base-type":"string"}}},{"_attributes":{"identifier":"A"},"q:qti-variable":{"_attributes":{"identifier":"RESPONSE2"}}}]}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/1/identifier",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/1/baseType",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
          {
            detail:
              'Invalid option: expected one of "single"|"multiple"|"ordered"|"record" (2 times)',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/outcomeDeclarations/1/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="A" cardinality="single" base-type="point"/><q:qti-response-declaration cardinality="record" base-type="bogus"><q:qti-correct-response><q:qti-value>1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration cardinality=""><q:qti-default-value><q:qti-value>\n<![CDATA[]]></q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-outcome-declaration identifier="x y" base-type="bogus"><q:qti-default-value><q:qti-value>𝑥  &Omega;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-catalog-info><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c3"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c3"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">&#x1D465;<![CDATA[]]></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns="">\n<?keep me?>a</p><q:qti-slider-interaction response-identifier="RESPONSE" step="-1" lower-bound="0.3"/><q:qti-portable-custom-interaction custom-interaction-type-identifier=""/></q:qti-item-body><q:qti-response-processing template="other"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="A"/></q:qti-match></q:qti-response-if><q:qti-response-else><q:qti-set-outcome-value><q:qti-base-value base-type="string"> </q:qti-base-value></q:qti-set-outcome-value><q:qti-set-outcome-value identifier="A"><q:qti-variable identifier="RESPONSE2"/></q:qti-set-outcome-value></q:qti-response-else></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[{"identifier":"A","cardinality":"single","baseType":"point","correctResponse":{"value":[]}},{"identifier":"","cardinality":"record","baseType":"bogus","correctResponse":{"value":["1"]}}],"outcomeDeclarations":[{"identifier":"","cardinality":"","baseType":""},{"identifier":"x y","cardinality":"","baseType":"bogus"}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"A","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":" ","responseDeclarationIdentifier":"A","inlineFeedback":{"outcomeIdentifier":"A","variableIdentifier":"RESPONSE2"}}}',
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="A" cardinality="single" base-type="point"/><q:qti-response-declaration cardinality="record" base-type="bogus"><q:qti-correct-response><q:qti-value>1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration cardinality=""><q:qti-default-value><q:qti-value>\n<![CDATA[]]></q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-outcome-declaration identifier="x y" base-type="bogus"><q:qti-default-value><q:qti-value>𝑥  &Omega;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-catalog-info><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c3"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c3"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">&#x1D465;<![CDATA[]]></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns="">\n<?keep me?>a</p><q:qti-slider-interaction response-identifier="RESPONSE" step="-1" lower-bound="0.3"/><q:qti-portable-custom-interaction custom-interaction-type-identifier=""/></q:qti-item-body><q:qti-response-processing template="other"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="A"/></q:qti-match></q:qti-response-if><q:qti-response-else><q:qti-set-outcome-value><q:qti-base-value base-type="string"> </q:qti-base-value></q:qti-set-outcome-value><q:qti-set-outcome-value identifier="A"><q:qti-variable identifier="RESPONSE2"/></q:qti-set-outcome-value></q:qti-response-else></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"x&y","title":"<<&\\"<"},"q:qti-response-declaration":[{"_attributes":{"cardinality":"single"},"q:qti-correct-response":{"q:qti-value":[{"_":"ΩéΩ&>Zed","b":"World"},"é𝑥éa"]},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"CORRECT","cardinality":"","base-type":"directedPair"},"q:qti-correct-response":{"q:qti-value":"<é𝑥𝑥𝑥"}},{"_attributes":{"identifier":"RESPONSE","cardinality":"single"},"q:qti-correct-response":{"q:qti-value":["1","abc","0.1"]}}],"q:qti-item-body":{"style":{"_attributes":{"xmlns":""}},"p":{"_":"x < y & z","_attributes":{"xmlns":""}},"q:qti-feedback-inline":[{"_":"𝑥𝑥<","_attributes":{"outcome-identifier":"SCORE","identifier":"x y","show-hide":"hide"}},{"_attributes":{"identifier":"FEEDBACK","show-hide":"show"}}],"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.AsyncScore","definition":"https://LOCALHOST/grade"}}},"q:qti-response-processing":{"_attributes":{"template":"map_response match_correct"}},"q:qti-modal-feedback":{"_attributes":{"outcome-identifier":"RESPONSE","show-hide":"hide"}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.AsyncScore" definition URL must not target localhost: "localhost"',
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single (2 times)",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="&lt;&lt;&amp;&quot;&lt;"><q:qti-response-declaration cardinality="single"><q:qti-correct-response><q:qti-value>&Omega;&eacute;&Omega;<?keep me?><b>World</b>&amp;&gt;Zed</q:qti-value><q:qti-value>&#233;𝑥<!-- note --><!-- note -->&eacute;a</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="CORRECT" cardinality="" base-type="directedPair"><q:qti-correct-response><q:qti-value>&lt;<?p?>é𝑥𝑥𝑥</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="RESPONSE" cardinality="single"><q:qti-correct-response><q:qti-value>1</q:qti-value><q:qti-value>abc</q:qti-value><q:qti-value>0.1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><style xmlns=""></style><p xmlns=""><![CDATA[x < y & z]]></p><q:qti-feedback-inline outcome-identifier="SCORE" identifier="x y" show-hide="hide">&#x1D465;𝑥&lt;</q:qti-feedback-inline><q:qti-feedback-inline identifier="FEEDBACK" show-hide="show"/><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://LOCALHOST/grade"/></q:qti-item-body><q:qti-response-processing template="map_response match_correct"/><q:qti-modal-feedback outcome-identifier="RESPONSE" show-hide="hide">   </q:qti-modal-feedback></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"","correctResponse":{"value":["ΩéΩ","&>Zed","é𝑥éa"]}},{"identifier":"CORRECT","cardinality":"single","baseType":"directedPair","correctResponse":{"value":["<é𝑥𝑥𝑥"]}},{"identifier":"RESPONSE","cardinality":"single","baseType":"","correctResponse":{"value":["1","abc","0.1"]}}],"outcomeDeclarations":[],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="&lt;&lt;&amp;&quot;&lt;"><q:qti-response-declaration cardinality="single"><q:qti-correct-response><q:qti-value>&Omega;&eacute;&Omega;<?keep me?><b>World</b>&amp;&gt;Zed</q:qti-value><q:qti-value>&#233;𝑥<!-- note --><!-- note -->&eacute;a</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="CORRECT" cardinality="" base-type="directedPair"><q:qti-correct-response><q:qti-value>&lt;<?p?>é𝑥𝑥𝑥</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-response-declaration identifier="RESPONSE" cardinality="single"><q:qti-correct-response><q:qti-value>1</q:qti-value><q:qti-value>abc</q:qti-value><q:qti-value>0.1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><style xmlns=""></style><p xmlns=""><![CDATA[x < y & z]]></p><q:qti-feedback-inline outcome-identifier="SCORE" identifier="x y" show-hide="hide">&#x1D465;𝑥&lt;</q:qti-feedback-inline><q:qti-feedback-inline identifier="FEEDBACK" show-hide="show"/><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://LOCALHOST/grade"/></q:qti-item-body><q:qti-response-processing template="map_response match_correct"/><q:qti-modal-feedback outcome-identifier="RESPONSE" show-hide="hide">   </q:qti-modal-feedback></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","adaptive":"true"},"q:qti-response-declaration":{"_attributes":{"cardinality":"single","base-type":"bogus"},"q:qti-correct-response":{"q:qti-value":""},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},"q:qti-outcome-declaration":{"_attributes":{"cardinality":"bogus","base-type":""}},"q:qti-assessment-stimulus-ref":["",{"_attributes":{"identifier":"s1","href":"s1.xml"}}],"q:qti-item-body":{"p":[{"_":"Zed","_attributes":{"xmlns":""}},{"_":"é","_attributes":{"xmlns":""}}],"q:qti-order-interaction":{"_attributes":{"response-identifier":"RESPONSE"},"q:qti-simple-choice":[{"_":"<\\"","_attributes":{"identifier":"FEEDBACK","data-catalog-idref":"c3"}},{"_":"Zed>","_attributes":{"identifier":"INCORRECT","data-catalog-idref":"c1"}}]},"q:qti-feedback-inline":{"_attributes":{"outcome-identifier":"A","show-hide":"hide"}},"q:qti-modal-feedback":{"_":"< 𝑥","_attributes":{"outcome-identifier":"","identifier":"INCORRECT","show-hide":"show"}}},"q:qti-response-processing":{"q:qti-response-condition":{"q:qti-response-if":{"q:qti-match":{"q:qti-variable":{"_attributes":{"identifier":"SCORE"}}},"q:qti-set-outcome-value":{"_attributes":{"identifier":"FEEDBACK"},"q:qti-variable":{"_attributes":{"identifier":"B"}}}}}},"q:qti-feedback-block":{"_":"<\\tΩ","_attributes":{"outcome-identifier":"A","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s1"],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" adaptive="true"><q:qti-response-declaration cardinality="single" base-type="bogus"><q:qti-correct-response><q:qti-value><!-- note --><?keep me?><?p?></q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-outcome-declaration cardinality="bogus" base-type=""/><q:qti-assessment-stimulus-ref/><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-item-body><p xmlns="">\nZed</p><p xmlns="">\t<!-- note -->\té</p><q:qti-order-interaction response-identifier="RESPONSE"><q:qti-simple-choice identifier="FEEDBACK" data-catalog-idref="c3"><?keep me?>&lt;&quot;&nbsp;</q:qti-simple-choice><q:qti-simple-choice identifier="INCORRECT" data-catalog-idref="c1">Zed&gt;<?keep me?></q:qti-simple-choice></q:qti-order-interaction><q:qti-feedback-inline outcome-identifier="A" show-hide="hide">  </q:qti-feedback-inline><q:qti-modal-feedback outcome-identifier="" identifier="INCORRECT" show-hide="show">&lt; &#x1D465;&nbsp;</q:qti-modal-feedback></q:qti-item-body><q:qti-response-processing><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="SCORE"/></q:qti-match><q:qti-set-outcome-value identifier="FEEDBACK"><q:qti-variable identifier="B"/></q:qti-set-outcome-value></q:qti-response-if></q:qti-response-condition></q:qti-response-processing><q:qti-feedback-block outcome-identifier="A" show-hide="hide">&lt;\t&Omega;</q:qti-feedback-block></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"order","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"bogus","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"","cardinality":"bogus","baseType":""}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"SCORE","inlineFeedback":{"outcomeIdentifier":"FEEDBACK","variableIdentifier":"B"}}}',
    },
    case: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" adaptive="true"><q:qti-response-declaration cardinality="single" base-type="bogus"><q:qti-correct-response><q:qti-value><!-- note --><?keep me?><?p?></q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-outcome-declaration cardinality="bogus" base-type=""/><q:qti-assessment-stimulus-ref/><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-item-body><p xmlns="">\nZed</p><p xmlns="">\t<!-- note -->\té</p><q:qti-order-interaction response-identifier="RESPONSE"><q:qti-simple-choice identifier="FEEDBACK" data-catalog-idref="c3"><?keep me?>&lt;&quot;&nbsp;</q:qti-simple-choice><q:qti-simple-choice identifier="INCORRECT" data-catalog-idref="c1">Zed&gt;<?keep me?></q:qti-simple-choice></q:qti-order-interaction><q:qti-feedback-inline outcome-identifier="A" show-hide="hide">  </q:qti-feedback-inline><q:qti-modal-feedback outcome-identifier="" identifier="INCORRECT" show-hide="show">&lt; &#x1D465;&nbsp;</q:qti-modal-feedback></q:qti-item-body><q:qti-response-processing><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier="SCORE"/></q:qti-match><q:qti-set-outcome-value identifier="FEEDBACK"><q:qti-variable identifier="B"/></q:qti-set-outcome-value></q:qti-response-if></q:qti-response-condition></q:qti-response-processing><q:qti-feedback-block outcome-identifier="A" show-hide="hide">&lt;\t&Omega;</q:qti-feedback-block></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: XML Parse error: Only one root element is allowed",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" title=" " adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="B" cardinality="multiple"><q:qti-correct-response><q:qti-value>0</q:qti-value><q:qti-value>0.1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="FEEDBACK" lower-bound="" upper-bound="-1"/></q:qti-item-body></q:qti-assessment-item><extra/>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","title":"","adaptive":"true","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"RESPONSE2","cardinality":"ordered"},"qti-correct-response":{"qti-value":["é é","x < y & zé<"]},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"RESPONSE","base-type":"point"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}}],"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"","href":"s1.xml"}},""],"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c4"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"é","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c1"},"qti-card":{"qti-html-content":{"span":{"_":"<𝑥<","_attributes":{"data-catalog-idref":"c4"}}}}},{"qti-card":{"qti-html-content":{"span":{"_":"&>","_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"style":{"_":"a & b","_attributes":{"xmlns":""}},"p":{"_":"<","_attributes":{"xmlns":""}},"qti-modal-feedback":{"_":"ax < y & z","_attributes":{"outcome-identifier":"INCORRECT","show-hide":"show"}},"qti-custom-operator":{"_attributes":{"definition":"https://Platform.Timeback.com/x"}}},"qti-response-processing":{"_attributes":{"template":"other"},"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":{"_attributes":{"identifier":"FEEDBACK"}}},"qti-set-outcome-value":{"_attributes":{"identifier":"RESPONSE2"},"qti-base-value":{"_attributes":{"base-type":"identifier"}}}},"qti-response-else":{"qti-set-outcome-value":[{"qti-base-value":{"_attributes":{"base-type":"string"}}},{"_attributes":{"identifier":"A"},"qti-variable":""}]}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as ordered",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="" adaptive="true" time-dependent="false"><qti-response-declaration identifier="RESPONSE2" cardinality="ordered"><qti-correct-response><qti-value><?p?><!-- note -->&#233;&nbsp;é</qti-value><qti-value><![CDATA[x < y & z]]>&#233;&lt;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE" base-type="point"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-assessment-stimulus-ref/><qti-catalog-info><qti-catalog id="c4"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&eacute;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card><qti-html-content><span data-catalog-idref="c4">&lt;&#x1D465;&lt;<?keep me?></span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card><qti-html-content><span data-catalog-idref="c4">&amp;&gt;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">a &amp; b</style><p xmlns="">&lt;<![CDATA[]]><![CDATA[]]></p><qti-modal-feedback outcome-identifier="INCORRECT" show-hide="show">a<![CDATA[x < y & z]]></qti-modal-feedback><qti-custom-operator definition="https://Platform.Timeback.com/x"/></qti-item-body><qti-response-processing template="other"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="FEEDBACK"/></qti-match><qti-set-outcome-value identifier="RESPONSE2"><qti-base-value base-type="identifier"/></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value><qti-base-value base-type="string"><!-- note --></qti-base-value></qti-set-outcome-value><qti-set-outcome-value identifier="A"><qti-variable/></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[{"identifier":"RESPONSE2","cardinality":"ordered","baseType":"","correctResponse":{"value":["é é","x < y & zé<"]}},{"identifier":"RESPONSE","cardinality":"single","baseType":"point","correctResponse":{"value":[]}}],"outcomeDeclarations":[],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"RESPONSE2","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"FEEDBACK"}}',
    },
    case: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="" adaptive="true" time-dependent="false"><qti-response-declaration identifier="RESPONSE2" cardinality="ordered"><qti-correct-response><qti-value><?p?><!-- note -->&#233;&nbsp;é</qti-value><qti-value><![CDATA[x < y & z]]>&#233;&lt;</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE" base-type="point"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-assessment-stimulus-ref/><qti-catalog-info><qti-catalog id="c4"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&eacute;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c1"><qti-card><qti-html-content><span data-catalog-idref="c4">&lt;&#x1D465;&lt;<?keep me?></span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card><qti-html-content><span data-catalog-idref="c4">&amp;&gt;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">a &amp; b</style><p xmlns="">&lt;<![CDATA[]]><![CDATA[]]></p><qti-modal-feedback outcome-identifier="INCORRECT" show-hide="show">a<![CDATA[x < y & z]]></qti-modal-feedback><qti-custom-operator definition="https://Platform.Timeback.com/x"/></qti-item-body><qti-response-processing template="other"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="FEEDBACK"/></qti-match><qti-set-outcome-value identifier="RESPONSE2"><qti-base-value base-type="identifier"/></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value><qti-base-value base-type="string"><!-- note --></qti-base-value></qti-set-outcome-value><qti-set-outcome-value identifier="A"><qti-variable/></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"item-1","title":"<&éQ<","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"cardinality":"","base-type":"identifier"}},"qti-assessment-stimulus-ref":{"_attributes":{"identifier":""}},"qti-catalog-info":"","qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"p":[{"_":"𝑥","_attributes":{"xmlns":""}},{"_":"<","_attributes":{"xmlns":""}}],"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore","definition":"https://LOCALHOST/grade"}}},"qti-response-processing":"","qti-feedback-block":{"_":"𝑥","_attributes":{"outcome-identifier":"INCORRECT","identifier":"FEEDBACK","show-hide":"hide"}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.ExternalApiScore" definition URL must not target localhost: "localhost"',
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="item-1" title="&lt;&amp;éQ&lt;" adaptive="false" time-dependent="false"><qti-response-declaration cardinality="" base-type="identifier"/><qti-assessment-stimulus-ref identifier=""/><qti-catalog-info/><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">𝑥\n</p><p xmlns="">\t&lt;<![CDATA[]]>\t</p><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://LOCALHOST/grade"/></qti-item-body><qti-response-processing/><qti-feedback-block outcome-identifier="INCORRECT" identifier="FEEDBACK" show-hide="hide">&#x1D465;</qti-feedback-block></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-item identifier="item-1" title="&lt;&amp;éQ&lt;" adaptive="false" time-dependent="false"><qti-response-declaration cardinality="" base-type="identifier"/><qti-assessment-stimulus-ref identifier=""/><qti-catalog-info/><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">𝑥\n</p><p xmlns="">\t&lt;<![CDATA[]]>\t</p><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://LOCALHOST/grade"/></qti-item-body><qti-response-processing/><qti-feedback-block outcome-identifier="INCORRECT" identifier="FEEDBACK" show-hide="hide">&#x1D465;</qti-feedback-block></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","adaptive":"true"},"q:qti-response-declaration":{"_attributes":{"identifier":"A","cardinality":"single","base-type":"string"},"q:qti-correct-response":{"q:qti-value":["abc","0.3","10"]}},"q:qti-outcome-declaration":{"_attributes":{"identifier":"B","base-type":"point"},"q:qti-default-value":{"q:qti-value":"é"}},"q:qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s2","href":"s1.xml"}},""],"q:qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"qti-custom-operator":{"_attributes":{"definition":"https://[::1]/grade"}}},"q:qti-feedback-block":{"_":"&&é","_attributes":{"outcome-identifier":"B","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2"],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" adaptive="true"><q:qti-response-declaration identifier="A" cardinality="single" base-type="string"><q:qti-correct-response><q:qti-value>abc</q:qti-value><q:qti-value>0.3</q:qti-value><q:qti-value>10</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="B" base-type="point"><q:qti-default-value><q:qti-value>&eacute;&nbsp;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-assessment-stimulus-ref/><q:qti-item-body><style xmlns="">p{}</style><qti-custom-operator definition="https://[::1]/grade"/></q:qti-item-body><q:qti-feedback-block outcome-identifier="B" show-hide="hide"><!-- note -->&amp;&amp;&#233;</q:qti-feedback-block></q:qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"","type":"unknown","responseDeclarations":[{"identifier":"A","cardinality":"single","baseType":"string","correctResponse":{"value":["abc","0.3","10"]}}],"outcomeDeclarations":[{"identifier":"B","cardinality":"","baseType":"point"}]}',
    },
    case: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" adaptive="true"><q:qti-response-declaration identifier="A" cardinality="single" base-type="string"><q:qti-correct-response><q:qti-value>abc</q:qti-value><q:qti-value>0.3</q:qti-value><q:qti-value>10</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="B" base-type="point"><q:qti-default-value><q:qti-value>&eacute;&nbsp;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-assessment-stimulus-ref/><q:qti-item-body><style xmlns="">p{}</style><qti-custom-operator definition="https://[::1]/grade"/></q:qti-item-body><q:qti-feedback-block outcome-identifier="B" show-hide="hide"><!-- note -->&amp;&amp;&#233;</q:qti-feedback-block></q:qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" adaptive="true"><q:qti-response-declaration identifier="INCORRECT" base-type="directedPair"/><q:qti-response-declaration identifier="INCORRECT" cardinality="record" base-type="bogus"><q:qti-correct-response><q:qti-value>10</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration cardinality="multiple"/><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-item-body><style xmlns="">]]>x</style><p xmlns="">é𝑥Zed&#233;</p><q:qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://abc.execute-api.us-west-2.amazonaws.com/x"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://example.com/other","identifier":"","title":" 𝑥𝑥𝑥𝑥𝑥","adaptive":"true"},"qti-response-declaration":{"_attributes":{"identifier":"RESPONSE2","cardinality":"ordered","base-type":"point"},"qti-correct-response":{"qti-value":["5","1"]}},"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"","href":"s1.xml"}},"qti-catalog-info":"","qti-item-body":{"p":{"_attributes":{"xmlns":""}}},"qti-feedback-inline":{"_":"a𝑥é","_attributes":{"outcome-identifier":"x y","identifier":"RESPONSE2","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://example.com/other" identifier="" title=" 𝑥𝑥𝑥𝑥𝑥" adaptive="true"><qti-response-declaration identifier="RESPONSE2" cardinality="ordered" base-type="point"><qti-correct-response><qti-value>5</qti-value><qti-value>1</qti-value></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-catalog-info/><qti-item-body><p xmlns=""></p></qti-item-body><qti-feedback-inline outcome-identifier="x y" identifier="RESPONSE2" show-hide="show">a𝑥&eacute;</qti-feedback-inline></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://example.com/other" identifier="" title=" 𝑥𝑥𝑥𝑥𝑥" adaptive="true"><qti-response-declaration identifier="RESPONSE2" cardinality="ordered" base-type="point"><qti-correct-response><qti-value>5</qti-value><qti-value>1</qti-value></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-catalog-info/><qti-item-body><p xmlns=""></p></qti-item-body><qti-feedback-inline outcome-identifier="x y" identifier="RESPONSE2" show-hide="show">a𝑥&eacute;</qti-feedback-inline></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"x&y","title":" \\"&  "},"qti-response-declaration":{"_attributes":{"identifier":"FEEDBACK"},"qti-correct-response":{"qti-value":["","2.5",""]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"B","step":"10","lower-bound":"-1","upper-bound":"2.5"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="\t&quot;&amp;  "><qti-response-declaration identifier="FEEDBACK"><qti-correct-response><qti-value/><qti-value>2.5</qti-value><qti-value/></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="B" step="10" lower-bound="-1" upper-bound="2.5"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":" \\"&  ","type":"slider","responseDeclarations":[{"identifier":"FEEDBACK","cardinality":"single","baseType":"","correctResponse":{"value":["2.5"]}}],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="\t&quot;&amp;  "><qti-response-declaration identifier="FEEDBACK"><qti-correct-response><qti-value/><qti-value>2.5</qti-value><qti-value/></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="B" step="10" lower-bound="-1" upper-bound="2.5"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"item-1","title":"& 𝑥\\"\\"","adaptive":"false","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"base-type":"bogus"},"qti-correct-response":{"qti-value":["<& >","Ωé𝑥"]}},{"_attributes":{"identifier":"SCORE","cardinality":"bogus","base-type":"point"},"qti-correct-response":""}],"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s2","href":"s1.xml"}},{"_attributes":{"identifier":"s1","href":"s1.xml"}}],"qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"qti-feedback-inline":[{"_attributes":{"outcome-identifier":"B","identifier":"CORRECT","show-hide":"hide"}},{"_attributes":{"outcome-identifier":"x y","show-hide":"show"}}]}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2", "s1"],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="&amp; 𝑥&quot;&quot;" adaptive="false" time-dependent="false"><qti-response-declaration base-type="bogus"><qti-correct-response><qti-value>&lt;<![CDATA[]]>&amp;<![CDATA[]]> &gt;</qti-value><qti-value>  &Omega;<!--c-->&eacute;&#x1D465;</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="SCORE" cardinality="bogus" base-type="point"><qti-correct-response/></qti-response-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-item-body><style xmlns="">.options > * { color: red }</style><qti-feedback-inline outcome-identifier="B" identifier="CORRECT" show-hide="hide">\n</qti-feedback-inline><qti-feedback-inline outcome-identifier="x y" show-hide="show"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"& 𝑥\\"\\"","type":"unknown","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"bogus","correctResponse":{"value":["<& >","  Ωé𝑥"]}},{"identifier":"SCORE","cardinality":"single","baseType":"point","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="&amp; 𝑥&quot;&quot;" adaptive="false" time-dependent="false"><qti-response-declaration base-type="bogus"><qti-correct-response><qti-value>&lt;<![CDATA[]]>&amp;<![CDATA[]]> &gt;</qti-value><qti-value>  &Omega;<!--c-->&eacute;&#x1D465;</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="SCORE" cardinality="bogus" base-type="point"><qti-correct-response/></qti-response-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-item-body><style xmlns="">.options > * { color: red }</style><qti-feedback-inline outcome-identifier="B" identifier="CORRECT" show-hide="hide">\n</qti-feedback-inline><qti-feedback-inline outcome-identifier="x y" show-hide="show"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"","adaptive":"false","time-dependent":"false"},"qti-outcome-declaration":[{"_attributes":{"identifier":"CORRECT","cardinality":"bogus","base-type":"string"}},{"_attributes":{"identifier":"RESPONSE2","cardinality":"bogus","base-type":"point"},"qti-default-value":{"qti-value":"é>&a"}}],"qti-assessment-stimulus-ref":"","qti-catalog-info":{"qti-catalog":{"_attributes":{"id":"c3"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"x < y & zéZed","_attributes":{"data-catalog-idref":"c4"}}}}}},"qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"p":{"_":"𝑥","_attributes":{"xmlns":""}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore"}}},"qti-response-processing":{"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":""},"qti-set-outcome-value":[{"_attributes":{"identifier":"B"},"qti-base-value":"\\"éZed"},{"_attributes":{"identifier":"B"},"qti-variable":{"_attributes":{"identifier":"B"}}}]},"qti-response-else":""}},"qti-feedback-inline":{"_attributes":{"outcome-identifier":"B","identifier":"CORRECT"}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.ExternalApiScore" requires a "definition" attribute with a valid URL',
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="" adaptive="false" time-dependent="false"><qti-outcome-declaration identifier="CORRECT" cardinality="bogus" base-type="string"/><qti-outcome-declaration identifier="RESPONSE2" cardinality="bogus" base-type="point"><qti-default-value><qti-value>é&gt;&amp;a</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref/><qti-catalog-info><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><![CDATA[x < y & z]]>&eacute;<?keep me?>Zed</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&nbsp;𝑥</p><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable/></qti-match><qti-set-outcome-value identifier="B"><qti-base-value><?keep me?>&quot;&#233;Zed</qti-base-value></qti-set-outcome-value><qti-set-outcome-value identifier="B"><qti-variable identifier="B"/></qti-set-outcome-value></qti-response-if><qti-response-else/></qti-response-condition></qti-response-processing><qti-feedback-inline outcome-identifier="B" identifier="CORRECT"/></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-item xmlns="http://example.com/other" identifier="" adaptive="false" time-dependent="false"><qti-outcome-declaration identifier="CORRECT" cardinality="bogus" base-type="string"/><qti-outcome-declaration identifier="RESPONSE2" cardinality="bogus" base-type="point"><qti-default-value><qti-value>é&gt;&amp;a</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref/><qti-catalog-info><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><![CDATA[x < y & z]]>&eacute;<?keep me?>Zed</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&nbsp;𝑥</p><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable/></qti-match><qti-set-outcome-value identifier="B"><qti-base-value><?keep me?>&quot;&#233;Zed</qti-base-value></qti-set-outcome-value><qti-set-outcome-value identifier="B"><qti-variable identifier="B"/></qti-set-outcome-value></qti-response-if><qti-response-else/></qti-response-condition></qti-response-processing><qti-feedback-inline outcome-identifier="B" identifier="CORRECT"/></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: XML Parse error: Duplicate attribute 'dup'",
        status: 400,
      },
    },
    case: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="&quot;&lt;\té " time-dependent="false" dup="1" dup="2"><q:qti-response-declaration identifier="SCORE"><q:qti-correct-response><q:qti-value><![CDATA[x < y & z]]></q:qti-value><q:qti-value>Zed  \t&#x1D465;&Omega;&gt;</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="RESPONSE2" cardinality=""><q:qti-correct-response><q:qti-value>0.1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-assessment-stimulus-ref/><q:qti-item-body><p xmlns="">Zed<?keep me?></p><p xmlns="">\n&#233;</p><q:qti-feedback-inline outcome-identifier="CORRECT" identifier="">&amp;  &eacute;&eacute;</q:qti-feedback-inline><q:qti-feedback-inline outcome-identifier="FEEDBACK" identifier="INCORRECT" show-hide="show">  &lt;\t</q:qti-feedback-inline><qti-custom-operator class="com.example.Other" definition=""/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","title":"  a<é𝑥","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"A","cardinality":"","base-type":"bogus"},"q:qti-correct-response":{"q:qti-value":["0.1","0.3"]}},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"response-identifier":"FEEDBACK","lower-bound":"0.3","upper-bound":""}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="\t\ta&lt;é𝑥" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="A" cardinality="" base-type="bogus"><q:qti-correct-response><q:qti-value>0.1</q:qti-value><q:qti-value>0.3</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="FEEDBACK" lower-bound="0.3" upper-bound=""/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"  a<é𝑥","type":"slider","responseDeclarations":[{"identifier":"A","cardinality":"single","baseType":"bogus","correctResponse":{"value":["0.1","0.3"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="\t\ta&lt;é𝑥" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="A" cardinality="" base-type="bogus"><q:qti-correct-response><q:qti-value>0.1</q:qti-value><q:qti-value>0.3</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="FEEDBACK" lower-bound="0.3" upper-bound=""/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","title":"𝑥é","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"x y","cardinality":"record"},"q:qti-correct-response":{"q:qti-value":["10","-1","0.1"]}},"q:qti-outcome-declaration":{"_attributes":{"identifier":"RESPONSE2","cardinality":"bogus","base-type":""},"q:qti-default-value":{"q:qti-value":"<"}},"q:qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s2","href":"s1.xml"}},{"_attributes":{"href":"s1.xml"}}],"q:qti-catalog-info":{"q:qti-catalog":[{"_attributes":{"id":"c4"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"<<","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c2"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}}]},"q:qti-item-body":{"q:qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.AsyncScore","definition":"https://evil.example.com/x"}}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.AsyncScore" definition URL hostname is not in the approved grader allowlist: "evil.example.com"',
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2"],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" title="𝑥é" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="x y" cardinality="record"><q:qti-correct-response><q:qti-value>10</q:qti-value><q:qti-value>-1</q:qti-value><q:qti-value>0.1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="RESPONSE2" cardinality="bogus" base-type=""><q:qti-default-value><q:qti-value>&lt;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-catalog-info><q:qti-catalog id="c4"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">&lt;&lt;\t</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c2"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><q:qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://evil.example.com/x"/></q:qti-item-body></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[{"identifier":"x y","cardinality":"record","baseType":"","correctResponse":{"value":["10","-1","0.1"]}}],"outcomeDeclarations":[{"identifier":"RESPONSE2","cardinality":"bogus","baseType":""}]}',
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" title="𝑥é" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="x y" cardinality="record"><q:qti-correct-response><q:qti-value>10</q:qti-value><q:qti-value>-1</q:qti-value><q:qti-value>0.1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="RESPONSE2" cardinality="bogus" base-type=""><q:qti-default-value><q:qti-value>&lt;</q:qti-value></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-catalog-info><q:qti-catalog id="c4"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">&lt;&lt;\t</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c2"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><q:qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://evil.example.com/x"/></q:qti-item-body></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","title":"é\\"< ","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"SCORE","cardinality":"bogus","base-type":"float"},"qti-correct-response":""},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"A","step":"1","upper-bound":"5"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" title="é&quot;&lt; " adaptive="false" time-dependent="false"><qti-response-declaration identifier="SCORE" cardinality="bogus" base-type="float"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="A" step="1" upper-bound="5"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"é\\"< ","type":"slider","responseDeclarations":[{"identifier":"SCORE","cardinality":"single","baseType":"float","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" title="é&quot;&lt; " adaptive="false" time-dependent="false"><qti-response-declaration identifier="SCORE" cardinality="bogus" base-type="float"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="A" step="1" upper-bound="5"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://example.com/other" identifier="item-1" adaptive="true" time-dependent="false"><qti-assessment-stimulus-ref href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info/><qti-item-body><style xmlns="">]]>x</style><qti-gap-match-interaction response-identifier="A"><qti-prompt>&nbsp;&#x1D465;</qti-prompt><qti-simple-choice identifier="CORRECT">&#233;𝑥</qti-simple-choice></qti-gap-match-interaction><qti-modal-feedback outcome-identifier="CORRECT">é\n&Omega;&gt;</qti-modal-feedback></qti-item-body><qti-response-processing template="other"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="B"/></qti-match><qti-set-outcome-value identifier="x y"><qti-base-value>&eacute;\t</qti-base-value></qti-set-outcome-value><qti-set-outcome-value identifier="RESPONSE"><qti-variable/></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing><qti-modal-feedback outcome-identifier="RESPONSE2" show-hide="show">𝑥\t</qti-modal-feedback></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"identifier":"item-1","title":"   ","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"A","cardinality":"single","base-type":"float"},"qti-correct-response":{"qti-value":["2.5","0.3","0.1"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"step":"1","lower-bound":"0.3","upper-bound":"10"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item identifier="item-1" title=" \t " time-dependent="false"><qti-response-declaration identifier="A" cardinality="single" base-type="float"><qti-correct-response><qti-value>2.5</qti-value><qti-value>0.3</qti-value><qti-value>0.1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction step="1" lower-bound="0.3" upper-bound="10"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item identifier="item-1" title=" \t " time-dependent="false"><qti-response-declaration identifier="A" cardinality="single" base-type="float"><qti-correct-response><qti-value>2.5</qti-value><qti-value>0.3</qti-value><qti-value>0.1</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction step="1" lower-bound="0.3" upper-bound="10"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: XML Parse error: Duplicate attribute 'dup'",
        status: 400,
      },
    },
    case: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" title="&quot;&lt;𝑥&quot;𝑥&amp;" adaptive="false" time-dependent="false" dup="1" dup="2"><q:qti-response-declaration cardinality="bogus" base-type="string"><q:qti-correct-response/></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="FEEDBACK" step="-1" lower-bound="0.1" upper-bound="0.1"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-stimulus":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","title":" aé&a","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"cardinality":"ordered","base-type":"directedPair"},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},"q:qti-outcome-declaration":[{"_attributes":{"identifier":"CORRECT","cardinality":"multiple","base-type":"string"}},{"_attributes":{"cardinality":"record","base-type":"float"}}],"q:qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s1","href":"s1.xml"}},{"_attributes":{"identifier":"","href":"s1.xml"}}],"q:qti-catalog-info":"","q:qti-item-body":{"q:qti-feedback-block":{"_":"&𝑥é𝑥","_attributes":{"identifier":"x y","show-hide":"show"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/1/identifier",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s1"],
      text: '<q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="\taé&amp;a" adaptive="true" time-dependent="false"><q:qti-response-declaration cardinality="ordered" base-type="directedPair"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-outcome-declaration identifier="CORRECT" cardinality="multiple" base-type="string"/><q:qti-outcome-declaration cardinality="record" base-type="float"/><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-catalog-info/><q:qti-item-body><q:qti-feedback-block identifier="x y" show-hide="show">&amp;𝑥&eacute;&#x1D465;</q:qti-feedback-block></q:qti-item-body></q:qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[{"identifier":"","cardinality":"ordered","baseType":"directedPair","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"CORRECT","cardinality":"multiple","baseType":"string"},{"identifier":"","cardinality":"record","baseType":"float"}]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><q:qti-assessment-stimulus xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="\taé&amp;a" adaptive="true" time-dependent="false"><q:qti-response-declaration cardinality="ordered" base-type="directedPair"><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-outcome-declaration identifier="CORRECT" cardinality="multiple" base-type="string"/><q:qti-outcome-declaration cardinality="record" base-type="float"/><q:qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-catalog-info/><q:qti-item-body><q:qti-feedback-block identifier="x y" show-hide="show">&amp;𝑥&eacute;&#x1D465;</q:qti-feedback-block></q:qti-item-body></q:qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The element name 'a:b:c' is not a qualified name",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y"><a:b:c/><qti-response-declaration identifier="" cardinality=""><qti-correct-response><qti-value><![CDATA[x < y & z]]>&#x1D465;<!-- note -->Zed\t</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="A"><qti-correct-response/><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="" cardinality="single" base-type="bogus"><qti-correct-response/></qti-response-declaration><qti-outcome-declaration cardinality="single" base-type=""/><qti-catalog-info><qti-catalog id="c1"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&gt;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c2"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"><!-- note --></span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns=""><!-- note --><![CDATA[x < y & z]]>é</p><qti-slider-interaction response-identifier="SCORE" step="0.1" lower-bound="5" upper-bound="0"/><qti-custom-operator definition="not a url"/></qti-item-body><qti-feedback-block identifier="FEEDBACK" show-hide="show">a&amp;&#x1D465;<?keep me?></qti-feedback-block></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","title":"","adaptive":"true"},"qti-response-declaration":{"_attributes":{"identifier":"B","cardinality":"multiple"},"qti-correct-response":""},"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s1"}},"qti-item-body":{"p":{"_":"\\"\\na","_attributes":{"xmlns":""}},"qti-slider-interaction":{"_attributes":{"step":"abc","lower-bound":"abc","upper-bound":"-1"}},"qti-match-interaction":{"qti-simple-choice":[{"_":"é&","_attributes":{"identifier":"","data-catalog-idref":"c1"}},{"_attributes":{"identifier":"SCORE","data-catalog-idref":"c3"}}]},"qti-feedback-inline":[{"_attributes":{"outcome-identifier":"RESPONSE","identifier":"FEEDBACK"}},{"_":"é","_attributes":{"outcome-identifier":"RESPONSE"}}]},"qti-response-processing":{"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":{"_attributes":{"identifier":"A"}}}}}},"qti-feedback-inline":{"_attributes":{"outcome-identifier":"FEEDBACK","identifier":"","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as multiple",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s1"],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="" adaptive="true"><qti-response-declaration identifier="B" cardinality="multiple"><qti-correct-response/></qti-response-declaration><qti-assessment-stimulus-ref identifier="s1"/><qti-item-body><p xmlns="">&quot;\na&nbsp;</p><qti-slider-interaction step="abc" lower-bound="abc" upper-bound="-1"/><qti-match-interaction><qti-simple-choice identifier="" data-catalog-idref="c1">&eacute;&amp;&nbsp;</qti-simple-choice><qti-simple-choice identifier="SCORE" data-catalog-idref="c3">\n</qti-simple-choice></qti-match-interaction><qti-feedback-inline outcome-identifier="RESPONSE" identifier="FEEDBACK">\t<?keep me?><?keep me?>\t</qti-feedback-inline><qti-feedback-inline outcome-identifier="RESPONSE">&#233;  </qti-feedback-inline></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="A"/></qti-match></qti-response-if></qti-response-condition></qti-response-processing><qti-feedback-inline outcome-identifier="FEEDBACK" identifier="" show-hide="hide">\n<?keep me?></qti-feedback-inline></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"match","responseDeclarations":[{"identifier":"B","cardinality":"multiple","baseType":"","correctResponse":{"value":[]}}],"outcomeDeclarations":[],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"A"}}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="" adaptive="true"><qti-response-declaration identifier="B" cardinality="multiple"><qti-correct-response/></qti-response-declaration><qti-assessment-stimulus-ref identifier="s1"/><qti-item-body><p xmlns="">&quot;\na&nbsp;</p><qti-slider-interaction step="abc" lower-bound="abc" upper-bound="-1"/><qti-match-interaction><qti-simple-choice identifier="" data-catalog-idref="c1">&eacute;&amp;&nbsp;</qti-simple-choice><qti-simple-choice identifier="SCORE" data-catalog-idref="c3">\n</qti-simple-choice></qti-match-interaction><qti-feedback-inline outcome-identifier="RESPONSE" identifier="FEEDBACK">\t<?keep me?><?keep me?>\t</qti-feedback-inline><qti-feedback-inline outcome-identifier="RESPONSE">&#233;  </qti-feedback-inline></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="A"/></qti-match></qti-response-if></qti-response-condition></qti-response-processing><qti-feedback-inline outcome-identifier="FEEDBACK" identifier="" show-hide="hide">\n<?keep me?></qti-feedback-inline></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","title":" ","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"base-type":""},"q:qti-correct-response":{"q:qti-value":["2.5","0.1","-1"]}},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"response-identifier":"SCORE","step":"0.3","lower-bound":"5","upper-bound":"0.3"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" title=" " adaptive="true" time-dependent="false"><q:qti-response-declaration base-type=""><q:qti-correct-response><q:qti-value>2.5</q:qti-value><q:qti-value>0.1</q:qti-value><q:qti-value>-1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="SCORE" step="0.3" lower-bound="5" upper-bound="0.3"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":" ","type":"slider","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"","correctResponse":{"value":["2.5","0.1","-1"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" title=" " adaptive="true" time-dependent="false"><q:qti-response-declaration base-type=""><q:qti-correct-response><q:qti-value>2.5</q:qti-value><q:qti-value>0.1</q:qti-value><q:qti-value>-1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction response-identifier="SCORE" step="0.3" lower-bound="5" upper-bound="0.3"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","title":"é&é","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"RESPONSE2","cardinality":"single","base-type":"identifier"},"qti-correct-response":""},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"response-identifier":"RESPONSE2","step":"-1","upper-bound":"0"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" title="é&amp;é" adaptive="true" time-dependent="false"><qti-response-declaration identifier="RESPONSE2" cardinality="single" base-type="identifier"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="RESPONSE2" step="-1" upper-bound="0"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"é&é","type":"slider","responseDeclarations":[{"identifier":"RESPONSE2","cardinality":"single","baseType":"identifier","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" title="é&amp;é" adaptive="true" time-dependent="false"><qti-response-declaration identifier="RESPONSE2" cardinality="single" base-type="identifier"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction response-identifier="RESPONSE2" step="-1" upper-bound="0"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The document has a DOCTYPE declaration, which is not allowed",
        status: 400,
      },
    },
    case: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="Q\t " adaptive="false" time-dependent="false">\u0001<!DOCTYPE x><qti-response-declaration identifier="SCORE" cardinality="single"><qti-correct-response><qti-value>&amp;<?keep me?><!-- note --><?p?></qti-value><qti-value>&#x1D465;<![CDATA[]]></qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="INCORRECT" cardinality="bogus"/><qti-assessment-stimulus-ref identifier="s2"/><qti-item-body><p xmlns="">&amp;\t<!-- note --></p><qti-text-entry-interaction response-identifier="SCORE"><qti-simple-choice identifier="FEEDBACK" data-catalog-idref="c3"><![CDATA[]]>&#x1D465;&Omega;</qti-simple-choice><qti-simple-choice identifier="FEEDBACK" data-catalog-idref="c1">&eacute;<![CDATA[]]> </qti-simple-choice></qti-text-entry-interaction><qti-portable-custom-interaction response-identifier="FEEDBACK"/><qti-feedback-inline outcome-identifier="RESPONSE" identifier="x y" show-hide="show">é</qti-feedback-inline><qti-custom-operator class="com.example.Other" definition="https://abc123.lambda-url.us-east-1.on.aws/grade"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item identifier="item-1" title="" adaptive="true" time-dependent="false"><qti-response-declaration identifier="INCORRECT" cardinality="ordered" base-type="float"><qti-correct-response/></qti-response-declaration><qti-response-declaration base-type="directedPair"><qti-correct-response/><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="x y" base-type=""><qti-correct-response/></qti-response-declaration><qti-outcome-declaration cardinality="multiple" base-type="point"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-catalog-info/><qti-item-body><style xmlns="">]]>x</style><p xmlns="">&amp;\n𝑥&#x1D465;</p><qti-match-interaction response-identifier="B"><qti-prompt data-catalog-idref="">&Omega;<![CDATA[]]></qti-prompt><qti-simple-choice identifier="INCORRECT">&#233;</qti-simple-choice></qti-match-interaction><qti-portable-custom-interaction response-identifier="B"/><qti-feedback-inline outcome-identifier="CORRECT" identifier="B" show-hide="hide">&lt;</qti-feedback-inline></qti-item-body><qti-modal-feedback outcome-identifier="RESPONSE2" identifier="RESPONSE" show-hide="hide">𝑥</qti-modal-feedback></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://example.com/other","identifier":"item-1","title":"Q","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"A","cardinality":"multiple"},"qti-correct-response":{"qti-value":[{"_":"éZed","b":"World"},"é x < y & z"]},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"B","cardinality":"bogus","base-type":""},"qti-correct-response":{"qti-value":"0"}}],"qti-outcome-declaration":{"_attributes":{"identifier":"A","cardinality":"record","base-type":"identifier"},"qti-default-value":{"qti-value":"𝑥\\""}},"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"","href":"s1.xml"}},"qti-catalog-info":{"qti-catalog":{"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}}},"qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"p":{"_":"\\"","_attributes":{"xmlns":""}},"qti-media-interaction":[{"_attributes":{"response-identifier":"RESPONSE2"}},{"_attributes":{"response-identifier":"INCORRECT"},"qti-prompt":{"_attributes":{"data-catalog-idref":""}},"qti-simple-choice":{"_":"Ω  &","_attributes":{"identifier":"A","data-catalog-idref":"c3"}}}]}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus xmlns="http://example.com/other" identifier="item-1" title="Q" time-dependent="false"><qti-response-declaration identifier="A" cardinality="multiple"><qti-correct-response><qti-value><![CDATA[]]><b>World</b><!-- note -->&eacute;<!-- note -->Zed</qti-value><qti-value>&eacute; <![CDATA[x < y & z]]></qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="B" cardinality="bogus" base-type=""><qti-correct-response><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="A" cardinality="record" base-type="identifier"><qti-default-value><qti-value>&#x1D465;&quot;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-catalog-info><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">  </span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&quot;\n  </p><qti-media-interaction response-identifier="RESPONSE2"/><qti-media-interaction response-identifier="INCORRECT"><qti-prompt data-catalog-idref=""/><qti-simple-choice identifier="A" data-catalog-idref="c3"><![CDATA[]]>&Omega;  &amp;</qti-simple-choice></qti-media-interaction></qti-item-body></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<qti-assessment-stimulus xmlns="http://example.com/other" identifier="item-1" title="Q" time-dependent="false"><qti-response-declaration identifier="A" cardinality="multiple"><qti-correct-response><qti-value><![CDATA[]]><b>World</b><!-- note -->&eacute;<!-- note -->Zed</qti-value><qti-value>&eacute; <![CDATA[x < y & z]]></qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="B" cardinality="bogus" base-type=""><qti-correct-response><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="A" cardinality="record" base-type="identifier"><qti-default-value><qti-value>&#x1D465;&quot;</qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-catalog-info><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">  </span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&quot;\n  </p><qti-media-interaction response-identifier="RESPONSE2"/><qti-media-interaction response-identifier="INCORRECT"><qti-prompt data-catalog-idref=""/><qti-simple-choice identifier="A" data-catalog-idref="c3"><![CDATA[]]>&Omega;  &amp;</qti-simple-choice></qti-media-interaction></qti-item-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"","title":"a","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"A","base-type":"bogus"}},{"_attributes":{"identifier":"INCORRECT","cardinality":"record"},"q:qti-correct-response":{"q:qti-value":[" ",">ééé","𝑥Ω é𝑥Ω"]},"q:qti-mapping":{"_attributes":{"default-value":"0"},"q:qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"FEEDBACK","cardinality":"single","base-type":"float"},"q:qti-correct-response":{"q:qti-value":["0","1"]}}],"q:qti-catalog-info":{"q:qti-catalog":[{"q:qti-card":{"q:qti-html-content":{"span":{"_":"<\\"","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c4"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"a","_attributes":{"data-catalog-idref":"c4"}}}}}]},"q:qti-item-body":{"p":{"_":"Zed","_attributes":{"xmlns":""}},"q:qti-gap-match-interaction":{"_attributes":{"response-identifier":"FEEDBACK"},"q:qti-prompt":"","q:qti-simple-choice":[{"_":"x < y & z\\tΩ","_attributes":{"identifier":"CORRECT"}},{"_attributes":{"identifier":"RESPONSE","data-catalog-idref":"c3"}}]},"q:qti-modal-feedback":[{"_":"aé","_attributes":{"outcome-identifier":"","identifier":"CORRECT","show-hide":"hide"}},{"_":"éé","_attributes":{"outcome-identifier":"FEEDBACK","show-hide":"hide"}}]}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="a" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="A" base-type="bogus"/><q:qti-response-declaration identifier="INCORRECT" cardinality="record"><q:qti-correct-response><q:qti-value>&nbsp;</q:qti-value><q:qti-value>&gt;é<!--c--><?keep me?>é<!-- note -->&eacute;</q:qti-value><q:qti-value>  <?keep me?>𝑥&Omega;&nbsp;&eacute;&#x1D465;&Omega;</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="FEEDBACK" cardinality="single" base-type="float"><q:qti-correct-response><q:qti-value>0</q:qti-value><q:qti-value>1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-catalog-info><q:qti-catalog><q:qti-card><q:qti-html-content><span data-catalog-idref="c4">&lt;&quot; </span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c4"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">\na\t</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns="">Zed\n&nbsp;</p><q:qti-gap-match-interaction response-identifier="FEEDBACK"><q:qti-prompt/><q:qti-simple-choice identifier="CORRECT"><![CDATA[x < y & z]]>\t&Omega;</q:qti-simple-choice><q:qti-simple-choice identifier="RESPONSE" data-catalog-idref="c3">  </q:qti-simple-choice></q:qti-gap-match-interaction><q:qti-modal-feedback outcome-identifier="" identifier="CORRECT" show-hide="hide"><!-- note -->a&eacute;</q:qti-modal-feedback><q:qti-modal-feedback outcome-identifier="FEEDBACK" show-hide="hide"> &#233;&#233;</q:qti-modal-feedback></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"a","type":"gap-match","responseDeclarations":[{"identifier":"A","cardinality":"single","baseType":"bogus","correctResponse":{"value":[]}},{"identifier":"INCORRECT","cardinality":"record","baseType":"","correctResponse":{"value":[" ",">ééé","  𝑥Ω é𝑥Ω"]}},{"identifier":"FEEDBACK","cardinality":"single","baseType":"float","correctResponse":{"value":["0","1"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="" title="a" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="A" base-type="bogus"/><q:qti-response-declaration identifier="INCORRECT" cardinality="record"><q:qti-correct-response><q:qti-value>&nbsp;</q:qti-value><q:qti-value>&gt;é<!--c--><?keep me?>é<!-- note -->&eacute;</q:qti-value><q:qti-value>  <?keep me?>𝑥&Omega;&nbsp;&eacute;&#x1D465;&Omega;</q:qti-value></q:qti-correct-response><q:qti-mapping default-value="0"><q:qti-map-entry map-key="A" mapped-value="1"/></q:qti-mapping></q:qti-response-declaration><q:qti-response-declaration identifier="FEEDBACK" cardinality="single" base-type="float"><q:qti-correct-response><q:qti-value>0</q:qti-value><q:qti-value>1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-catalog-info><q:qti-catalog><q:qti-card><q:qti-html-content><span data-catalog-idref="c4">&lt;&quot; </span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog id="c4"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">\na\t</span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns="">Zed\n&nbsp;</p><q:qti-gap-match-interaction response-identifier="FEEDBACK"><q:qti-prompt/><q:qti-simple-choice identifier="CORRECT"><![CDATA[x < y & z]]>\t&Omega;</q:qti-simple-choice><q:qti-simple-choice identifier="RESPONSE" data-catalog-idref="c3">  </q:qti-simple-choice></q:qti-gap-match-interaction><q:qti-modal-feedback outcome-identifier="" identifier="CORRECT" show-hide="hide"><!-- note -->a&eacute;</q:qti-modal-feedback><q:qti-modal-feedback outcome-identifier="FEEDBACK" show-hide="hide"> &#233;&#233;</q:qti-modal-feedback></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","title":"Q𝑥𝑥","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"A","cardinality":"bogus","base-type":""}},{"_attributes":{"identifier":"x y","cardinality":"record"},"q:qti-correct-response":{"q:qti-value":["10","-1","1"]}}],"q:qti-outcome-declaration":[{"_attributes":{"identifier":"RESPONSE","cardinality":"","base-type":"point"},"q:qti-default-value":{"q:qti-value":""}},{"_attributes":{"cardinality":"multiple","base-type":"string"}}],"q:qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s2","href":"s1.xml"}},{"_attributes":{"identifier":"s2","href":"s1.xml"}}],"q:qti-catalog-info":{"q:qti-catalog":[{"_attributes":{"id":"c1"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}}]},"q:qti-item-body":{"style":{"_":".options > * { color: red }","_attributes":{"xmlns":""}},"p":[{"_":">𝑥","_attributes":{"xmlns":""}},{"_attributes":{"xmlns":""}}],"q:qti-feedback-inline":{"_":">a\\"","_attributes":{"outcome-identifier":"INCORRECT","identifier":"B","show-hide":"hide"}},"q:qti-feedback-block":{"_":"\\"é","_attributes":{"outcome-identifier":"SCORE"}},"qti-custom-operator":{"_attributes":{"class":"com.example.Other"}}},"q:qti-response-processing":{"_attributes":{"template":"other"},"q:qti-response-condition":{"q:qti-response-if":{"q:qti-match":{"q:qti-variable":{"_attributes":{"identifier":""}}},"q:qti-set-outcome-value":{"_attributes":{"identifier":"SCORE"},"q:qti-variable":""}},"q:qti-response-else":{"q:qti-set-outcome-value":{"_attributes":{"identifier":"RESPONSE"},"q:qti-variable":{"_attributes":{"identifier":"INCORRECT"}}}}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/1/identifier",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2", "s2"],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="Q𝑥𝑥" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="A" cardinality="bogus" base-type=""/><q:qti-response-declaration identifier="x y" cardinality="record"><q:qti-correct-response><q:qti-value>10</q:qti-value><q:qti-value>-1</q:qti-value><q:qti-value>1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="RESPONSE" cardinality="" base-type="point"><q:qti-default-value><q:qti-value/></q:qti-default-value></q:qti-outcome-declaration><q:qti-outcome-declaration cardinality="multiple" base-type="string"/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-catalog-info><q:qti-catalog id="c1"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&gt;&#x1D465;</p><p xmlns=""></p><q:qti-feedback-inline outcome-identifier="INCORRECT" identifier="B" show-hide="hide">&gt;a<![CDATA[]]>&quot;</q:qti-feedback-inline><q:qti-feedback-block outcome-identifier="SCORE"><?keep me?>&quot;é</q:qti-feedback-block><qti-custom-operator class="com.example.Other"/></q:qti-item-body><q:qti-response-processing template="other"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier=""/></q:qti-match><q:qti-set-outcome-value identifier="SCORE"><q:qti-variable/></q:qti-set-outcome-value></q:qti-response-if><q:qti-response-else><q:qti-set-outcome-value identifier="RESPONSE"><q:qti-variable identifier="INCORRECT"/></q:qti-set-outcome-value></q:qti-response-else></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"Q𝑥𝑥","type":"unknown","responseDeclarations":[{"identifier":"A","cardinality":"single","baseType":"","correctResponse":{"value":[]}},{"identifier":"x y","cardinality":"record","baseType":"","correctResponse":{"value":["10","-1","1"]}}],"outcomeDeclarations":[{"identifier":"RESPONSE","cardinality":"","baseType":"point"},{"identifier":"","cardinality":"multiple","baseType":"string"}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"RESPONSE","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '  \n<?xml version="1.0"?>\n<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="Q𝑥𝑥" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="A" cardinality="bogus" base-type=""/><q:qti-response-declaration identifier="x y" cardinality="record"><q:qti-correct-response><q:qti-value>10</q:qti-value><q:qti-value>-1</q:qti-value><q:qti-value>1</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration identifier="RESPONSE" cardinality="" base-type="point"><q:qti-default-value><q:qti-value/></q:qti-default-value></q:qti-outcome-declaration><q:qti-outcome-declaration cardinality="multiple" base-type="string"/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><q:qti-catalog-info><q:qti-catalog id="c1"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><style xmlns="">.options > * { color: red }</style><p xmlns="">&gt;&#x1D465;</p><p xmlns=""></p><q:qti-feedback-inline outcome-identifier="INCORRECT" identifier="B" show-hide="hide">&gt;a<![CDATA[]]>&quot;</q:qti-feedback-inline><q:qti-feedback-block outcome-identifier="SCORE"><?keep me?>&quot;é</q:qti-feedback-block><qti-custom-operator class="com.example.Other"/></q:qti-item-body><q:qti-response-processing template="other"><q:qti-response-condition><q:qti-response-if><q:qti-match><q:qti-variable identifier=""/></q:qti-match><q:qti-set-outcome-value identifier="SCORE"><q:qti-variable/></q:qti-set-outcome-value></q:qti-response-if><q:qti-response-else><q:qti-set-outcome-value identifier="RESPONSE"><q:qti-variable identifier="INCORRECT"/></q:qti-set-outcome-value></q:qti-response-else></q:qti-response-condition></q:qti-response-processing></q:qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: XML Parse error: Duplicate attribute 'dup'",
        status: 400,
      },
    },
    case: '<qti-assessment-item xmlns="http://example.com/other" identifier="x&amp;y" adaptive="true" time-dependent="false" dup="1" dup="2"><qti-response-declaration base-type="point"><qti-correct-response><qti-value><b>World</b>\n</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE2"><qti-correct-response><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="bogus" base-type="point"><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-catalog-info><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4"></span></qti-html-content></qti-card></qti-catalog><qti-catalog><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">é</span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c4"><qti-card><qti-html-content><span data-catalog-idref="c4">&#233;&eacute;&#233;</span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">]]>x</style><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://my-store.inceptstore.com/x"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier=""/></qti-match></qti-response-if></qti-response-condition></qti-response-processing><qti-modal-feedback identifier="x y">  é&amp;&nbsp;</qti-modal-feedback></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail: "Malformed XML: The document has a DOCTYPE declaration, which is not allowed",
        status: 400,
      },
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item identifier="x&amp;y" title="" adaptive="true" time-dependent="false">\u0001<!DOCTYPE x><qti-response-declaration identifier="" cardinality="single" base-type="bogus"><qti-correct-response><qti-value>-1</qti-value><qti-value/><qti-value>5</qti-value></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-catalog-info/><qti-item-body><qti-slider-interaction response-identifier="SCORE" step="0.3" lower-bound="abc"/><qti-feedback-block outcome-identifier="B">&Omega;&eacute;𝑥</qti-feedback-block><qti-modal-feedback outcome-identifier="CORRECT" identifier="">&gt;</qti-modal-feedback><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="not a url"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/><qti-feedback-inline show-hide="hide"/></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"","title":"","adaptive":"false","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"identifier":"SCORE","cardinality":"","base-type":"float"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"","cardinality":"record"},"qti-correct-response":{"qti-value":["0","0.1"]}}],"qti-assessment-stimulus-ref":{"_attributes":{"identifier":"s2","href":"s1.xml"}},"qti-catalog-info":{"qti-catalog":[{"_attributes":{"id":"c4"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_":"\\"","_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":""},"qti-card":{"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"_attributes":{"id":"c3"},"qti-card":{"_attributes":{"support":"spoken"},"qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}}]},"qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"p":[{"_":"> <é","_attributes":{"xmlns":""}},{"_attributes":{"xmlns":""}}],"qti-feedback-block":{"_":"Zeda","_attributes":{"outcome-identifier":"x y","identifier":"RESPONSE","show-hide":"show"}},"qti-feedback-inline":{"_":"Ωx < y & z","_attributes":{"identifier":"INCORRECT","show-hide":"hide"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore","definition":"https://my-store.inceptstore.com/x"}}},"qti-modal-feedback":{"_":"Ωéé","_attributes":{"outcome-identifier":"B","identifier":"","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="" title="" adaptive="false" time-dependent="false"><qti-response-declaration identifier="SCORE" cardinality="" base-type="float"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="" cardinality="record"><qti-correct-response><qti-value>0</qti-value><qti-value>0.1</qti-value></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-catalog-info><qti-catalog id="c4"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&quot;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id=""><qti-card><qti-html-content><span data-catalog-idref="c4">  </span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">  </span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">p{}</style><p xmlns="">&gt;&nbsp;&lt;&#233;</p><p xmlns=""></p><qti-feedback-block outcome-identifier="x y" identifier="RESPONSE" show-hide="show">Zed<![CDATA[]]>a</qti-feedback-block><qti-feedback-inline identifier="INCORRECT" show-hide="hide">&Omega;<![CDATA[x < y & z]]></qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://my-store.inceptstore.com/x"/></qti-item-body><qti-modal-feedback outcome-identifier="B" identifier="" show-hide="show">&Omega;&#233;é</qti-modal-feedback></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://example.com/other" identifier="" title="" adaptive="false" time-dependent="false"><qti-response-declaration identifier="SCORE" cardinality="" base-type="float"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="" cardinality="record"><qti-correct-response><qti-value>0</qti-value><qti-value>0.1</qti-value></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-catalog-info><qti-catalog id="c4"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">&quot;</span></qti-html-content></qti-card></qti-catalog><qti-catalog id=""><qti-card><qti-html-content><span data-catalog-idref="c4">  </span></qti-html-content></qti-card></qti-catalog><qti-catalog id="c3"><qti-card support="spoken"><qti-html-content><span data-catalog-idref="c4">  </span></qti-html-content></qti-card></qti-catalog></qti-catalog-info><qti-item-body><style xmlns="">p{}</style><p xmlns="">&gt;&nbsp;&lt;&#233;</p><p xmlns=""></p><qti-feedback-block outcome-identifier="x y" identifier="RESPONSE" show-hide="show">Zed<![CDATA[]]>a</qti-feedback-block><qti-feedback-inline identifier="INCORRECT" show-hide="hide">&Omega;<![CDATA[x < y & z]]></qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://my-store.inceptstore.com/x"/></qti-item-body><qti-modal-feedback outcome-identifier="B" identifier="" show-hide="show">&Omega;&#233;é</qti-modal-feedback></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","adaptive":"false","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"cardinality":"single","base-type":"bogus"}},{"_attributes":{"identifier":"A","cardinality":"single","base-type":"string"},"qti-correct-response":""}],"qti-item-body":{"qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":"desmos","response-identifier":""}},"qti-slider-interaction":{"_attributes":{"response-identifier":"A","step":"2.5","upper-bound":"abc"}},"qti-feedback-inline":{"_":"é\\"","_attributes":{"outcome-identifier":"B","identifier":"SCORE"}}},"qti-response-processing":{"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":{"_attributes":{"identifier":""}}}},"qti-response-else":{"qti-set-outcome-value":{"_attributes":{"identifier":"CORRECT"},"qti-variable":{"_attributes":{"identifier":"RESPONSE"}}}}}},"qti-feedback-inline":{"_attributes":{"identifier":"SCORE","show-hide":"hide"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" adaptive="false" time-dependent="false"><qti-response-declaration cardinality="single" base-type="bogus"/><qti-response-declaration identifier="A" cardinality="single" base-type="string"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-portable-custom-interaction custom-interaction-type-identifier="desmos" response-identifier=""/><qti-slider-interaction response-identifier="A" step="2.5" upper-bound="abc"/><qti-feedback-inline outcome-identifier="B" identifier="SCORE">é&quot;</qti-feedback-inline></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier=""/></qti-match></qti-response-if><qti-response-else><qti-set-outcome-value identifier="CORRECT"><qti-variable identifier="RESPONSE"/></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing><qti-feedback-inline identifier="SCORE" show-hide="hide"><?keep me?><?keep me?><?keep me?></qti-feedback-inline></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"slider","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"bogus","correctResponse":{"value":[]}},{"identifier":"A","cardinality":"single","baseType":"string","correctResponse":{"value":[]}}],"outcomeDeclarations":[],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"CORRECT","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE","inlineFeedback":{"outcomeIdentifier":"CORRECT","variableIdentifier":"RESPONSE"}}}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" adaptive="false" time-dependent="false"><qti-response-declaration cardinality="single" base-type="bogus"/><qti-response-declaration identifier="A" cardinality="single" base-type="string"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-portable-custom-interaction custom-interaction-type-identifier="desmos" response-identifier=""/><qti-slider-interaction response-identifier="A" step="2.5" upper-bound="abc"/><qti-feedback-inline outcome-identifier="B" identifier="SCORE">é&quot;</qti-feedback-inline></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier=""/></qti-match></qti-response-if><qti-response-else><qti-set-outcome-value identifier="CORRECT"><qti-variable identifier="RESPONSE"/></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing><qti-feedback-inline identifier="SCORE" show-hide="hide"><?keep me?><?keep me?><?keep me?></qti-feedback-inline></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"item-1","title":"  𝑥","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"CORRECT","cardinality":"","base-type":""},"q:qti-correct-response":{"q:qti-value":"2.5"}},"q:qti-outcome-declaration":{"_attributes":{"base-type":"bogus"},"q:qti-default-value":{"q:qti-value":""}},"q:qti-assessment-stimulus-ref":[{"_attributes":{"href":"s1.xml"}},{"_attributes":{"identifier":"s2"}}],"q:qti-catalog-info":{"q:qti-catalog":[{"_attributes":{"id":"c4"},"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_attributes":{"data-catalog-idref":"c4"}}}}},{"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":">\\né","_attributes":{"data-catalog-idref":"c4"}}}}},{"q:qti-card":{"_attributes":{"support":"spoken"},"q:qti-html-content":{"span":{"_":"a>","_attributes":{"data-catalog-idref":"c4"}}}}}]},"q:qti-item-body":{"p":{"_attributes":{"xmlns":""}},"q:qti-feedback-block":[{"_attributes":{"outcome-identifier":"x y","identifier":"INCORRECT"}},{"_":"𝑥","_attributes":{"outcome-identifier":"x y","identifier":"B","show-hide":"show"}}],"qti-custom-operator":{"_attributes":{"class":"com.example.Other","definition":"https://evil.example.com/x"}}},"q:qti-feedback-block":{"_attributes":{"outcome-identifier":"B","identifier":"RESPONSE2"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/0/identifier",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/0/cardinality",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/outcomeDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: ["s2"],
      text: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title=" \t𝑥" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="CORRECT" cardinality="" base-type=""><q:qti-correct-response><q:qti-value>2.5</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration base-type="bogus"><q:qti-default-value><q:qti-value/></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s2"/><q:qti-catalog-info><q:qti-catalog id="c4"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">&gt;\n&#233;</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">a&gt;<?keep me?></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns=""><!-- note --></p><q:qti-feedback-block outcome-identifier="x y" identifier="INCORRECT"/><q:qti-feedback-block outcome-identifier="x y" identifier="B" show-hide="show">\t<!-- note -->\t𝑥</q:qti-feedback-block><qti-custom-operator class="com.example.Other" definition="https://evil.example.com/x"/></q:qti-item-body><q:qti-feedback-block outcome-identifier="B" identifier="RESPONSE2"/></q:qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"  𝑥","type":"unknown","responseDeclarations":[{"identifier":"CORRECT","cardinality":"single","baseType":"","correctResponse":{"value":["2.5"]}}],"outcomeDeclarations":[{"identifier":"","cardinality":"","baseType":"bogus"}]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title=" \t𝑥" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="CORRECT" cardinality="" base-type=""><q:qti-correct-response><q:qti-value>2.5</q:qti-value></q:qti-correct-response></q:qti-response-declaration><q:qti-outcome-declaration base-type="bogus"><q:qti-default-value><q:qti-value/></q:qti-default-value></q:qti-outcome-declaration><q:qti-assessment-stimulus-ref href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="s2"/><q:qti-catalog-info><q:qti-catalog id="c4"><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4"></span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">&gt;\n&#233;</span></q:qti-html-content></q:qti-card></q:qti-catalog><q:qti-catalog><q:qti-card support="spoken"><q:qti-html-content><span data-catalog-idref="c4">a&gt;<?keep me?></span></q:qti-html-content></q:qti-card></q:qti-catalog></q:qti-catalog-info><q:qti-item-body><p xmlns=""><!-- note --></p><q:qti-feedback-block outcome-identifier="x y" identifier="INCORRECT"/><q:qti-feedback-block outcome-identifier="x y" identifier="B" show-hide="show">\t<!-- note -->\t𝑥</q:qti-feedback-block><qti-custom-operator class="com.example.Other" definition="https://evil.example.com/x"/></q:qti-item-body><q:qti-feedback-block outcome-identifier="B" identifier="RESPONSE2"/></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","title":"é","adaptive":"false","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"x y","cardinality":"ordered","base-type":"bogus"},"q:qti-correct-response":""},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"step":"","upper-bound":"0.3"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="é" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="x y" cardinality="ordered" base-type="bogus"><q:qti-correct-response/></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction step="" upper-bound="0.3"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"é","type":"slider","responseDeclarations":[{"identifier":"x y","cardinality":"ordered","baseType":"bogus","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="é" adaptive="false" time-dependent="false"><q:qti-response-declaration identifier="x y" cardinality="ordered" base-type="bogus"><q:qti-correct-response/></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction step="" upper-bound="0.3"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" adaptive="true" time-dependent="false"><qti-response-declaration identifier="FEEDBACK"/><qti-response-declaration identifier="RESPONSE2" base-type=""><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE2" base-type="directedPair"><qti-correct-response><qti-value>0</qti-value><qti-value/><qti-value>-1</qti-value></qti-correct-response></qti-response-declaration><qti-catalog-info/><qti-item-body><style xmlns="">]]>x</style><p xmlns="">&nbsp;</p><qti-hotspot-interaction response-identifier="FEEDBACK"><qti-prompt data-catalog-idref="c2">𝑥<!-- note --> é</qti-prompt></qti-hotspot-interaction><qti-feedback-inline outcome-identifier="CORRECT">\n</qti-feedback-inline><qti-feedback-block identifier="RESPONSE" show-hide="hide">é  &nbsp;</qti-feedback-block></qti-item-body><qti-response-processing/></qti-assessment-item>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="&lt; 𝑥\ta" adaptive="true" time-dependent="false"><qti-response-declaration identifier="A" cardinality="ordered" base-type="float"><qti-correct-response><qti-value>2.5</qti-value><qti-value>5</qti-value></qti-correct-response></qti-response-declaration><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-item-body><style xmlns="">]]>x</style><p xmlns="">\n</p><qti-extended-text-interaction><qti-prompt data-catalog-idref=""><![CDATA[]]></qti-prompt><qti-simple-choice identifier="" data-catalog-idref="c3">&#233;&#x1D465;</qti-simple-choice><qti-simple-choice identifier="FEEDBACK" data-catalog-idref="c3"/></qti-extended-text-interaction><qti-modal-feedback outcome-identifier="FEEDBACK" identifier="B"> &lt;&eacute;é</qti-modal-feedback><qti-feedback-block outcome-identifier="x y" identifier="" show-hide="hide">&amp;</qti-feedback-block></qti-item-body><qti-response-processing/></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://example.com/other","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"x y","cardinality":"bogus","base-type":"string"},"qti-correct-response":""},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"step":"1","lower-bound":"-1"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://example.com/other" time-dependent="false"><qti-response-declaration identifier="x y" cardinality="bogus" base-type="string"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction step="1" lower-bound="-1"/></qti-item-body></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://example.com/other" time-dependent="false"><qti-response-declaration identifier="x y" cardinality="bogus" base-type="string"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction step="1" lower-bound="-1"/></qti-item-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","title":"é\\" ","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"B","cardinality":"single","base-type":"string"},"qti-correct-response":{"qti-value":["0","-1"]}},"qti-outcome-declaration":[{"_attributes":{"identifier":"RESPONSE2","cardinality":"single","base-type":"string"},"qti-default-value":{"qti-value":"<"}},{"_attributes":{"identifier":"","cardinality":"ordered","base-type":"bogus"},"qti-default-value":{"qti-value":"&é"}}],"qti-assessment-stimulus-ref":{"_attributes":{"href":"s1.xml"}},"qti-item-body":{"style":{"_":"p{}","_attributes":{"xmlns":""}},"p":[{"_":"éé","_attributes":{"xmlns":""}},{"_":"𝑥","_attributes":{"xmlns":""}}],"qti-extended-text-interaction":{"_attributes":{"response-identifier":"B"},"qti-prompt":{"_attributes":{"data-catalog-idref":"c1"}},"qti-simple-choice":{"_":"𝑥aé","_attributes":{"identifier":"x y"}}},"qti-feedback-inline":[{"_":"Ω","_attributes":{"outcome-identifier":"FEEDBACK","identifier":"","show-hide":"show"}},{"_":"𝑥","_attributes":{"identifier":"SCORE","show-hide":"show"}}]},"qti-response-processing":{"_attributes":{"template":"other"}},"qti-feedback-block":{"_":"x < y & zx < y & z","_attributes":{"outcome-identifier":"RESPONSE2","identifier":"FEEDBACK","show-hide":"show"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/outcomeDeclarations/1/identifier",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/outcomeDeclarations/1/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="é&quot;\t" adaptive="true" time-dependent="false"><qti-response-declaration identifier="B" cardinality="single" base-type="string"><qti-correct-response><qti-value>0</qti-value><qti-value>-1</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="RESPONSE2" cardinality="single" base-type="string"><qti-default-value><qti-value> &lt;</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="" cardinality="ordered" base-type="bogus"><qti-default-value><qti-value><![CDATA[]]>&amp;é<![CDATA[]]></qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-item-body><style xmlns="">p{}</style><p xmlns="">&#233;&#233;</p><p xmlns="">𝑥</p><qti-extended-text-interaction response-identifier="B"><qti-prompt data-catalog-idref="c1"><?keep me?></qti-prompt><qti-simple-choice identifier="x y">  &#x1D465;aé</qti-simple-choice></qti-extended-text-interaction><qti-feedback-inline outcome-identifier="FEEDBACK" identifier="" show-hide="show">&Omega;  </qti-feedback-inline><qti-feedback-inline identifier="SCORE" show-hide="show">𝑥</qti-feedback-inline></qti-item-body><qti-response-processing template="other"/><qti-feedback-block outcome-identifier="RESPONSE2" identifier="FEEDBACK" show-hide="show">  <!-- note --><![CDATA[x < y & z]]><![CDATA[x < y & z]]></qti-feedback-block></qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"é\\" ","type":"extended-text","responseDeclarations":[{"identifier":"B","cardinality":"single","baseType":"string","correctResponse":{"value":["0","-1"]}}],"outcomeDeclarations":[{"identifier":"RESPONSE2","cardinality":"single","baseType":"string"},{"identifier":"","cardinality":"ordered","baseType":"bogus"}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="é&quot;\t" adaptive="true" time-dependent="false"><qti-response-declaration identifier="B" cardinality="single" base-type="string"><qti-correct-response><qti-value>0</qti-value><qti-value>-1</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="RESPONSE2" cardinality="single" base-type="string"><qti-default-value><qti-value> &lt;</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="" cardinality="ordered" base-type="bogus"><qti-default-value><qti-value><![CDATA[]]>&amp;é<![CDATA[]]></qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref href="s1.xml"/><qti-item-body><style xmlns="">p{}</style><p xmlns="">&#233;&#233;</p><p xmlns="">𝑥</p><qti-extended-text-interaction response-identifier="B"><qti-prompt data-catalog-idref="c1"><?keep me?></qti-prompt><qti-simple-choice identifier="x y">  &#x1D465;aé</qti-simple-choice></qti-extended-text-interaction><qti-feedback-inline outcome-identifier="FEEDBACK" identifier="" show-hide="show">&Omega;  </qti-feedback-inline><qti-feedback-inline identifier="SCORE" show-hide="show">𝑥</qti-feedback-inline></qti-item-body><qti-response-processing template="other"/><qti-feedback-block outcome-identifier="RESPONSE2" identifier="FEEDBACK" show-hide="show">  <!-- note --><![CDATA[x < y & z]]><![CDATA[x < y & z]]></qti-feedback-block></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"item-1","title":"","time-dependent":"false"},"q:qti-response-declaration":[{"_attributes":{"identifier":"INCORRECT","cardinality":"","base-type":"bogus"}},{"_attributes":{"identifier":"INCORRECT","cardinality":"multiple"}}],"q:qti-outcome-declaration":{"_attributes":{"identifier":"RESPONSE2","cardinality":"record","base-type":"bogus"}},"q:qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"","href":"s1.xml"}},{"_attributes":{"identifier":"","href":"s1.xml"}}],"q:qti-item-body":{"q:qti-order-interaction":{"_attributes":{"response-identifier":"INCORRECT"},"q:qti-prompt":"Zed"}},"q:qti-response-processing":{"_attributes":{"template":"other"}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as multiple",
            pointer: "#/responseDeclarations/1/baseType",
          },
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/outcomeDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="" time-dependent="false"><q:qti-response-declaration identifier="INCORRECT" cardinality="" base-type="bogus"/><q:qti-response-declaration identifier="INCORRECT" cardinality="multiple"/><q:qti-outcome-declaration identifier="RESPONSE2" cardinality="record" base-type="bogus"/><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-item-body><q:qti-order-interaction response-identifier="INCORRECT"><q:qti-prompt>Zed</q:qti-prompt></q:qti-order-interaction></q:qti-item-body><q:qti-response-processing template="other"/></q:qti-assessment-item>',
      written:
        '{"identifier":"item-1","title":"","type":"order","responseDeclarations":[{"identifier":"INCORRECT","cardinality":"single","baseType":"bogus","correctResponse":{"value":[]}},{"identifier":"INCORRECT","cardinality":"multiple","baseType":"","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"RESPONSE2","cardinality":"record","baseType":"bogus"}],"responseProcessing":{"templateType":"match_correct","outcomeIdentifier":"FEEDBACK","correctResponseIdentifier":"CORRECT","incorrectResponseIdentifier":"INCORRECT","responseDeclarationIdentifier":"RESPONSE"}}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="item-1" title="" time-dependent="false"><q:qti-response-declaration identifier="INCORRECT" cardinality="" base-type="bogus"/><q:qti-response-declaration identifier="INCORRECT" cardinality="multiple"/><q:qti-outcome-declaration identifier="RESPONSE2" cardinality="record" base-type="bogus"/><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-assessment-stimulus-ref identifier="" href="s1.xml"/><q:qti-item-body><q:qti-order-interaction response-identifier="INCORRECT"><q:qti-prompt>Zed</q:qti-prompt></q:qti-order-interaction></q:qti-item-body><q:qti-response-processing template="other"/></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"x&y","title":"a𝑥 ","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"FEEDBACK","cardinality":"record","base-type":"directedPair"},"qti-correct-response":""},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"step":"0.1","lower-bound":"2.5","upper-bound":"0.3"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="x&amp;y" title="a𝑥\t" adaptive="false" time-dependent="false"><qti-response-declaration identifier="FEEDBACK" cardinality="record" base-type="directedPair"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction step="0.1" lower-bound="2.5" upper-bound="0.3"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://example.com/other" identifier="x&amp;y" title="a𝑥\t" adaptive="false" time-dependent="false"><qti-response-declaration identifier="FEEDBACK" cardinality="record" base-type="directedPair"><qti-correct-response/></qti-response-declaration><qti-item-body><qti-slider-interaction step="0.1" lower-bound="2.5" upper-bound="0.3"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","title":" &","adaptive":"false"},"q:qti-item-body":{"p":{"_attributes":{"xmlns":""}},"q:qti-portable-custom-interaction":{"_attributes":{"custom-interaction-type-identifier":""}},"q:qti-choice-interaction":{"_attributes":{"response-identifier":"INCORRECT"},"q:qti-prompt":{"_attributes":{"data-catalog-idref":"c2"}},"q:qti-simple-choice":[{"_attributes":{"identifier":"RESPONSE2","data-catalog-idref":"c3"}},{"_":"é","_attributes":{"data-catalog-idref":"c1"}}]},"q:qti-feedback-block":{"_attributes":{"show-hide":"hide"}},"q:qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore","definition":"https://my-store.inceptstore.com/x"}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="\t&amp;" adaptive="false"><q:qti-item-body><p xmlns=""><?keep me?>\n</p><q:qti-portable-custom-interaction custom-interaction-type-identifier=""/><q:qti-choice-interaction response-identifier="INCORRECT"><q:qti-prompt data-catalog-idref="c2"/><q:qti-simple-choice identifier="RESPONSE2" data-catalog-idref="c3">  <?keep me?></q:qti-simple-choice><q:qti-simple-choice data-catalog-idref="c1">\n\n&nbsp;&eacute;</q:qti-simple-choice></q:qti-choice-interaction><q:qti-feedback-block show-hide="hide"> \t</q:qti-feedback-block><q:qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://my-store.inceptstore.com/x"/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":" &","type":"choice","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="\t&amp;" adaptive="false"><q:qti-item-body><p xmlns=""><?keep me?>\n</p><q:qti-portable-custom-interaction custom-interaction-type-identifier=""/><q:qti-choice-interaction response-identifier="INCORRECT"><q:qti-prompt data-catalog-idref="c2"/><q:qti-simple-choice identifier="RESPONSE2" data-catalog-idref="c3">  <?keep me?></q:qti-simple-choice><q:qti-simple-choice data-catalog-idref="c1">\n\n&nbsp;&eacute;</q:qti-simple-choice></q:qti-choice-interaction><q:qti-feedback-block show-hide="hide"> \t</q:qti-feedback-block><q:qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://my-store.inceptstore.com/x"/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","identifier":"x&y","title":"𝑥\\"","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"B","cardinality":"bogus","base-type":"point"},"qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},"qti-outcome-declaration":{"_attributes":{"identifier":"SCORE","cardinality":"single","base-type":"identifier"}},"qti-item-body":""}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="𝑥&quot;" time-dependent="false"><qti-response-declaration identifier="B" cardinality="bogus" base-type="point"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="identifier"/><qti-item-body/></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[{"identifier":"B","cardinality":"single","baseType":"point","correctResponse":{"value":[]}}],"outcomeDeclarations":[{"identifier":"SCORE","cardinality":"single","baseType":"identifier"}]}',
    },
    case: '<?xml-stylesheet href=\'a.css\'?><qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="x&amp;y" title="𝑥&quot;" time-dependent="false"><qti-response-declaration identifier="B" cardinality="bogus" base-type="point"><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="identifier"/><qti-item-body/></qti-assessment-stimulus>',
  },
  {
    answer: {
      content:
        '{"q:qti-assessment-item":{"_attributes":{"xmlns:q":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"","title":"&Q<Q","adaptive":"true","time-dependent":"false"},"q:qti-response-declaration":{"_attributes":{"identifier":"B","cardinality":"record","base-type":"bogus"},"q:qti-correct-response":""},"q:qti-item-body":{"q:qti-slider-interaction":{"_attributes":{"step":"2.5","lower-bound":"1","upper-bound":""}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              'Invalid option: expected one of "identifier"|"boolean"|"integer"|"float"|"string"|"point"|"pair"|"directedPair"|"duration"|"file"|"uri"',
            pointer: "#/responseDeclarations/0/baseType",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="&amp;Q&lt;Q" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="B" cardinality="record" base-type="bogus"><q:qti-correct-response/></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction step="2.5" lower-bound="1" upper-bound=""/></q:qti-item-body></q:qti-assessment-item>',
      written:
        '{"identifier":"","title":"&Q<Q","type":"slider","responseDeclarations":[{"identifier":"B","cardinality":"record","baseType":"bogus","correctResponse":{"value":[]}}],"outcomeDeclarations":[]}',
    },
    case: '<q:qti-assessment-item xmlns:q="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="" title="&amp;Q&lt;Q" adaptive="true" time-dependent="false"><q:qti-response-declaration identifier="B" cardinality="record" base-type="bogus"><q:qti-correct-response/></q:qti-response-declaration><q:qti-item-body><q:qti-slider-interaction step="2.5" lower-bound="1" upper-bound=""/></q:qti-item-body></q:qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-stimulus":{"_attributes":{"title":"Qé<<","adaptive":"false","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"B","cardinality":"record","base-type":""},"qti-correct-response":{"qti-value":["0.3","2.5"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"step":""}}}}}',
      contentRefusal: null,
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-stimulus title="Qé&lt;&lt;" adaptive="false" time-dependent="false"><qti-response-declaration identifier="B" cardinality="record" base-type=""><qti-correct-response><qti-value>0.3</qti-value><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction step=""/></qti-item-body></qti-assessment-stimulus>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '  \n<?xml version="1.0"?>\n<qti-assessment-stimulus title="Qé&lt;&lt;" adaptive="false" time-dependent="false"><qti-response-declaration identifier="B" cardinality="record" base-type=""><qti-correct-response><qti-value>0.3</qti-value><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction step=""/></qti-item-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      read: "refused",
      refusal: {
        detail:
          "Malformed XML: XML Parse error: ']]>' is only allowed as the end of a CDATA section",
        status: 400,
      },
    },
    case: '<qti-assessment-item xmlns="http://example.com/other" title="\t 𝑥Q\ta" adaptive="true" time-dependent="false"><qti-response-declaration identifier="B" cardinality="" base-type="directedPair"><qti-correct-response><qti-value>1</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="multiple" base-type=""/><qti-assessment-stimulus-ref href="s1.xml"/><qti-assessment-stimulus-ref identifier="s2" href="s1.xml"/><qti-item-body><style xmlns="">]]>x</style><p xmlns="">𝑥a<?keep me?>&Omega;</p><qti-portable-custom-interaction custom-interaction-type-identifier="desmos" response-identifier="A"/><qti-slider-interaction response-identifier="RESPONSE2" step="2.5" lower-bound="5" upper-bound="0"/><qti-feedback-inline outcome-identifier="A" identifier="FEEDBACK" show-hide="show">&nbsp;&eacute;<![CDATA[]]></qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="not a url"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/><qti-feedback-inline outcome-identifier="A" identifier="" show-hide="hide">a&lt;é</qti-feedback-inline></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqtiasi_v3p0","title":"éé𝑥\\"a","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"identifier":"FEEDBACK","cardinality":"ordered"},"qti-correct-response":{"qti-value":["abc","2.5","2.5"]}},"qti-outcome-declaration":[{"_attributes":{"identifier":"CORRECT","cardinality":"single"},"qti-default-value":{"qti-value":" "}},{"_attributes":{"identifier":"B","cardinality":"","base-type":"point"}}],"qti-item-body":{"p":[{"_":"éé𝑥𝑥","_attributes":{"xmlns":""}},{"_":"é","_attributes":{"xmlns":""}}],"qti-feedback-inline":{"_attributes":{"identifier":"FEEDBACK","show-hide":"hide"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as ordered",
            pointer: "#/responseDeclarations/0/baseType",
          },
          {
            detail:
              "A base-type is required unless the cardinality is record; the cardinality reads as single",
            pointer: "#/outcomeDeclarations/0/baseType",
          },
          {
            detail: 'Invalid option: expected one of "single"|"multiple"|"ordered"|"record"',
            pointer: "#/outcomeDeclarations/1/cardinality",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="éé𝑥&quot;a" adaptive="true" time-dependent="false"><qti-response-declaration identifier="FEEDBACK" cardinality="ordered"><qti-correct-response><qti-value>abc</qti-value><qti-value>2.5</qti-value><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="CORRECT" cardinality="single"><qti-default-value><qti-value>&nbsp;</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="B" cardinality="" base-type="point"/><qti-item-body><p xmlns="">&eacute;é&#x1D465;&#x1D465;</p><p xmlns=""> &eacute;\t</p><qti-feedback-inline identifier="FEEDBACK" show-hide="hide"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"éé𝑥\\"a","type":"unknown","responseDeclarations":[{"identifier":"FEEDBACK","cardinality":"ordered","baseType":"","correctResponse":{"value":["abc","2.5","2.5"]}}],"outcomeDeclarations":[{"identifier":"CORRECT","cardinality":"single","baseType":""},{"identifier":"B","cardinality":"","baseType":"point"}]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" title="éé𝑥&quot;a" adaptive="true" time-dependent="false"><qti-response-declaration identifier="FEEDBACK" cardinality="ordered"><qti-correct-response><qti-value>abc</qti-value><qti-value>2.5</qti-value><qti-value>2.5</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="CORRECT" cardinality="single"><qti-default-value><qti-value>&nbsp;</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="B" cardinality="" base-type="point"/><qti-item-body><p xmlns="">&eacute;é&#x1D465;&#x1D465;</p><p xmlns=""> &eacute;\t</p><qti-feedback-inline identifier="FEEDBACK" show-hide="hide"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://www.imsglobal.org/xsd/imsqti_v3p0","identifier":"x&y","title":"  <\\"a","adaptive":"true","time-dependent":"false"},"qti-response-declaration":{"_attributes":{"cardinality":"single","base-type":"directedPair"},"qti-correct-response":{"qti-value":["10","5","10"]}},"qti-item-body":{"qti-slider-interaction":{"_attributes":{"lower-bound":"5","upper-bound":"2.5"}}}}}',
      contentRefusal: null,
      declarations: {
        detail: "Validation failed",
        errors: [
          {
            detail: "Too small: expected string to have >=1 characters",
            pointer: "#/responseDeclarations/0/identifier",
          },
        ],
        status: 400,
      },
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="  &lt;&quot;a" adaptive="true" time-dependent="false"><qti-response-declaration cardinality="single" base-type="directedPair"><qti-correct-response><qti-value>10</qti-value><qti-value>5</qti-value><qti-value>10</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction lower-bound="5" upper-bound="2.5"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"x&y","title":"  <\\"a","type":"slider","responseDeclarations":[{"identifier":"","cardinality":"single","baseType":"directedPair","correctResponse":{"value":["10","5","10"]}}],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqti_v3p0" identifier="x&amp;y" title="  &lt;&quot;a" adaptive="true" time-dependent="false"><qti-response-declaration cardinality="single" base-type="directedPair"><qti-correct-response><qti-value>10</qti-value><qti-value>5</qti-value><qti-value>10</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-slider-interaction lower-bound="5" upper-bound="2.5"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"xmlns":"http://example.com/other","identifier":"","title":"<","adaptive":"true","time-dependent":"false"},"qti-outcome-declaration":{"_attributes":{"base-type":"identifier"},"qti-default-value":{"qti-value":"&"}},"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"","href":"s1.xml"}},{"_attributes":{"identifier":"s1"}}],"qti-item-body":{"style":{"_attributes":{"xmlns":""}},"qti-slider-interaction":{"_attributes":{"response-identifier":"x y","step":"0","lower-bound":"","upper-bound":"1"}},"qti-upload-interaction":{"_attributes":{"response-identifier":"FEEDBACK"},"qti-prompt":{"_":"x < y & z\\"","_attributes":{"data-catalog-idref":"c1"}}},"qti-feedback-inline":{"_":"é","_attributes":{"outcome-identifier":"SCORE","identifier":"SCORE"}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.ExternalApiScore"}}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.ExternalApiScore" requires a "definition" attribute with a valid URL',
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item xmlns="http://example.com/other" identifier="" title="&lt;" adaptive="true" time-dependent="false"><qti-outcome-declaration base-type="identifier"><qti-default-value><qti-value>&amp;<!-- note --></qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1"/><qti-item-body><style xmlns=""></style><qti-slider-interaction response-identifier="x y" step="0" lower-bound="" upper-bound="1"/><qti-upload-interaction response-identifier="FEEDBACK"><qti-prompt data-catalog-idref="c1"><![CDATA[x < y & z]]>&quot;</qti-prompt></qti-upload-interaction><qti-feedback-inline outcome-identifier="SCORE" identifier="SCORE">  &#233;</qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore"/></qti-item-body></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?XML version=\'1.0\'?><qti-assessment-item xmlns="http://example.com/other" identifier="" title="&lt;" adaptive="true" time-dependent="false"><qti-outcome-declaration base-type="identifier"><qti-default-value><qti-value>&amp;<!-- note --></qti-value></qti-default-value></qti-outcome-declaration><qti-assessment-stimulus-ref identifier="" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1"/><qti-item-body><style xmlns=""></style><qti-slider-interaction response-identifier="x y" step="0" lower-bound="" upper-bound="1"/><qti-upload-interaction response-identifier="FEEDBACK"><qti-prompt data-catalog-idref="c1"><![CDATA[x < y & z]]>&quot;</qti-prompt></qti-upload-interaction><qti-feedback-inline outcome-identifier="SCORE" identifier="SCORE">  &#233;</qti-feedback-inline><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore"/></qti-item-body></qti-assessment-item>',
  },
  {
    answer: {
      content:
        '{"qti-assessment-item":{"_attributes":{"title":"Q𝑥<","adaptive":"false","time-dependent":"false"},"qti-response-declaration":[{"_attributes":{"cardinality":"ordered","base-type":"identifier"},"qti-correct-response":"","qti-mapping":{"_attributes":{"default-value":"0"},"qti-map-entry":{"_attributes":{"map-key":"A","mapped-value":"1"}}}},{"_attributes":{"identifier":"RESPONSE2","cardinality":"record","base-type":"bogus"},"qti-correct-response":{"qti-value":["1","0.1","0"]}}],"qti-outcome-declaration":[{"_attributes":{"identifier":"x y","cardinality":"record","base-type":"float"}},{"_attributes":{"identifier":"B","cardinality":"single","base-type":"float"}}],"qti-assessment-stimulus-ref":[{"_attributes":{"identifier":"s1","href":"s1.xml"}},{"_attributes":{"identifier":"s1","href":"s1.xml"}}],"qti-item-body":{"p":{"_":"𝑥x < y & zx < y & z","_attributes":{"xmlns":""}},"qti-custom-operator":{"_attributes":{"class":"com.alpha-1edtech.FRQGraderScore","definition":"http://abc.lambda-url.us-east-1.on.aws/"}}},"qti-response-processing":{"_attributes":{"template":"https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"},"qti-response-condition":{"qti-response-if":{"qti-match":{"qti-variable":{"_attributes":{"identifier":"RESPONSE2"}}}},"qti-response-else":{"qti-set-outcome-value":{"qti-variable":""}}}},"qti-feedback-inline":{"_attributes":{"outcome-identifier":"RESPONSE","show-hide":"hide"}}}}',
      contentRefusal:
        'Custom operator "com.alpha-1edtech.FRQGraderScore" definition URL must use HTTPS, got: "http:"',
      declarations: null,
      read: "read",
      refs: [],
      text: '<qti-assessment-item title="Q𝑥&lt;" adaptive="false" time-dependent="false"><qti-response-declaration cardinality="ordered" base-type="identifier"><qti-correct-response/><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE2" cardinality="record" base-type="bogus"><qti-correct-response><qti-value>1</qti-value><qti-value>0.1</qti-value><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="x y" cardinality="record" base-type="float"/><qti-outcome-declaration identifier="B" cardinality="single" base-type="float"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-item-body><p xmlns="">&#x1D465;<![CDATA[x < y & z]]><![CDATA[x < y & z]]></p><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="http://abc.lambda-url.us-east-1.on.aws/"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE2"/></qti-match></qti-response-if><qti-response-else><qti-set-outcome-value><qti-variable/></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing><qti-feedback-inline outcome-identifier="RESPONSE" show-hide="hide"/></qti-assessment-item>',
      written:
        '{"identifier":"","title":"","type":"unknown","responseDeclarations":[],"outcomeDeclarations":[]}',
    },
    case: '<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item title="Q𝑥&lt;" adaptive="false" time-dependent="false"><qti-response-declaration cardinality="ordered" base-type="identifier"><qti-correct-response/><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-response-declaration identifier="RESPONSE2" cardinality="record" base-type="bogus"><qti-correct-response><qti-value>1</qti-value><qti-value>0.1</qti-value><qti-value>0</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="x y" cardinality="record" base-type="float"/><qti-outcome-declaration identifier="B" cardinality="single" base-type="float"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-assessment-stimulus-ref identifier="s1" href="s1.xml"/><qti-item-body><p xmlns="">&#x1D465;<![CDATA[x < y & z]]><![CDATA[x < y & z]]></p><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore" definition="http://abc.lambda-url.us-east-1.on.aws/"/></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE2"/></qti-match></qti-response-if><qti-response-else><qti-set-outcome-value><qti-variable/></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing><qti-feedback-inline outcome-identifier="RESPONSE" show-hide="hide"/></qti-assessment-item>',
  },
]);
