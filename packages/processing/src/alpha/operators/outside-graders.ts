/**
 * The outside graders: `qti-custom-operator`s whose value a web service computes (QTI 3.0.1 §5.37:
 * a custom operator may "link processing rules ... to instances of web-service based processing
 * engines"). Each is recorded, never computed (D8): the run demands its value, carrying where it
 * stands (`OperatorSite`: its `definition`, the URL its host fetches, the outcome it sets, the
 * item's first response), the host asks the service and hands the answer in at the operator's
 * place, and where none is in the run is Pending (D7).
 *
 * **One family.** TimeBack's `com.alpha-1edtech.ExternalApiScore` names its service by its
 * `definition`, the service's URL, so each URL is an operator of its own, keyed by its definition
 * as every definition-keyed operator is (main's ruling of 2026-11-29, C5 1: the definition is the
 * operator's identity, its class only a sub-class name). The URLs are endpoints this public
 * repository must not hold, so each is keyed by the SHA-256 of the URL as written and carries a
 * generic name in its place. AlphaTest's essay graders are instances of the same family: two of
 * them are TimeBack's URLs. The set is closed: the definitions STORE-DECLARE's census found in
 * TimeBack's store, and AlphaTest's own; an item naming any other does not compile. Each instance
 * states its answer's type: a float where its items set SCORE to it, a record (its `SCORE`,
 * `feedback` and `FEEDBACK`) where they set a record outcome and read the score from it.
 *
 * Two of TimeBack's operators name no service instance in `definition`, so they are keyed by their
 * `class` (`#processing/registry.ts`): `com.alpha-1edtech.FRQGraderScore`, whose host posts to its
 * one free-response grader, and `com.alpha-1edtech.AsyncScore`, whose presence anywhere in an item
 * hands each attempt off to the grader at its URL before any rule runs (its entry's `handoff`).
 *
 * How a reply becomes the answer handed in is `#processing/alpha/operators/grader-replies.ts`.
 *
 * @module
 */
import { censusOperators } from "#processing/alpha/operators/outside-graders.census.ts";
import { invariant } from "#processing/invariant.ts";
import { asked, recordedOperator } from "#processing/operator.ts";
import type { RecordedEntry, RecordedResult, ReplyRule } from "#processing/operator.ts";
import type { Demand } from "#processing/run.ts";
import { recordOf, single, textValue } from "#processing/value.ts";
import type { RecordField, Value, ValueType } from "#processing/value.ts";

/**
 * An answer that is a score.
 */
const floatScore = { base: "float", cardinality: "single" } as const satisfies ValueType;

/**
 * An answer that is a record of a score and its feedback.
 */
const recordReply = { cardinality: "record" } as const satisfies ValueType;

/**
 * Every outside grader keyed by its URL: each instance's digest, name and answer type. TimeBack's
 * are the distinct `definition`s of `com.alpha-1edtech.ExternalApiScore` that lane STORE-DECLARE's
 * census of TimeBack's store found (2026-11-29), each named for its host's kind and its digest.
 */
