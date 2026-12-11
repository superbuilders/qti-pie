CREATE SCHEMA "qti";

CREATE SCHEMA "qti_traits";

CREATE SCHEMA "timeback";

CREATE SCHEMA "timeback_stored";

CREATE FUNCTION "qti"."__constant_623ogtd5je"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'0080004000'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__constant_623ogtd5je"() FROM PUBLIC;

-- closed cells: 2 rows in 6 cells, content 9a44fce5b9f26582e79476da4fb870e9dfa5bad3bc1de200734f33dd1b19297d
CREATE FUNCTION "qti"."__constant_i5lxnnqky7"() RETURNS bigint[] LANGUAGE sql IMMUTABLE PARALLEL SAFE RETURN '{-1,0,1,3,4}'::bigint[];

REVOKE ALL ON FUNCTION "qti"."__constant_i5lxnnqky7"() FROM PUBLIC;

-- closed cells: 2 rows in 6 cells, content c01b4e0967c93d588912728928cf569133bc5a102a5faea050b039669177abd4
CREATE FUNCTION "qti"."__constant_r7o7uui5qg"() RETURNS bigint[] LANGUAGE sql IMMUTABLE PARALLEL SAFE RETURN '{-1,0,1,4,5}'::bigint[];

REVOKE ALL ON FUNCTION "qti"."__constant_r7o7uui5qg"() FROM PUBLIC;

CREATE FUNCTION "qti"."__text_digest_t4dd2q37je"("text" "pg_catalog"."text") RETURNS "pg_catalog"."bytea"
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
RETURN "pg_catalog"."sha256"("pg_catalog"."convert_to"($1::"pg_catalog"."text", 'UTF8'::"pg_catalog"."text"));

REVOKE ALL ON FUNCTION "qti"."__text_digest_t4dd2q37je"("pg_catalog"."text") FROM PUBLIC;

CREATE FUNCTION "qti"."__adaptive_ref_role_names_pu7hhcukfx"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"settings","usagedata","metadata"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__adaptive_ref_role_names_pu7hhcukfx"() FROM PUBLIC;

CREATE FUNCTION "qti"."__base_type_names_ok3nu5nck4"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"boolean","integer","float","string","identifier","uri","duration","point","pair","directedPair","file"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__base_type_names_ok3nu5nck4"() FROM PUBLIC;

CREATE FUNCTION "qti"."__cardinality_names_kqiairsoqa"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"single","multiple","ordered","record"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__cardinality_names_kqiairsoqa"() FROM PUBLIC;

CREATE FUNCTION "qti"."__change_source_names_6jvri2ycko"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"store","timeback"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__change_source_names_6jvri2ycko"() FROM PUBLIC;

CREATE FUNCTION "qti"."__choice_set_names_vh62gyjx3v"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"first","only","second"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__choice_set_names_vh62gyjx3v"() FROM PUBLIC;

CREATE FUNCTION "qti"."__declaration_kind_names_yiwglzlg2d"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"context","response","template","outcome"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__declaration_kind_names_yiwglzlg2d"() FROM PUBLIC;

CREATE FUNCTION "qti"."__document_root_names_jdb4rqp27x"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"item","stimulus","test"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__document_root_names_jdb4rqp27x"() FROM PUBLIC;

CREATE FUNCTION "qti"."__expression_language_names_zioejx5qtj"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"response","outcome","template"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__expression_language_names_zioejx5qtj"() FROM PUBLIC;

CREATE FUNCTION "qti"."__external_scored_names_xhglxmveve"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"externalMachine","human"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__external_scored_names_xhglxmveve"() FROM PUBLIC;

CREATE FUNCTION "qti"."__extractor_version_names_pnqcma3e4l"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"t1"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__extractor_version_names_pnqcma3e4l"() FROM PUBLIC;

CREATE FUNCTION "qti"."__interaction_kind_names_biernh5uq4"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"qti-associate-interaction","qti-choice-interaction","qti-custom-interaction","qti-drawing-interaction","qti-end-attempt-interaction","qti-extended-text-interaction","qti-gap-match-interaction","qti-graphic-associate-interaction","qti-graphic-gap-match-interaction","qti-graphic-order-interaction","qti-hotspot-interaction","qti-hottext-interaction","qti-inline-choice-interaction","qti-match-interaction","qti-media-interaction","qti-order-interaction","qti-portable-custom-interaction","qti-position-object-interaction","qti-select-point-interaction","qti-slider-interaction","qti-text-entry-interaction","qti-upload-interaction"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__interaction_kind_names_biernh5uq4"() FROM PUBLIC;

CREATE FUNCTION "qti"."__item_trait_kind_names_yhb2a6fqe3"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"adaptive","autoplay","fileDeclaration","partialCredit","templateProcessing","unscored","upload"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__item_trait_kind_names_yhb2a6fqe3"() FROM PUBLIC;

CREATE FUNCTION "qti"."__media_type_names_xu2kyebfvv"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"application/pdf","audio/mp4","audio/mpeg","audio/ogg","audio/wav","audio/webm","image/gif","image/jpeg","image/png","image/svg+xml","image/webp","text/javascript","text/vtt","video/mp4","video/webm","withheld"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__media_type_names_xu2kyebfvv"() FROM PUBLIC;

CREATE FUNCTION "qti"."__navigation_mode_names_uhf5rddglr"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"linear","nonlinear"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__navigation_mode_names_uhf5rddglr"() FROM PUBLIC;

CREATE FUNCTION "qti"."__operand_kind_names_dn47h3wmpl"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"baseValue","null","multiple","ordered","default","variable","other"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__operand_kind_names_dn47h3wmpl"() FROM PUBLIC;

CREATE FUNCTION "qti"."__reference_attribute_names_hv7jsu36dr"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"href"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__reference_attribute_names_hv7jsu36dr"() FROM PUBLIC;

CREATE FUNCTION "qti"."__reference_kind_names_yak4namoam"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"itemRef","stimulusRef"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__reference_kind_names_yak4namoam"() FROM PUBLIC;

CREATE FUNCTION "qti"."__reference_scope_names_dzxv6v5p64"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"document","entry","external"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__reference_scope_names_dzxv6v5p64"() FROM PUBLIC;

CREATE FUNCTION "qti"."__repair_id_names_xprrfmvj5a"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"algebraic-equivalence-operands","body-close","case-sensitive-explicit","condition-and","dup-choice-within","empty-default","entities","fractional-point","full-marks","ggm-image","grader-points","identifiers","integer-lexical","later-response-if","map-no-mapping","match-container-member","match-value-list","math-equal","max-associations","member-single-container","multi-correct-outside","multi-correct-single","null-not-correct","numeric-match-literal","outside-grader-mastery","outside-grader-null-score","outside-grader-operands","outside-grader-record-field","outside-grader-unread-default","part-read","qti2-attribute-names","rp-declare","rp-placement","score-decl","score-from-verdict","single-into-container-outcome","string-numeric","template-url","text-entry-single","unreadable-number-literal","value-literal"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__repair_id_names_xprrfmvj5a"() FROM PUBLIC;

CREATE FUNCTION "qti"."__rubric_view_names_dyj7dabngc"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"author","candidate","proctor","scorer","testConstructor","tutor"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__rubric_view_names_dyj7dabngc"() FROM PUBLIC;

CREATE FUNCTION "qti"."__scope_kind_names_bcrdohbnnq"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"item","test","part","section","member"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__scope_kind_names_bcrdohbnnq"() FROM PUBLIC;

CREATE FUNCTION "qti"."__session_setting_names_xrazri4wsi"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"allow-comment","allow-review","allow-skipping","show-feedback","show-solution","validate-responses"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__session_setting_names_xrazri4wsi"() FROM PUBLIC;

CREATE FUNCTION "qti"."__slot_encoding_names_5x6shvuoao"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"jsonString","jsonXmlAttribute","xmlAttribute"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__slot_encoding_names_5x6shvuoao"() FROM PUBLIC;

CREATE FUNCTION "qti"."__slot_fill_names_tzu2afa5sb"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"media","reference"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__slot_fill_names_tzu2afa5sb"() FROM PUBLIC;

CREATE FUNCTION "qti"."__standing_names_dagtrpd4d3"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"live","withdrawn"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__standing_names_dagtrpd4d3"() FROM PUBLIC;

CREATE FUNCTION "qti"."__submission_mode_names_ihmg3iyv22"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"individual","simultaneous"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__submission_mode_names_ihmg3iyv22"() FROM PUBLIC;

