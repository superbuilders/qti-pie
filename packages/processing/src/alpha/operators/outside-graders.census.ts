/**
 * The outside-grader operators TimeBack's question store holds: each distinct (`class`,
 * `definition`) of a `com.alpha-1edtech.*` grader in the store-wide census (STORE-DECLARE,
 * 2026-11-29; GRADER-FAMILY's registry/build.py), the definition as the SHA-256 of the attribute's
 * decoded value (an XML reader decodes `&amp;`), never the URL, which this public repository must
 * not hold; `items` is how many stored items write it. Regenerated from each new census;
 * `outside-graders.census.test.ts` holds the registry to it.
 *
 * @module
 */

/**
 * One census row.
 */
export interface CensusOperator {
  readonly class: string;
  readonly digest: string | undefined;
  readonly items: number;
}

/**
 * Every census row.
 */
export const censusOperators: readonly CensusOperator[] = [
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "0415afaac13d14d07dbcb9148ba74f3243f6bf6b0bee78aa5245e7712e68a4dc",
    items: 35,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "06e1d02604724801335c525d646cdd33dd64d8bbab9c4171b8e51eb72f803f4f",
    items: 7,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "0cf6ec346fe51d84b8e48c5c55cd6de75a3db7ccb1bf135d45180bd37b35f6a1",
    items: 9,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "11c9625e7d0c127acff9df6a37080956ca448cf4a1c0dd628a8abe49c8ad0244",
    items: 2,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "12d0340a6de38fa4f042025c3bb9f52640b1104059e865d1352a8996e6dbb11a",
    items: 24,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "14ff270088e11663b741b963cb63f92a08a6484635ec617f931f305a9d6a2364",
    items: 10,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "16419d2d2c5ee763566e2e0ef72ea7b2ddfdd4843482e529f7738ff2319ef8a0",
    items: 2755,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "174e41ffb125626cdcc5190556980bfb6d671e816c8610614d1491538e29da25",
    items: 1,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "182805eba83264a5ec1658797f712554a062d9ad72967723308dc0640d17265e",
    items: 4,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "1da16d6cf471fd38aedaaa45a65f2e3730f48d73a769004d05b7ceb07bd11832",
    items: 99,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "21c4f99a0ea8f9833746e5c5722d46f68876e4eeb05e0cfb023fefa1291d346b",
    items: 857,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "2386f856fc189e23caddc0a8ae44124a1b7af5e5a19540f9c61ef767f656d8c3",
    items: 1061,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "24a312418052bab42562d40160e15aa082868d37fc69eca80c90442a9b140cbd",
    items: 293,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "28a5045d19c1f46f7cc5ceaa50945296f9e924648b68afc7a63c94bc726fcb74",
    items: 6,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "2a1e2695578c401e4e1a3d51e70e4eebd51c9d05e44cf1b9615766155c92cfcd",
    items: 3,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "2a57773748bcbd7ad9834515ac992d27944c06fbc8bec54b78b65d29d18db7de",
    items: 2,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "2d6b23cfef8c7e0e3ea67563f9407f2ebfe129a1ef07fd1872f4ab76737e9f19",
    items: 13,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "2deedac34536c6116815a78285230d23f62f39f7d1df865cac8518cf2899230f",
    items: 1,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "2fe8091e2ab2568ead80e7bce25bf048cfc3ea35c78560fc456c69cec90bfc6f",
    items: 108,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "30d13df9e195b95e5e54bf1d2c0fb0e55bd2f043e7a7a5c09f61d2b23284669f",
    items: 2,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "31b2c830ecf66dd4d265591a64db12f330bb4491b60cb12afb7a2201f9882084",
    items: 443,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "3547fe3575e6ea2ea12008be8a7b244dd41d7dd6f3a6db164879fb7e805f4690",
    items: 11,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "3650bdc5324dcbfd65e5255bdb138a58a5e2fc9ce606797eea778d1795556d38",
    items: 635,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "3651fa94dc4354e73ec9767d3267476109edcfb37cbebcab8e778cb1228b7212",
    items: 87,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "38e598f136affea8918c2369f28e77fc1bb9137db20e1e365441adca3143b1e3",
    items: 56,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "3a904ef2eefa0344247bf59d7b165497b9e4dad02010dedd45c12ac8aaf20891",
    items: 1,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "3de32ec81f1b9f5f99e1d211d3446d2bc5611d447106e91a0428db189b99df56",
    items: 1,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "40078b3d434cf9a729b0bbb861055e218ab36644fb48a5139af66f79f30bbe34",
    items: 259,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "408238f3348e049cdff6b68ebddf5b5edbd4f7b0533ad23ec7d6ca6a7d7d5ef1",
    items: 414,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "4101f9e59eab9e10f471e48234d69054032d6a433033eb2a1ad8608a36439c18",
    items: 11,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "42cf7fe6e7a386da5ff0f08e19f9d4d2b7d4a06035fdbfced2eec8ba9e7bac08",
    items: 2,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "45ae3954998fcc3e30753af11a268806be04425c872c47be2697ae872341a227",
    items: 2,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "4a7efa3ec322467d932cce25b65ad9cbb1d7fc25aed6e927e475f8962441b265",
    items: 1186,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "4b68dab5d83411a6fb5ce4d657ee0d64ff985366623d4a72c741ccec2dc761c2",
    items: 1,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "4cb7442123d15e330e5ca8d06407e2df827f42717ad9c3f27ce44b4a78d89007",
    items: 123,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "4d639dd83c560b2047a5b7b1bea31ae805b1ea63e68e58b409b0f913bb4332ee",
    items: 4,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "4e66108ce95a4b84cf019d7b4a38d9b7d07c056098e89847ddc3871c9481272e",
    items: 2,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "503f299a4fb2a7a1f5b4620c3ebd8b522142b5ac17f0959a611aa9a4f9fdba9f",
    items: 2,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "587feff3e71f55edabfe4992b601d866aa3978f2873792a29dc6d735a5f30a82",
    items: 1187,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "5b82373d436faa16c8d9040a9f7d21bc7f7602e5be932b47c3a4d0aa1e92a896",
    items: 12,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "5c75d98d7df64e9d62062b1323b96f81fa1d4c2822282640846c54d52fed1c6d",
    items: 32_300,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "5f0d059e010872ee301881d7d041a4e991196cdf89ea063ae754476cc3086b7c",
    items: 236,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "6069b7311b589df89026fc97111873bf2257170a1602a854adf5ec4653adc293",
    items: 21,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "655c0eed2f8c22838200c186bd94e8c757d088e6497c1655e6bb87a5f736e0e8",
    items: 4,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "66534224522d2ae2e456caf9926e1bc2ef1dd2a94fbde845a2bc30145d1bbdfa",
    items: 2,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "6bcdc2f088b6104c0797808d8dea21eb61144160d108550e10b376eba48bb9fe",
    items: 4,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "6fbdccfa99a24984fccf270aecaffa27bfa208e8fcbae8eb1730ff640e4d6d51",
    items: 1246,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "74b0a1935c60d152a49fca40982e109f9b413bf9c423580341702b4f789479c5",
    items: 4,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "75fb1217554b68ed9f6ad31527077e4a713b64523e9621654289ef4b61e47e8b",
    items: 76,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "769da9f69e0a1870e2cc375da8f96c6f42d376d476a1fa8bbda8881c5872c648",
    items: 931,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "7995ebd9f5615b1f4e63b6cee20e33f660225754280f307e1e106d7202e13ace",
    items: 70_543,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "79a7cd13c320db4a5df097b94c5b288e48c3bfafa36b171f9b507945b08481fa",
    items: 2727,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "79e7af9cfba7ac178ef0a3400e90eb7e4aec0931ed57d5e05d22e5e9180c43d2",
    items: 1,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "7aade404dfa72370ee03970058ae13104001aa0afa57aa23675c85051fe1e0db",
    items: 507,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "7c976123139bcd20c9f880a7fab46c022bb8c7d7da53e5a58686f1b167dc6a7b",
    items: 27,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "7f5b195819760af0cba2565b7021bde324fa9df22143aa9d2d8d8829cfab4275",
    items: 1,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "8013d15625e0e765f4da4137300ffb06d4d3482849d12f701f1ec168eb8ee321",
    items: 739,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "8435bf53778e687e90ce34ab34f7e8c8135cc344078ffab64cb7d3098673cac8",
    items: 6,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "8463a6a1d7532397e3923d4813ebd9d78fd55eff1e9853745a359a827be987bc",
    items: 1,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "84b844920e586a23a5c18ee600e0790772cb9a79673a996e32cfb4251bb1b1c2",
    items: 342,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "87dc23d9c7480b88b6d1d171ee1760c4394dc0f34bc1cb0e806f33747bee2e2f",
    items: 2152,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "8809bf14334b626f752e713daf8520dafae7a8dcd99e7e35f26ecfbdfbab271c",
    items: 27,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "88c6f614f621be8afafcb7786dadf90b6b40d64ca5d723c468eecbb436ab5dd9",
    items: 2,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "8be637be1eb7a89f1255907e5bd96993eae2affc9cf1ce87487a3e619e1690c4",
    items: 2501,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "8c59e820a694eb3df87218532cb899c0bb17896f39d2d33c4ce53cf1e1a5f618",
    items: 18,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "92a32cd880c8bc7bde72ce62e5f80d92a13633c1aca198e7cc6eae9b71cc2025",
    items: 2,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "94fd67ab508cb93e38b74e7760728df2b588b3b988533a8721e625d7e6886dde",
    items: 215,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "96077b49ea85124575a7d810e27c167c2c004581c98999ad4d029aa5cead5982",
    items: 87,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "961a763a7d724a1e3e1e3e8eab96ec0f744a9beb8b3c85d80347fbea01f74848",
    items: 1,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "9aa073f999d01744e8582a955317bd4e1142e5a05ca880a669eff81a0b39e059",
    items: 3,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "9ae69e6dd78ee86aef0cfd4fa2d07cd23505492529021c7b8b8363852eb66ca9",
    items: 30,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "9bd6b0bd2aa4a1f4b6a1c8937fa8e08f268b7ba765e1dad3c91b4c7302b360b4",
    items: 6,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "9be73307dab4b25ded3e04bbbef753d25cc0bd03c15d31a288412d52199cb561",
    items: 13,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "a09510c9b86289289ee6b064a277ff173126ad57f71f03670864d791f8def606",
    items: 1,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "a0c761476f80590d5e37f542569fb33f8e05ac3af61b3fda1015b5dcfdf22cca",
    items: 1532,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "a8cbe98f26e5bc9eb641de15ec20b48ee8b37149a49e5e44ec7be3dba3089f96",
    items: 10,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "ad88719304c367b231b50cf2360997c22bfb6bc1a9dc7ea240543616650fad3e",
    items: 427,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "b4faeced1973ad44d0a763635042a78ec1a9d5fb1a2b151baaae592af8851cc0",
    items: 143,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "b53405af94b343e553cab8b365a525b2ea36b978dff0d244da9ccd0eab1b8adf",
    items: 6,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "b55f5c84ba5eab93fc81e77f21259e60fdea0acd40f9484fb79ee452a87d8864",
    items: 1,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "b5d55e53bdf915630115a9c9698a26a6eed9b0fe68125e0169fff2053782b0c7",
    items: 2,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "b6707b5bfc3eb2eaa5c9ee5f84df03f18be26f2ccff3f2df616149b5fbff2fae",
    items: 6,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "b876dce44ea0d7485bae08002febe8c34f2acb99f5d16256520c2a5fb059ac04",
    items: 1,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "bb8353ca2be5af447ea62b4f67f76233545b271f73699bab15075e08a327d61d",
    items: 20,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "bc9049c9b6c34a954ff904e44900b3df2de2dd75a301b73b4cedfa73e70b38c8",
    items: 938,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "be14d753bd71f511dc1ec45cc9793241d6481eb944c9e814c407698302253371",
    items: 2,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "c0d866bc708b1667841e035182f37e22bc489e70867479a820579b0549ff690e",
    items: 4,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "c114ace37ab9380a27ef498f0b975de351c5c00be7d02c4c8dac5dfbd3f3001e",
    items: 339,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "c16feb7711b77adea4bfac88699506f825bf6f4e2f7f13e775b252d0a40812b5",
    items: 2170,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "c35bdf539da0f3769848d49de09d0fb6d42eaeed6c8ce51bd5e2ae2fb433cdc8",
    items: 1,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "c44a9ab319150190daa681b19850118cc4b6f5d2a55c10dd498f222799e56ef2",
    items: 115,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "c45644145307909a01c452d6c3011fd3648fc71f59266d89e4648d1e6dcef702",
    items: 1,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "c9274409b27e809099364ff8abfddb5d23edbf40d03d36cb6cd9e92f655fc641",
    items: 1,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "ccfdb781ce53aace78f226fc1835c85d0908b39435563997d5af72e8b18cfe6b",
    items: 28,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "ce0e16444422d73f59f9826b04eee925a2d09db884893a777f8f5a12d9749f16",
    items: 14,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "d11f1abdd536485942239ad2c14bb9b3d5d3dd42acfaaf7b692f4f69e937a487",
    items: 17,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "d8e5a5c75c5e1174642491ca6c6e6de36a53ed4bb70bdd2ba4ea307193b4d8e0",
    items: 1,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "da093733b40cd306a545c9ab5f6434d7872f0f98a992fc3e50ad93e711a55bd8",
    items: 98,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "e0096b76721a18ce8bbc120b992ddd70054af7b3ba01990be6ae54cbf3045826",
    items: 3,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "e05e746c4cb9e967830b3bf1bfaf9592cc74600127854b3ce9d0fd1dab3e7cb4",
    items: 10_723,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "e0b50cf9ec9781b821dcba4ede7a0b8e21d3776dd39c65b3c28bce7f334855fc",
    items: 23,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "e2d8e06e1ce85236e3086ee8adf1f3d271a7a06cc4b69b82d6574bda987f8d2f",
    items: 220,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "e31e11a1a615d846107ae2c8e50940899e02918998f844c5a53ca93d4fe42ac3",
    items: 3,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "e49c8fd1ee052f31f885a9ae896b807a9f9338f071138cc6ea57c49c57f4d12f",
    items: 98,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "e514a380d4938ef1b0ab7a16ec702a82c68fa92458af4d24e508d7bc3291170e",
    items: 418,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "e82845d018d69fbc3c3d9e3d9fb457431ec3e2797c5183d4d4c3522cdc4da0d6",
    items: 337,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "ea975bebf43fee0c82b5e74e99c739e553e57b7e014d37e0ef867a3b4c74ed4c",
    items: 1,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "ee6badac2e6fdee197ad2304a5e472ed84768ca3f0ee0f5ad0e7b2446237fbbf",
    items: 1,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "f568b203c6f379a9b9c674be410d00d725a8996843f9e38653940f9167d382a9",
    items: 15_427,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "fa1a842246d045b89ad53406adb4e4a16c924bac8f174b5fb7ec6bdaf448e337",
    items: 26,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "fbfda99c0226bc8f9059d68cee140959d3c5b1cf432921e2ecf1b87e3dfb5709",
    items: 182,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "fc009bbe727527c3230614b294691bb0f9c4ea8595d95144c945f20a3ffb6ae7",
    items: 703,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "fdb460fdca3fa4468b3d6dff3960ef5d473e124dfc95185dd55732f1c8e19ae9",
    items: 226,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "fea61114558f090fb4ffa38968c00a19ede85674e6bc802f9d767d9dd5755ede",
    items: 13,
  },
  {
    class: "com.alpha-1edtech.ExternalApiScore",
    digest: "fed0332a1bd604d23be0a0acdf353a10a6cd26d0e154b8dd9007630a7daf7b43",
    items: 15,
  },
  { class: "com.alpha-1edtech.FRQGraderScore", digest: undefined, items: 41 },
];