const instances: readonly (readonly [string, string, RecordedResult])[] = [
  [
    "e05e746c4cb9e967830b3bf1bfaf9592cc74600127854b3ce9d0fd1dab3e7cb4",
    "alpha-essay-submit",
    floatScore,
  ],
  [
    "3650bdc5324dcbfd65e5255bdb138a58a5e2fc9ce606797eea778d1795556d38",
    "alpha-essay-ai-grading",
    floatScore,
  ],
  [
    "87dc23d9c7480b88b6d1d171ee1760c4394dc0f34bc1cb0e806f33747bee2e2f",
    "alpha-essay-ap-grade",
    recordReply,
  ],
  [
    "84b844920e586a23a5c18ee600e0790772cb9a79673a996e32cfb4251bb1b1c2",
    "alpha-essay-ap-grade",
    recordReply,
  ],
  [
    "ccfdb781ce53aace78f226fc1835c85d0908b39435563997d5af72e8b18cfe6b",
    "alpha-essay-cs-autograde",
    recordReply,
  ],
  [
    "4d639dd83c560b2047a5b7b1bea31ae805b1ea63e68e58b409b0f913bb4332ee",
    "execute-api-grader-4d639dd83c56",
    "target",
  ],
  [
    "0415afaac13d14d07dbcb9148ba74f3243f6bf6b0bee78aa5245e7712e68a4dc",
    "incept-grader-0415afaac13d",
    "target",
  ],
  [
    "0cf6ec346fe51d84b8e48c5c55cd6de75a3db7ccb1bf135d45180bd37b35f6a1",
    "incept-grader-0cf6ec346fe5",
    "target",
  ],
  [
    "11c9625e7d0c127acff9df6a37080956ca448cf4a1c0dd628a8abe49c8ad0244",
    "incept-grader-11c9625e7d0c",
    "target",
  ],
  [
    "14ff270088e11663b741b963cb63f92a08a6484635ec617f931f305a9d6a2364",
    "incept-grader-14ff270088e1",
    "target",
  ],
  [
    "174e41ffb125626cdcc5190556980bfb6d671e816c8610614d1491538e29da25",
    "incept-grader-174e41ffb125",
    "target",
  ],
  [
    "182805eba83264a5ec1658797f712554a062d9ad72967723308dc0640d17265e",
    "incept-grader-182805eba832",
    "target",
  ],
  [
    "2386f856fc189e23caddc0a8ae44124a1b7af5e5a19540f9c61ef767f656d8c3",
    "incept-grader-2386f856fc18",
    "target",
  ],
  [
    "24a312418052bab42562d40160e15aa082868d37fc69eca80c90442a9b140cbd",
    "incept-grader-24a312418052",
    "target",
  ],
  [
    "28a5045d19c1f46f7cc5ceaa50945296f9e924648b68afc7a63c94bc726fcb74",
    "incept-grader-28a5045d19c1",
    "target",
  ],
  [
    "2a1e2695578c401e4e1a3d51e70e4eebd51c9d05e44cf1b9615766155c92cfcd",
    "incept-grader-2a1e2695578c",
    "target",
  ],
  [
    "2a57773748bcbd7ad9834515ac992d27944c06fbc8bec54b78b65d29d18db7de",
    "incept-grader-2a57773748bc",
    "target",
  ],
  [
    "2deedac34536c6116815a78285230d23f62f39f7d1df865cac8518cf2899230f",
    "incept-grader-2deedac34536",
    "target",
  ],
  [
    "2fe8091e2ab2568ead80e7bce25bf048cfc3ea35c78560fc456c69cec90bfc6f",
    "incept-grader-2fe8091e2ab2",
    "target",
  ],
  [
    "30d13df9e195b95e5e54bf1d2c0fb0e55bd2f043e7a7a5c09f61d2b23284669f",
    "incept-grader-30d13df9e195",
    "target",
  ],
  [
    "31b2c830ecf66dd4d265591a64db12f330bb4491b60cb12afb7a2201f9882084",
    "incept-grader-31b2c830ecf6",
    "target",
  ],
  [
    "3547fe3575e6ea2ea12008be8a7b244dd41d7dd6f3a6db164879fb7e805f4690",
    "incept-grader-3547fe3575e6",
    "target",
  ],
  [
    "3651fa94dc4354e73ec9767d3267476109edcfb37cbebcab8e778cb1228b7212",
    "incept-grader-3651fa94dc43",
    "target",
  ],
  [
    "3de32ec81f1b9f5f99e1d211d3446d2bc5611d447106e91a0428db189b99df56",
    "incept-grader-3de32ec81f1b",
    "target",
  ],
  [
    "408238f3348e049cdff6b68ebddf5b5edbd4f7b0533ad23ec7d6ca6a7d7d5ef1",
    "incept-grader-408238f3348e",
    "target",
  ],
  [
    "4101f9e59eab9e10f471e48234d69054032d6a433033eb2a1ad8608a36439c18",
    "incept-grader-4101f9e59eab",
    "target",
  ],
  [
    "42cf7fe6e7a386da5ff0f08e19f9d4d2b7d4a06035fdbfced2eec8ba9e7bac08",
    "incept-grader-42cf7fe6e7a3",
    "target",
  ],
  [
    "45ae3954998fcc3e30753af11a268806be04425c872c47be2697ae872341a227",
    "incept-grader-45ae3954998f",
    "target",
  ],
  [
    "4b68dab5d83411a6fb5ce4d657ee0d64ff985366623d4a72c741ccec2dc761c2",
    "incept-grader-4b68dab5d834",
    "target",
  ],
  [
    "4e66108ce95a4b84cf019d7b4a38d9b7d07c056098e89847ddc3871c9481272e",
    "incept-grader-4e66108ce95a",
    "target",
  ],
  [
    "655c0eed2f8c22838200c186bd94e8c757d088e6497c1655e6bb87a5f736e0e8",
    "incept-grader-655c0eed2f8c",
    "target",
  ],
  [
    "66534224522d2ae2e456caf9926e1bc2ef1dd2a94fbde845a2bc30145d1bbdfa",
    "incept-grader-66534224522d",
    "target",
  ],
  [
    "74b0a1935c60d152a49fca40982e109f9b413bf9c423580341702b4f789479c5",
    "incept-grader-74b0a1935c60",
    "target",
  ],
  [
    "769da9f69e0a1870e2cc375da8f96c6f42d376d476a1fa8bbda8881c5872c648",
    "incept-grader-769da9f69e0a",
    "target",
  ],
  [
    "7c976123139bcd20c9f880a7fab46c022bb8c7d7da53e5a58686f1b167dc6a7b",
    "incept-grader-7c976123139b",
    "target",
  ],
  [
    "7f5b195819760af0cba2565b7021bde324fa9df22143aa9d2d8d8829cfab4275",
    "incept-grader-7f5b19581976",
    "target",
  ],
  [
    "8435bf53778e687e90ce34ab34f7e8c8135cc344078ffab64cb7d3098673cac8",
    "incept-grader-8435bf53778e",
    "target",
  ],
  [
    "8463a6a1d7532397e3923d4813ebd9d78fd55eff1e9853745a359a827be987bc",
    "incept-grader-8463a6a1d753",
    "target",
  ],
  [
    "8809bf14334b626f752e713daf8520dafae7a8dcd99e7e35f26ecfbdfbab271c",
    "incept-grader-8809bf14334b",
    "target",
  ],
  [
    "88c6f614f621be8afafcb7786dadf90b6b40d64ca5d723c468eecbb436ab5dd9",
    "incept-grader-88c6f614f621",
    "target",
  ],
  [
    "8c59e820a694eb3df87218532cb899c0bb17896f39d2d33c4ce53cf1e1a5f618",
    "incept-grader-8c59e820a694",
    "target",
  ],
  [
    "92a32cd880c8bc7bde72ce62e5f80d92a13633c1aca198e7cc6eae9b71cc2025",
    "incept-grader-92a32cd880c8",
    "target",
  ],
  [
    "96077b49ea85124575a7d810e27c167c2c004581c98999ad4d029aa5cead5982",
    "incept-grader-96077b49ea85",
    "target",
  ],
  [
    "961a763a7d724a1e3e1e3e8eab96ec0f744a9beb8b3c85d80347fbea01f74848",
    "incept-grader-961a763a7d72",
    "target",
  ],
  [
    "9aa073f999d01744e8582a955317bd4e1142e5a05ca880a669eff81a0b39e059",
    "incept-grader-9aa073f999d0",
    "target",
  ],
  [
    "9ae69e6dd78ee86aef0cfd4fa2d07cd23505492529021c7b8b8363852eb66ca9",
    "incept-grader-9ae69e6dd78e",
    "target",
  ],
  [
    "9bd6b0bd2aa4a1f4b6a1c8937fa8e08f268b7ba765e1dad3c91b4c7302b360b4",
    "incept-grader-9bd6b0bd2aa4",
    "target",
  ],
  [
    "9be73307dab4b25ded3e04bbbef753d25cc0bd03c15d31a288412d52199cb561",
    "incept-grader-9be73307dab4",
    "target",
  ],
  [
    "a09510c9b86289289ee6b064a277ff173126ad57f71f03670864d791f8def606",
    "incept-grader-a09510c9b862",
    "target",
  ],
  [
    "a0c761476f80590d5e37f542569fb33f8e05ac3af61b3fda1015b5dcfdf22cca",
    "incept-grader-a0c761476f80",
    "target",
  ],
  [
    "a8cbe98f26e5bc9eb641de15ec20b48ee8b37149a49e5e44ec7be3dba3089f96",
    "incept-grader-a8cbe98f26e5",
    "target",
  ],
  [
    "ad88719304c367b231b50cf2360997c22bfb6bc1a9dc7ea240543616650fad3e",
    "incept-grader-ad88719304c3",
    "target",
  ],
  [
    "b4faeced1973ad44d0a763635042a78ec1a9d5fb1a2b151baaae592af8851cc0",
    "incept-grader-b4faeced1973",
    "target",
  ],
  [
    "b53405af94b343e553cab8b365a525b2ea36b978dff0d244da9ccd0eab1b8adf",
    "incept-grader-b53405af94b3",
    "target",
  ],
  [
    "b55f5c84ba5eab93fc81e77f21259e60fdea0acd40f9484fb79ee452a87d8864",
    "incept-grader-b55f5c84ba5e",
    "target",
  ],
  [
    "b5d55e53bdf915630115a9c9698a26a6eed9b0fe68125e0169fff2053782b0c7",
    "incept-grader-b5d55e53bdf9",
    "target",
  ],
  [
    "b876dce44ea0d7485bae08002febe8c34f2acb99f5d16256520c2a5fb059ac04",
    "incept-grader-b876dce44ea0",
    "target",
  ],
  [
    "bb8353ca2be5af447ea62b4f67f76233545b271f73699bab15075e08a327d61d",
    "incept-grader-bb8353ca2be5",
    "target",
  ],
  [
    "bc9049c9b6c34a954ff904e44900b3df2de2dd75a301b73b4cedfa73e70b38c8",
    "incept-grader-bc9049c9b6c3",
    "target",
  ],
  [
    "be14d753bd71f511dc1ec45cc9793241d6481eb944c9e814c407698302253371",
    "incept-grader-be14d753bd71",
    "target",
  ],
  [
    "c0d866bc708b1667841e035182f37e22bc489e70867479a820579b0549ff690e",
    "incept-grader-c0d866bc708b",
    "target",
  ],
  [
    "c16feb7711b77adea4bfac88699506f825bf6f4e2f7f13e775b252d0a40812b5",
    "incept-grader-c16feb7711b7",
    "target",
  ],
  [
    "c35bdf539da0f3769848d49de09d0fb6d42eaeed6c8ce51bd5e2ae2fb433cdc8",
    "incept-grader-c35bdf539da0",
    "target",
  ],
  [
    "c44a9ab319150190daa681b19850118cc4b6f5d2a55c10dd498f222799e56ef2",
    "incept-grader-c44a9ab31915",
    "target",
  ],
  [
    "c45644145307909a01c452d6c3011fd3648fc71f59266d89e4648d1e6dcef702",
    "incept-grader-c45644145307",
    "target",
  ],
  [
    "ce0e16444422d73f59f9826b04eee925a2d09db884893a777f8f5a12d9749f16",
    "incept-grader-ce0e16444422",
    "target",
  ],
  [
    "d11f1abdd536485942239ad2c14bb9b3d5d3dd42acfaaf7b692f4f69e937a487",
    "incept-grader-d11f1abdd536",
    "target",
  ],
  [
    "d8e5a5c75c5e1174642491ca6c6e6de36a53ed4bb70bdd2ba4ea307193b4d8e0",
    "incept-grader-d8e5a5c75c5e",
    "target",
  ],
  [
    "e0096b76721a18ce8bbc120b992ddd70054af7b3ba01990be6ae54cbf3045826",
    "incept-grader-e0096b76721a",
    "target",
  ],
  [
    "e0b50cf9ec9781b821dcba4ede7a0b8e21d3776dd39c65b3c28bce7f334855fc",
    "incept-grader-e0b50cf9ec97",
    "target",
  ],
  [
    "e2d8e06e1ce85236e3086ee8adf1f3d271a7a06cc4b69b82d6574bda987f8d2f",
    "incept-grader-e2d8e06e1ce8",
    "target",
  ],
  [
    "e82845d018d69fbc3c3d9e3d9fb457431ec3e2797c5183d4d4c3522cdc4da0d6",
    "incept-grader-e82845d018d6",
    "target",
  ],
  [
    "ea975bebf43fee0c82b5e74e99c739e553e57b7e014d37e0ef867a3b4c74ed4c",
    "incept-grader-ea975bebf43f",
    "target",
  ],
  [
    "ee6badac2e6fdee197ad2304a5e472ed84768ca3f0ee0f5ad0e7b2446237fbbf",
    "incept-grader-ee6badac2e6f",
    "target",
  ],
  [
    "fc009bbe727527c3230614b294691bb0f9c4ea8595d95144c945f20a3ffb6ae7",
    "incept-grader-fc009bbe7275",
    "target",
  ],
  [
    "fea61114558f090fb4ffa38968c00a19ede85674e6bc802f9d767d9dd5755ede",
    "incept-grader-fea61114558f",
    "target",
  ],
  [
    "fed0332a1bd604d23be0a0acdf353a10a6cd26d0e154b8dd9007630a7daf7b43",
    "incept-grader-fed0332a1bd6",
    "target",
  ],
  [
    "06e1d02604724801335c525d646cdd33dd64d8bbab9c4171b8e51eb72f803f4f",
    "lambda-grader-06e1d0260472",
    "target",
  ],
  [
    "12d0340a6de38fa4f042025c3bb9f52640b1104059e865d1352a8996e6dbb11a",
    "lambda-grader-12d0340a6de3",
    "target",
  ],
  [
    "2d6b23cfef8c7e0e3ea67563f9407f2ebfe129a1ef07fd1872f4ab76737e9f19",
    "lambda-grader-2d6b23cfef8c",
    "target",
  ],
  [
    "38e598f136affea8918c2369f28e77fc1bb9137db20e1e365441adca3143b1e3",
    "lambda-grader-38e598f136af",
    "target",
  ],
  [
    "3a904ef2eefa0344247bf59d7b165497b9e4dad02010dedd45c12ac8aaf20891",
    "lambda-grader-3a904ef2eefa",
    "target",
  ],
  [
    "40078b3d434cf9a729b0bbb861055e218ab36644fb48a5139af66f79f30bbe34",
    "lambda-grader-40078b3d434c",
    "target",
  ],
  [
    "503f299a4fb2a7a1f5b4620c3ebd8b522142b5ac17f0959a611aa9a4f9fdba9f",
    "lambda-grader-503f299a4fb2",
    "target",
  ],
  [
    "5b82373d436faa16c8d9040a9f7d21bc7f7602e5be932b47c3a4d0aa1e92a896",
    "lambda-grader-5b82373d436f",
    "target",
  ],
  [
    "6069b7311b589df89026fc97111873bf2257170a1602a854adf5ec4653adc293",
    "lambda-grader-6069b7311b58",
    "target",
  ],
  [
    "6fbdccfa99a24984fccf270aecaffa27bfa208e8fcbae8eb1730ff640e4d6d51",
    "lambda-grader-6fbdccfa99a2",
    "target",
  ],
  [
    "79a7cd13c320db4a5df097b94c5b288e48c3bfafa36b171f9b507945b08481fa",
    "lambda-grader-79a7cd13c320",
    "target",
  ],
  [
    "79e7af9cfba7ac178ef0a3400e90eb7e4aec0931ed57d5e05d22e5e9180c43d2",
    "lambda-grader-79e7af9cfba7",
    "target",
  ],
  [
    "7aade404dfa72370ee03970058ae13104001aa0afa57aa23675c85051fe1e0db",
    "lambda-grader-7aade404dfa7",
    "target",
  ],
  [
    "8013d15625e0e765f4da4137300ffb06d4d3482849d12f701f1ec168eb8ee321",
    "lambda-grader-8013d15625e0",
    "target",
  ],
  [
    "8be637be1eb7a89f1255907e5bd96993eae2affc9cf1ce87487a3e619e1690c4",
    "lambda-grader-8be637be1eb7",
    "target",
  ],
  [
    "b6707b5bfc3eb2eaa5c9ee5f84df03f18be26f2ccff3f2df616149b5fbff2fae",
    "lambda-grader-b6707b5bfc3e",
    "target",
  ],
  [
    "e31e11a1a615d846107ae2c8e50940899e02918998f844c5a53ca93d4fe42ac3",
    "lambda-grader-e31e11a1a615",
    "target",
  ],
  [
    "e49c8fd1ee052f31f885a9ae896b807a9f9338f071138cc6ea57c49c57f4d12f",
    "lambda-grader-e49c8fd1ee05",
    "target",
  ],
  [
    "e514a380d4938ef1b0ab7a16ec702a82c68fa92458af4d24e508d7bc3291170e",
    "lambda-grader-e514a380d493",
    "target",
  ],
  [
    "fa1a842246d045b89ad53406adb4e4a16c924bac8f174b5fb7ec6bdaf448e337",
    "lambda-grader-fa1a842246d0",
    "target",
  ],
  [
    "fbfda99c0226bc8f9059d68cee140959d3c5b1cf432921e2ecf1b87e3dfb5709",
    "lambda-grader-fbfda99c0226",
    "target",
  ],
  [
    "fdb460fdca3fa4468b3d6dff3960ef5d473e124dfc95185dd55732f1c8e19ae9",
    "lambda-grader-fdb460fdca3f",
    "target",
  ],
  [
    "5c75d98d7df64e9d62062b1323b96f81fa1d4c2822282640846c54d52fed1c6d",
    "learnwithai-score-5c75d98d7df6",
    "target",
  ],
  [
    "94fd67ab508cb93e38b74e7760728df2b588b3b988533a8721e625d7e6886dde",
    "learnwithai-score-94fd67ab508c",
    "target",
  ],
  [
    "c9274409b27e809099364ff8abfddb5d23edbf40d03d36cb6cd9e92f655fc641",
    "outside-grader-c9274409b27e",
    "target",
  ],
  [
    "16419d2d2c5ee763566e2e0ef72ea7b2ddfdd4843482e529f7738ff2319ef8a0",
    "timeback-grade-legacy-16419d2d2c5e",
    "target",
  ],
  [
    "1da16d6cf471fd38aedaaa45a65f2e3730f48d73a769004d05b7ceb07bd11832",
    "timeback-grade-legacy-1da16d6cf471",
    "target",
  ],
  [
    "21c4f99a0ea8f9833746e5c5722d46f68876e4eeb05e0cfb023fefa1291d346b",
    "timeback-grade-legacy-21c4f99a0ea8",
    "target",
  ],
  [
    "4a7efa3ec322467d932cce25b65ad9cbb1d7fc25aed6e927e475f8962441b265",
    "timeback-grade-legacy-4a7efa3ec322",
    "target",
  ],
  [
    "4cb7442123d15e330e5ca8d06407e2df827f42717ad9c3f27ce44b4a78d89007",
    "timeback-grade-legacy-4cb7442123d1",
    "target",
  ],
  [
    "587feff3e71f55edabfe4992b601d866aa3978f2873792a29dc6d735a5f30a82",
    "timeback-grade-legacy-587feff3e71f",
    "target",
  ],
  [
    "5f0d059e010872ee301881d7d041a4e991196cdf89ea063ae754476cc3086b7c",
    "timeback-grade-legacy-5f0d059e0108",
    "target",
  ],
  [
    "6bcdc2f088b6104c0797808d8dea21eb61144160d108550e10b376eba48bb9fe",
    "timeback-grade-legacy-6bcdc2f088b6",
    "target",
  ],
  [
    "75fb1217554b68ed9f6ad31527077e4a713b64523e9621654289ef4b61e47e8b",
    "timeback-grade-legacy-75fb1217554b",
    "target",
  ],
  [
    "7995ebd9f5615b1f4e63b6cee20e33f660225754280f307e1e106d7202e13ace",
    "timeback-grade-legacy-7995ebd9f561",
    "target",
  ],
  [
    "c114ace37ab9380a27ef498f0b975de351c5c00be7d02c4c8dac5dfbd3f3001e",
    "timeback-grade-legacy-c114ace37ab9",
    "target",
  ],
  [
    "da093733b40cd306a545c9ab5f6434d7872f0f98a992fc3e50ad93e711a55bd8",
    "timeback-grade-legacy-da093733b40c",
    "target",
  ],
  [
    "f568b203c6f379a9b9c674be410d00d725a8996843f9e38653940f9167d382a9",
    "timeback-grade-legacy-f568b203c6f3",
    "target",
  ],
];