CREATE FUNCTION "qti"."__undelivered_rule_names_bany6vjikt"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"test-adaptive-nonlinear","test-adaptive-refused","test-adaptive-simultaneous","test-allow-comment","test-both-root-and-part-time-limits","test-disallow-skipping","test-item-ref-control-outside-individual","test-item-ref-unresolved","test-max-attempts-value","test-max-time-bound","test-min-exceeds-max-time","test-min-time-bound","test-multipart-root-time-limits","test-ordering-extension","test-printed-variable","test-section-include","test-section-ref","test-section-rubric","test-selection-with-replacement","test-shuffle-fixed-item-ref","test-shuffle-nested-section","test-time-limits-scope","test-undelivered-element","test-unlimited-attempts-outside-individual","test-validate-responses-outside-individual"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__undelivered_rule_names_bany6vjikt"() FROM PUBLIC;

CREATE FUNCTION "qti"."__value_base_names_5tawyqpwn3"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"boolean","integer","float","string","identifier","uri","duration","point","pair","directedPair","file","unknown","any"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__value_base_names_5tawyqpwn3"() FROM PUBLIC;

CREATE FUNCTION "qti"."__value_cardinality_names_3fmd3gwck2"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"single","multiple","ordered","record","unknown","any"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__value_cardinality_names_3fmd3gwck2"() FROM PUBLIC;

CREATE FUNCTION "qti"."__version_content_names_fa7d4ant3t"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"kept","lost"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__version_content_names_fa7d4ant3t"() FROM PUBLIC;

CREATE FUNCTION "qti"."__adaptive_ref_role_live_s553yz2spr"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'E0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__adaptive_ref_role_live_s553yz2spr"() FROM PUBLIC;

CREATE FUNCTION "qti"."__base_type_live_y3pmvhj7zb"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FFE0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__base_type_live_y3pmvhj7zb"() FROM PUBLIC;

CREATE FUNCTION "qti"."__cardinality_live_qwvqhyiu3t"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'F0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__cardinality_live_qwvqhyiu3t"() FROM PUBLIC;

CREATE FUNCTION "qti"."__change_source_live_veygudovff"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__change_source_live_veygudovff"() FROM PUBLIC;

CREATE FUNCTION "qti"."__choice_set_live_2ile3rojqi"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'E0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__choice_set_live_2ile3rojqi"() FROM PUBLIC;

CREATE FUNCTION "qti"."__declaration_kind_live_uyajfwbwph"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'F0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__declaration_kind_live_uyajfwbwph"() FROM PUBLIC;

CREATE FUNCTION "qti"."__document_root_live_jlmhihohb4"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'E0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__document_root_live_jlmhihohb4"() FROM PUBLIC;

CREATE FUNCTION "qti"."__expression_language_live_cgevljnuwm"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'E0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__expression_language_live_cgevljnuwm"() FROM PUBLIC;

CREATE FUNCTION "qti"."__external_scored_live_hkdona6cae"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__external_scored_live_hkdona6cae"() FROM PUBLIC;

CREATE FUNCTION "qti"."__extractor_version_live_ibituntozj"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'80'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__extractor_version_live_ibituntozj"() FROM PUBLIC;

CREATE FUNCTION "qti"."__interaction_kind_live_fjvhygyip3"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FFFFFC'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__interaction_kind_live_fjvhygyip3"() FROM PUBLIC;

CREATE FUNCTION "qti"."__item_trait_kind_live_37qqae5kgi"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FE'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__item_trait_kind_live_37qqae5kgi"() FROM PUBLIC;

CREATE FUNCTION "qti"."__media_type_live_e23aircilw"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FFFF'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__media_type_live_e23aircilw"() FROM PUBLIC;

CREATE FUNCTION "qti"."__navigation_mode_live_6xkdepk5cz"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__navigation_mode_live_6xkdepk5cz"() FROM PUBLIC;

CREATE FUNCTION "qti"."__operand_kind_live_ofyxr6g3yt"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FE'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__operand_kind_live_ofyxr6g3yt"() FROM PUBLIC;

CREATE FUNCTION "qti"."__reference_attribute_live_fsy4vanfyf"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'80'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__reference_attribute_live_fsy4vanfyf"() FROM PUBLIC;

CREATE FUNCTION "qti"."__reference_kind_live_riz4pvnlgm"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__reference_kind_live_riz4pvnlgm"() FROM PUBLIC;

CREATE FUNCTION "qti"."__reference_scope_live_no5dokh3vj"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'E0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__reference_scope_live_no5dokh3vj"() FROM PUBLIC;

CREATE FUNCTION "qti"."__repair_id_live_xugqm7ew5g"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FFFFFFFFFF80'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__repair_id_live_xugqm7ew5g"() FROM PUBLIC;

CREATE FUNCTION "qti"."__rubric_view_live_nekyz6to46"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FC'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__rubric_view_live_nekyz6to46"() FROM PUBLIC;

CREATE FUNCTION "qti"."__scope_kind_live_mil5cxoaxt"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'F8'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__scope_kind_live_mil5cxoaxt"() FROM PUBLIC;

CREATE FUNCTION "qti"."__session_setting_live_plcdv3jfbv"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FC'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__session_setting_live_plcdv3jfbv"() FROM PUBLIC;

CREATE FUNCTION "qti"."__slot_encoding_live_qlmdv7lilx"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'E0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__slot_encoding_live_qlmdv7lilx"() FROM PUBLIC;

CREATE FUNCTION "qti"."__slot_fill_live_mzkm63ywor"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__slot_fill_live_mzkm63ywor"() FROM PUBLIC;

CREATE FUNCTION "qti"."__standing_live_6k5alp45wn"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__standing_live_6k5alp45wn"() FROM PUBLIC;

CREATE FUNCTION "qti"."__submission_mode_live_zjnwusihdh"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__submission_mode_live_zjnwusihdh"() FROM PUBLIC;

CREATE FUNCTION "qti"."__undelivered_rule_live_7mqzpctou7"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FFFFFF80'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__undelivered_rule_live_7mqzpctou7"() FROM PUBLIC;

CREATE FUNCTION "qti"."__value_base_live_pesuextzp2"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FFF8'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__value_base_live_pesuextzp2"() FROM PUBLIC;

CREATE FUNCTION "qti"."__value_cardinality_live_ibheqfa3cu"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FC'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__value_cardinality_live_ibheqfa3cu"() FROM PUBLIC;

CREATE FUNCTION "qti"."__version_content_live_6udry6z5l6"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__version_content_live_6udry6z5l6"() FROM PUBLIC;

CREATE DOMAIN "qti"."__sha256" AS "pg_catalog"."bytea" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) = 32) IS TRUE);

CREATE DOMAIN "qti"."__ledger_file_name" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 255) IS TRUE);

CREATE TABLE "qti"."__ledger" (
  "folder" "qti"."__ledger_file_name" NOT NULL,
  "source" "qti"."__sha256" NOT NULL,
  "target" "qti"."__sha256" NOT NULL,
  "files" integer NOT NULL,
  "meta" "qti"."__sha256" NOT NULL,
  "started" integer NOT NULL,
  CONSTRAINT "__ledger_pk" PRIMARY KEY ("folder"),
  CONSTRAINT "__ledger_files_check" CHECK (("files" >= 0) IS TRUE),
  CONSTRAINT "__ledger_started_check" CHECK (("started" >= 0) IS TRUE)
);

REVOKE ALL ON TABLE "qti"."__ledger" FROM PUBLIC;

CREATE TABLE "qti"."__ledger_files" (
  "folder" "qti"."__ledger_file_name" NOT NULL,
  "ordinal" integer NOT NULL,
  "file" "qti"."__ledger_file_name" NOT NULL,
  "digest" "qti"."__sha256" NOT NULL,
  CONSTRAINT "__ledger_files_pk" PRIMARY KEY ("folder", "ordinal"),
  CONSTRAINT "__ledger_files_ordinal_check" CHECK (("ordinal" >= 1) IS TRUE)
);

ALTER TABLE "qti"."__ledger_files" ADD CONSTRAINT "__ledger_files_folder_fk" FOREIGN KEY ("folder") REFERENCES "qti"."__ledger" ("folder") MATCH SIMPLE;

REVOKE ALL ON TABLE "qti"."__ledger_files" FROM PUBLIC;

CREATE TABLE "qti"."__ledger_head" (
  "head" boolean NOT NULL,
  "folder" "qti"."__ledger_file_name" NOT NULL,
  "target" "qti"."__sha256" NOT NULL,
  "complete" boolean NOT NULL,
  CONSTRAINT "__ledger_head_pk" PRIMARY KEY ("head"),
  CONSTRAINT "__ledger_head_row_check" CHECK (("head") IS TRUE)
);

ALTER TABLE "qti"."__ledger_head" ADD CONSTRAINT "__ledger_head_folder_fk" FOREIGN KEY ("folder") REFERENCES "qti"."__ledger" ("folder") MATCH SIMPLE;

REVOKE ALL ON TABLE "qti"."__ledger_head" FROM PUBLIC;

CREATE TABLE "qti"."__drift_proofs" (
  "object" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" NOT NULL,
  "ddl" "qti"."__sha256" NOT NULL,
  "description" "qti"."__sha256" NOT NULL,
  CONSTRAINT "__drift_proofs_pk" PRIMARY KEY ("object")
);

REVOKE ALL ON TABLE "qti"."__drift_proofs" FROM PUBLIC;

CREATE DOMAIN "qti"."adaptive_ref_role" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__adaptive_ref_role_live_s553yz2spr"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."base_type" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 16 THEN "pg_catalog"."get_bit"("qti"."__base_type_live_y3pmvhj7zb"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."cardinality" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__cardinality_live_qwvqhyiu3t"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."declaration_kind" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__declaration_kind_live_uyajfwbwph"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."document_root" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__document_root_live_jlmhihohb4"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."expression_language" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__expression_language_live_cgevljnuwm"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."external_scored" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__external_scored_live_hkdona6cae"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."extractor_version" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__extractor_version_live_ibituntozj"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."interaction_kind" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 24 THEN "pg_catalog"."get_bit"("qti"."__interaction_kind_live_fjvhygyip3"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."item_trait_kind" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__item_trait_kind_live_37qqae5kgi"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."media_type" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 16 THEN "pg_catalog"."get_bit"("qti"."__media_type_live_e23aircilw"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."navigation_mode" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__navigation_mode_live_6xkdepk5cz"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."operand_kind" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__operand_kind_live_ofyxr6g3yt"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."reference_attribute" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__reference_attribute_live_fsy4vanfyf"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."reference_kind" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__reference_kind_live_riz4pvnlgm"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE FUNCTION "qti"."__row_qmjnjzfxhg"("p1" "qti"."reference_kind", "p2" "qti"."document_root") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN "pg_catalog"."width_bucket"($1::"qti"."reference_kind" * 3::bigint + $2::"qti"."document_root", "qti"."__constant_r7o7uui5qg"()) % 2 = 0;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_qmjnjzfxhg"("qti"."reference_kind", "qti"."document_root") FROM PUBLIC;

CREATE DOMAIN "qti"."reference_scope" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__reference_scope_live_no5dokh3vj"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."rubric_view" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__rubric_view_live_nekyz6to46"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."scope_kind" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__scope_kind_live_mil5cxoaxt"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."session_setting" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__session_setting_live_plcdv3jfbv"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."submission_mode" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__submission_mode_live_zjnwusihdh"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."undelivered_rule" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 32 THEN "pg_catalog"."get_bit"("qti"."__undelivered_rule_live_7mqzpctou7"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."value_base" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 16 THEN "pg_catalog"."get_bit"("qti"."__value_base_live_pesuextzp2"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."value_cardinality" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__value_cardinality_live_ibheqfa3cu"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "qti"."__domain_4rhue24ldm" AS bigint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (VALUE >= 0::bigint) IS TRUE);

CREATE DOMAIN "qti"."__domain_n5ybp26a7w" AS bigint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (VALUE BETWEEN 0::bigint AND 253402300799999999::bigint) IS TRUE);

CREATE DOMAIN "qti"."__text_tyirqatj7j" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 128 AND VALUE ~ '\A[\u0009\u000A\u000D -\uFFFD\U00010000-\U0010FFFF]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__text_r56z55hzo2" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 255 AND VALUE ~ '\A[\u0009\u000A\u000D -\uFFFD\U00010000-\U0010FFFF]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__text_75isarcvl6" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 2048 AND VALUE ~ '\A[ -\~\u0080-\U0010FFFF]+\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__text_m67ef6lq5w" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 503 AND VALUE ~ '\A[\u0009\u000A\u000D -\uFFFD\U00010000-\U0010FFFF]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__param_name_7e7yfys22u" AS "qti"."__text_m67ef6lq5w";

CREATE DOMAIN "qti"."__text_bjfxs3mdq2" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 16777216) IS TRUE);

CREATE FUNCTION "qti"."__row_3nx2vz4m77"("p1" "qti"."__text_bjfxs3mdq2") RETURNS "qti"."__domain_4rhue24ldm"
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN (("pg_catalog"."char_length"($1::"qti"."__text_bjfxs3mdq2") + "pg_catalog"."regexp_count"($1::"qti"."__text_bjfxs3mdq2", '[\U00010000-\U0010FFFF]'::"pg_catalog"."text"))::bigint)::"qti"."__domain_4rhue24ldm";
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_3nx2vz4m77"("qti"."__text_bjfxs3mdq2") FROM PUBLIC;

CREATE DOMAIN "qti"."__text_lnwt7qfxxr" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 512 AND VALUE ~ '\A[ -\~\u0080-\U0010FFFF]+\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__param_edits_identifier_cpb4paegsa" AS "qti"."__text_lnwt7qfxxr";

CREATE DOMAIN "qti"."__param_keys_identifier_7uk6zancbx" AS "qti"."__text_lnwt7qfxxr";

CREATE DOMAIN "qti"."__param_identifier_dthpwtwmrz" AS "qti"."__text_lnwt7qfxxr";

CREATE DOMAIN "qti"."__text_r4xjke3ypi" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 512 AND VALUE ~ '\A[\u0009\u000A\u000D -\uFFFD\U00010000-\U0010FFFF]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__text_my2el2mew7" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 1024) IS TRUE);

CREATE DOMAIN "qti"."__param_path_4s4jbldsvw" AS "qti"."__text_my2el2mew7";

CREATE DOMAIN "qti"."__text_viybvx6n34" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 790 AND VALUE ~ '\A(?:[\u0001-\-0-\@\[\]-\`\{-\U0010FFFF][\u0001-\.0-\[\]-\U0010FFFF]*|\.[\u0001-\-0-\[\]-\U0010FFFF][\u0001-\.0-\[\]-\U0010FFFF]*|\.\.[\u0001-\.0-\[\]-\U0010FFFF]+|[A-Za-z](?:[\u0001-\.0-9\;-\[\]-\U0010FFFF][\u0001-\.0-\[\]-\U0010FFFF]*)?)(?:\/(?:[\u0001-\-0-\[\]-\U0010FFFF][\u0001-\.0-\[\]-\U0010FFFF]*|\.[\u0001-\-0-\[\]-\U0010FFFF][\u0001-\.0-\[\]-\U0010FFFF]*|\.\.[\u0001-\.0-\[\]-\U0010FFFF]+))*\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__text_7jjymam5jm" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (VALUE ~ '\Ap[0-9a-z]{7}\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__text_wbzfh3hlph" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 2048 AND VALUE ~ '\A[\u0009\u000A\u000D -\uFFFD\U00010000-\U0010FFFF]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__text_lrmd2myv2u" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 255) IS TRUE);

CREATE DOMAIN "qti"."__text_3shm2emosd" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 1048576 AND VALUE ~ '\A[\"\-0-9\[fnt\{][ -\U0010FFFF]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__text_223td4tbse" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 255 AND VALUE ~ '\A[A-Z\_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\U00010000-\U000EFFFF][\-\.0-9A-Z\_a-z\u00B7\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u037D\u037F-\u1FFF\u200C\u200D\u203F\u2040\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\U00010000-\U000EFFFF]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__param_packages_package_7wuhnwttlx" AS "qti"."__text_223td4tbse";

CREATE DOMAIN "qti"."__text_rxh6ocower" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 255 AND VALUE ~ '\A[ -\~\u0080-\U0010FFFF]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__text_jxk56jn7en" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (VALUE ~ '\A[\u0009\u000A\u000D -\uFFFD\U00010000-\U0010FFFF]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__text_mcueyxbyk2" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 256 AND VALUE ~ '\A[\!-\~]+\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__text_rq2ysxttxs" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 268435454) IS TRUE);

CREATE FUNCTION "qti"."__row_qo6vj7prpr"("p1" "qti"."__text_rq2ysxttxs") RETURNS "qti"."__domain_4rhue24ldm"
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN (("pg_catalog"."char_length"($1::"qti"."__text_rq2ysxttxs") + "pg_catalog"."regexp_count"($1::"qti"."__text_rq2ysxttxs", '[\U00010000-\U0010FFFF]'::"pg_catalog"."text"))::bigint)::"qti"."__domain_4rhue24ldm";
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_qo6vj7prpr"("qti"."__text_rq2ysxttxs") FROM PUBLIC;

CREATE DOMAIN "qti"."__param_value_62vtoenbmj" AS "qti"."__text_rq2ysxttxs";