/**
 * Each outside grader's scale, by the name its demands carry: what its score is out of as its
 * contract states it (the census row's `scale`, GRADER-FAMILY's registry), 1 or 100. Every
 * instance of the family has its census row (`outside-graders.census.test.ts` holds both ways), so
 * an instance with none is a defect of this module, refused where it loads. Several instances may
 * share a generic name; they must share its scale, which the name keys.
 */
const scales: ReadonlyMap<string, 1 | 100> = (() => {
  const byName = new Map<string, 1 | 100>();
  const named: readonly (readonly [string, 1 | 100])[] = [
    ...instances.map(([digest, name]): readonly [string, 1 | 100] => {
      const row = censusOperators.find((each) => each.digest === digest);
      invariant(row !== undefined, `outside grader ${name} has a census row, so a scale`);

      return [name, row.scale];
    }),
    ...censusOperators
      .filter((row) => row.digest === undefined)
      .map((row): readonly [string, 1 | 100] => [row.class, row.scale]),
  ];
  for (const [name, scale] of named) {
    invariant(
      (byName.get(name) ?? scale) === scale,
      `outside graders named ${name} share one scale`,
    );
    byName.set(name, scale);
  }

  return byName;
})();

/**
 * What an outside grader's score is out of, as its contract states it: 1 or 100.
 *
 * @param operator - The grader's name, as its demand carries it (`Demand.operator`).
 * @returns Its scale; 1, the family's, for a name no grader carries.
 */
export const graderScale = (operator: string): 1 | 100 => scales.get(operator) ?? 1;

/**
 * A score as the item's rules read it: the grader's score held to [0, the grader's own scale] (its
 * contract's, {@link graderScale}), NaN as 0. A score within its grader's contract is unchanged; an
 * 85 from a grader out of 1 is 1, so no reply puts SCORE past what the item's rules scale it to.
 * Held, not rescaled: every rule TimeBack's items write on such a SCORE compares it with 1 or less
 * (`SCORE >= 1`, `SCORE > 0`), and a held score passes each exactly where the old service's raw one
 * did.
 *
 * @param score - The grader's score, as `Number` reads it.
 * @param scale - The grader's scale.
 * @returns The score the rules read.
 */
export const onScale = (score: number, scale: number): number =>
  Number.isNaN(score) ? 0 : Math.min(Math.max(score, 0), scale);

/**
 * The value an outside grader's operator takes: a score held to the grader's own scale
 * ({@link onScale}) as its demanded type has it, and where that is a record, its `SCORE` and, where
 * the grader wrote some text, its `FEEDBACK` and `feedback` that text, both names the live items
 * read. No verdict of the host's stands in for a text the grader did not write: the reply's
 * correctness is the item's alone (`timeBackSummary`).
 *
 * @param demand - The operator's demand.
 * @param score - The score, as `Number` reads the grader's.
 * @param feedback - The grader's own text, none where it wrote none (or wrote the empty text).
 * @returns The value.
 */