CREATE DOMAIN "timeback_stored"."change_source" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__change_source_live_veygudovff"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."choice_set" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__choice_set_live_2ile3rojqi"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."repair_id" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 48 THEN "pg_catalog"."get_bit"("qti"."__repair_id_live_xugqm7ew5g"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."slot_encoding" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__slot_encoding_live_qlmdv7lilx"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."slot_fill" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__slot_fill_live_mzkm63ywor"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."standing" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__standing_live_6k5alp45wn"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."version_content" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__version_content_live_6udry6z5l6"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE TYPE "qti"."__delta_news_body_slot_22e7xcfj55" AS ("after" bigint, "body_digest" "pg_catalog"."bytea", "encoding" smallint, "from" bigint, "place" bigint, "slots" bigint, "target" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "to" bigint, "units" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_body_slot_22e7xcfj55" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" AS ("package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" FROM PUBLIC;

CREATE TYPE "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" AS ("package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8");

REVOKE ALL ON TYPE "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_choice_rename_zov5gjf4ig" AS ("forward" boolean, "fresh" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "number" bigint, "old" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "response" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "set" smallint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_choice_rename_zov5gjf4ig" FROM PUBLIC;

CREATE TYPE "qti"."__delta_olds_current_change_kt4ev7xzw3" AS ("at" bigint, "created_at" bigint, "has_metadata" boolean, "has_owner" boolean, "has_tools" boolean, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "metadata_seq" bigint, "owner_seq" bigint, "revision" bigint, "seq" bigint, "standing" smallint, "tools_seq" bigint, "updated_at" bigint, "version" bigint);

REVOKE ALL ON TYPE "qti"."__delta_olds_current_change_kt4ev7xzw3" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_custom_operator_call_zvlfa5xbfk" AS ("class_name" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "element_children" bigint, "has_open_attribute" boolean, "language" smallint, "package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_custom_operator_call_zvlfa5xbfk" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_declaration_name_invtnjqemm" AS ("cardinality" smallint, "declaration_kind" smallint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_declaration_name_invtnjqemm" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_document_42lob7emwg" AS ("digest" "pg_catalog"."bytea", "extractor" smallint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "root" smallint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_document_42lob7emwg" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_document_change_guvgj65sng" AS ("at" bigint, "created_at" bigint, "floor" bigint, "has_metadata" boolean, "has_owner" boolean, "has_tools" boolean, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "metadata_seq" bigint, "owner_seq" bigint, "prior" bigint, "revision" bigint, "seq" bigint, "source" smallint, "standing" smallint, "tools_seq" bigint, "updated_at" bigint, "version" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_document_change_guvgj65sng" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_document_key_a5kisvjlci" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "name" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_document_key_a5kisvjlci" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_document_metadata_vbhef7z33i" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "seq" bigint, "strings" bigint, "value" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_document_metadata_vbhef7z33i" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_document_owner_5yumfehemg" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "owner" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "seq" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_document_owner_5yumfehemg" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_document_reference_yss2pxebe5" AS ("kind" smallint, "name" smallint, "package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "scope" smallint, "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_document_reference_yss2pxebe5" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_document_version_mofiatodhy" AS ("content" smallint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "number" bigint, "prior" bigint, "seq" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_document_version_mofiatodhy" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_interaction_bp63u7ovwb" AS ("declaration_kind" smallint, "kind" smallint, "package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "response_identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_interaction_bp63u7ovwb" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_item_mode_r3z7qfiml6" AS ("adaptive" boolean, "has_autoplay" boolean, "has_partial_credit" boolean, "has_template_processing" boolean, "package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "root" smallint, "time_dependent" boolean, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_item_mode_r3z7qfiml6" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_item_ref_trait_6tkjuswqfh" AS ("package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "trait" smallint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_item_ref_trait_6tkjuswqfh" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_item_ref_trait_item_wrht6dvezr" AS ("document" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "item_package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "trait" smallint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_item_ref_trait_item_wrht6dvezr" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_item_trait_56g4xjo4b4" AS ("package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "trait" smallint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_item_trait_56g4xjo4b4" FROM PUBLIC;

CREATE TYPE "qti"."__delta_olds_item_trait_2i3rkyitnn" AS ("package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "trait" smallint);

REVOKE ALL ON TYPE "qti"."__delta_olds_item_trait_2i3rkyitnn" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_json_slot_qypp3dgskn" AS ("after" bigint, "encoding" smallint, "extractor" smallint, "fill" smallint, "from" bigint, "place" bigint, "slots" bigint, "to" bigint, "units" bigint, "xml" "pg_catalog"."bytea", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_json_slot_qypp3dgskn" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_json_slot_media_vfxhc3wwp3" AS ("extractor" smallint, "fill" smallint, "place" bigint, "target" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "xml" "pg_catalog"."bytea", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_json_slot_media_vfxhc3wwp3" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_json_slot_reference_4enpsjdjzs" AS ("extractor" smallint, "fill" smallint, "name" smallint, "place" bigint, "start" bigint, "xml" "pg_catalog"."bytea", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_json_slot_reference_4enpsjdjzs" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_package_bundle_iymkkn5qgb" AS ("bundle" "pg_catalog"."bytea", "package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_package_bundle_iymkkn5qgb" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_reference_target_tslpsk3og5" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "name" smallint, "package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "ref_kind" smallint, "scope" smallint, "served" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_reference_target_tslpsk3og5" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_test_member_eiedodkalk" AS ("document" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "item" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "item_package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "k" bigint, "kind" smallint, "name" smallint, "package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "part" bigint, "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "root" smallint, "scope_kind" smallint, "section" bigint, "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_test_member_eiedodkalk" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_test_tools_kxyy5733gv" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "seq" bigint, "tools" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_test_tools_kxyy5733gv" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x" AS ("base_type" smallint, "cardinality" smallint, "declaration_kind" smallint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_version_document_hwz6i4yhkx" AS ("body_digest" "pg_catalog"."bytea", "digest" "pg_catalog"."bytea", "extractor" smallint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "name" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "number" bigint, "package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "renames" bigint, "repairs" bigint, "seq" bigint, "source" "pg_catalog"."bytea", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_version_document_hwz6i4yhkx" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_xml_slot_qg3xkbtf7f" AS ("after" bigint, "encoding" smallint, "extractor" smallint, "fill" smallint, "from" bigint, "place" bigint, "slots" bigint, "to" bigint, "units" bigint, "xml" "pg_catalog"."bytea", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_xml_slot_qg3xkbtf7f" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_xml_slot_media_of433w2lnq" AS ("extractor" smallint, "fill" smallint, "place" bigint, "target" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "xml" "pg_catalog"."bytea", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_xml_slot_media_of433w2lnq" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_xml_slot_reference_hxyxjdvtre" AS ("extractor" smallint, "fill" smallint, "name" smallint, "place" bigint, "start" bigint, "xml" "pg_catalog"."bytea", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_xml_slot_reference_hxyxjdvtre" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_body_slot_6cvxam2i3o" AS ("__delta_news_body_slot_22e7xcfj55" "qti"."__delta_news_body_slot_22e7xcfj55"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_body_slot_6cvxam2i3o" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_canonical_232_fa_50_baa_3182_ee_pkljyxfxq3" AS ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[], "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_canonical_232_fa_50_baa_3182_ee_pkljyxfxq3" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_choice_rename_smvgksfmat" AS ("__delta_news_choice_rename_zov5gjf4ig" "qti"."__delta_news_choice_rename_zov5gjf4ig"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_choice_rename_smvgksfmat" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_current_change_h77h4oscbt" AS ("__delta_olds_current_change_kt4ev7xzw3" "qti"."__delta_olds_current_change_kt4ev7xzw3"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_current_change_h77h4oscbt" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_custom_operator_call_s6pnhg3fxz" AS ("__delta_news_custom_operator_call_zvlfa5xbfk" "qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_custom_operator_call_s6pnhg3fxz" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_declaration_name_6wwan65gmm" AS ("__delta_news_declaration_name_invtnjqemm" "qti"."__delta_news_declaration_name_invtnjqemm"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_declaration_name_6wwan65gmm" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_document_key_e23klmvzel" AS ("__delta_news_document_key_a5kisvjlci" "qti"."__delta_news_document_key_a5kisvjlci"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_document_key_e23klmvzel" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_document_metadata_lnacilfhdo" AS ("__delta_news_document_metadata_vbhef7z33i" "qti"."__delta_news_document_metadata_vbhef7z33i"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_document_metadata_lnacilfhdo" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_document_owner_cnlrk6p7or" AS ("__delta_news_document_owner_5yumfehemg" "qti"."__delta_news_document_owner_5yumfehemg"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_document_owner_cnlrk6p7or" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_document_reference_ve32yrml7j" AS ("__delta_news_document_reference_yss2pxebe5" "qti"."__delta_news_document_reference_yss2pxebe5"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_document_reference_ve32yrml7j" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_interaction_menxvephjv" AS ("__delta_news_interaction_bp63u7ovwb" "qti"."__delta_news_interaction_bp63u7ovwb"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_interaction_menxvephjv" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_item_mode_3bxkxpat3l" AS ("__delta_news_item_mode_r3z7qfiml6" "qti"."__delta_news_item_mode_r3z7qfiml6"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_item_mode_3bxkxpat3l" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_item_ref_trait_lmej5pekc4" AS ("__delta_news_item_ref_trait_6tkjuswqfh" "qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_item_ref_trait_lmej5pekc4" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_item_ref_trait_item_4lvymiepxi" AS ("__delta_news_item_ref_trait_item_wrht6dvezr" "qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_item_ref_trait_item_4lvymiepxi" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_json_slot_uys7mooh6q" AS ("__delta_news_json_slot_qypp3dgskn" "qti"."__delta_news_json_slot_qypp3dgskn"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_json_slot_uys7mooh6q" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_json_slot_media_oeeatjxreq" AS ("__delta_news_json_slot_media_vfxhc3wwp3" "qti"."__delta_news_json_slot_media_vfxhc3wwp3"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_json_slot_media_oeeatjxreq" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_json_slot_reference_tj36mcks3f" AS ("__delta_news_json_slot_reference_4enpsjdjzs" "qti"."__delta_news_json_slot_reference_4enpsjdjzs"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_json_slot_reference_tj36mcks3f" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_package_bundle_5uvio3uunu" AS ("__delta_news_package_bundle_iymkkn5qgb" "qti"."__delta_news_package_bundle_iymkkn5qgb"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_package_bundle_5uvio3uunu" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_reference_target_tgxxum747u" AS ("__delta_news_reference_target_tslpsk3og5" "qti"."__delta_news_reference_target_tslpsk3og5"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_reference_target_tgxxum747u" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_test_member_2baqbgnpag" AS ("__delta_news_test_member_eiedodkalk" "qti"."__delta_news_test_member_eiedodkalk"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_test_member_2baqbgnpag" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_test_tools_qijdqyu5o4" AS ("__delta_news_test_tools_kxyy5733gv" "qti"."__delta_news_test_tools_kxyy5733gv"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_test_tools_qijdqyu5o4" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_version_document_jbhpjnuwv3" AS ("__delta_news_version_document_hwz6i4yhkx" "qti"."__delta_news_version_document_hwz6i4yhkx"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_version_document_jbhpjnuwv3" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_xml_slot_i7mmkdtks7" AS ("__delta_news_xml_slot_qg3xkbtf7f" "qti"."__delta_news_xml_slot_qg3xkbtf7f"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_xml_slot_i7mmkdtks7" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_xml_slot_media_wavbdmrxvm" AS ("__delta_news_xml_slot_media_of433w2lnq" "qti"."__delta_news_xml_slot_media_of433w2lnq"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_xml_slot_media_wavbdmrxvm" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_xml_slot_reference_u52dyirhvy" AS ("__delta_news_xml_slot_reference_hxyxjdvtre" "qti"."__delta_news_xml_slot_reference_hxyxjdvtre"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_xml_slot_reference_u52dyirhvy" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__refuse"("state" "pg_catalog"."text", "constraint_name" "pg_catalog"."text", "detail" "pg_catalog"."text") RETURNS boolean
LANGUAGE plpgsql VOLATILE PARALLEL SAFE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  RAISE EXCEPTION 'grizzle refused the statement' USING ERRCODE = "state", CONSTRAINT = "constraint_name", DETAIL = "detail";
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__borrow"("ids" bigint[], "exclusive" boolean[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "at" integer;
BEGIN
  FOR "at" IN SELECT DISTINCT "r1"."c1" FROM "pg_catalog"."generate_subscripts"("ids", 1) AS "r1"("c1") ORDER BY "r1"."c1" LOOP PERFORM CASE WHEN ("exclusive")["at"] THEN "pg_catalog"."pg_advisory_xact_lock"(("ids")["at"]) ELSE "pg_catalog"."pg_advisory_xact_lock_shared"(("ids")["at"]) END; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__borrow"(bigint[], boolean[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__snapshot_guard"("fingerprint" "pg_catalog"."text") RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'SEQ_SCAN(r3@r2) NO_GATHER(r3@r2)'
AS $$
DECLARE
  "verdict" "pg_catalog"."text";
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "pg_catalog"."pg_get_loaded_modules"() AS "r1"("c1", "c2", "c3") WHERE "r1"."c1" = 'pg_plan_advice'::"pg_catalog"."text") THEN RAISE EXCEPTION 'pg_plan_advice is not loaded in this session: a superuser loads it for the database (ALTER DATABASE ... SET session_preload_libraries = ''pg_plan_advice'') or for the server (shared_preload_libraries = ''pg_plan_advice'')' USING ERRCODE = '55Z04'::"pg_catalog"."text"; END IF;
  "verdict" := COALESCE((SELECT "r2"."c1" FROM (SELECT CASE WHEN NOT "r3"."complete" THEN 'migrating'::"pg_catalog"."text" WHEN "r3"."target" = "pg_catalog"."decode"("fingerprint", 'hex'::"pg_catalog"."text") THEN 'admitted'::"pg_catalog"."text" ELSE 'migrated'::"pg_catalog"."text" END FROM "qti"."__ledger_head" AS "r3" OFFSET 0) AS "r2"("c1")), 'migrated'::"pg_catalog"."text");
  IF "verdict" = 'migrating'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a grizzle migration of this schema is running or stopped part-way' USING ERRCODE = '55Z02'::"pg_catalog"."text"; ELSIF "verdict" <> 'admitted'::"pg_catalog"."text" THEN RAISE EXCEPTION 'the latest grizzle migration of this schema is not the snapshot of this Db' USING ERRCODE = '55Z01'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__claims"() RETURNS "pg_catalog"."text"
LANGUAGE plpgsql VOLATILE PARALLEL RESTRICTED SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r2@r1 qti.__sessions_pk) NO_GATHER(r2@r1)'
AS $$
BEGIN
  RETURN (SELECT "r1"."c1" FROM (SELECT CASE WHEN "pg_catalog"."left"(COALESCE("pg_catalog"."current_setting"('grizzle.claims'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), 64) = "pg_catalog"."encode"("pg_catalog"."sha256"("pg_catalog"."uuid_send"("r2"."__secret") || "pg_catalog"."sha256"("pg_catalog"."convert_to"((("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "pg_catalog"."transaction_timestamp"()) * 1000000::numeric)::bigint)::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."substring"(COALESCE("pg_catalog"."current_setting"('grizzle.claims'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), 65), 'UTF8'::"pg_catalog"."text"))), 'hex'::"pg_catalog"."text") THEN "pg_catalog"."substring"(COALESCE("pg_catalog"."current_setting"('grizzle.claims'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), 65) ELSE ''::"pg_catalog"."text" END FROM "qti"."__sessions" AS "r2" WHERE "r2"."__pid" = "pg_catalog"."pg_backend_pid"() OFFSET 0) AS "r1"("c1"));
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__claims"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__enter_claims"("key" "pg_catalog"."uuid", "document" "pg_catalog"."text") RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r2@r1 qti.__sessions_pk) NO_GATHER(r2@r1)'
AS $$
BEGIN
  IF NOT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__secret" = "key" FROM "qti"."__sessions" AS "r2" WHERE "r2"."__pid" = "pg_catalog"."pg_backend_pid"() OFFSET 0) AS "r1"("c1")), false) THEN RAISE EXCEPTION 'these claims are refused: the key is not this session''s secret, or no seal sealed it' USING ERRCODE = '28Z01'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."set_config"('grizzle.claims'::"pg_catalog"."text", "pg_catalog"."encode"("pg_catalog"."sha256"("pg_catalog"."uuid_send"("key") || "pg_catalog"."sha256"("pg_catalog"."convert_to"((("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "pg_catalog"."transaction_timestamp"()) * 1000000::numeric)::bigint)::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "document", 'UTF8'::"pg_catalog"."text"))), 'hex'::"pg_catalog"."text") || "document", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__seal_session"() RETURNS "pg_catalog"."uuid"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "begun" bigint;
  "sealed" "pg_catalog"."uuid";
BEGIN
  "begun" := (SELECT ("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "r1"."c11") * 1000000::numeric)::bigint FROM "pg_catalog"."pg_stat_get_activity"("pg_catalog"."pg_backend_pid"()) AS "r1"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11"));
  INSERT INTO "qti"."__sessions" AS "r2" ("__pid", "__started", "__secret") VALUES ("pg_catalog"."pg_backend_pid"(), "begun", "pg_catalog"."gen_random_uuid"()) ON CONFLICT ("__pid") DO UPDATE SET "__started" = EXCLUDED."__started", "__secret" = EXCLUDED."__secret" WHERE "r2"."__started" <> EXCLUDED."__started" RETURNING "r2"."__secret" INTO "sealed";
  IF "pg_catalog"."num_nulls"("sealed") = 1 THEN RAISE EXCEPTION 'a session is sealed once: this one is sealed already' USING ERRCODE = '55Z05'::"pg_catalog"."text"; END IF;
  RETURN "sealed";
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__seal_session"() FROM PUBLIC;

COMMENT ON FUNCTION "qti"."__constant_623ogtd5je"() IS 'closed constant 3d1c88ec3dda3024428643ced8b6493c345c96b866bc9dadd18f88da0e7324bd';

COMMENT ON FUNCTION "qti"."__constant_i5lxnnqky7"() IS 'closed constant 9a44fce5b9f26582e79476da4fb870e9dfa5bad3bc1de200734f33dd1b19297d';

COMMENT ON FUNCTION "qti"."__constant_r7o7uui5qg"() IS 'closed constant c01b4e0967c93d588912728928cf569133bc5a102a5faea050b039669177abd4';

COMMENT ON FUNCTION "qti"."__text_digest_t4dd2q37je"("pg_catalog"."text") IS 'library function textDigest (5b799d45e1e1dfe16d79af784d61db69c85462f75c00d450340f92fd5f14b049)';

COMMENT ON FUNCTION "qti"."__adaptive_ref_role_names_pu7hhcukfx"() IS 'names of roster AdaptiveRefRole (fd1fe5f9753b1fc2bbc1c8c6fad96942f0948e6e505967ac56b4561b5bb3cba7)';

COMMENT ON FUNCTION "qti"."__base_type_names_ok3nu5nck4"() IS 'names of roster BaseType (457df6cdda1176578a2334d3d55d5fa83ba311b38213e6ccbfdc825bf848f5f6)';

COMMENT ON FUNCTION "qti"."__cardinality_names_kqiairsoqa"() IS 'names of roster Cardinality (8272fabe55ffa1673abf31d53be7d3238ae1bb7ab0504a922db5252364aa1f8c)';

COMMENT ON FUNCTION "qti"."__change_source_names_6jvri2ycko"() IS 'names of roster ChangeSource (35f7b8c1219c8e3e8475e557f102865a70fe342d9a27f056a75432060f712727)';

COMMENT ON FUNCTION "qti"."__choice_set_names_vh62gyjx3v"() IS 'names of roster ChoiceSet (b22cf99c29b777fa21e876fb27eed4fcdb87e91dc76a16819a731d6f471ca1ac)';

COMMENT ON FUNCTION "qti"."__declaration_kind_names_yiwglzlg2d"() IS 'names of roster DeclarationKind (d02ee5f3458157ce100fec72a057a151eaa04ff0b4930616bc51ac17de40c0c3)';

COMMENT ON FUNCTION "qti"."__document_root_names_jdb4rqp27x"() IS 'names of roster DocumentRoot (f8216600a299e579b21844a7a6bdb46cd536153ea53c3cb7079b3b6eb04b5453)';

COMMENT ON FUNCTION "qti"."__expression_language_names_zioejx5qtj"() IS 'names of roster ExpressionLanguage (83b8847039a639834b2cead540295268d6924410090d9b6023137367552d7b5b)';

COMMENT ON FUNCTION "qti"."__external_scored_names_xhglxmveve"() IS 'names of roster ExternalScored (9766f20e98c5ddd3fe859e90043995baf04334ea45491ef3754b1bcec073e79e)';

COMMENT ON FUNCTION "qti"."__extractor_version_names_pnqcma3e4l"() IS 'names of roster ExtractorVersion (6e69fa2db91261f4428b69df0d964da45716c890b0a82250c0930b08960dc902)';

COMMENT ON FUNCTION "qti"."__interaction_kind_names_biernh5uq4"() IS 'names of roster InteractionKind (fd7705f53f85da4c4d85ea2c45c45c992164776c63913b944e60e08b644df7d2)';

COMMENT ON FUNCTION "qti"."__item_trait_kind_names_yhb2a6fqe3"() IS 'names of roster ItemTraitKind (78a8cc81603dc636aa91f0dc83e37e168b1f41181ec42bac2c1383570a56a791)';

COMMENT ON FUNCTION "qti"."__media_type_names_xu2kyebfvv"() IS 'names of roster MediaType (14837fdebb1a82366ea45ae006a586bc8385ef7ac70efe130bbd6f18043a2b25)';

COMMENT ON FUNCTION "qti"."__navigation_mode_names_uhf5rddglr"() IS 'names of roster NavigationMode (212a6dff903123f392491c2f3ec3a31e72ad1c9ff480b4d16acd060b414c19f0)';

COMMENT ON FUNCTION "qti"."__operand_kind_names_dn47h3wmpl"() IS 'names of roster OperandKind (4f92024f3a9d87b17a014d7d81110799d197d9009d62c95e42b192e48bdd3f1b)';

COMMENT ON FUNCTION "qti"."__reference_attribute_names_hv7jsu36dr"() IS 'names of roster ReferenceAttribute (06e805173a08066d319c2834d0bbfa9b4ec570ff8621a5d0aaca1b92c7e5ffd2)';

COMMENT ON FUNCTION "qti"."__reference_kind_names_yak4namoam"() IS 'names of roster ReferenceKind (bc63be9f41e8b0358fa12f56ea0f0b29407d154c25a1e1ef5e4e4b6df1007269)';

COMMENT ON FUNCTION "qti"."__reference_scope_names_dzxv6v5p64"() IS 'names of roster ReferenceScope (f48f0d81ab39da243fd76380f71b826b254cf76e4a618cb4f2fd9ee14c351c33)';

COMMENT ON FUNCTION "qti"."__repair_id_names_xprrfmvj5a"() IS 'names of roster RepairId (4358a74291cd1a1e8e06ecbdb7675312721d334e302687d21af73660e08d0d97)';

COMMENT ON FUNCTION "qti"."__rubric_view_names_dyj7dabngc"() IS 'names of roster RubricView (8102c883254d7de5e1f64a5a70a13dfecf81ea7841fa19fc6b98e59a78cf9af1)';

COMMENT ON FUNCTION "qti"."__scope_kind_names_bcrdohbnnq"() IS 'names of roster ScopeKind (4ca5dabcf164db3abba531d205dbf676fe23f8cf2f32d6245bd7d0c7a5e14878)';

COMMENT ON FUNCTION "qti"."__session_setting_names_xrazri4wsi"() IS 'names of roster SessionSetting (ee57e26207e624596de9f7ad4a84662c416840ceef756cca21be846bbfa62f24)';

COMMENT ON FUNCTION "qti"."__slot_encoding_names_5x6shvuoao"() IS 'names of roster SlotEncoding (10de3a42d1a211a23c55a4d462e2881e03ba43635e98b3eb788911f5367e6e0b)';

COMMENT ON FUNCTION "qti"."__slot_fill_names_tzu2afa5sb"() IS 'names of roster SlotFill (e7c395d9f146016f2fa0fb03f7e25fd95db9a29adb81971bed1a0207646dad2a)';

COMMENT ON FUNCTION "qti"."__standing_names_dagtrpd4d3"() IS 'names of roster Standing (0755a1253e7eddcb91e26825b28ab4b37c3ddea90e7a1a8d2d0db111c0672cbf)';

COMMENT ON FUNCTION "qti"."__submission_mode_names_ihmg3iyv22"() IS 'names of roster SubmissionMode (055cb5dcf6ded4650f9f9e0bebd108d2a7135890205ed2890477351fafbdedf0)';

COMMENT ON FUNCTION "qti"."__undelivered_rule_names_bany6vjikt"() IS 'names of roster UndeliveredRule (cb799a706ed068d44c72bb19c0e3a2ef3c5456555ed7e1c3159b12db6261f114)';

COMMENT ON FUNCTION "qti"."__value_base_names_5tawyqpwn3"() IS 'names of roster ValueBase (3e369ace8bdf8d900eeff28b5392541681e1f4f34c80ddf0852922c355051943)';

COMMENT ON FUNCTION "qti"."__value_cardinality_names_3fmd3gwck2"() IS 'names of roster ValueCardinality (eb620439a8508e14eec07d5266919f6f650da8e14efae707c7a881f565d72364)';

COMMENT ON FUNCTION "qti"."__version_content_names_fa7d4ant3t"() IS 'names of roster VersionContent (f17497e725657bf60456de372b54c57098d653a52953318ca7593617b52e2f48)';

COMMENT ON FUNCTION "qti"."__adaptive_ref_role_live_s553yz2spr"() IS 'live codes of roster AdaptiveRefRole (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "qti"."__base_type_live_y3pmvhj7zb"() IS 'live codes of roster BaseType (617f7de81d947f0a4ce972c4fa31e07b38a66854077c4b89f41efde98eae2e66)';

COMMENT ON FUNCTION "qti"."__cardinality_live_qwvqhyiu3t"() IS 'live codes of roster Cardinality (b74579d3b64ecff081cab2731adb2464f839e99b2eed45d65b3c1547c74f2de1)';

COMMENT ON FUNCTION "qti"."__change_source_live_veygudovff"() IS 'live codes of roster ChangeSource (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__choice_set_live_2ile3rojqi"() IS 'live codes of roster ChoiceSet (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "qti"."__declaration_kind_live_uyajfwbwph"() IS 'live codes of roster DeclarationKind (b74579d3b64ecff081cab2731adb2464f839e99b2eed45d65b3c1547c74f2de1)';

COMMENT ON FUNCTION "qti"."__document_root_live_jlmhihohb4"() IS 'live codes of roster DocumentRoot (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "qti"."__expression_language_live_cgevljnuwm"() IS 'live codes of roster ExpressionLanguage (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "qti"."__external_scored_live_hkdona6cae"() IS 'live codes of roster ExternalScored (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__extractor_version_live_ibituntozj"() IS 'live codes of roster ExtractorVersion (d7a5edc3955cc1a7992fa761c9cc9bd7d80a48366065a6306e8b39e1ca3932ab)';

COMMENT ON FUNCTION "qti"."__interaction_kind_live_fjvhygyip3"() IS 'live codes of roster InteractionKind (353c22dba0760a976c37482500f5a91050d05025dbb5573e519b977038984be1)';

COMMENT ON FUNCTION "qti"."__item_trait_kind_live_37qqae5kgi"() IS 'live codes of roster ItemTraitKind (81c5f5fc8ba40698944d57540929dee29893d3bf66a84aacfe8dc2be09d996e3)';

COMMENT ON FUNCTION "qti"."__media_type_live_e23aircilw"() IS 'live codes of roster MediaType (dfe20cbcac0fbeb1cdcd1f1bfd621d20f6819afee84f2f1a4dca833f0d951f46)';

COMMENT ON FUNCTION "qti"."__navigation_mode_live_6xkdepk5cz"() IS 'live codes of roster NavigationMode (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__operand_kind_live_ofyxr6g3yt"() IS 'live codes of roster OperandKind (81c5f5fc8ba40698944d57540929dee29893d3bf66a84aacfe8dc2be09d996e3)';

COMMENT ON FUNCTION "qti"."__reference_attribute_live_fsy4vanfyf"() IS 'live codes of roster ReferenceAttribute (d7a5edc3955cc1a7992fa761c9cc9bd7d80a48366065a6306e8b39e1ca3932ab)';

COMMENT ON FUNCTION "qti"."__reference_kind_live_riz4pvnlgm"() IS 'live codes of roster ReferenceKind (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__reference_scope_live_no5dokh3vj"() IS 'live codes of roster ReferenceScope (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "qti"."__repair_id_live_xugqm7ew5g"() IS 'live codes of roster RepairId (ab8abebcf299eb9b196d96c62f4972057e9dc9a849c7674bbcc393ab8f2a683d)';

COMMENT ON FUNCTION "qti"."__rubric_view_live_nekyz6to46"() IS 'live codes of roster RubricView (ff25cb7ef936c9a259d64952fb881db2ec478880c026b52a90e1c8d8fa961147)';

COMMENT ON FUNCTION "qti"."__scope_kind_live_mil5cxoaxt"() IS 'live codes of roster ScopeKind (591ae590686ec68aa03e699030fe62fdeae06b893d263428aab7d66397d0f1fe)';

COMMENT ON FUNCTION "qti"."__session_setting_live_plcdv3jfbv"() IS 'live codes of roster SessionSetting (ff25cb7ef936c9a259d64952fb881db2ec478880c026b52a90e1c8d8fa961147)';

COMMENT ON FUNCTION "qti"."__slot_encoding_live_qlmdv7lilx"() IS 'live codes of roster SlotEncoding (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "qti"."__slot_fill_live_mzkm63ywor"() IS 'live codes of roster SlotFill (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__standing_live_6k5alp45wn"() IS 'live codes of roster Standing (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__submission_mode_live_zjnwusihdh"() IS 'live codes of roster SubmissionMode (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__undelivered_rule_live_7mqzpctou7"() IS 'live codes of roster UndeliveredRule (47d64fec5c90141889bd1894c36b38a3a7d21e0cf05af630bec3a4665d8f6e48)';

COMMENT ON FUNCTION "qti"."__value_base_live_pesuextzp2"() IS 'live codes of roster ValueBase (e79bfce2f47606d52f27e502d6c35b0c7b3674a75f45a4bd15d681032e76277f)';

COMMENT ON FUNCTION "qti"."__value_cardinality_live_ibheqfa3cu"() IS 'live codes of roster ValueCardinality (ff25cb7ef936c9a259d64952fb881db2ec478880c026b52a90e1c8d8fa961147)';

COMMENT ON FUNCTION "qti"."__version_content_live_6udry6z5l6"() IS 'live codes of roster VersionContent (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__row_qmjnjzfxhg"("qti"."reference_kind", "qti"."document_root") IS 'row function e8988b9d0ca64a7a95ceb430e6604a62eb961f3041ce9a1c4412e0c801e69908';

COMMENT ON DOMAIN "qti"."__domain_4rhue24ldm" IS 'domain of definition 61283aac928bbb8d77b28ebcd8f7209b7bcd7ae09df73f712c3056eb0104d4dd';

COMMENT ON DOMAIN "qti"."__domain_n5ybp26a7w" IS 'domain of definition e42267b254709f740f65064650b38c97dd2e68f9abb617992a01f71f379ae7f7';

COMMENT ON DOMAIN "qti"."__text_tyirqatj7j" IS 'text domain of definition 101c4d80f14580e59c405d23d4e0ae4a77cd5f75f3068fbdc9c4c73add44dd22';

COMMENT ON DOMAIN "qti"."__text_r56z55hzo2" IS 'text domain of definition 1930fa46f0b33be8747ece3458ea57bd8e942b52cdc02c585f46320c8ba996d1';

COMMENT ON DOMAIN "qti"."__text_75isarcvl6" IS 'text domain of definition 32d66eebd23ecadf6111f81dfe6ae145942e391cffb5954c27b09843c3870632';

COMMENT ON DOMAIN "qti"."__text_m67ef6lq5w" IS 'text domain of definition 3ad0d53e2b229c1b880180d0dacae036bac833494030e8f6c19336f6bb6a33c2';

COMMENT ON DOMAIN "qti"."__param_name_7e7yfys22u" IS 'pattern domain of parameter name of definition fd01334011f2c8bcf8e0e4ffb311231be9d4ba0ca2db5ff8c93d38a6c8e60e14';

COMMENT ON DOMAIN "qti"."__text_bjfxs3mdq2" IS 'text domain of definition 5725a90b36431cd2138a38041d05f9aa7a49a19d68c4a9e94eb450596887fbee';

COMMENT ON FUNCTION "qti"."__row_3nx2vz4m77"("qti"."__text_bjfxs3mdq2") IS 'row function 851aa1d9b287fdcbd9002b94f8c81d8bb0f3a295bf99b0df3bb8280caa21c2ad';

COMMENT ON DOMAIN "qti"."__text_lnwt7qfxxr" IS 'text domain of definition 579a60363ab63f656642a00655154f6cb99e3dc7ebb059faaf0797c9072151f5';

COMMENT ON DOMAIN "qti"."__param_edits_identifier_cpb4paegsa" IS 'pattern domain of parameter edits.identifier of definition b62798aa2b2d5aaa933d41652860d352e0892017c7a086ed8a4df6427d251194';

COMMENT ON DOMAIN "qti"."__param_keys_identifier_7uk6zancbx" IS 'pattern domain of parameter keys.identifier of definition b62798aa2b2d5aaa933d41652860d352e0892017c7a086ed8a4df6427d251194';

COMMENT ON DOMAIN "qti"."__param_identifier_dthpwtwmrz" IS 'pattern domain of parameter identifier of definition b62798aa2b2d5aaa933d41652860d352e0892017c7a086ed8a4df6427d251194';

COMMENT ON DOMAIN "qti"."__text_r4xjke3ypi" IS 'text domain of definition 64cde2aa4685334663f8e0d794c81308d3dfb4b3b9836c2ce09556a19f7e4b9a';

COMMENT ON DOMAIN "qti"."__text_my2el2mew7" IS 'text domain of definition 65d885eac1c6b18f0badacf9eeafeb9073df166d724dd906099f41090aa4f2b5';

COMMENT ON DOMAIN "qti"."__param_path_4s4jbldsvw" IS 'pattern domain of parameter path of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "qti"."__text_viybvx6n34" IS 'text domain of definition 77c817d9c8223763d309b0620e8d1a3852de3917b6e8aa2abc621f60e2a4bbd8';

COMMENT ON DOMAIN "qti"."__text_7jjymam5jm" IS 'text domain of definition 7c0a6244fc7f1f2aee107f72b13845ac002578cfa8e0eee6c252e539ebc60892';

COMMENT ON DOMAIN "qti"."__text_wbzfh3hlph" IS 'text domain of definition 7c335243d4ecf7ef0ed52e91a4c8ee9cfc9805d065854b922f3adfb1e961306f';

COMMENT ON DOMAIN "qti"."__text_lrmd2myv2u" IS 'text domain of definition 7e3e1f1c7950ac7f23acb33583db97f2e8dae8d4f4fe654b9654946448d0d261';

COMMENT ON DOMAIN "qti"."__text_3shm2emosd" IS 'text domain of definition 8ab3331f1d4d5034723db9cb11a91f7860512624b91640f1e47cb9b0b8eb67b6';

COMMENT ON DOMAIN "qti"."__text_223td4tbse" IS 'text domain of definition ba04f095da1df4db7cd25e9d769ee58812327c7b80e2e46dab38d1125bfb0aef';

COMMENT ON DOMAIN "qti"."__param_packages_package_7wuhnwttlx" IS 'pattern domain of parameter packages.package of definition 3c233056251bbb99f7d216c76194ed13b0b21816013896d02a9eb4cf71152900';

COMMENT ON DOMAIN "qti"."__text_rxh6ocower" IS 'text domain of definition cf173c761a0df3cb3f5509421e003437bfec8be6e7e41c377f02e1ad3ef22dc3';

COMMENT ON DOMAIN "qti"."__text_jxk56jn7en" IS 'text domain of definition d5643b17ac08374ac8d2bfabb081d07c2dc77cf8a0c5fcad426a2cf0adf44347';

COMMENT ON DOMAIN "qti"."__text_mcueyxbyk2" IS 'text domain of definition e41122b7169a0d23a0e0588fc700a19e7ae36ec8b916d91b711a9fd4770de2a2';

COMMENT ON DOMAIN "qti"."__text_rq2ysxttxs" IS 'text domain of definition f66f200010c3b5897aad6661edc0e2eba59c66f4e7f76dbc90e8881518dc6a6f';

COMMENT ON FUNCTION "qti"."__row_qo6vj7prpr"("qti"."__text_rq2ysxttxs") IS 'row function 69a0e661109ba5e4654321bb66f4b0ecce155a931d9b0f7cc3a373f71c59d449';

COMMENT ON DOMAIN "qti"."__param_value_62vtoenbmj" IS 'pattern domain of parameter value of definition 271193ee79fd9fbe94c4b9dd7917ec2ab81c4917470445deb885de139e5fc4a0';

COMMENT ON TYPE "qti"."__delta_news_body_slot_22e7xcfj55" IS 'delta of news of BodySlot';

COMMENT ON TYPE "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" IS 'delta of news of __canonical_232fa50baa3182ee';

COMMENT ON TYPE "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" IS 'delta of olds of __canonical_232fa50baa3182ee';

COMMENT ON TYPE "qti"."__delta_news_choice_rename_zov5gjf4ig" IS 'delta of news of ChoiceRename';

COMMENT ON TYPE "qti"."__delta_olds_current_change_kt4ev7xzw3" IS 'delta of olds of CurrentChange';

COMMENT ON TYPE "qti"."__delta_news_custom_operator_call_zvlfa5xbfk" IS 'delta of news of CustomOperatorCall';

COMMENT ON TYPE "qti"."__delta_news_declaration_name_invtnjqemm" IS 'delta of news of DeclarationName';

COMMENT ON TYPE "qti"."__delta_news_document_42lob7emwg" IS 'delta of news of Document';

COMMENT ON TYPE "qti"."__delta_news_document_change_guvgj65sng" IS 'delta of news of DocumentChange';

COMMENT ON TYPE "qti"."__delta_news_document_key_a5kisvjlci" IS 'delta of news of DocumentKey';

COMMENT ON TYPE "qti"."__delta_news_document_metadata_vbhef7z33i" IS 'delta of news of DocumentMetadata';

COMMENT ON TYPE "qti"."__delta_news_document_owner_5yumfehemg" IS 'delta of news of DocumentOwner';

COMMENT ON TYPE "qti"."__delta_news_document_reference_yss2pxebe5" IS 'delta of news of DocumentReference';

COMMENT ON TYPE "qti"."__delta_news_document_version_mofiatodhy" IS 'delta of news of DocumentVersion';

COMMENT ON TYPE "qti"."__delta_news_interaction_bp63u7ovwb" IS 'delta of news of Interaction';

COMMENT ON TYPE "qti"."__delta_news_item_mode_r3z7qfiml6" IS 'delta of news of ItemMode';

COMMENT ON TYPE "qti"."__delta_news_item_ref_trait_6tkjuswqfh" IS 'delta of news of ItemRefTrait';

COMMENT ON TYPE "qti"."__delta_news_item_ref_trait_item_wrht6dvezr" IS 'delta of news of ItemRefTraitItem';

COMMENT ON TYPE "qti"."__delta_news_item_trait_56g4xjo4b4" IS 'delta of news of ItemTrait';

COMMENT ON TYPE "qti"."__delta_olds_item_trait_2i3rkyitnn" IS 'delta of olds of ItemTrait';

COMMENT ON TYPE "qti"."__delta_news_json_slot_qypp3dgskn" IS 'delta of news of JsonSlot';

COMMENT ON TYPE "qti"."__delta_news_json_slot_media_vfxhc3wwp3" IS 'delta of news of JsonSlotMedia';

COMMENT ON TYPE "qti"."__delta_news_json_slot_reference_4enpsjdjzs" IS 'delta of news of JsonSlotReference';

COMMENT ON TYPE "qti"."__delta_news_package_bundle_iymkkn5qgb" IS 'delta of news of PackageBundle';

COMMENT ON TYPE "qti"."__delta_news_reference_target_tslpsk3og5" IS 'delta of news of ReferenceTarget';

COMMENT ON TYPE "qti"."__delta_news_test_member_eiedodkalk" IS 'delta of news of TestMember';

COMMENT ON TYPE "qti"."__delta_news_test_tools_kxyy5733gv" IS 'delta of news of TestTools';

COMMENT ON TYPE "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x" IS 'delta of news of TypedDeclarationName';

COMMENT ON TYPE "qti"."__delta_news_version_document_hwz6i4yhkx" IS 'delta of news of VersionDocument';

COMMENT ON TYPE "qti"."__delta_news_xml_slot_qg3xkbtf7f" IS 'delta of news of XmlSlot';

COMMENT ON TYPE "qti"."__delta_news_xml_slot_media_of433w2lnq" IS 'delta of news of XmlSlotMedia';

COMMENT ON TYPE "qti"."__delta_news_xml_slot_reference_hxyxjdvtre" IS 'delta of news of XmlSlotReference';

COMMENT ON TYPE "qti"."__judge_netted_body_slot_6cvxam2i3o" IS 'the netted deltas of BodySlot its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_canonical_232_fa_50_baa_3182_ee_pkljyxfxq3" IS 'the netted deltas of __canonical_232fa50baa3182ee its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_choice_rename_smvgksfmat" IS 'the netted deltas of ChoiceRename its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_current_change_h77h4oscbt" IS 'the netted deltas of CurrentChange its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_custom_operator_call_s6pnhg3fxz" IS 'the netted deltas of CustomOperatorCall its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_declaration_name_6wwan65gmm" IS 'the netted deltas of DeclarationName its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_document_key_e23klmvzel" IS 'the netted deltas of DocumentKey its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_document_metadata_lnacilfhdo" IS 'the netted deltas of DocumentMetadata its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_document_owner_cnlrk6p7or" IS 'the netted deltas of DocumentOwner its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_document_reference_ve32yrml7j" IS 'the netted deltas of DocumentReference its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_interaction_menxvephjv" IS 'the netted deltas of Interaction its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_item_mode_3bxkxpat3l" IS 'the netted deltas of ItemMode its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_item_ref_trait_lmej5pekc4" IS 'the netted deltas of ItemRefTrait its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_item_ref_trait_item_4lvymiepxi" IS 'the netted deltas of ItemRefTraitItem its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_json_slot_uys7mooh6q" IS 'the netted deltas of JsonSlot its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_json_slot_media_oeeatjxreq" IS 'the netted deltas of JsonSlotMedia its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_json_slot_reference_tj36mcks3f" IS 'the netted deltas of JsonSlotReference its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_package_bundle_5uvio3uunu" IS 'the netted deltas of PackageBundle its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_reference_target_tgxxum747u" IS 'the netted deltas of ReferenceTarget its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_test_member_2baqbgnpag" IS 'the netted deltas of TestMember its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_test_tools_qijdqyu5o4" IS 'the netted deltas of TestTools its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_version_document_jbhpjnuwv3" IS 'the netted deltas of VersionDocument its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_xml_slot_i7mmkdtks7" IS 'the netted deltas of XmlSlot its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_xml_slot_media_wavbdmrxvm" IS 'the netted deltas of XmlSlotMedia its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_xml_slot_reference_u52dyirhvy" IS 'the netted deltas of XmlSlotReference its netting returns to the one rule judge part that reads them';