export const graderValue = (demand: Demand, score: number, feedback: string | undefined): Value => {
  const scored = single("float", onScale(score, graderScale(demand.operator)));
  if (demand.result.cardinality !== "record") {
    return scored;
  }

  const text = feedback === undefined ? undefined : textValue("string", feedback);
  const fields: RecordField[] = [{ name: "SCORE", value: scored }];
  if (text?.kind === "single") {
    fields.push({ name: "FEEDBACK", value: text }, { name: "feedback", value: text });
  }

  return recordOf(fields);
};

/**
 * Every outside grader's reply rule: a recorded score as the value {@link graderValue} gives it
 * and its feedback, never a decline. An outside grader never leaves an attempt unscored: a score
 * outside its scale is held to it, and one that is no number reads as 0, as the old service read
 * it. An outside grader replies a score alone, so a reply of another kind is no reply of its.
 *
 * @param demand - The operator's demand.
 * @param reply - The grader's recorded reply.
 * @returns The value its place takes.
 */
const graderReply: ReplyRule = (demand, reply) =>
  reply.kind === "score"
    ? { kind: "reply", value: graderValue(demand, reply.score, reply.feedback) }
    : { kind: "decline", reason: "kind" };

/**
 * An instance of the family: an outside grader keyed by the SHA-256 of its URL, under a generic
 * name, its answer of a type.
 *
 * @param digest - The SHA-256 of its `definition`'s UTF-8 bytes, in lowercase hex.
 * @param name - Its generic name, which every message and demand carries.
 * @param result - Its answer's type.
 * @returns Its entry.
 */
export const outsideGrader = (
  digest: string,
  name: string,
  result: RecordedResult,
): RecordedEntry =>
  recordedOperator({
    essay: { kind: "none" },
    handoff: false,
    key: { digest, kind: "sha256", name },
    operands: [],
    reply: graderReply,
    result,
    rubric: undefined,
    settle: () => asked,
  });

/**
 * The family's instances keyed by URL, in the order above.
 */
export const outsideGraders: readonly RecordedEntry[] = instances.map(([digest, name, result]) =>
  outsideGrader(digest, name, result),
);

/**
 * ExternalApiScore's class, which its items write beside its URL; the family above is keyed by the
 * URL, so only TimeBack's dated fallbacks read the class.
 */
export const externalApiScoreClass = "com.alpha-1edtech.ExternalApiScore";

/**
 * FRQGraderScore's class.
 */
export const frqGraderScoreClass = "com.alpha-1edtech.FRQGraderScore";

/**
 * AsyncScore's class.
 */
export const asyncScoreClass = "com.alpha-1edtech.AsyncScore";

/**
 * FRQGraderScore's entry: the free-response grader's score, a float, keyed by its class.
 */
export const frqGraderScoreOperator = recordedOperator({
  essay: { kind: "none" },
  handoff: false,
  key: { class: frqGraderScoreClass, kind: "class" },
  operands: [],
  reply: graderReply,
  result: floatScore,
  rubric: undefined,
  settle: () => asked,
});

/**
 * AsyncScore's entry: a hand-off of every attempt to the grader at its URL, keyed by its class.
 */
export const asyncScoreOperator = recordedOperator({
  essay: { kind: "none" },
  handoff: true,
  key: { class: asyncScoreClass, kind: "class" },
  operands: [],
  reply: graderReply,
  result: floatScore,
  rubric: undefined,
  settle: () => asked,
});
