CREATE SCHEMA "qti";

CREATE SCHEMA "qti_traits";

CREATE SCHEMA "timeback";

CREATE SCHEMA "timeback_lists";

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

CREATE FUNCTION "qti"."__choice_shape_names_uidhmopx56"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"identifier","pair"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__choice_shape_names_uidhmopx56"() FROM PUBLIC;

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

CREATE FUNCTION "qti"."__feedback_type_names_rejsqw4nki"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"LESSON","QUESTION"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__feedback_type_names_rejsqw4nki"() FROM PUBLIC;

CREATE FUNCTION "qti"."__interaction_kind_names_biernh5uq4"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"qti-associate-interaction","qti-choice-interaction","qti-custom-interaction","qti-drawing-interaction","qti-end-attempt-interaction","qti-extended-text-interaction","qti-gap-match-interaction","qti-graphic-associate-interaction","qti-graphic-gap-match-interaction","qti-graphic-order-interaction","qti-hotspot-interaction","qti-hottext-interaction","qti-inline-choice-interaction","qti-match-interaction","qti-media-interaction","qti-order-interaction","qti-portable-custom-interaction","qti-position-object-interaction","qti-select-point-interaction","qti-slider-interaction","qti-text-entry-interaction","qti-upload-interaction"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__interaction_kind_names_biernh5uq4"() FROM PUBLIC;

CREATE FUNCTION "qti"."__interaction_type_names_ctnet3hbfk"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"associate","choice","drawing","extended-text","gap-match","graphic-associate","graphic-gap-match","graphic-order","hotspot","hottext","inline-choice","match","media","order","portable-custom","select-point","slider","text-entry","unknown","upload"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__interaction_type_names_ctnet3hbfk"() FROM PUBLIC;

CREATE FUNCTION "qti"."__item_trait_kind_names_yhb2a6fqe3"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"adaptive","autoplay","fileDeclaration","partialCredit","templateProcessing","unscored","upload"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__item_trait_kind_names_yhb2a6fqe3"() FROM PUBLIC;

CREATE FUNCTION "qti"."__list_facet_names_abnd4qs7em"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"grade","navigation","subject","submission","type"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__list_facet_names_abnd4qs7em"() FROM PUBLIC;

CREATE FUNCTION "qti"."__list_op_names_m372m6rkd3"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"eq","ge","gt","le","lt"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__list_op_names_m372m6rkd3"() FROM PUBLIC;

CREATE FUNCTION "qti"."__list_text_field_names_ryxkkee222"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"grade","identifier","owner","subject","title","type"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__list_text_field_names_ryxkkee222"() FROM PUBLIC;

CREATE FUNCTION "qti"."__list_time_field_names_wwt7dyf6zy"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"createdAt","updatedAt"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__list_time_field_names_wwt7dyf6zy"() FROM PUBLIC;

CREATE FUNCTION "qti"."__media_absent_status_names_iqkfrdkdni"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"dnsNotFound","http400","http404","http410","refusedOutside","s3NoSuchKey","unaddressable","unreachable"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__media_absent_status_names_iqkfrdkdni"() FROM PUBLIC;

CREATE FUNCTION "qti"."__media_type_names_gaxb6w3oiq"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"application/json","application/pdf","audio/mp4","audio/mpeg","audio/ogg","audio/wav","audio/webm","image/avif","image/bmp","image/gif","image/jpeg","image/png","image/svg+xml","image/webp","text/javascript","text/vtt","video/mp4","video/ogg","video/webm","withheld"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__media_type_names_gaxb6w3oiq"() FROM PUBLIC;

CREATE FUNCTION "qti"."__media_verdict_names_4wk6rwavwu"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"absent","file"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__media_verdict_names_4wk6rwavwu"() FROM PUBLIC;

CREATE FUNCTION "qti"."__metadata_facet_kind_names_utvf4tnpa7"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"grade","subject"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__metadata_facet_kind_names_utvf4tnpa7"() FROM PUBLIC;

CREATE FUNCTION "qti"."__navigation_mode_names_uhf5rddglr"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"linear","nonlinear"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__navigation_mode_names_uhf5rddglr"() FROM PUBLIC;

CREATE FUNCTION "qti"."__operand_kind_names_dn47h3wmpl"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"baseValue","null","multiple","ordered","default","variable","other"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__operand_kind_names_dn47h3wmpl"() FROM PUBLIC;

CREATE FUNCTION "qti"."__put_outcome_names_xa6y6svypk"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"forbidden","mismatch","missing"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__put_outcome_names_xa6y6svypk"() FROM PUBLIC;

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

CREATE FUNCTION "qti"."__response_rename_kind_names_vx6ngga6gj"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"renamed","split","unscored-text"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__response_rename_kind_names_vx6ngga6gj"() FROM PUBLIC;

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

CREATE FUNCTION "qti"."__slot_encoding_names_givemixcvl"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"jsonString","jsonValue","xmlAttribute"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__slot_encoding_names_givemixcvl"() FROM PUBLIC;

CREATE FUNCTION "qti"."__slot_fill_names_gpl3326ywy"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"media","xml"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__slot_fill_names_gpl3326ywy"() FROM PUBLIC;

CREATE FUNCTION "qti"."__standing_names_dagtrpd4d3"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"live","withdrawn"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__standing_names_dagtrpd4d3"() FROM PUBLIC;

CREATE FUNCTION "qti"."__structure_attribute_name_names_o5nq2vvjsy"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"href","identifier","navigationMode","submissionMode","title"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__structure_attribute_name_names_o5nq2vvjsy"() FROM PUBLIC;

CREATE FUNCTION "qti"."__structure_rule_kind_names_dxzib6afnh"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"branchRule","preCondition"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__structure_rule_kind_names_dxzib6afnh"() FROM PUBLIC;

CREATE FUNCTION "qti"."__submission_mode_names_ihmg3iyv22"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"individual","simultaneous"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__submission_mode_names_ihmg3iyv22"() FROM PUBLIC;

CREATE FUNCTION "qti"."__test_mode_kind_names_3sbsgkatp3"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"navigation","submission"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__test_mode_kind_names_3sbsgkatp3"() FROM PUBLIC;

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

CREATE FUNCTION "qti"."__choice_shape_live_yklc7ovt74"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__choice_shape_live_yklc7ovt74"() FROM PUBLIC;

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

CREATE FUNCTION "qti"."__feedback_type_live_5bk24dzjkj"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__feedback_type_live_5bk24dzjkj"() FROM PUBLIC;

CREATE FUNCTION "qti"."__interaction_kind_live_fjvhygyip3"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FFFFFC'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__interaction_kind_live_fjvhygyip3"() FROM PUBLIC;

CREATE FUNCTION "qti"."__interaction_type_live_tgalibqbie"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FFFFF0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__interaction_type_live_tgalibqbie"() FROM PUBLIC;

CREATE FUNCTION "qti"."__item_trait_kind_live_37qqae5kgi"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FE'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__item_trait_kind_live_37qqae5kgi"() FROM PUBLIC;

CREATE FUNCTION "qti"."__list_facet_live_7ww5pbhpp7"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'F8'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__list_facet_live_7ww5pbhpp7"() FROM PUBLIC;

CREATE FUNCTION "qti"."__list_op_live_6mt4454sk3"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'F8'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__list_op_live_6mt4454sk3"() FROM PUBLIC;

CREATE FUNCTION "qti"."__list_text_field_live_y2y6jruhxy"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FC'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__list_text_field_live_y2y6jruhxy"() FROM PUBLIC;

CREATE FUNCTION "qti"."__list_time_field_live_aquzlmz2p6"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__list_time_field_live_aquzlmz2p6"() FROM PUBLIC;

CREATE FUNCTION "qti"."__media_absent_status_live_xpdgacq5cv"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FF'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__media_absent_status_live_xpdgacq5cv"() FROM PUBLIC;

CREATE FUNCTION "qti"."__media_type_live_l5trs7as3x"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FFFFF0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__media_type_live_l5trs7as3x"() FROM PUBLIC;

CREATE FUNCTION "qti"."__media_verdict_live_5rrmnsexeg"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__media_verdict_live_5rrmnsexeg"() FROM PUBLIC;

CREATE FUNCTION "qti"."__metadata_facet_kind_live_kmmyjiludq"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__metadata_facet_kind_live_kmmyjiludq"() FROM PUBLIC;

CREATE FUNCTION "qti"."__navigation_mode_live_6xkdepk5cz"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__navigation_mode_live_6xkdepk5cz"() FROM PUBLIC;

CREATE FUNCTION "qti"."__operand_kind_live_ofyxr6g3yt"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FE'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__operand_kind_live_ofyxr6g3yt"() FROM PUBLIC;

CREATE FUNCTION "qti"."__put_outcome_live_3sh7bbxgqs"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'E0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__put_outcome_live_3sh7bbxgqs"() FROM PUBLIC;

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

CREATE FUNCTION "qti"."__response_rename_kind_live_fxbwep3qsl"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'E0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__response_rename_kind_live_fxbwep3qsl"() FROM PUBLIC;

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

CREATE FUNCTION "qti"."__structure_attribute_name_live_vlrqp2q2iz"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'F8'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__structure_attribute_name_live_vlrqp2q2iz"() FROM PUBLIC;

CREATE FUNCTION "qti"."__structure_rule_kind_live_txeaj6dzoh"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__structure_rule_kind_live_txeaj6dzoh"() FROM PUBLIC;

CREATE FUNCTION "qti"."__submission_mode_live_zjnwusihdh"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__submission_mode_live_zjnwusihdh"() FROM PUBLIC;

CREATE FUNCTION "qti"."__test_mode_kind_live_nch6w5mxl3"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__test_mode_kind_live_nch6w5mxl3"() FROM PUBLIC;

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

CREATE DOMAIN "qti"."media_type" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 24 THEN "pg_catalog"."get_bit"("qti"."__media_type_live_l5trs7as3x"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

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

CREATE DOMAIN "qti"."__text_vg6ns7axef" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 178956971) IS TRUE);

CREATE FUNCTION "qti"."__row_kbpnlsq6rp"("p1" "qti"."__text_vg6ns7axef") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_vg6ns7axef") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_vg6ns7axef") = "pg_catalog"."char_length"($1::"qti"."__text_vg6ns7axef") ELSE NOT $1::"qti"."__text_vg6ns7axef" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_vg6ns7axef", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_kbpnlsq6rp"("qti"."__text_vg6ns7axef") FROM PUBLIC;

CREATE DOMAIN "qti"."__param_prompts_term_fdipgblwgh" AS "qti"."__text_vg6ns7axef";

CREATE DOMAIN "qti"."__param_version_prompt_prompt_folded_h54pcjndgm" AS "qti"."__text_vg6ns7axef";

CREATE DOMAIN "qti"."__param_term_pg34woqklt" AS "qti"."__text_vg6ns7axef";

CREATE DOMAIN "qti"."__param_title_folded_smwpxm44b7" AS "qti"."__text_vg6ns7axef";

CREATE DOMAIN "qti"."__text_hukpkp6zfi" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 128 AND VALUE ~ '\A(?:(?:fallback|step|codemod) [0-9a-z]+(?:\-[0-9a-z]+)*|C\-[0-9A-Z]+(?:\-[0-9A-Z]+)*)\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__param_version_repairs_repair_szkdqqlmsi" AS "qti"."__text_hukpkp6zfi";

CREATE DOMAIN "qti"."__text_tyirqatj7j" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 128 AND VALUE ~ '\A[\u0009\u000A\u000D -\uFFFD\U00010000-\U0010FFFF]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE FUNCTION "qti"."__row_klin5ldi6k"("p1" "qti"."__text_tyirqatj7j") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_tyirqatj7j") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_tyirqatj7j") = "pg_catalog"."char_length"($1::"qti"."__text_tyirqatj7j") ELSE NOT $1::"qti"."__text_tyirqatj7j" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_tyirqatj7j", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_klin5ldi6k"("qti"."__text_tyirqatj7j") FROM PUBLIC;

CREATE DOMAIN "qti"."__text_biufq35fez" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 2048 AND VALUE ~ '\A[\u0001-\~]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__param_title_order_2behlaoffs" AS "qti"."__text_biufq35fez";

CREATE DOMAIN "qti"."__text_r56z55hzo2" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 255 AND VALUE ~ '\A[\u0009\u000A\u000D -\uFFFD\U00010000-\U0010FFFF]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE FUNCTION "qti"."__row_xa7j7w2ppi"("p1" "qti"."__text_r56z55hzo2") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_r56z55hzo2") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_r56z55hzo2") = "pg_catalog"."char_length"($1::"qti"."__text_r56z55hzo2") ELSE NOT $1::"qti"."__text_r56z55hzo2" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_r56z55hzo2", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_xa7j7w2ppi"("qti"."__text_r56z55hzo2") FROM PUBLIC;

CREATE DOMAIN "qti"."__text_4mr7cxz3mp" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 16 AND VALUE ~ '\A[0-9a-z]+\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__text_m67ef6lq5w" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 503 AND VALUE ~ '\A[\u0009\u000A\u000D -\uFFFD\U00010000-\U0010FFFF]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE FUNCTION "qti"."__row_zjpbck6bdo"("p1" "qti"."__text_m67ef6lq5w") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_m67ef6lq5w") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_m67ef6lq5w") = "pg_catalog"."char_length"($1::"qti"."__text_m67ef6lq5w") ELSE NOT $1::"qti"."__text_m67ef6lq5w" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_m67ef6lq5w", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_zjpbck6bdo"("qti"."__text_m67ef6lq5w") FROM PUBLIC;

CREATE DOMAIN "qti"."__param_name_7e7yfys22u" AS "qti"."__text_m67ef6lq5w";

CREATE DOMAIN "qti"."__text_otlzqfgi2h" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 1536) IS TRUE);

CREATE FUNCTION "qti"."__row_aljrpkxk2j"("p1" "qti"."__text_otlzqfgi2h") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_otlzqfgi2h") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_otlzqfgi2h") = "pg_catalog"."char_length"($1::"qti"."__text_otlzqfgi2h") ELSE NOT $1::"qti"."__text_otlzqfgi2h" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_otlzqfgi2h", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_aljrpkxk2j"("qti"."__text_otlzqfgi2h") FROM PUBLIC;

CREATE DOMAIN "qti"."__param_identifier_folded_5vveycpana" AS "qti"."__text_otlzqfgi2h";

CREATE DOMAIN "qti"."__text_bjfxs3mdq2" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 16777216) IS TRUE);

CREATE FUNCTION "qti"."__row_527usi4hoi"("p1" "qti"."__text_bjfxs3mdq2") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_bjfxs3mdq2") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_bjfxs3mdq2") = "pg_catalog"."char_length"($1::"qti"."__text_bjfxs3mdq2") ELSE NOT $1::"qti"."__text_bjfxs3mdq2" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_bjfxs3mdq2", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_527usi4hoi"("qti"."__text_bjfxs3mdq2") FROM PUBLIC;

CREATE DOMAIN "qti"."__text_lnwt7qfxxr" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 512 AND VALUE ~ '\A[ -\~\u0080-\U0010FFFF]+\Z'::"pg_catalog"."text") IS TRUE);

CREATE FUNCTION "qti"."__row_27ymjuxbxk"("p1" "qti"."__text_lnwt7qfxxr") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_lnwt7qfxxr") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_lnwt7qfxxr") = "pg_catalog"."char_length"($1::"qti"."__text_lnwt7qfxxr") ELSE NOT $1::"qti"."__text_lnwt7qfxxr" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_lnwt7qfxxr", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_27ymjuxbxk"("qti"."__text_lnwt7qfxxr") FROM PUBLIC;

CREATE DOMAIN "qti"."__param_edits_identifier_cpb4paegsa" AS "qti"."__text_lnwt7qfxxr";

CREATE DOMAIN "qti"."__param_keys_identifier_7uk6zancbx" AS "qti"."__text_lnwt7qfxxr";

CREATE DOMAIN "qti"."__param_sent_keys_identifier_u5ric7axhd" AS "qti"."__text_lnwt7qfxxr";

CREATE DOMAIN "qti"."__param_identifier_dthpwtwmrz" AS "qti"."__text_lnwt7qfxxr";

CREATE DOMAIN "qti"."__param_source_identifier_bfjevmwxwk" AS "qti"."__text_lnwt7qfxxr";

CREATE DOMAIN "qti"."__text_r4xjke3ypi" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 512 AND VALUE ~ '\A[\u0009\u000A\u000D -\uFFFD\U00010000-\U0010FFFF]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE FUNCTION "qti"."__row_k6nr22ncbz"("p1" "qti"."__text_r4xjke3ypi") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_r4xjke3ypi") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_r4xjke3ypi") = "pg_catalog"."char_length"($1::"qti"."__text_r4xjke3ypi") ELSE NOT $1::"qti"."__text_r4xjke3ypi" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_r4xjke3ypi", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_k6nr22ncbz"("qti"."__text_r4xjke3ypi") FROM PUBLIC;

CREATE DOMAIN "qti"."__text_my2el2mew7" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 1024) IS TRUE);

CREATE FUNCTION "qti"."__row_kyvufww7gf"("p1" "qti"."__text_my2el2mew7") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_my2el2mew7") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_my2el2mew7") = "pg_catalog"."char_length"($1::"qti"."__text_my2el2mew7") ELSE NOT $1::"qti"."__text_my2el2mew7" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_my2el2mew7", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_kyvufww7gf"("qti"."__text_my2el2mew7") FROM PUBLIC;

CREATE DOMAIN "qti"."__param_meta_all_path_nd2szxp5tc" AS "qti"."__text_my2el2mew7";

CREATE DOMAIN "qti"."__param_meta_all_ne_path_72xqqmnfu6" AS "qti"."__text_my2el2mew7";

CREATE DOMAIN "qti"."__param_meta_any_path_6dznzdndki" AS "qti"."__text_my2el2mew7";

CREATE DOMAIN "qti"."__param_meta_any_ne_path_yoymyvm5wn" AS "qti"."__text_my2el2mew7";

CREATE DOMAIN "qti"."__param_metadata_strings_path_2qqagrt5vt" AS "qti"."__text_my2el2mew7";

CREATE DOMAIN "qti"."__param_path_4s4jbldsvw" AS "qti"."__text_my2el2mew7";

CREATE DOMAIN "qti"."__text_viybvx6n34" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 790 AND VALUE ~ '\A(?:[\u0001-\-0-\@\[\]-\`\{-\U0010FFFF][\u0001-\.0-\[\]-\U0010FFFF]*|\.[\u0001-\-0-\[\]-\U0010FFFF][\u0001-\.0-\[\]-\U0010FFFF]*|\.\.[\u0001-\.0-\[\]-\U0010FFFF]+|[A-Za-z](?:[\u0001-\.0-9\;-\[\]-\U0010FFFF][\u0001-\.0-\[\]-\U0010FFFF]*)?)(?:\/(?:[\u0001-\-0-\[\]-\U0010FFFF][\u0001-\.0-\[\]-\U0010FFFF]*|\.[\u0001-\-0-\[\]-\U0010FFFF][\u0001-\.0-\[\]-\U0010FFFF]*|\.\.[\u0001-\.0-\[\]-\U0010FFFF]+))*\Z'::"pg_catalog"."text") IS TRUE);

CREATE FUNCTION "qti"."__row_yn4nmfezbc"("p1" "qti"."__text_viybvx6n34") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_viybvx6n34") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_viybvx6n34") = "pg_catalog"."char_length"($1::"qti"."__text_viybvx6n34") ELSE NOT $1::"qti"."__text_viybvx6n34" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_viybvx6n34", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_yn4nmfezbc"("qti"."__text_viybvx6n34") FROM PUBLIC;

CREATE DOMAIN "qti"."__param_path_zi2stbqwig" AS "qti"."__text_viybvx6n34";

CREATE DOMAIN "qti"."__text_gkfqs6u7lv" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 178956971 AND VALUE ~ '\A[\"\-0-9\[fnt\{][ -\U0010FFFF]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE FUNCTION "qti"."__row_ogzdyii7fc"("p1" "qti"."__text_gkfqs6u7lv") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_gkfqs6u7lv") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_gkfqs6u7lv") = "pg_catalog"."char_length"($1::"qti"."__text_gkfqs6u7lv") ELSE NOT $1::"qti"."__text_gkfqs6u7lv" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_gkfqs6u7lv", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_ogzdyii7fc"("qti"."__text_gkfqs6u7lv") FROM PUBLIC;

CREATE DOMAIN "qti"."__param_set_metadata_value_blsiye3hnr" AS "qti"."__text_gkfqs6u7lv";

CREATE DOMAIN "qti"."__text_wbzfh3hlph" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 2048 AND VALUE ~ '\A[\u0009\u000A\u000D -\uFFFD\U00010000-\U0010FFFF]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE FUNCTION "qti"."__row_umdufzhro6"("p1" "qti"."__text_wbzfh3hlph") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_wbzfh3hlph") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_wbzfh3hlph") = "pg_catalog"."char_length"($1::"qti"."__text_wbzfh3hlph") ELSE NOT $1::"qti"."__text_wbzfh3hlph" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_wbzfh3hlph", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_umdufzhro6"("qti"."__text_wbzfh3hlph") FROM PUBLIC;

CREATE DOMAIN "qti"."__text_lrmd2myv2u" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 255) IS TRUE);

CREATE FUNCTION "qti"."__row_lsejgdgypl"("p1" "qti"."__text_lrmd2myv2u") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_lrmd2myv2u") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_lrmd2myv2u") = "pg_catalog"."char_length"($1::"qti"."__text_lrmd2myv2u") ELSE NOT $1::"qti"."__text_lrmd2myv2u" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_lrmd2myv2u", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_lsejgdgypl"("qti"."__text_lrmd2myv2u") FROM PUBLIC;

CREATE DOMAIN "qti"."__param_test_tools_tool_eucjt5jj27" AS "qti"."__text_lrmd2myv2u";

CREATE DOMAIN "qti"."__text_mb4mzfzd2y" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 256) IS TRUE);

CREATE FUNCTION "qti"."__row_mw47szc45z"("p1" "qti"."__text_mb4mzfzd2y") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_mb4mzfzd2y") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_mb4mzfzd2y") = "pg_catalog"."char_length"($1::"qti"."__text_mb4mzfzd2y") ELSE NOT $1::"qti"."__text_mb4mzfzd2y" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_mb4mzfzd2y", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_mw47szc45z"("qti"."__text_mb4mzfzd2y") FROM PUBLIC;

CREATE DOMAIN "qti"."__text_hyov7n5kkc" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 512) IS TRUE);

CREATE FUNCTION "qti"."__row_qzrz3uplbr"("p1" "qti"."__text_hyov7n5kkc") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_hyov7n5kkc") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_hyov7n5kkc") = "pg_catalog"."char_length"($1::"qti"."__text_hyov7n5kkc") ELSE NOT $1::"qti"."__text_hyov7n5kkc" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_hyov7n5kkc", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_qzrz3uplbr"("qti"."__text_hyov7n5kkc") FROM PUBLIC;

CREATE DOMAIN "qti"."__param_keys_identifier_muebfg6utc" AS "qti"."__text_hyov7n5kkc";

CREATE DOMAIN "qti"."__param_questions_question_id_wmxoatjiew" AS "qti"."__text_hyov7n5kkc";

CREATE DOMAIN "qti"."__param_identifier_fleknwjj5i" AS "qti"."__text_hyov7n5kkc";

CREATE DOMAIN "qti"."__param_lesson_id_4grypfteav" AS "qti"."__text_hyov7n5kkc";

CREATE DOMAIN "qti"."__param_question_id_7ahb5xvb36" AS "qti"."__text_hyov7n5kkc";

CREATE DOMAIN "qti"."__param_user_id_umxafpcg25" AS "qti"."__text_hyov7n5kkc";

CREATE DOMAIN "qti"."__text_pitlhzcjbk" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 320 AND VALUE ~ '\A[\u0001-\.0-\U0010FFFF]+\/[0-9a-f]{40}\.[0-9a-z]+\Z'::"pg_catalog"."text") IS TRUE);

CREATE FUNCTION "qti"."__row_n5fq2vyhfe"("p1" "qti"."__text_pitlhzcjbk") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_pitlhzcjbk") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_pitlhzcjbk") = "pg_catalog"."char_length"($1::"qti"."__text_pitlhzcjbk") ELSE NOT $1::"qti"."__text_pitlhzcjbk" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_pitlhzcjbk", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_n5fq2vyhfe"("qti"."__text_pitlhzcjbk") FROM PUBLIC;

CREATE DOMAIN "qti"."__param_names_content_name_dnhxfygk4m" AS "qti"."__text_pitlhzcjbk";

CREATE DOMAIN "qti"."__text_223td4tbse" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 255 AND VALUE ~ '\A[A-Z\_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\U00010000-\U000EFFFF][\-\.0-9A-Z\_a-z\u00B7\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u037D\u037F-\u1FFF\u200C\u200D\u203F\u2040\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\U00010000-\U000EFFFF]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE FUNCTION "qti"."__row_ff7tcfxrf7"("p1" "qti"."__text_223td4tbse") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_223td4tbse") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_223td4tbse") = "pg_catalog"."char_length"($1::"qti"."__text_223td4tbse") ELSE NOT $1::"qti"."__text_223td4tbse" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_223td4tbse", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_ff7tcfxrf7"("qti"."__text_223td4tbse") FROM PUBLIC;

CREATE DOMAIN "qti"."__param_choice_renames_fresh_uoxmnfyffh" AS "qti"."__text_223td4tbse";

CREATE DOMAIN "qti"."__param_choice_renames_response_bcp5yftius" AS "qti"."__text_223td4tbse";

CREATE DOMAIN "qti"."__param_gap_renames_copy_cbldegg7b5" AS "qti"."__text_223td4tbse";

CREATE DOMAIN "qti"."__param_gap_renames_gap_pm5vbblemh" AS "qti"."__text_223td4tbse";

CREATE DOMAIN "qti"."__param_gap_renames_response_6a4bp2z3mz" AS "qti"."__text_223td4tbse";

CREATE DOMAIN "qti"."__param_response_renames_fresh_hfg7a7lme7" AS "qti"."__text_223td4tbse";

CREATE DOMAIN "qti"."__param_response_shapes_response_6fbu7x26gh" AS "qti"."__text_223td4tbse";

CREATE DOMAIN "qti"."__param_response_shifts_response_acl7btbyqs" AS "qti"."__text_223td4tbse";

CREATE DOMAIN "qti"."__text_sirotaokjh" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 4096) IS TRUE);

CREATE DOMAIN "qti"."__param_before_vcjbkfbt7z" AS "qti"."__text_sirotaokjh";

CREATE DOMAIN "qti"."__param_from_sia7rj4gen" AS "qti"."__text_sirotaokjh";

CREATE DOMAIN "qti"."__text_avfs7tfm26" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 2048) IS TRUE);

CREATE FUNCTION "qti"."__row_ufvgqluvhw"("p1" "qti"."__text_avfs7tfm26") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_avfs7tfm26") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_avfs7tfm26") = "pg_catalog"."char_length"($1::"qti"."__text_avfs7tfm26") ELSE NOT $1::"qti"."__text_avfs7tfm26" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_avfs7tfm26", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_ufvgqluvhw"("qti"."__text_avfs7tfm26") FROM PUBLIC;

CREATE DOMAIN "qti"."__param_item_facets_value_2imbrgqkd7" AS "qti"."__text_avfs7tfm26";

CREATE DOMAIN "qti"."__param_metadata_facets_value_6rojxq5dd3" AS "qti"."__text_avfs7tfm26";

CREATE DOMAIN "qti"."__param_modes_value_7hevdh6r3r" AS "qti"."__text_avfs7tfm26";

CREATE DOMAIN "qti"."__param_text_all_value_6lz6ds4nfa" AS "qti"."__text_avfs7tfm26";

CREATE DOMAIN "qti"."__param_text_all_ne_value_zf74x4x2is" AS "qti"."__text_avfs7tfm26";

CREATE DOMAIN "qti"."__param_text_any_value_5jkuxnsjpm" AS "qti"."__text_avfs7tfm26";

CREATE DOMAIN "qti"."__param_text_any_ne_value_fqap2jhwwa" AS "qti"."__text_avfs7tfm26";

CREATE DOMAIN "qti"."__param_version_item_type_item_type_uqohdikrkk" AS "qti"."__text_avfs7tfm26";

CREATE DOMAIN "qti"."__param_version_test_modes_value_vtri7l46me" AS "qti"."__text_avfs7tfm26";

CREATE DOMAIN "qti"."__param_before_g7bjzqbpq4" AS "qti"."__text_avfs7tfm26";

CREATE DOMAIN "qti"."__param_from_pcklrh7kt5" AS "qti"."__text_avfs7tfm26";

CREATE DOMAIN "qti"."__param_owner_deucchhnox" AS "qti"."__text_avfs7tfm26";

CREATE DOMAIN "qti"."__param_value_ki4663ewye" AS "qti"."__text_avfs7tfm26";

CREATE DOMAIN "qti"."__text_rxh6ocower" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 255 AND VALUE ~ '\A[ -\~\u0080-\U0010FFFF]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE FUNCTION "qti"."__row_4br4qpfq2v"("p1" "qti"."__text_rxh6ocower") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_rxh6ocower") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_rxh6ocower") = "pg_catalog"."char_length"($1::"qti"."__text_rxh6ocower") ELSE NOT $1::"qti"."__text_rxh6ocower" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_rxh6ocower", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_4br4qpfq2v"("qti"."__text_rxh6ocower") FROM PUBLIC;

CREATE DOMAIN "qti"."__param_choice_renames_old_cr4kgtb57j" AS "qti"."__text_rxh6ocower";

CREATE DOMAIN "qti"."__param_response_renames_old_dthhidjdhm" AS "qti"."__text_rxh6ocower";

CREATE DOMAIN "qti"."__text_jxk56jn7en" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (VALUE ~ '\A[\u0009\u000A\u000D -\uFFFD\U00010000-\U0010FFFF]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE FUNCTION "qti"."__row_vvcq7hbmas"("p1" "qti"."__text_jxk56jn7en") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_jxk56jn7en") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_jxk56jn7en") = "pg_catalog"."char_length"($1::"qti"."__text_jxk56jn7en") ELSE NOT $1::"qti"."__text_jxk56jn7en" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_jxk56jn7en", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_vvcq7hbmas"("qti"."__text_jxk56jn7en") FROM PUBLIC;

CREATE DOMAIN "qti"."__text_mcueyxbyk2" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 256 AND VALUE ~ '\A[\!-\~]+\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__param_subject_subject_gz36mjtcx3" AS "qti"."__text_mcueyxbyk2";

CREATE DOMAIN "qti"."__text_iiclq33jga" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (VALUE ~ '\A(?:[\+\/-9A-Za-z]{4})*(?:[\+\/-9A-Za-z]{2}[048AEIMQUYcgkosw]\=|[\+\/-9A-Za-z][AQgw]\=\=)?\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "qti"."__param_sent_keys_key_774uqev3ef" AS "qti"."__text_iiclq33jga";

CREATE DOMAIN "qti"."__param_sent_key_2kpaiinqn6" AS "qti"."__text_iiclq33jga";

CREATE DOMAIN "qti"."__text_rq2ysxttxs" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 268435454) IS TRUE);

CREATE FUNCTION "qti"."__row_yrg6mxx4xk"("p1" "qti"."__text_rq2ysxttxs") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_rq2ysxttxs") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_rq2ysxttxs") = "pg_catalog"."char_length"($1::"qti"."__text_rq2ysxttxs") ELSE NOT $1::"qti"."__text_rq2ysxttxs" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_rq2ysxttxs", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_yrg6mxx4xk"("qti"."__text_rq2ysxttxs") FROM PUBLIC;

CREATE DOMAIN "qti"."__param_meta_all_value_ul3csuoqpe" AS "qti"."__text_rq2ysxttxs";

CREATE DOMAIN "qti"."__param_meta_all_ne_value_f3evds2taa" AS "qti"."__text_rq2ysxttxs";

CREATE DOMAIN "qti"."__param_meta_any_value_slw66iy6lm" AS "qti"."__text_rq2ysxttxs";

CREATE DOMAIN "qti"."__param_meta_any_ne_value_3ptdwp542x" AS "qti"."__text_rq2ysxttxs";

CREATE DOMAIN "qti"."__param_metadata_strings_value_glkbnbzsce" AS "qti"."__text_rq2ysxttxs";

CREATE DOMAIN "qti"."__param_value_62vtoenbmj" AS "qti"."__text_rq2ysxttxs";

CREATE DOMAIN "timeback_stored"."change_source" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__change_source_live_veygudovff"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."choice_set" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__choice_set_live_2ile3rojqi"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."choice_shape" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__choice_shape_live_yklc7ovt74"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."feedback_type" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__feedback_type_live_5bk24dzjkj"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."interaction_type" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 24 THEN "pg_catalog"."get_bit"("qti"."__interaction_type_live_tgalibqbie"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."list_facet" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__list_facet_live_7ww5pbhpp7"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."list_op" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__list_op_live_6mt4454sk3"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."list_text_field" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__list_text_field_live_y2y6jruhxy"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."list_time_field" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__list_time_field_live_aquzlmz2p6"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."media_absent_status" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__media_absent_status_live_xpdgacq5cv"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."media_verdict" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__media_verdict_live_5rrmnsexeg"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."metadata_facet_kind" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__metadata_facet_kind_live_kmmyjiludq"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."put_outcome" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__put_outcome_live_3sh7bbxgqs"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."response_rename_kind" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__response_rename_kind_live_fxbwep3qsl"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."slot_encoding" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__slot_encoding_live_qlmdv7lilx"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."slot_fill" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__slot_fill_live_mzkm63ywor"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."standing" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__standing_live_6k5alp45wn"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."structure_attribute_name" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__structure_attribute_name_live_vlrqp2q2iz"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."structure_rule_kind" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__structure_rule_kind_live_txeaj6dzoh"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."test_mode_kind" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__test_mode_kind_live_nch6w5mxl3"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "timeback_stored"."version_content" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__version_content_live_6udry6z5l6"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE TYPE "qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks" AS ("package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks" FROM PUBLIC;

CREATE TYPE "qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr" AS ("package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8");

REVOKE ALL ON TYPE "qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_change_revision_e3yl2lbp4q" AS ("floor" bigint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "revision" bigint, "seq" bigint, "source" smallint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_change_revision_e3yl2lbp4q" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_choice_rename_weoaznd4cj" AS ("forward" boolean, "fresh" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "number" bigint, "old" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "place" bigint, "renames" bigint, "response" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "set" smallint, "shape" smallint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_choice_rename_weoaznd4cj" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_content_json_vflbmwksik" AS ("content_digest" "pg_catalog"."bytea", "octets" bigint, "slots" bigint, "text" "pg_catalog"."bytea", "xml_slots" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_content_json_vflbmwksik" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_content_raw_xml_epzxu3ibfr" AS ("content_digest" "pg_catalog"."bytea", "place" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_content_raw_xml_epzxu3ibfr" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_current_change_i2d6nhcmb2" AS ("at" bigint, "created_at" bigint, "has_metadata" boolean, "has_owner" boolean, "has_tools" boolean, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "metadata_seq" bigint, "owner_seq" bigint, "revision" bigint, "seq" bigint, "standing" smallint, "tools_seq" bigint, "updated_at" bigint, "version" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_current_change_i2d6nhcmb2" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_declaration_name_3gkulzvmrz" AS ("cardinality" smallint, "declaration_kind" smallint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_declaration_name_3gkulzvmrz" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_document_grfc5wfno2" AS ("digest" "pg_catalog"."bytea", "extractor" smallint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "root" smallint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_document_grfc5wfno2" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_document_change_hyb4adahsr" AS ("at" bigint, "created_at" bigint, "floor" bigint, "has_metadata" boolean, "has_owner" boolean, "has_tools" boolean, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "metadata_seq" bigint, "owner_seq" bigint, "prior" bigint, "seq" bigint, "source" smallint, "standing" smallint, "tools_seq" bigint, "updated_at" bigint, "version" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_document_change_hyb4adahsr" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_document_key_qvkead6pya" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "identifier_folded" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "name" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "ordinal" bigint, "ordinal_floor" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_document_key_qvkead6pya" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_document_metadata_7axn3q37wp" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "seq" bigint, "strings" bigint, "value" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_document_metadata_7axn3q37wp" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_document_owner_4r6abw5oxx" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "owner" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "seq" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_document_owner_4r6abw5oxx" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_document_reference_heobsauxrr" AS ("kind" smallint, "name" smallint, "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "scope" smallint, "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_document_reference_heobsauxrr" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_document_version_5nnadv22my" AS ("content" smallint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "number" bigint, "prior" bigint, "seq" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_document_version_5nnadv22my" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_feedback_a4o5vnjoas" AS ("created_at" bigint, "has_question" boolean, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "lesson_id" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "ordinal" bigint, "ordinal_floor" bigint, "text_digest" "pg_catalog"."bytea", "type" smallint, "updated_at" bigint, "user_id" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "version" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_feedback_a4o5vnjoas" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_feedback_question_m7iuvpkr2t" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "ordinal" bigint, "question_id" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "type" smallint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_feedback_question_m7iuvpkr2t" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_feedback_question_withdrawn_vet7nd3ktx" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "ordinal" bigint, "question_id" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_feedback_question_withdrawn_vet7nd3ktx" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_feedback_withdrawn_m3puyayezw" AS ("at" bigint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "ordinal" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_feedback_withdrawn_m3puyayezw" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_gap_rename_vc4mpg3gmr" AS ("copy" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "gap" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "number" bigint, "place" bigint, "response" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_gap_rename_vc4mpg3gmr" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_interaction_45utnirmww" AS ("declaration_kind" smallint, "kind" smallint, "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "response_identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_interaction_45utnirmww" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_item_mode_ccnoizxnwp" AS ("adaptive" boolean, "has_autoplay" boolean, "has_partial_credit" boolean, "has_template_processing" boolean, "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "root" smallint, "time_dependent" boolean, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_item_mode_ccnoizxnwp" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_item_ref_trait_eljrgrnr2l" AS ("package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "trait" smallint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_item_ref_trait_eljrgrnr2l" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_item_ref_trait_item_5a63ij2j72" AS ("document" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "item_package" "pg_catalog"."bytea", "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "trait" smallint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_item_ref_trait_item_5a63ij2j72" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_item_trait_vo7oncxvgj" AS ("package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "trait" smallint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_item_trait_vo7oncxvgj" FROM PUBLIC;

CREATE TYPE "qti"."__delta_olds_item_trait_vvsy3jbnnh" AS ("package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "trait" smallint);

REVOKE ALL ON TYPE "qti"."__delta_olds_item_trait_vvsy3jbnnh" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_json_slot_y72buppxyn" AS ("after" bigint, "content_digest" "pg_catalog"."bytea", "encoding" smallint, "fill" smallint, "from" bigint, "octets" bigint, "place" bigint, "slots" bigint, "to" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_json_slot_y72buppxyn" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_live_entry_mtf4yy4v45" AS ("at" bigint, "created_at" bigint, "has_metadata" boolean, "has_owner" boolean, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "identifier_folded" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "metadata_seq" bigint, "ordinal" bigint, "owner_seq" bigint, "title_folded" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "title_order" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "updated_at" bigint, "version" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_live_entry_mtf4yy4v45" FROM PUBLIC;

CREATE TYPE "qti"."__delta_olds_live_entry_pltwxx5bz6" AS ("at" bigint, "created_at" bigint, "has_metadata" boolean, "has_owner" boolean, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "identifier_folded" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "metadata_seq" bigint, "ordinal" bigint, "owner_seq" bigint, "title_folded" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "title_order" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "updated_at" bigint, "version" bigint);

REVOKE ALL ON TYPE "qti"."__delta_olds_live_entry_pltwxx5bz6" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_media_absent_y2x3uxzdut" AS ("status" smallint, "url_digest" "pg_catalog"."bytea", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_media_absent_y2x3uxzdut" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_media_address_62llrxfdxj" AS ("url" "pg_catalog"."bytea", "url_digest" "pg_catalog"."bytea", "verdict" smallint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_media_address_62llrxfdxj" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_media_url_p6nwk5tgbb" AS ("extension" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "media_digest" "pg_catalog"."bytea", "url_digest" "pg_catalog"."bytea", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_media_url_p6nwk5tgbb" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_metadata_facet_ubsi5uhnd2" AS ("facet" smallint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "seq" bigint, "value" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_metadata_facet_ubsi5uhnd2" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_reference_target_xcvtqyqyj4" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "name" smallint, "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "ref_kind" smallint, "scope" smallint, "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_reference_target_xcvtqyqyj4" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_repaired_revision_xwbqwj2vc3" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "seq" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_repaired_revision_xwbqwj2vc3" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_response_rename_qmo3svnsra" AS ("copy" bigint, "fresh" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "number" bigint, "old" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "place" bigint, "rename_kind" smallint, "renamed_responses" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_response_rename_qmo3svnsra" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_response_shape_uldwxqyfq2" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "number" bigint, "response" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "shape" smallint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_response_shape_uldwxqyfq2" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_response_value_shift_kwyqfapi2x" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "number" bigint, "offset" numeric, "response" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_response_value_shift_kwyqfapi2x" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_section_cvm6djjb4d" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "ordinal" bigint, "package" "pg_catalog"."bytea", "part" bigint, "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "scope_kind" smallint, "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_section_cvm6djjb4d" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_structure_attribute_hkuz2sctiw" AS ("name" smallint, "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "scope_kind" smallint, "start" bigint, "value" "pg_catalog"."bytea", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_structure_attribute_hkuz2sctiw" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_structure_rule_olopca7hln" AS ("json" "pg_catalog"."bytea", "owner" bigint, "owner_kind" smallint, "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "place" bigint, "prior" bigint, "rule" smallint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_structure_rule_olopca7hln" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_structure_section_pwfuhkqrt5" AS ("fixed" boolean, "ordinal" bigint, "package" "pg_catalog"."bytea", "part" bigint, "part_start" bigint, "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "prior" bigint, "required" boolean, "scope_kind" smallint, "start" bigint, "visible" boolean, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_structure_section_pwfuhkqrt5" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_structured_test_part_xe3wbtu7hj" AS ("ordinal" bigint, "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_structured_test_part_xe3wbtu7hj" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_structured_test_section_gd6k3engqa" AS ("package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_structured_test_section_gd6k3engqa" FROM PUBLIC;

CREATE TYPE "qti"."__delta_olds_structured_test_section_jie322sja2" AS ("package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint);

REVOKE ALL ON TYPE "qti"."__delta_olds_structured_test_section_jie322sja2" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_subsection_nj5fqzxaff" AS ("package" "pg_catalog"."bytea", "parent" bigint, "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "section" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_subsection_nj5fqzxaff" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_test_member_vpzirmrlr5" AS ("document" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "item" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "item_package" "pg_catalog"."bytea", "k" bigint, "kind" smallint, "name" smallint, "package" "pg_catalog"."bytea", "part" bigint, "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "root" smallint, "scope_kind" smallint, "section" bigint, "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_test_member_vpzirmrlr5" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_test_part_ff7t7z2bdl" AS ("navigation" smallint, "ordinal" bigint, "package" "pg_catalog"."bytea", "part" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "parts" bigint, "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "scope_kind" smallint, "start" bigint, "submission" smallint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_test_part_ff7t7z2bdl" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_test_structure_mzqpy7to75" AS ("package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "root" smallint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_test_structure_mzqpy7to75" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_test_tools_heymrqnsll" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "seq" bigint, "tools" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_test_tools_heymrqnsll" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_typed_declaration_name_onpuo25nis" AS ("base_type" smallint, "cardinality" smallint, "declaration_kind" smallint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_typed_declaration_name_onpuo25nis" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_version_document_ssljzspt5c" AS ("digest" "pg_catalog"."bytea", "extractor" smallint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "name" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "number" bigint, "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "renamed_responses" bigint, "renames" bigint, "repairs" bigint, "root_title_digest" "pg_catalog"."bytea", "seq" bigint, "source" "pg_catalog"."bytea", "source_identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "title_digest" "pg_catalog"."bytea", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_version_document_ssljzspt5c" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_version_item_count_di574pe22n" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "items" bigint, "kind" smallint, "number" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_version_item_count_di574pe22n" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_version_item_type_36hculkjbr" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "item_type" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "number" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_version_item_type_36hculkjbr" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_version_prompt_e7jhmbgdpy" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "number" bigint, "prompt_folded" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_version_prompt_e7jhmbgdpy" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_version_test_mode_trwj2kh7e4" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "mode" smallint, "number" bigint, "value" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_version_test_mode_trwj2kh7e4" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_canonical_57_db_38239_a_2_b_70_f_0_zi37qd5b7p" AS ("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks" "qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[], "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr" "qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_canonical_57_db_38239_a_2_b_70_f_0_zi37qd5b7p" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_change_revision_gbcxtvhc4d" AS ("__delta_news_change_revision_e3yl2lbp4q" "qti"."__delta_news_change_revision_e3yl2lbp4q"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_change_revision_gbcxtvhc4d" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_choice_rename_4qzfoasoc6" AS ("__delta_news_choice_rename_weoaznd4cj" "qti"."__delta_news_choice_rename_weoaznd4cj"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_choice_rename_4qzfoasoc6" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_content_json_xnr5zk7bfg" AS ("__delta_news_content_json_vflbmwksik" "qti"."__delta_news_content_json_vflbmwksik"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_content_json_xnr5zk7bfg" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_content_raw_xml_xuctpit6qv" AS ("__delta_news_content_raw_xml_epzxu3ibfr" "qti"."__delta_news_content_raw_xml_epzxu3ibfr"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_content_raw_xml_xuctpit6qv" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_current_change_zjmfrqwdao" AS ("__delta_news_current_change_i2d6nhcmb2" "qti"."__delta_news_current_change_i2d6nhcmb2"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_current_change_zjmfrqwdao" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_declaration_name_sqvirc3hqi" AS ("__delta_news_declaration_name_3gkulzvmrz" "qti"."__delta_news_declaration_name_3gkulzvmrz"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_declaration_name_sqvirc3hqi" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_document_key_wjhrov2vxs" AS ("__delta_news_document_key_qvkead6pya" "qti"."__delta_news_document_key_qvkead6pya"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_document_key_wjhrov2vxs" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_document_metadata_xjzlblqjku" AS ("__delta_news_document_metadata_7axn3q37wp" "qti"."__delta_news_document_metadata_7axn3q37wp"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_document_metadata_xjzlblqjku" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_document_reference_qdfljwmn6e" AS ("__delta_news_document_reference_heobsauxrr" "qti"."__delta_news_document_reference_heobsauxrr"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_document_reference_qdfljwmn6e" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_document_version_7clg3hgmvq" AS ("__delta_news_document_version_5nnadv22my" "qti"."__delta_news_document_version_5nnadv22my"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_document_version_7clg3hgmvq" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_feedback_gvcqbwje2f" AS ("__delta_news_feedback_a4o5vnjoas" "qti"."__delta_news_feedback_a4o5vnjoas"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_feedback_gvcqbwje2f" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_feedback_question_withdrawn_cm3bk2qoyx" AS ("__delta_news_feedback_question_withdrawn_vet7nd3ktx" "qti"."__delta_news_feedback_question_withdrawn_vet7nd3ktx"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_feedback_question_withdrawn_cm3bk2qoyx" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_gap_rename_qzsygt7wjh" AS ("__delta_news_gap_rename_vc4mpg3gmr" "qti"."__delta_news_gap_rename_vc4mpg3gmr"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_gap_rename_qzsygt7wjh" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_interaction_xr47wchevu" AS ("__delta_news_interaction_45utnirmww" "qti"."__delta_news_interaction_45utnirmww"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_interaction_xr47wchevu" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_item_mode_3kakgs2wdn" AS ("__delta_news_item_mode_ccnoizxnwp" "qti"."__delta_news_item_mode_ccnoizxnwp"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_item_mode_3kakgs2wdn" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_item_ref_trait_fe4a2qfktv" AS ("__delta_news_item_ref_trait_eljrgrnr2l" "qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_item_ref_trait_fe4a2qfktv" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_item_ref_trait_item_ltyyqjkdlk" AS ("__delta_news_item_ref_trait_item_5a63ij2j72" "qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_item_ref_trait_item_ltyyqjkdlk" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_json_slot_y5qatvqljc" AS ("__delta_news_json_slot_y72buppxyn" "qti"."__delta_news_json_slot_y72buppxyn"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_json_slot_y5qatvqljc" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_live_entry_v2ykzql2kw" AS ("__delta_news_live_entry_mtf4yy4v45" "qti"."__delta_news_live_entry_mtf4yy4v45"[], "__delta_olds_live_entry_pltwxx5bz6" "qti"."__delta_olds_live_entry_pltwxx5bz6"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_live_entry_v2ykzql2kw" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_media_absent_d7r7m6gqf7" AS ("__delta_news_media_absent_y2x3uxzdut" "qti"."__delta_news_media_absent_y2x3uxzdut"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_media_absent_d7r7m6gqf7" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_media_address_5rnowc7dve" AS ("__delta_news_media_address_62llrxfdxj" "qti"."__delta_news_media_address_62llrxfdxj"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_media_address_5rnowc7dve" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_media_url_es4mmrgndh" AS ("__delta_news_media_url_p6nwk5tgbb" "qti"."__delta_news_media_url_p6nwk5tgbb"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_media_url_es4mmrgndh" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_reference_target_qvsph7gvkj" AS ("__delta_news_reference_target_xcvtqyqyj4" "qti"."__delta_news_reference_target_xcvtqyqyj4"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_reference_target_qvsph7gvkj" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_repaired_revision_2gomk2x6ut" AS ("__delta_news_repaired_revision_xwbqwj2vc3" "qti"."__delta_news_repaired_revision_xwbqwj2vc3"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_repaired_revision_2gomk2x6ut" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_response_rename_cxnt36qkdm" AS ("__delta_news_response_rename_qmo3svnsra" "qti"."__delta_news_response_rename_qmo3svnsra"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_response_rename_cxnt36qkdm" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_response_shape_ixua3cr7jn" AS ("__delta_news_response_shape_uldwxqyfq2" "qti"."__delta_news_response_shape_uldwxqyfq2"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_response_shape_ixua3cr7jn" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_response_value_shift_ykkpb55q23" AS ("__delta_news_response_value_shift_kwyqfapi2x" "qti"."__delta_news_response_value_shift_kwyqfapi2x"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_response_value_shift_ykkpb55q23" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_section_25bw7ed2jw" AS ("__delta_news_section_cvm6djjb4d" "qti"."__delta_news_section_cvm6djjb4d"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_section_25bw7ed2jw" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_structure_attribute_2nhsqnrbgf" AS ("__delta_news_structure_attribute_hkuz2sctiw" "qti"."__delta_news_structure_attribute_hkuz2sctiw"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_structure_attribute_2nhsqnrbgf" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_structure_rule_4relutpg7t" AS ("__delta_news_structure_rule_olopca7hln" "qti"."__delta_news_structure_rule_olopca7hln"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_structure_rule_4relutpg7t" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_structure_section_ica6rv2s3o" AS ("__delta_news_structure_section_pwfuhkqrt5" "qti"."__delta_news_structure_section_pwfuhkqrt5"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_structure_section_ica6rv2s3o" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_structured_test_part_tikxieyzql" AS ("__delta_news_structured_test_part_xe3wbtu7hj" "qti"."__delta_news_structured_test_part_xe3wbtu7hj"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_structured_test_part_tikxieyzql" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_subsection_dage4x5nti" AS ("__delta_news_subsection_nj5fqzxaff" "qti"."__delta_news_subsection_nj5fqzxaff"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_subsection_dage4x5nti" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_test_member_xd4qqn45bq" AS ("__delta_news_test_member_vpzirmrlr5" "qti"."__delta_news_test_member_vpzirmrlr5"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_test_member_xd4qqn45bq" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_test_part_xhdsoq2s4q" AS ("__delta_news_test_part_ff7t7z2bdl" "qti"."__delta_news_test_part_ff7t7z2bdl"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_test_part_xhdsoq2s4q" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_test_structure_tczbjpono2" AS ("__delta_news_test_structure_mzqpy7to75" "qti"."__delta_news_test_structure_mzqpy7to75"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_test_structure_tczbjpono2" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_test_tools_y2xdkwj5h6" AS ("__delta_news_test_tools_heymrqnsll" "qti"."__delta_news_test_tools_heymrqnsll"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_test_tools_y2xdkwj5h6" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_version_document_5opdp44s22" AS ("__delta_news_version_document_ssljzspt5c" "qti"."__delta_news_version_document_ssljzspt5c"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_version_document_5opdp44s22" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_version_item_count_3s53ylqmpw" AS ("__delta_news_version_item_count_di574pe22n" "qti"."__delta_news_version_item_count_di574pe22n"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_version_item_count_3s53ylqmpw" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_version_prompt_xkpypudwis" AS ("__delta_news_version_prompt_e7jhmbgdpy" "qti"."__delta_news_version_prompt_e7jhmbgdpy"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_version_prompt_xkpypudwis" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__refuse"("state" "pg_catalog"."text", "constraint_name" "pg_catalog"."text", "detail" "pg_catalog"."text") RETURNS boolean
LANGUAGE plpgsql VOLATILE PARALLEL SAFE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RAISE EXCEPTION 'grizzle refused the statement' USING ERRCODE = "state", CONSTRAINT = "constraint_name", DETAIL = "detail";
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__borrow"("ids" bigint[], "exclusive" boolean[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "taken" "pg_catalog"."text";
BEGIN
  FOR "at" IN 1 .. "pg_catalog"."cardinality"("ids") LOOP "taken" := CASE WHEN ("exclusive")["at"] THEN "pg_catalog"."pg_advisory_xact_lock"(("ids")["at"]) ELSE "pg_catalog"."pg_advisory_xact_lock_shared"(("ids")["at"]) END::"pg_catalog"."text"; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__borrow"(bigint[], boolean[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__borrow_escalating"("ids" bigint[], "exclusive" boolean[], "reserve" bigint, "bulk" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "taken_id" bigint;
  "taken_exclusive" boolean;
  "taken_ids" bigint[];
  "taken_modes" boolean[];
  "taken_place" bigint;
BEGIN
  "taken_ids" := '{}'::bigint[];
  "taken_modes" := '{}'::boolean[];
  FOR "taken_id", "taken_exclusive", "taken_place" IN WITH "r1"("c1", "c2", "c3", "c4") AS (SELECT ("ids")["r3"."c3"], ("exclusive")["r3"."c3"], "r3"."c3", ("ids")["r3"."c3"] & (-281474976710656)::bigint FROM "pg_catalog"."generate_subscripts"("ids", 1) AS "r3"("c3")), "r2"("c4", "c6", "c7", "c8") AS (SELECT "r4"."c4", "r4"."c6", "r4"."c7", ("r4"."c5" + 1::bigint) * "pg_catalog"."sum"(CASE WHEN "r4"."c7" THEN 1::bigint ELSE 0::bigint END) OVER () <= "pg_catalog"."current_setting"('max_locks_per_transaction'::"pg_catalog"."text")::integer - "reserve" - COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_held'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer - "pg_catalog"."sum"(CASE WHEN "r4"."c7" THEN 0::bigint ELSE "r4"."c5" END) OVER () FROM (SELECT "r5"."c4", "pg_catalog"."count"(*), "pg_catalog"."min"("r5"."c3"), "r5"."c4" = ANY ("bulk") AND NOT "r5"."c4" = ANY (COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_shared_kinds'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]) FROM "r1" AS "r5" GROUP BY "r5"."c4") AS "r4"("c4", "c5", "c6", "c7")) SELECT DISTINCT "r6"."c1", "r6"."c2", "r6"."c3" FROM (SELECT "r7"."c1", "r7"."c2", "r7"."c3" FROM (SELECT "r8"."c1", "r8"."c2", "r8"."c3" FROM "r1" AS "r8" JOIN "r2" AS "r9" ON "r9"."c4" = "r8"."c4" WHERE NOT "r9"."c7" OR "r9"."c8" OFFSET 0) AS "r7"("c1", "c2", "c3") UNION ALL SELECT "r10"."c1", "r10"."c2", "r10"."c3" FROM (SELECT "r11"."c4", NOT "r11"."c8", "r11"."c6" FROM "r2" AS "r11" WHERE "r11"."c7" OFFSET 0) AS "r10"("c1", "c2", "c3")) AS "r6"("c1", "c2", "c3") ORDER BY "r6"."c3", "r6"."c1" LOOP PERFORM CASE WHEN "taken_exclusive" THEN "pg_catalog"."pg_advisory_xact_lock"("taken_id") ELSE "pg_catalog"."pg_advisory_xact_lock_shared"("taken_id") END; "taken_ids" := "taken_ids" || "taken_id"; "taken_modes" := "taken_modes" || "taken_exclusive"; END LOOP;
  PERFORM "pg_catalog"."set_config"('grizzle.__borrow_held'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_held'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + "pg_catalog"."cardinality"("taken_ids"))::"pg_catalog"."text", true), "pg_catalog"."set_config"('grizzle.__borrow_shared_kinds'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_shared_kinds'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || ARRAY(SELECT ("taken_ids")["r12"."c1"] FROM "pg_catalog"."generate_subscripts"("taken_ids", 1) AS "r12"("c1") WHERE NOT ("taken_modes")["r12"."c1"] AND ("taken_ids")["r12"."c1"] = ("taken_ids")["r12"."c1"] & (-281474976710656)::bigint ORDER BY "r12"."c1"))::"pg_catalog"."text", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__borrow_escalating"(bigint[], boolean[], bigint, bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__now_moved"() RETURNS bigint
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF "pg_catalog"."has_function_privilege"("pg_catalog"."current_setting"('session_authorization'::"pg_catalog"."text"), '"qti"."__now"()'::"pg_catalog"."text", 'EXECUTE'::"pg_catalog"."text") AND "pg_catalog"."current_setting"('grizzle.clock'::"pg_catalog"."text", true) <> ''::"pg_catalog"."text" THEN IF NOT "pg_catalog"."current_setting"('grizzle.clock'::"pg_catalog"."text")::bigint BETWEEN (-211813488000000000)::bigint AND 9222425352054775806::bigint THEN RAISE EXCEPTION 'the moved clock''s instant grizzle.clock is outside the instants a clock holds' USING ERRCODE = '22008'::"pg_catalog"."text"; END IF; RETURN (("pg_catalog"."current_setting"('grizzle.clock'::"pg_catalog"."text")::bigint::"pg_catalog"."numeric" + 946684800000000::numeric))::bigint; END IF;
  RETURN ("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "pg_catalog"."transaction_timestamp"()) * 1000000::numeric)::bigint;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__now_moved"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__now"() RETURNS bigint
LANGUAGE sql VOLATILE SECURITY INVOKER
RETURN CASE WHEN "pg_catalog"."current_setting"('grizzle.clock'::"pg_catalog"."text", true) <> ''::"pg_catalog"."text" THEN "qti"."__now_moved"() ELSE ("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "pg_catalog"."transaction_timestamp"()) * 1000000::numeric)::bigint END;

REVOKE EXECUTE ON FUNCTION "qti"."__now"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__snapshot_guard"("fingerprint" "pg_catalog"."text") RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "verdict" "pg_catalog"."text";
BEGIN
  "verdict" := COALESCE((SELECT "r1"."c1" FROM (SELECT CASE WHEN NOT "r2"."complete" THEN 'migrating'::"pg_catalog"."text" WHEN "r2"."target" = "pg_catalog"."decode"("fingerprint", 'hex'::"pg_catalog"."text") THEN 'admitted'::"pg_catalog"."text" ELSE 'migrated'::"pg_catalog"."text" END FROM "qti"."__ledger_head" AS "r2" OFFSET 0) AS "r1"("c1")), 'migrated'::"pg_catalog"."text");
  IF "verdict" = 'migrating'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a grizzle migration of this schema is running or stopped part-way' USING ERRCODE = '55Z02'::"pg_catalog"."text"; ELSIF "verdict" <> 'admitted'::"pg_catalog"."text" THEN RAISE EXCEPTION 'the latest grizzle migration of this schema is not the snapshot of this Db' USING ERRCODE = '55Z01'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__claims"() RETURNS "pg_catalog"."text"
LANGUAGE plpgsql VOLATILE PARALLEL RESTRICTED SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN (SELECT "r1"."c1" FROM (SELECT CASE WHEN "pg_catalog"."left"(COALESCE("pg_catalog"."current_setting"('grizzle.claims'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), 64) = "pg_catalog"."encode"("pg_catalog"."sha256"("pg_catalog"."uuid_send"("r2"."__secret") || "pg_catalog"."sha256"("pg_catalog"."convert_to"((("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "pg_catalog"."transaction_timestamp"()) * 1000000::numeric)::bigint)::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."substring"(COALESCE("pg_catalog"."current_setting"('grizzle.claims'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), 65), 'UTF8'::"pg_catalog"."text"))), 'hex'::"pg_catalog"."text") THEN "pg_catalog"."substring"(COALESCE("pg_catalog"."current_setting"('grizzle.claims'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), 65) ELSE ''::"pg_catalog"."text" END FROM "qti"."__sessions" AS "r2" WHERE "r2"."__pid" = "pg_catalog"."pg_backend_pid"() OFFSET 0) AS "r1"("c1"));
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__claims"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__enter_claims"("key" "pg_catalog"."uuid", "document" "pg_catalog"."text") RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF NOT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__secret" = "key" FROM "qti"."__sessions" AS "r2" WHERE "r2"."__pid" = "pg_catalog"."pg_backend_pid"() OFFSET 0) AS "r1"("c1")), false) THEN RAISE EXCEPTION 'these claims are refused: the key is not this session''s secret, or no seal sealed it' USING ERRCODE = '28Z01'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."set_config"('grizzle.claims'::"pg_catalog"."text", "pg_catalog"."encode"("pg_catalog"."sha256"("pg_catalog"."uuid_send"("key") || "pg_catalog"."sha256"("pg_catalog"."convert_to"((("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "pg_catalog"."transaction_timestamp"()) * 1000000::numeric)::bigint)::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "document", 'UTF8'::"pg_catalog"."text"))), 'hex'::"pg_catalog"."text") || "document", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__seal_session"() RETURNS "pg_catalog"."uuid"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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

CREATE OR REPLACE FUNCTION "qti"."__truncate_guard"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RAISE EXCEPTION 'a TRUNCATE of a table removes its rows past every law and stored relation over them' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", CONSTRAINT = '__truncate'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'delete its rows: a DELETE is judged'::"pg_catalog"."text";
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__truncate_guard"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__borrow_counts"("tables" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "held_schema" "pg_catalog"."text";
  "held_name" "pg_catalog"."text";
  "held_oid" bigint;
  "held_key" integer;
  "held_zero" boolean;
  "held_empty" boolean;
  "held_index" "pg_catalog"."text";
BEGIN
  FOR "held_schema", "held_name", "held_oid", "held_key" IN SELECT (SELECT "r2"."c1" FROM (SELECT "r3"."nspname"::"pg_catalog"."text" FROM "pg_catalog"."pg_namespace" AS "r3" WHERE "r3"."oid" = "r1"."relnamespace" OFFSET 0) AS "r2"("c1")), "r1"."relname"::"pg_catalog"."text", "r1"."oid"::bigint, "r1"."oid"::integer FROM "pg_catalog"."pg_class" AS "r1" WHERE "r1"."oid" = ANY ("tables") ORDER BY "r1"."oid" LOOP "held_empty" := CASE WHEN "held_oid" = ('"qti"."adaptive_pool_item"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."adaptive_pool_item" AS "r5" OFFSET 0) AS "r4") WHEN "held_oid" = ('"qti"."adaptive_ref"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."adaptive_ref" AS "r7" OFFSET 0) AS "r6") WHEN "held_oid" = ('"qti"."adaptive_ref_target"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."adaptive_ref_target" AS "r9" OFFSET 0) AS "r8") WHEN "held_oid" = ('"qti"."adaptive_section"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."adaptive_section" AS "r11" OFFSET 0) AS "r10") WHEN "held_oid" = ('"timeback_stored"."body_content"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."body_content" AS "r13" OFFSET 0) AS "r12") WHEN "held_oid" = ('"timeback_stored"."body_slot"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."body_slot" AS "r15" OFFSET 0) AS "r14") WHEN "held_oid" = ('"timeback_stored"."change_revision"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."change_revision" AS "r17" OFFSET 0) AS "r16") WHEN "held_oid" = ('"qti"."choice"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."choice" AS "r19" OFFSET 0) AS "r18") WHEN "held_oid" = ('"timeback_stored"."choice_rename"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."choice_rename" AS "r21" OFFSET 0) AS "r20") WHEN "held_oid" = ('"qti"."content"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."content" AS "r23" OFFSET 0) AS "r22") WHEN "held_oid" = ('"timeback_stored"."content_json"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."content_json" AS "r25" OFFSET 0) AS "r24") WHEN "held_oid" = ('"timeback_stored"."content_raw_xml"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."content_raw_xml" AS "r27" OFFSET 0) AS "r26") WHEN "held_oid" = ('"qti"."custom_operator_call"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."custom_operator_call" AS "r29" OFFSET 0) AS "r28") WHEN "held_oid" = ('"qti"."custom_operator_definition"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."custom_operator_definition" AS "r31" OFFSET 0) AS "r30") WHEN "held_oid" = ('"qti"."custom_operator_operand"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."custom_operator_operand" AS "r33" OFFSET 0) AS "r32") WHEN "held_oid" = ('"qti"."declaration_name"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."declaration_name" AS "r35" OFFSET 0) AS "r34") WHEN "held_oid" = ('"qti"."digital_material"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."digital_material" AS "r37" OFFSET 0) AS "r36") WHEN "held_oid" = ('"qti"."document"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."document" AS "r39" OFFSET 0) AS "r38") WHEN "held_oid" = ('"timeback_stored"."document_change"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."document_change" AS "r41" OFFSET 0) AS "r40") WHEN "held_oid" = ('"timeback_stored"."document_key"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."document_key" AS "r43" OFFSET 0) AS "r42") WHEN "held_oid" = ('"timeback_stored"."document_metadata"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."document_metadata" AS "r45" OFFSET 0) AS "r44") WHEN "held_oid" = ('"timeback_stored"."document_owner"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."document_owner" AS "r47" OFFSET 0) AS "r46") WHEN "held_oid" = ('"qti"."document_reference"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."document_reference" AS "r49" OFFSET 0) AS "r48") WHEN "held_oid" = ('"timeback_stored"."document_version"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."document_version" AS "r51" OFFSET 0) AS "r50") WHEN "held_oid" = ('"timeback_stored"."feedback"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."feedback" AS "r53" OFFSET 0) AS "r52") WHEN "held_oid" = ('"timeback_stored"."feedback_question"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."feedback_question" AS "r55" OFFSET 0) AS "r54") WHEN "held_oid" = ('"timeback_stored"."feedback_question_withdrawn"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."feedback_question_withdrawn" AS "r57" OFFSET 0) AS "r56") WHEN "held_oid" = ('"timeback_stored"."feedback_text"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."feedback_text" AS "r59" OFFSET 0) AS "r58") WHEN "held_oid" = ('"timeback_stored"."feedback_withdrawn"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."feedback_withdrawn" AS "r61" OFFSET 0) AS "r60") WHEN "held_oid" = ('"qti"."foreign_prefixed_read"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."foreign_prefixed_read" AS "r63" OFFSET 0) AS "r62") WHEN "held_oid" = ('"timeback_stored"."gap_rename"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."gap_rename" AS "r65" OFFSET 0) AS "r64") WHEN "held_oid" = ('"qti"."interaction"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."interaction" AS "r67" OFFSET 0) AS "r66") WHEN "held_oid" = ('"qti"."interaction_expected_length"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."interaction_expected_length" AS "r69" OFFSET 0) AS "r68") WHEN "held_oid" = ('"qti"."interaction_expected_lines"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."interaction_expected_lines" AS "r71" OFFSET 0) AS "r70") WHEN "held_oid" = ('"qti"."item_mode"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."item_mode" AS "r73" OFFSET 0) AS "r72") WHEN "held_oid" = ('"qti"."item_ref_section"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."item_ref_section" AS "r75" OFFSET 0) AS "r74") WHEN "held_oid" = ('"qti"."item_ref_trait"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."item_ref_trait" AS "r77" OFFSET 0) AS "r76") WHEN "held_oid" = ('"timeback_stored"."json_slot"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."json_slot" AS "r79" OFFSET 0) AS "r78") WHEN "held_oid" = ('"timeback_stored"."json_slot_media"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."json_slot_media" AS "r81" OFFSET 0) AS "r80") WHEN "held_oid" = ('"qti"."late_submission"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."late_submission" AS "r83" OFFSET 0) AS "r82") WHEN "held_oid" = ('"qti"."max_attempts"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."max_attempts" AS "r85" OFFSET 0) AS "r84") WHEN "held_oid" = ('"qti"."max_time"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."max_time" AS "r87" OFFSET 0) AS "r86") WHEN "held_oid" = ('"qti"."media"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."media" AS "r89" OFFSET 0) AS "r88") WHEN "held_oid" = ('"timeback_stored"."media_absent"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."media_absent" AS "r91" OFFSET 0) AS "r90") WHEN "held_oid" = ('"timeback_stored"."media_address"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."media_address" AS "r93" OFFSET 0) AS "r92") WHEN "held_oid" = ('"timeback_stored"."media_content_name"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."media_content_name" AS "r95" OFFSET 0) AS "r94") WHEN "held_oid" = ('"timeback_stored"."media_file"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."media_file" AS "r97" OFFSET 0) AS "r96") WHEN "held_oid" = ('"qti"."media_reference"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."media_reference" AS "r99" OFFSET 0) AS "r98") WHEN "held_oid" = ('"timeback_stored"."media_url"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."media_url" AS "r101" OFFSET 0) AS "r100") WHEN "held_oid" = ('"timeback_stored"."metadata_facet"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."metadata_facet" AS "r103" OFFSET 0) AS "r102") WHEN "held_oid" = ('"timeback_stored"."metadata_string"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."metadata_string" AS "r105" OFFSET 0) AS "r104") WHEN "held_oid" = ('"qti"."min_time"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."min_time" AS "r107" OFFSET 0) AS "r106") WHEN "held_oid" = ('"timeback_stored"."module_path"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."module_path" AS "r109" OFFSET 0) AS "r108") WHEN "held_oid" = ('"qti"."normal_maximum"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."normal_maximum" AS "r111" OFFSET 0) AS "r110") WHEN "held_oid" = ('"qti"."operand_literal"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."operand_literal" AS "r113" OFFSET 0) AS "r112") WHEN "held_oid" = ('"qti"."operand_variable"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."operand_variable" AS "r115" OFFSET 0) AS "r114") WHEN "held_oid" = ('"qti"."outcome_external_scored"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."outcome_external_scored" AS "r117" OFFSET 0) AS "r116") WHEN "held_oid" = ('"qti"."outcome_hidden_from_candidate"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."outcome_hidden_from_candidate" AS "r119" OFFSET 0) AS "r118") WHEN "held_oid" = ('"qti"."package"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."package" AS "r121" OFFSET 0) AS "r120") WHEN "held_oid" = ('"qti"."package_manifest"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."package_manifest" AS "r123" OFFSET 0) AS "r122") WHEN "held_oid" = ('"qti"."packaged_reference"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."packaged_reference" AS "r125" OFFSET 0) AS "r124") WHEN "held_oid" = ('"timeback_stored"."put_attempt"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."put_attempt" AS "r127" OFFSET 0) AS "r126") WHEN "held_oid" = ('"timeback_stored"."reference_target"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."reference_target" AS "r129" OFFSET 0) AS "r128") WHEN "held_oid" = ('"timeback_stored"."repaired_revision"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."repaired_revision" AS "r131" OFFSET 0) AS "r130") WHEN "held_oid" = ('"timeback_stored"."response_rename"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."response_rename" AS "r133" OFFSET 0) AS "r132") WHEN "held_oid" = ('"timeback_stored"."response_shape"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."response_shape" AS "r135" OFFSET 0) AS "r134") WHEN "held_oid" = ('"timeback_stored"."response_value_shift"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."response_value_shift" AS "r137" OFFSET 0) AS "r136") WHEN "held_oid" = ('"timeback_stored"."revision_floor"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."revision_floor" AS "r139" OFFSET 0) AS "r138") WHEN "held_oid" = ('"qti"."rubric_block_view"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."rubric_block_view" AS "r141" OFFSET 0) AS "r140") WHEN "held_oid" = ('"qti"."scope"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."scope" AS "r143" OFFSET 0) AS "r142") WHEN "held_oid" = ('"qti"."scorer_rubric"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."scorer_rubric" AS "r145" OFFSET 0) AS "r144") WHEN "held_oid" = ('"qti"."section"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."section" AS "r147" OFFSET 0) AS "r146") WHEN "held_oid" = ('"qti"."section_shuffle"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."section_shuffle" AS "r149" OFFSET 0) AS "r148") WHEN "held_oid" = ('"qti"."session_control"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."session_control" AS "r151" OFFSET 0) AS "r150") WHEN "held_oid" = ('"timeback_stored"."source_bytes"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."source_bytes" AS "r153" OFFSET 0) AS "r152") WHEN "held_oid" = ('"timeback_stored"."source_slot"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."source_slot" AS "r155" OFFSET 0) AS "r154") WHEN "held_oid" = ('"timeback_stored"."structure_attribute"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."structure_attribute" AS "r157" OFFSET 0) AS "r156") WHEN "held_oid" = ('"timeback_stored"."structure_item_ref"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."structure_item_ref" AS "r159" OFFSET 0) AS "r158") WHEN "held_oid" = ('"timeback_stored"."structure_nested_ref"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."structure_nested_ref" AS "r161" OFFSET 0) AS "r160") WHEN "held_oid" = ('"timeback_stored"."structure_outcome"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."structure_outcome" AS "r163" OFFSET 0) AS "r162") WHEN "held_oid" = ('"timeback_stored"."structure_part"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."structure_part" AS "r165" OFFSET 0) AS "r164") WHEN "held_oid" = ('"timeback_stored"."structure_rule"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."structure_rule" AS "r167" OFFSET 0) AS "r166") WHEN "held_oid" = ('"timeback_stored"."structure_section"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."structure_section" AS "r169" OFFSET 0) AS "r168") WHEN "held_oid" = ('"qti"."subsection"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."subsection" AS "r171" OFFSET 0) AS "r170") WHEN "held_oid" = ('"qti"."test_identifier"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."test_identifier" AS "r173" OFFSET 0) AS "r172") WHEN "held_oid" = ('"qti"."test_member"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."test_member" AS "r175" OFFSET 0) AS "r174") WHEN "held_oid" = ('"qti"."test_part"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."test_part" AS "r177" OFFSET 0) AS "r176") WHEN "held_oid" = ('"qti"."test_part_title"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."test_part_title" AS "r179" OFFSET 0) AS "r178") WHEN "held_oid" = ('"qti"."test_root"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."test_root" AS "r181" OFFSET 0) AS "r180") WHEN "held_oid" = ('"timeback_stored"."test_structure"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."test_structure" AS "r183" OFFSET 0) AS "r182") WHEN "held_oid" = ('"timeback_stored"."test_tool"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."test_tool" AS "r185" OFFSET 0) AS "r184") WHEN "held_oid" = ('"timeback_stored"."test_tools"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."test_tools" AS "r187" OFFSET 0) AS "r186") WHEN "held_oid" = ('"timeback_stored"."title_bytes"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."title_bytes" AS "r189" OFFSET 0) AS "r188") WHEN "held_oid" = ('"qti"."typed_declaration_name"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."typed_declaration_name" AS "r191" OFFSET 0) AS "r190") WHEN "held_oid" = ('"qti"."uncounting_end_attempt"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."uncounting_end_attempt" AS "r193" OFFSET 0) AS "r192") WHEN "held_oid" = ('"qti"."undeliverable_test"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."undeliverable_test" AS "r195" OFFSET 0) AS "r194") WHEN "held_oid" = ('"qti"."unlimited_attempts"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."unlimited_attempts" AS "r197" OFFSET 0) AS "r196") WHEN "held_oid" = ('"timeback_stored"."version_document"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_document" AS "r199" OFFSET 0) AS "r198") WHEN "held_oid" = ('"timeback_stored"."version_interaction"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_interaction" AS "r201" OFFSET 0) AS "r200") WHEN "held_oid" = ('"timeback_stored"."version_item_count"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_item_count" AS "r203" OFFSET 0) AS "r202") WHEN "held_oid" = ('"timeback_stored"."version_item_type"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_item_type" AS "r205" OFFSET 0) AS "r204") WHEN "held_oid" = ('"timeback_stored"."version_json"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_json" AS "r207" OFFSET 0) AS "r206") WHEN "held_oid" = ('"timeback_stored"."version_listing"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_listing" AS "r209" OFFSET 0) AS "r208") WHEN "held_oid" = ('"timeback_stored"."version_prompt"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_prompt" AS "r211" OFFSET 0) AS "r210") WHEN "held_oid" = ('"timeback_stored"."version_repair"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_repair" AS "r213" OFFSET 0) AS "r212") WHEN "held_oid" = ('"timeback_stored"."version_sent"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_sent" AS "r215" OFFSET 0) AS "r214") WHEN "held_oid" = ('"timeback_stored"."version_test_mode"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_test_mode" AS "r217" OFFSET 0) AS "r216") ELSE false END; "held_zero" := (SELECT "r218"."c1" FROM (SELECT "r219"."reltuples" = 0::real FROM "pg_catalog"."pg_class" AS "r219" WHERE "r219"."oid" = "held_oid" OFFSET 0) AS "r218"("c1")); IF "held_zero" OR "held_empty" THEN IF "pg_catalog"."pg_try_advisory_xact_lock"(1259, "held_key") THEN PERFORM "pg_catalog"."pg_restore_relation_stats"('schemaname'::"pg_catalog"."text", "held_schema", 'relname'::"pg_catalog"."text", "held_name", 'reltuples'::"pg_catalog"."text", '-1'::real); FOR "held_index" IN SELECT "r220"."relname"::"pg_catalog"."text" FROM "pg_catalog"."pg_class" AS "r220" WHERE "r220"."reltuples" = 0::real AND EXISTS (SELECT FROM (SELECT FROM "pg_catalog"."pg_index" AS "r222" WHERE "r222"."indexrelid" = "r220"."oid" AND "r222"."indrelid" = "held_oid" AND "r222"."indpred" IS NOT NULL OFFSET 0) AS "r221") ORDER BY "r220"."oid" LOOP PERFORM "pg_catalog"."pg_restore_relation_stats"('schemaname'::"pg_catalog"."text", "held_schema", 'relname'::"pg_catalog"."text", "held_index", 'reltuples'::"pg_catalog"."text", '-1'::real); END LOOP; ELSE PERFORM "pg_catalog"."pg_advisory_lock_shared"(1259, "held_key"); PERFORM "pg_catalog"."pg_advisory_unlock_shared"(1259, "held_key"); PERFORM "qti"."__borrow_counts"(ARRAY(SELECT "held_oid")); END IF; END IF; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__borrow_counts"(bigint[]) FROM PUBLIC;

COMMENT ON FUNCTION "qti"."__constant_623ogtd5je"() IS 'closed constant 3d1c88ec3dda3024428643ced8b6493c345c96b866bc9dadd18f88da0e7324bd';

COMMENT ON FUNCTION "qti"."__constant_i5lxnnqky7"() IS 'closed constant 9a44fce5b9f26582e79476da4fb870e9dfa5bad3bc1de200734f33dd1b19297d';

COMMENT ON FUNCTION "qti"."__constant_r7o7uui5qg"() IS 'closed constant c01b4e0967c93d588912728928cf569133bc5a102a5faea050b039669177abd4';

COMMENT ON FUNCTION "qti"."__text_digest_t4dd2q37je"("pg_catalog"."text") IS 'library function textDigest (5b799d45e1e1dfe16d79af784d61db69c85462f75c00d450340f92fd5f14b049)';

COMMENT ON FUNCTION "qti"."__adaptive_ref_role_names_pu7hhcukfx"() IS 'names of roster AdaptiveRefRole (fd1fe5f9753b1fc2bbc1c8c6fad96942f0948e6e505967ac56b4561b5bb3cba7)';

COMMENT ON FUNCTION "qti"."__base_type_names_ok3nu5nck4"() IS 'names of roster BaseType (457df6cdda1176578a2334d3d55d5fa83ba311b38213e6ccbfdc825bf848f5f6)';

COMMENT ON FUNCTION "qti"."__cardinality_names_kqiairsoqa"() IS 'names of roster Cardinality (8272fabe55ffa1673abf31d53be7d3238ae1bb7ab0504a922db5252364aa1f8c)';

COMMENT ON FUNCTION "qti"."__change_source_names_6jvri2ycko"() IS 'names of roster ChangeSource (35f7b8c1219c8e3e8475e557f102865a70fe342d9a27f056a75432060f712727)';

COMMENT ON FUNCTION "qti"."__choice_set_names_vh62gyjx3v"() IS 'names of roster ChoiceSet (b22cf99c29b777fa21e876fb27eed4fcdb87e91dc76a16819a731d6f471ca1ac)';

COMMENT ON FUNCTION "qti"."__choice_shape_names_uidhmopx56"() IS 'names of roster ChoiceShape (d4384bbb667841190d4dd6d93b4e9ed49c931d08cc8247a67429a539b0fd83b5)';

COMMENT ON FUNCTION "qti"."__declaration_kind_names_yiwglzlg2d"() IS 'names of roster DeclarationKind (d02ee5f3458157ce100fec72a057a151eaa04ff0b4930616bc51ac17de40c0c3)';

COMMENT ON FUNCTION "qti"."__document_root_names_jdb4rqp27x"() IS 'names of roster DocumentRoot (f8216600a299e579b21844a7a6bdb46cd536153ea53c3cb7079b3b6eb04b5453)';

COMMENT ON FUNCTION "qti"."__expression_language_names_zioejx5qtj"() IS 'names of roster ExpressionLanguage (83b8847039a639834b2cead540295268d6924410090d9b6023137367552d7b5b)';

COMMENT ON FUNCTION "qti"."__external_scored_names_xhglxmveve"() IS 'names of roster ExternalScored (9766f20e98c5ddd3fe859e90043995baf04334ea45491ef3754b1bcec073e79e)';

COMMENT ON FUNCTION "qti"."__extractor_version_names_pnqcma3e4l"() IS 'names of roster ExtractorVersion (6e69fa2db91261f4428b69df0d964da45716c890b0a82250c0930b08960dc902)';

COMMENT ON FUNCTION "qti"."__feedback_type_names_rejsqw4nki"() IS 'names of roster FeedbackType (fe9d0733be5371431fcd99e538608c665b721d368fb3cbe4c84efb01cfa8749e)';

COMMENT ON FUNCTION "qti"."__interaction_kind_names_biernh5uq4"() IS 'names of roster InteractionKind (fd7705f53f85da4c4d85ea2c45c45c992164776c63913b944e60e08b644df7d2)';

COMMENT ON FUNCTION "qti"."__interaction_type_names_ctnet3hbfk"() IS 'names of roster InteractionType (a13c2fa10f9f38cb1a522c8347c1beaa11398f032e91f576bd9bdc7798481674)';

COMMENT ON FUNCTION "qti"."__item_trait_kind_names_yhb2a6fqe3"() IS 'names of roster ItemTraitKind (78a8cc81603dc636aa91f0dc83e37e168b1f41181ec42bac2c1383570a56a791)';

COMMENT ON FUNCTION "qti"."__list_facet_names_abnd4qs7em"() IS 'names of roster ListFacet (30944a926c0663aa45b19787941e8b12426e690019cb83e04ace8b52642b1062)';

COMMENT ON FUNCTION "qti"."__list_op_names_m372m6rkd3"() IS 'names of roster ListOp (09126282eb41d1ab674ef2435b6e38a0098df58e6671b9d07149bd4ab677ca7d)';

COMMENT ON FUNCTION "qti"."__list_text_field_names_ryxkkee222"() IS 'names of roster ListTextField (d52119d838b7cfd42ea9dd44a8be6a22b448886b1b3e759161d15acb6ec4da8b)';

COMMENT ON FUNCTION "qti"."__list_time_field_names_wwt7dyf6zy"() IS 'names of roster ListTimeField (b7643c233290857f5b110f9d253c2e0226dde0cfb7ec657fca98433b424a535e)';

COMMENT ON FUNCTION "qti"."__media_absent_status_names_iqkfrdkdni"() IS 'names of roster MediaAbsentStatus (2d9e06c5363eea749bfc71f97b653dfadacdb070eef0bfdddb187ee1d6a9549d)';

COMMENT ON FUNCTION "qti"."__media_type_names_gaxb6w3oiq"() IS 'names of roster MediaType (76644816786a0d03e446b3772c68f646d342a634c19f4aa3dc93c76743bc2937)';

COMMENT ON FUNCTION "qti"."__media_verdict_names_4wk6rwavwu"() IS 'names of roster MediaVerdict (ea87481b831b1124f5ff9f8eb297b5797e2314b475cc7f8d0a4814d640f10635)';

COMMENT ON FUNCTION "qti"."__metadata_facet_kind_names_utvf4tnpa7"() IS 'names of roster MetadataFacetKind (6782fd73f87b9640d4970d33c776c75703e88bb066cfff4f5955fa7c50597c71)';

COMMENT ON FUNCTION "qti"."__navigation_mode_names_uhf5rddglr"() IS 'names of roster NavigationMode (212a6dff903123f392491c2f3ec3a31e72ad1c9ff480b4d16acd060b414c19f0)';

COMMENT ON FUNCTION "qti"."__operand_kind_names_dn47h3wmpl"() IS 'names of roster OperandKind (4f92024f3a9d87b17a014d7d81110799d197d9009d62c95e42b192e48bdd3f1b)';

COMMENT ON FUNCTION "qti"."__put_outcome_names_xa6y6svypk"() IS 'names of roster PutOutcome (33379f793285c42921452b4916d5beff3b6372499db417742e5e5a75ba0c1348)';

COMMENT ON FUNCTION "qti"."__reference_attribute_names_hv7jsu36dr"() IS 'names of roster ReferenceAttribute (06e805173a08066d319c2834d0bbfa9b4ec570ff8621a5d0aaca1b92c7e5ffd2)';

COMMENT ON FUNCTION "qti"."__reference_kind_names_yak4namoam"() IS 'names of roster ReferenceKind (bc63be9f41e8b0358fa12f56ea0f0b29407d154c25a1e1ef5e4e4b6df1007269)';

COMMENT ON FUNCTION "qti"."__reference_scope_names_dzxv6v5p64"() IS 'names of roster ReferenceScope (f48f0d81ab39da243fd76380f71b826b254cf76e4a618cb4f2fd9ee14c351c33)';

COMMENT ON FUNCTION "qti"."__response_rename_kind_names_vx6ngga6gj"() IS 'names of roster ResponseRenameKind (17641cac732bc9ad100781d30b74052abfecaca9e5f5844a93a7f31d35366767)';

COMMENT ON FUNCTION "qti"."__rubric_view_names_dyj7dabngc"() IS 'names of roster RubricView (8102c883254d7de5e1f64a5a70a13dfecf81ea7841fa19fc6b98e59a78cf9af1)';

COMMENT ON FUNCTION "qti"."__scope_kind_names_bcrdohbnnq"() IS 'names of roster ScopeKind (4ca5dabcf164db3abba531d205dbf676fe23f8cf2f32d6245bd7d0c7a5e14878)';

COMMENT ON FUNCTION "qti"."__session_setting_names_xrazri4wsi"() IS 'names of roster SessionSetting (ee57e26207e624596de9f7ad4a84662c416840ceef756cca21be846bbfa62f24)';

COMMENT ON FUNCTION "qti"."__slot_encoding_names_givemixcvl"() IS 'names of roster SlotEncoding (a9f534f8207143e7e08c6ea3e3cb828ce96ac12f6218c417ed604710ec9b0df4)';

COMMENT ON FUNCTION "qti"."__slot_fill_names_gpl3326ywy"() IS 'names of roster SlotFill (5a494879dca50e84f6b3d3321a2d598c2fdcd4719dc24ba92b0ce374b5fb65da)';

COMMENT ON FUNCTION "qti"."__standing_names_dagtrpd4d3"() IS 'names of roster Standing (0755a1253e7eddcb91e26825b28ab4b37c3ddea90e7a1a8d2d0db111c0672cbf)';

COMMENT ON FUNCTION "qti"."__structure_attribute_name_names_o5nq2vvjsy"() IS 'names of roster StructureAttributeName (8d2dad006256dd5423f49e532d483ba36986087bfbbb2f36ea40c32c2af77747)';

COMMENT ON FUNCTION "qti"."__structure_rule_kind_names_dxzib6afnh"() IS 'names of roster StructureRuleKind (a278c9b7911d1e1f5f8e535943980f1a805dab67f3eb68be34447a80da7efeac)';

COMMENT ON FUNCTION "qti"."__submission_mode_names_ihmg3iyv22"() IS 'names of roster SubmissionMode (055cb5dcf6ded4650f9f9e0bebd108d2a7135890205ed2890477351fafbdedf0)';

COMMENT ON FUNCTION "qti"."__test_mode_kind_names_3sbsgkatp3"() IS 'names of roster TestModeKind (ba63b2c25ff9d1d70b79914528d88d2ac7b029ed4942441144f8f42f5bba02c8)';

COMMENT ON FUNCTION "qti"."__undelivered_rule_names_bany6vjikt"() IS 'names of roster UndeliveredRule (cb799a706ed068d44c72bb19c0e3a2ef3c5456555ed7e1c3159b12db6261f114)';

COMMENT ON FUNCTION "qti"."__value_base_names_5tawyqpwn3"() IS 'names of roster ValueBase (3e369ace8bdf8d900eeff28b5392541681e1f4f34c80ddf0852922c355051943)';

COMMENT ON FUNCTION "qti"."__value_cardinality_names_3fmd3gwck2"() IS 'names of roster ValueCardinality (eb620439a8508e14eec07d5266919f6f650da8e14efae707c7a881f565d72364)';

COMMENT ON FUNCTION "qti"."__version_content_names_fa7d4ant3t"() IS 'names of roster VersionContent (f17497e725657bf60456de372b54c57098d653a52953318ca7593617b52e2f48)';

COMMENT ON FUNCTION "qti"."__adaptive_ref_role_live_s553yz2spr"() IS 'live codes of roster AdaptiveRefRole (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "qti"."__base_type_live_y3pmvhj7zb"() IS 'live codes of roster BaseType (617f7de81d947f0a4ce972c4fa31e07b38a66854077c4b89f41efde98eae2e66)';

COMMENT ON FUNCTION "qti"."__cardinality_live_qwvqhyiu3t"() IS 'live codes of roster Cardinality (b74579d3b64ecff081cab2731adb2464f839e99b2eed45d65b3c1547c74f2de1)';

COMMENT ON FUNCTION "qti"."__change_source_live_veygudovff"() IS 'live codes of roster ChangeSource (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__choice_set_live_2ile3rojqi"() IS 'live codes of roster ChoiceSet (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "qti"."__choice_shape_live_yklc7ovt74"() IS 'live codes of roster ChoiceShape (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__declaration_kind_live_uyajfwbwph"() IS 'live codes of roster DeclarationKind (b74579d3b64ecff081cab2731adb2464f839e99b2eed45d65b3c1547c74f2de1)';

COMMENT ON FUNCTION "qti"."__document_root_live_jlmhihohb4"() IS 'live codes of roster DocumentRoot (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "qti"."__expression_language_live_cgevljnuwm"() IS 'live codes of roster ExpressionLanguage (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "qti"."__external_scored_live_hkdona6cae"() IS 'live codes of roster ExternalScored (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__extractor_version_live_ibituntozj"() IS 'live codes of roster ExtractorVersion (d7a5edc3955cc1a7992fa761c9cc9bd7d80a48366065a6306e8b39e1ca3932ab)';

COMMENT ON FUNCTION "qti"."__feedback_type_live_5bk24dzjkj"() IS 'live codes of roster FeedbackType (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__interaction_kind_live_fjvhygyip3"() IS 'live codes of roster InteractionKind (353c22dba0760a976c37482500f5a91050d05025dbb5573e519b977038984be1)';

COMMENT ON FUNCTION "qti"."__interaction_type_live_tgalibqbie"() IS 'live codes of roster InteractionType (567d64af3e5bd0ad1534623c63ed4513027cb6c852ad3f72501186407adbd2d6)';

COMMENT ON FUNCTION "qti"."__item_trait_kind_live_37qqae5kgi"() IS 'live codes of roster ItemTraitKind (81c5f5fc8ba40698944d57540929dee29893d3bf66a84aacfe8dc2be09d996e3)';

COMMENT ON FUNCTION "qti"."__list_facet_live_7ww5pbhpp7"() IS 'live codes of roster ListFacet (591ae590686ec68aa03e699030fe62fdeae06b893d263428aab7d66397d0f1fe)';

COMMENT ON FUNCTION "qti"."__list_op_live_6mt4454sk3"() IS 'live codes of roster ListOp (591ae590686ec68aa03e699030fe62fdeae06b893d263428aab7d66397d0f1fe)';

COMMENT ON FUNCTION "qti"."__list_text_field_live_y2y6jruhxy"() IS 'live codes of roster ListTextField (ff25cb7ef936c9a259d64952fb881db2ec478880c026b52a90e1c8d8fa961147)';

COMMENT ON FUNCTION "qti"."__list_time_field_live_aquzlmz2p6"() IS 'live codes of roster ListTimeField (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__media_absent_status_live_xpdgacq5cv"() IS 'live codes of roster MediaAbsentStatus (7dd596b97005ae20bb8ec7fbea313a0bc4875fee3c75d7ebac992fdb4bbb43d4)';

COMMENT ON FUNCTION "qti"."__media_type_live_l5trs7as3x"() IS 'live codes of roster MediaType (567d64af3e5bd0ad1534623c63ed4513027cb6c852ad3f72501186407adbd2d6)';

COMMENT ON FUNCTION "qti"."__media_verdict_live_5rrmnsexeg"() IS 'live codes of roster MediaVerdict (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__metadata_facet_kind_live_kmmyjiludq"() IS 'live codes of roster MetadataFacetKind (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__navigation_mode_live_6xkdepk5cz"() IS 'live codes of roster NavigationMode (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__operand_kind_live_ofyxr6g3yt"() IS 'live codes of roster OperandKind (81c5f5fc8ba40698944d57540929dee29893d3bf66a84aacfe8dc2be09d996e3)';

COMMENT ON FUNCTION "qti"."__put_outcome_live_3sh7bbxgqs"() IS 'live codes of roster PutOutcome (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "qti"."__reference_attribute_live_fsy4vanfyf"() IS 'live codes of roster ReferenceAttribute (d7a5edc3955cc1a7992fa761c9cc9bd7d80a48366065a6306e8b39e1ca3932ab)';

COMMENT ON FUNCTION "qti"."__reference_kind_live_riz4pvnlgm"() IS 'live codes of roster ReferenceKind (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__reference_scope_live_no5dokh3vj"() IS 'live codes of roster ReferenceScope (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "qti"."__response_rename_kind_live_fxbwep3qsl"() IS 'live codes of roster ResponseRenameKind (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "qti"."__rubric_view_live_nekyz6to46"() IS 'live codes of roster RubricView (ff25cb7ef936c9a259d64952fb881db2ec478880c026b52a90e1c8d8fa961147)';

COMMENT ON FUNCTION "qti"."__scope_kind_live_mil5cxoaxt"() IS 'live codes of roster ScopeKind (591ae590686ec68aa03e699030fe62fdeae06b893d263428aab7d66397d0f1fe)';

COMMENT ON FUNCTION "qti"."__session_setting_live_plcdv3jfbv"() IS 'live codes of roster SessionSetting (ff25cb7ef936c9a259d64952fb881db2ec478880c026b52a90e1c8d8fa961147)';

COMMENT ON FUNCTION "qti"."__slot_encoding_live_qlmdv7lilx"() IS 'live codes of roster SlotEncoding (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "qti"."__slot_fill_live_mzkm63ywor"() IS 'live codes of roster SlotFill (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__standing_live_6k5alp45wn"() IS 'live codes of roster Standing (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__structure_attribute_name_live_vlrqp2q2iz"() IS 'live codes of roster StructureAttributeName (591ae590686ec68aa03e699030fe62fdeae06b893d263428aab7d66397d0f1fe)';

COMMENT ON FUNCTION "qti"."__structure_rule_kind_live_txeaj6dzoh"() IS 'live codes of roster StructureRuleKind (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__submission_mode_live_zjnwusihdh"() IS 'live codes of roster SubmissionMode (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__test_mode_kind_live_nch6w5mxl3"() IS 'live codes of roster TestModeKind (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__undelivered_rule_live_7mqzpctou7"() IS 'live codes of roster UndeliveredRule (47d64fec5c90141889bd1894c36b38a3a7d21e0cf05af630bec3a4665d8f6e48)';

COMMENT ON FUNCTION "qti"."__value_base_live_pesuextzp2"() IS 'live codes of roster ValueBase (e79bfce2f47606d52f27e502d6c35b0c7b3674a75f45a4bd15d681032e76277f)';

COMMENT ON FUNCTION "qti"."__value_cardinality_live_ibheqfa3cu"() IS 'live codes of roster ValueCardinality (ff25cb7ef936c9a259d64952fb881db2ec478880c026b52a90e1c8d8fa961147)';

COMMENT ON FUNCTION "qti"."__version_content_live_6udry6z5l6"() IS 'live codes of roster VersionContent (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__row_qmjnjzfxhg"("qti"."reference_kind", "qti"."document_root") IS 'row function e8988b9d0ca64a7a95ceb430e6604a62eb961f3041ce9a1c4412e0c801e69908';

COMMENT ON DOMAIN "qti"."__domain_4rhue24ldm" IS 'domain of definition 61283aac928bbb8d77b28ebcd8f7209b7bcd7ae09df73f712c3056eb0104d4dd';

COMMENT ON DOMAIN "qti"."__domain_n5ybp26a7w" IS 'domain of definition e42267b254709f740f65064650b38c97dd2e68f9abb617992a01f71f379ae7f7';

COMMENT ON DOMAIN "qti"."__text_vg6ns7axef" IS 'text domain of definition 09bc9b4bbb99da56d3164fa3324571ff7a5f8889fc63995d9bc18a7caf4685f8';

COMMENT ON FUNCTION "qti"."__row_kbpnlsq6rp"("qti"."__text_vg6ns7axef") IS 'row function f1348505d8fd0fc1ac4248314d6faf4436858aa67dceb5a697b9b9d7ca223aae';

COMMENT ON DOMAIN "qti"."__param_prompts_term_fdipgblwgh" IS 'pattern domain of parameter prompts.term of definition c8ba1a6da9e3d4eb49be40910936182cccd87345b7273210f530a82741e2e533';

COMMENT ON DOMAIN "qti"."__param_version_prompt_prompt_folded_h54pcjndgm" IS 'pattern domain of parameter versionPrompt.promptFolded of definition c8ba1a6da9e3d4eb49be40910936182cccd87345b7273210f530a82741e2e533';

COMMENT ON DOMAIN "qti"."__param_term_pg34woqklt" IS 'pattern domain of parameter term of definition c8ba1a6da9e3d4eb49be40910936182cccd87345b7273210f530a82741e2e533';

COMMENT ON DOMAIN "qti"."__param_title_folded_smwpxm44b7" IS 'pattern domain of parameter titleFolded of definition c8ba1a6da9e3d4eb49be40910936182cccd87345b7273210f530a82741e2e533';

COMMENT ON DOMAIN "qti"."__text_hukpkp6zfi" IS 'text domain of definition 0b468893cbc8dc23abad5d47f1301dcf4dc3aab648d14b87e2e206334d72fdf3';

COMMENT ON DOMAIN "qti"."__param_version_repairs_repair_szkdqqlmsi" IS 'pattern domain of parameter versionRepairs.repair of definition 80cfba118fde2cad4db95cd0d58c41659c9a2ab5b66a3cd9e7e0e6c4054b29f4';

COMMENT ON DOMAIN "qti"."__text_tyirqatj7j" IS 'text domain of definition 101c4d80f14580e59c405d23d4e0ae4a77cd5f75f3068fbdc9c4c73add44dd22';

COMMENT ON FUNCTION "qti"."__row_klin5ldi6k"("qti"."__text_tyirqatj7j") IS 'row function 8c234c7efc0823a91351b90176afdc2df11250f37d19d4c212b66e18dcf1702b';

COMMENT ON DOMAIN "qti"."__text_biufq35fez" IS 'text domain of definition 105b5ac2869397f9e1a5f73086dc3234d89816b5be76484d6fdc35fd54a27af2';

COMMENT ON DOMAIN "qti"."__param_title_order_2behlaoffs" IS 'pattern domain of parameter titleOrder of definition 6fbb145a8f4ae2657944089caaebf5361399b716d71ee19a7470614791dd71b7';

COMMENT ON DOMAIN "qti"."__text_r56z55hzo2" IS 'text domain of definition 1930fa46f0b33be8747ece3458ea57bd8e942b52cdc02c585f46320c8ba996d1';

COMMENT ON FUNCTION "qti"."__row_xa7j7w2ppi"("qti"."__text_r56z55hzo2") IS 'row function 96082baa55eeb2c39a8e3b301f1541862eb97a1426ebfc127054d78cb130dbdc';

COMMENT ON DOMAIN "qti"."__text_4mr7cxz3mp" IS 'text domain of definition 328618a204aa2528abb7a179fde3d37a4f90b96a693c9bc8f1422d869995cd6a';

COMMENT ON DOMAIN "qti"."__text_m67ef6lq5w" IS 'text domain of definition 3ad0d53e2b229c1b880180d0dacae036bac833494030e8f6c19336f6bb6a33c2';

COMMENT ON FUNCTION "qti"."__row_zjpbck6bdo"("qti"."__text_m67ef6lq5w") IS 'row function efc3702c45d5a691cc66cc3c7ab2916259821346b605218aefa2fc79f635150a';

COMMENT ON DOMAIN "qti"."__param_name_7e7yfys22u" IS 'pattern domain of parameter name of definition fd01334011f2c8bcf8e0e4ffb311231be9d4ba0ca2db5ff8c93d38a6c8e60e14';

COMMENT ON DOMAIN "qti"."__text_otlzqfgi2h" IS 'text domain of definition 5276a71fec0a179cd73c3268369044e4ce055e88af47ecfe30af865e13b5940b';

COMMENT ON FUNCTION "qti"."__row_aljrpkxk2j"("qti"."__text_otlzqfgi2h") IS 'row function 05ce3dc6e1d6f9de45185cb184723d7bda21a01cc3eddebc45fc61807b8bd777';

COMMENT ON DOMAIN "qti"."__param_identifier_folded_5vveycpana" IS 'pattern domain of parameter identifierFolded of definition efbefc40379ee5deab6bb3892a5c82dfb957d833e33d9dc64dfd28b2a3ac0195';

COMMENT ON DOMAIN "qti"."__text_bjfxs3mdq2" IS 'text domain of definition 5725a90b36431cd2138a38041d05f9aa7a49a19d68c4a9e94eb450596887fbee';

COMMENT ON FUNCTION "qti"."__row_527usi4hoi"("qti"."__text_bjfxs3mdq2") IS 'row function 93ba0e1887421f772f78517795527cc0ec22c3e725891db14f250c3eee6544bc';

COMMENT ON DOMAIN "qti"."__text_lnwt7qfxxr" IS 'text domain of definition 579a60363ab63f656642a00655154f6cb99e3dc7ebb059faaf0797c9072151f5';

COMMENT ON FUNCTION "qti"."__row_27ymjuxbxk"("qti"."__text_lnwt7qfxxr") IS 'row function 197dddb8dbd2e6a10684e355167c98c72cf84d2185c7b17715bf309051acd354';

COMMENT ON DOMAIN "qti"."__param_edits_identifier_cpb4paegsa" IS 'pattern domain of parameter edits.identifier of definition b62798aa2b2d5aaa933d41652860d352e0892017c7a086ed8a4df6427d251194';

COMMENT ON DOMAIN "qti"."__param_keys_identifier_7uk6zancbx" IS 'pattern domain of parameter keys.identifier of definition b62798aa2b2d5aaa933d41652860d352e0892017c7a086ed8a4df6427d251194';

COMMENT ON DOMAIN "qti"."__param_sent_keys_identifier_u5ric7axhd" IS 'pattern domain of parameter sentKeys.identifier of definition b62798aa2b2d5aaa933d41652860d352e0892017c7a086ed8a4df6427d251194';

COMMENT ON DOMAIN "qti"."__param_identifier_dthpwtwmrz" IS 'pattern domain of parameter identifier of definition b62798aa2b2d5aaa933d41652860d352e0892017c7a086ed8a4df6427d251194';

COMMENT ON DOMAIN "qti"."__param_source_identifier_bfjevmwxwk" IS 'pattern domain of parameter sourceIdentifier of definition b62798aa2b2d5aaa933d41652860d352e0892017c7a086ed8a4df6427d251194';

COMMENT ON DOMAIN "qti"."__text_r4xjke3ypi" IS 'text domain of definition 64cde2aa4685334663f8e0d794c81308d3dfb4b3b9836c2ce09556a19f7e4b9a';

COMMENT ON FUNCTION "qti"."__row_k6nr22ncbz"("qti"."__text_r4xjke3ypi") IS 'row function 00d266be609bc65214688dd5f3681720d149900fd608e7d0de81dd6071186cee';

COMMENT ON DOMAIN "qti"."__text_my2el2mew7" IS 'text domain of definition 65d885eac1c6b18f0badacf9eeafeb9073df166d724dd906099f41090aa4f2b5';

COMMENT ON FUNCTION "qti"."__row_kyvufww7gf"("qti"."__text_my2el2mew7") IS 'row function fda5f635ed2a9e31dbb256ae87f2ef4cd21d02b970e5ff8daaee641be1aee2bf';

COMMENT ON DOMAIN "qti"."__param_meta_all_path_nd2szxp5tc" IS 'pattern domain of parameter metaAll.path of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "qti"."__param_meta_all_ne_path_72xqqmnfu6" IS 'pattern domain of parameter metaAllNe.path of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "qti"."__param_meta_any_path_6dznzdndki" IS 'pattern domain of parameter metaAny.path of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "qti"."__param_meta_any_ne_path_yoymyvm5wn" IS 'pattern domain of parameter metaAnyNe.path of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "qti"."__param_metadata_strings_path_2qqagrt5vt" IS 'pattern domain of parameter metadataStrings.path of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "qti"."__param_path_4s4jbldsvw" IS 'pattern domain of parameter path of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "qti"."__text_viybvx6n34" IS 'text domain of definition 77c817d9c8223763d309b0620e8d1a3852de3917b6e8aa2abc621f60e2a4bbd8';

COMMENT ON FUNCTION "qti"."__row_yn4nmfezbc"("qti"."__text_viybvx6n34") IS 'row function 4102158a4492a8225da0fdc9b8295d596cf0d040bd02a3c30f51c92853c6742a';

COMMENT ON DOMAIN "qti"."__param_path_zi2stbqwig" IS 'pattern domain of parameter path of definition 0071636379775024ae10e68b1ead625946dfc590d00de4bfa98c6f845da558fd';

COMMENT ON DOMAIN "qti"."__text_gkfqs6u7lv" IS 'text domain of definition 7a8f03b5480ac7493be360d309e8a91a0a337cf7ee42d8a82bc2a4ca7f6b8b92';

COMMENT ON FUNCTION "qti"."__row_ogzdyii7fc"("qti"."__text_gkfqs6u7lv") IS 'row function 0cff16a233562a176678b4e44396b0e5ce6b7c822b2475525d3fd389e10256ac';

COMMENT ON DOMAIN "qti"."__param_set_metadata_value_blsiye3hnr" IS 'pattern domain of parameter setMetadata.value of definition 0b2635d6d94817b4c9b93b634b1ce5976ae098c605509d91692568985a41c329';

COMMENT ON DOMAIN "qti"."__text_wbzfh3hlph" IS 'text domain of definition 7c335243d4ecf7ef0ed52e91a4c8ee9cfc9805d065854b922f3adfb1e961306f';

COMMENT ON FUNCTION "qti"."__row_umdufzhro6"("qti"."__text_wbzfh3hlph") IS 'row function 209f803c234c0d5727b8ba330312bdba6fee46ff1772498c63949a057826e083';

COMMENT ON DOMAIN "qti"."__text_lrmd2myv2u" IS 'text domain of definition 7e3e1f1c7950ac7f23acb33583db97f2e8dae8d4f4fe654b9654946448d0d261';

COMMENT ON FUNCTION "qti"."__row_lsejgdgypl"("qti"."__text_lrmd2myv2u") IS 'row function 114e47eae7d8ac6124552ed8bda585de78d193c4d7ad1a588a824ac58920b8ef';

COMMENT ON DOMAIN "qti"."__param_test_tools_tool_eucjt5jj27" IS 'pattern domain of parameter testTools.tool of definition b254c79114f3c5fac2e21faf73d51cffb240c8646a3868b427333024f6ce06ef';

COMMENT ON DOMAIN "qti"."__text_mb4mzfzd2y" IS 'text domain of definition 873babdbfbb5e3c6f0782e3a7af57858ea74ee43e36f892d8bf7f598ac69d611';

COMMENT ON FUNCTION "qti"."__row_mw47szc45z"("qti"."__text_mb4mzfzd2y") IS 'row function 86ac0a48ea8d6aca8c851d756a7f771ad3e10ff44ff98a6837ed5e4387e06ff9';

COMMENT ON DOMAIN "qti"."__text_hyov7n5kkc" IS 'text domain of definition 8d1adfe1313589a08998378de982efad8b243615de01f4b04f2f29d4ae5ece07';

COMMENT ON FUNCTION "qti"."__row_qzrz3uplbr"("qti"."__text_hyov7n5kkc") IS 'row function ece9aa5d9895a4d3bc0836b73c194e109f980ff49a6e0b9c0f5c4302bb18f448';

COMMENT ON DOMAIN "qti"."__param_keys_identifier_muebfg6utc" IS 'pattern domain of parameter keys.identifier of definition ddd32d73b40f820730ee8ad2ef92c5b84995dd07b17191e734d7a3885226cf30';

COMMENT ON DOMAIN "qti"."__param_questions_question_id_wmxoatjiew" IS 'pattern domain of parameter questions.questionId of definition ddd32d73b40f820730ee8ad2ef92c5b84995dd07b17191e734d7a3885226cf30';

COMMENT ON DOMAIN "qti"."__param_identifier_fleknwjj5i" IS 'pattern domain of parameter identifier of definition ddd32d73b40f820730ee8ad2ef92c5b84995dd07b17191e734d7a3885226cf30';

COMMENT ON DOMAIN "qti"."__param_lesson_id_4grypfteav" IS 'pattern domain of parameter lessonId of definition ddd32d73b40f820730ee8ad2ef92c5b84995dd07b17191e734d7a3885226cf30';

COMMENT ON DOMAIN "qti"."__param_question_id_7ahb5xvb36" IS 'pattern domain of parameter questionId of definition ddd32d73b40f820730ee8ad2ef92c5b84995dd07b17191e734d7a3885226cf30';

COMMENT ON DOMAIN "qti"."__param_user_id_umxafpcg25" IS 'pattern domain of parameter userId of definition ddd32d73b40f820730ee8ad2ef92c5b84995dd07b17191e734d7a3885226cf30';

COMMENT ON DOMAIN "qti"."__text_pitlhzcjbk" IS 'text domain of definition a6685111bd2b4f465eaf2a0ea7a433054aa00da6dfd84a0b94d99ca5a3061bfc';

COMMENT ON FUNCTION "qti"."__row_n5fq2vyhfe"("qti"."__text_pitlhzcjbk") IS 'row function 396273ca36786c7511d67332e08eb4ae3a7554f592771700cecf74479d4569e4';

COMMENT ON DOMAIN "qti"."__param_names_content_name_dnhxfygk4m" IS 'pattern domain of parameter names.contentName of definition b99d65a256d6f758d2dcd7ea0308fafb6111539c91547444596630146f1f5ba9';

COMMENT ON DOMAIN "qti"."__text_223td4tbse" IS 'text domain of definition ba04f095da1df4db7cd25e9d769ee58812327c7b80e2e46dab38d1125bfb0aef';

COMMENT ON FUNCTION "qti"."__row_ff7tcfxrf7"("qti"."__text_223td4tbse") IS 'row function f50670af5bb34f5c0e3b38915725ec6fc4ae9ce0faf47f8ac3f86ed14d5265a8';

COMMENT ON DOMAIN "qti"."__param_choice_renames_fresh_uoxmnfyffh" IS 'pattern domain of parameter choiceRenames.fresh of definition 3c233056251bbb99f7d216c76194ed13b0b21816013896d02a9eb4cf71152900';

COMMENT ON DOMAIN "qti"."__param_choice_renames_response_bcp5yftius" IS 'pattern domain of parameter choiceRenames.response of definition 3c233056251bbb99f7d216c76194ed13b0b21816013896d02a9eb4cf71152900';

COMMENT ON DOMAIN "qti"."__param_gap_renames_copy_cbldegg7b5" IS 'pattern domain of parameter gapRenames.copy of definition 3c233056251bbb99f7d216c76194ed13b0b21816013896d02a9eb4cf71152900';

COMMENT ON DOMAIN "qti"."__param_gap_renames_gap_pm5vbblemh" IS 'pattern domain of parameter gapRenames.gap of definition 3c233056251bbb99f7d216c76194ed13b0b21816013896d02a9eb4cf71152900';

COMMENT ON DOMAIN "qti"."__param_gap_renames_response_6a4bp2z3mz" IS 'pattern domain of parameter gapRenames.response of definition 3c233056251bbb99f7d216c76194ed13b0b21816013896d02a9eb4cf71152900';

COMMENT ON DOMAIN "qti"."__param_response_renames_fresh_hfg7a7lme7" IS 'pattern domain of parameter responseRenames.fresh of definition 3c233056251bbb99f7d216c76194ed13b0b21816013896d02a9eb4cf71152900';

COMMENT ON DOMAIN "qti"."__param_response_shapes_response_6fbu7x26gh" IS 'pattern domain of parameter responseShapes.response of definition 3c233056251bbb99f7d216c76194ed13b0b21816013896d02a9eb4cf71152900';

COMMENT ON DOMAIN "qti"."__param_response_shifts_response_acl7btbyqs" IS 'pattern domain of parameter responseShifts.response of definition 3c233056251bbb99f7d216c76194ed13b0b21816013896d02a9eb4cf71152900';

COMMENT ON DOMAIN "qti"."__text_sirotaokjh" IS 'text domain of definition bd28aee95c8369bdd5dabbd2cdd3f465bfa77b3ec87ec5dc44641acdbc8c7078';

COMMENT ON DOMAIN "qti"."__param_before_vcjbkfbt7z" IS 'pattern domain of parameter before of definition d84b95d4f7913b82dd39ead8bce468f383ceeb74c5c6030448f35412376ace04';

COMMENT ON DOMAIN "qti"."__param_from_sia7rj4gen" IS 'pattern domain of parameter from of definition d84b95d4f7913b82dd39ead8bce468f383ceeb74c5c6030448f35412376ace04';

COMMENT ON DOMAIN "qti"."__text_avfs7tfm26" IS 'text domain of definition ce09f281495b0e33449390a6d07eaf17c8ff67e6d3ddf832e9b867c1dc5ced89';

COMMENT ON FUNCTION "qti"."__row_ufvgqluvhw"("qti"."__text_avfs7tfm26") IS 'row function 231285b600ae2a8ef5f2616052eaa7d7c6113514373cae6961b8bffd867bb653';

COMMENT ON DOMAIN "qti"."__param_item_facets_value_2imbrgqkd7" IS 'pattern domain of parameter itemFacets.value of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "qti"."__param_metadata_facets_value_6rojxq5dd3" IS 'pattern domain of parameter metadataFacets.value of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "qti"."__param_modes_value_7hevdh6r3r" IS 'pattern domain of parameter modes.value of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "qti"."__param_text_all_value_6lz6ds4nfa" IS 'pattern domain of parameter textAll.value of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "qti"."__param_text_all_ne_value_zf74x4x2is" IS 'pattern domain of parameter textAllNe.value of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "qti"."__param_text_any_value_5jkuxnsjpm" IS 'pattern domain of parameter textAny.value of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "qti"."__param_text_any_ne_value_fqap2jhwwa" IS 'pattern domain of parameter textAnyNe.value of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "qti"."__param_version_item_type_item_type_uqohdikrkk" IS 'pattern domain of parameter versionItemType.itemType of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "qti"."__param_version_test_modes_value_vtri7l46me" IS 'pattern domain of parameter versionTestModes.value of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "qti"."__param_before_g7bjzqbpq4" IS 'pattern domain of parameter before of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "qti"."__param_from_pcklrh7kt5" IS 'pattern domain of parameter from of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "qti"."__param_owner_deucchhnox" IS 'pattern domain of parameter owner of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "qti"."__param_value_ki4663ewye" IS 'pattern domain of parameter value of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "qti"."__text_rxh6ocower" IS 'text domain of definition cf173c761a0df3cb3f5509421e003437bfec8be6e7e41c377f02e1ad3ef22dc3';

COMMENT ON FUNCTION "qti"."__row_4br4qpfq2v"("qti"."__text_rxh6ocower") IS 'row function 6daf1868cb847576df6f67da74c173a10e13e7c3825e03145928f6be9a4cdbbb';

COMMENT ON DOMAIN "qti"."__param_choice_renames_old_cr4kgtb57j" IS 'pattern domain of parameter choiceRenames.old of definition 3d0ada35a60d93be6a971d2b3fc0eb770db746575e7727ca7c92404056c08b10';

COMMENT ON DOMAIN "qti"."__param_response_renames_old_dthhidjdhm" IS 'pattern domain of parameter responseRenames.old of definition 3d0ada35a60d93be6a971d2b3fc0eb770db746575e7727ca7c92404056c08b10';

COMMENT ON DOMAIN "qti"."__text_jxk56jn7en" IS 'text domain of definition d5643b17ac08374ac8d2bfabb081d07c2dc77cf8a0c5fcad426a2cf0adf44347';

COMMENT ON FUNCTION "qti"."__row_vvcq7hbmas"("qti"."__text_jxk56jn7en") IS 'row function dc3a2a1678235ee1c2f177cde24197e4c1a63132bb07d8581da83411d35c6df4';

COMMENT ON DOMAIN "qti"."__text_mcueyxbyk2" IS 'text domain of definition e41122b7169a0d23a0e0588fc700a19e7ae36ec8b916d91b711a9fd4770de2a2';

COMMENT ON DOMAIN "qti"."__param_subject_subject_gz36mjtcx3" IS 'pattern domain of parameter subject.subject of definition 6da1a2445c3e08e7a66f053828b75ec6100a08cd38417d0c76114aaf10b94484';

COMMENT ON DOMAIN "qti"."__text_iiclq33jga" IS 'text domain of definition ec31f3661404929541ef7c9a4dd9eb53f6d64674039a98c238c5d5bc019c032f';

COMMENT ON DOMAIN "qti"."__param_sent_keys_key_774uqev3ef" IS 'pattern domain of parameter sentKeys.key of definition 22b09f98ebf70837a68c29b3895c1bf0bd2233346013af8d5c1c540744af71f1';

COMMENT ON DOMAIN "qti"."__param_sent_key_2kpaiinqn6" IS 'pattern domain of parameter sentKey of definition 22b09f98ebf70837a68c29b3895c1bf0bd2233346013af8d5c1c540744af71f1';

COMMENT ON DOMAIN "qti"."__text_rq2ysxttxs" IS 'text domain of definition f66f200010c3b5897aad6661edc0e2eba59c66f4e7f76dbc90e8881518dc6a6f';

COMMENT ON FUNCTION "qti"."__row_yrg6mxx4xk"("qti"."__text_rq2ysxttxs") IS 'row function 386951a3f49e262c4de41f345bee6b96dfd1723c2e6f7c1361d5e811a6d31ade';

COMMENT ON DOMAIN "qti"."__param_meta_all_value_ul3csuoqpe" IS 'pattern domain of parameter metaAll.value of definition 271193ee79fd9fbe94c4b9dd7917ec2ab81c4917470445deb885de139e5fc4a0';

COMMENT ON DOMAIN "qti"."__param_meta_all_ne_value_f3evds2taa" IS 'pattern domain of parameter metaAllNe.value of definition 271193ee79fd9fbe94c4b9dd7917ec2ab81c4917470445deb885de139e5fc4a0';

COMMENT ON DOMAIN "qti"."__param_meta_any_value_slw66iy6lm" IS 'pattern domain of parameter metaAny.value of definition 271193ee79fd9fbe94c4b9dd7917ec2ab81c4917470445deb885de139e5fc4a0';

COMMENT ON DOMAIN "qti"."__param_meta_any_ne_value_3ptdwp542x" IS 'pattern domain of parameter metaAnyNe.value of definition 271193ee79fd9fbe94c4b9dd7917ec2ab81c4917470445deb885de139e5fc4a0';

COMMENT ON DOMAIN "qti"."__param_metadata_strings_value_glkbnbzsce" IS 'pattern domain of parameter metadataStrings.value of definition 271193ee79fd9fbe94c4b9dd7917ec2ab81c4917470445deb885de139e5fc4a0';

COMMENT ON DOMAIN "qti"."__param_value_62vtoenbmj" IS 'pattern domain of parameter value of definition 271193ee79fd9fbe94c4b9dd7917ec2ab81c4917470445deb885de139e5fc4a0';

COMMENT ON TYPE "qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks" IS 'delta of news of __canonical_57db38239a2b70f0';

COMMENT ON TYPE "qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr" IS 'delta of olds of __canonical_57db38239a2b70f0';

COMMENT ON TYPE "qti"."__delta_news_change_revision_e3yl2lbp4q" IS 'delta of news of ChangeRevision';

COMMENT ON TYPE "qti"."__delta_news_choice_rename_weoaznd4cj" IS 'delta of news of ChoiceRename';

COMMENT ON TYPE "qti"."__delta_news_content_json_vflbmwksik" IS 'delta of news of ContentJson';

COMMENT ON TYPE "qti"."__delta_news_content_raw_xml_epzxu3ibfr" IS 'delta of news of ContentRawXml';

COMMENT ON TYPE "qti"."__delta_news_current_change_i2d6nhcmb2" IS 'delta of news of CurrentChange';

COMMENT ON TYPE "qti"."__delta_news_declaration_name_3gkulzvmrz" IS 'delta of news of DeclarationName';

COMMENT ON TYPE "qti"."__delta_news_document_grfc5wfno2" IS 'delta of news of Document';

COMMENT ON TYPE "qti"."__delta_news_document_change_hyb4adahsr" IS 'delta of news of DocumentChange';

COMMENT ON TYPE "qti"."__delta_news_document_key_qvkead6pya" IS 'delta of news of DocumentKey';

COMMENT ON TYPE "qti"."__delta_news_document_metadata_7axn3q37wp" IS 'delta of news of DocumentMetadata';

COMMENT ON TYPE "qti"."__delta_news_document_owner_4r6abw5oxx" IS 'delta of news of DocumentOwner';

COMMENT ON TYPE "qti"."__delta_news_document_reference_heobsauxrr" IS 'delta of news of DocumentReference';

COMMENT ON TYPE "qti"."__delta_news_document_version_5nnadv22my" IS 'delta of news of DocumentVersion';

COMMENT ON TYPE "qti"."__delta_news_feedback_a4o5vnjoas" IS 'delta of news of Feedback';

COMMENT ON TYPE "qti"."__delta_news_feedback_question_m7iuvpkr2t" IS 'delta of news of FeedbackQuestion';

COMMENT ON TYPE "qti"."__delta_news_feedback_question_withdrawn_vet7nd3ktx" IS 'delta of news of FeedbackQuestionWithdrawn';

COMMENT ON TYPE "qti"."__delta_news_feedback_withdrawn_m3puyayezw" IS 'delta of news of FeedbackWithdrawn';

COMMENT ON TYPE "qti"."__delta_news_gap_rename_vc4mpg3gmr" IS 'delta of news of GapRename';

COMMENT ON TYPE "qti"."__delta_news_interaction_45utnirmww" IS 'delta of news of Interaction';

COMMENT ON TYPE "qti"."__delta_news_item_mode_ccnoizxnwp" IS 'delta of news of ItemMode';

COMMENT ON TYPE "qti"."__delta_news_item_ref_trait_eljrgrnr2l" IS 'delta of news of ItemRefTrait';

COMMENT ON TYPE "qti"."__delta_news_item_ref_trait_item_5a63ij2j72" IS 'delta of news of ItemRefTraitItem';

COMMENT ON TYPE "qti"."__delta_news_item_trait_vo7oncxvgj" IS 'delta of news of ItemTrait';

COMMENT ON TYPE "qti"."__delta_olds_item_trait_vvsy3jbnnh" IS 'delta of olds of ItemTrait';

COMMENT ON TYPE "qti"."__delta_news_json_slot_y72buppxyn" IS 'delta of news of JsonSlot';

COMMENT ON TYPE "qti"."__delta_news_live_entry_mtf4yy4v45" IS 'delta of news of LiveEntry';

COMMENT ON TYPE "qti"."__delta_olds_live_entry_pltwxx5bz6" IS 'delta of olds of LiveEntry';

COMMENT ON TYPE "qti"."__delta_news_media_absent_y2x3uxzdut" IS 'delta of news of MediaAbsent';

COMMENT ON TYPE "qti"."__delta_news_media_address_62llrxfdxj" IS 'delta of news of MediaAddress';

COMMENT ON TYPE "qti"."__delta_news_media_url_p6nwk5tgbb" IS 'delta of news of MediaUrl';

COMMENT ON TYPE "qti"."__delta_news_metadata_facet_ubsi5uhnd2" IS 'delta of news of MetadataFacet';

COMMENT ON TYPE "qti"."__delta_news_reference_target_xcvtqyqyj4" IS 'delta of news of ReferenceTarget';

COMMENT ON TYPE "qti"."__delta_news_repaired_revision_xwbqwj2vc3" IS 'delta of news of RepairedRevision';

COMMENT ON TYPE "qti"."__delta_news_response_rename_qmo3svnsra" IS 'delta of news of ResponseRename';

COMMENT ON TYPE "qti"."__delta_news_response_shape_uldwxqyfq2" IS 'delta of news of ResponseShape';

COMMENT ON TYPE "qti"."__delta_news_response_value_shift_kwyqfapi2x" IS 'delta of news of ResponseValueShift';

COMMENT ON TYPE "qti"."__delta_news_section_cvm6djjb4d" IS 'delta of news of Section';

COMMENT ON TYPE "qti"."__delta_news_structure_attribute_hkuz2sctiw" IS 'delta of news of StructureAttribute';

COMMENT ON TYPE "qti"."__delta_news_structure_rule_olopca7hln" IS 'delta of news of StructureRule';

COMMENT ON TYPE "qti"."__delta_news_structure_section_pwfuhkqrt5" IS 'delta of news of StructureSection';

COMMENT ON TYPE "qti"."__delta_news_structured_test_part_xe3wbtu7hj" IS 'delta of news of StructuredTestPart';

COMMENT ON TYPE "qti"."__delta_news_structured_test_section_gd6k3engqa" IS 'delta of news of StructuredTestSection';

COMMENT ON TYPE "qti"."__delta_olds_structured_test_section_jie322sja2" IS 'delta of olds of StructuredTestSection';

COMMENT ON TYPE "qti"."__delta_news_subsection_nj5fqzxaff" IS 'delta of news of Subsection';

COMMENT ON TYPE "qti"."__delta_news_test_member_vpzirmrlr5" IS 'delta of news of TestMember';

COMMENT ON TYPE "qti"."__delta_news_test_part_ff7t7z2bdl" IS 'delta of news of TestPart';

COMMENT ON TYPE "qti"."__delta_news_test_structure_mzqpy7to75" IS 'delta of news of TestStructure';

COMMENT ON TYPE "qti"."__delta_news_test_tools_heymrqnsll" IS 'delta of news of TestTools';

COMMENT ON TYPE "qti"."__delta_news_typed_declaration_name_onpuo25nis" IS 'delta of news of TypedDeclarationName';

COMMENT ON TYPE "qti"."__delta_news_version_document_ssljzspt5c" IS 'delta of news of VersionDocument';

COMMENT ON TYPE "qti"."__delta_news_version_item_count_di574pe22n" IS 'delta of news of VersionItemCount';

COMMENT ON TYPE "qti"."__delta_news_version_item_type_36hculkjbr" IS 'delta of news of VersionItemType';

COMMENT ON TYPE "qti"."__delta_news_version_prompt_e7jhmbgdpy" IS 'delta of news of VersionPrompt';

COMMENT ON TYPE "qti"."__delta_news_version_test_mode_trwj2kh7e4" IS 'delta of news of VersionTestMode';

COMMENT ON TYPE "qti"."__judge_netted_canonical_57_db_38239_a_2_b_70_f_0_zi37qd5b7p" IS 'the netted deltas of __canonical_57db38239a2b70f0 its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_change_revision_gbcxtvhc4d" IS 'the netted deltas of ChangeRevision its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_choice_rename_4qzfoasoc6" IS 'the netted deltas of ChoiceRename its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_content_json_xnr5zk7bfg" IS 'the netted deltas of ContentJson its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_content_raw_xml_xuctpit6qv" IS 'the netted deltas of ContentRawXml its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_current_change_zjmfrqwdao" IS 'the netted deltas of CurrentChange its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_declaration_name_sqvirc3hqi" IS 'the netted deltas of DeclarationName its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_document_key_wjhrov2vxs" IS 'the netted deltas of DocumentKey its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_document_metadata_xjzlblqjku" IS 'the netted deltas of DocumentMetadata its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_document_reference_qdfljwmn6e" IS 'the netted deltas of DocumentReference its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_document_version_7clg3hgmvq" IS 'the netted deltas of DocumentVersion its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_feedback_gvcqbwje2f" IS 'the netted deltas of Feedback its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_feedback_question_withdrawn_cm3bk2qoyx" IS 'the netted deltas of FeedbackQuestionWithdrawn its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_gap_rename_qzsygt7wjh" IS 'the netted deltas of GapRename its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_interaction_xr47wchevu" IS 'the netted deltas of Interaction its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_item_mode_3kakgs2wdn" IS 'the netted deltas of ItemMode its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_item_ref_trait_fe4a2qfktv" IS 'the netted deltas of ItemRefTrait its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_item_ref_trait_item_ltyyqjkdlk" IS 'the netted deltas of ItemRefTraitItem its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_json_slot_y5qatvqljc" IS 'the netted deltas of JsonSlot its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_live_entry_v2ykzql2kw" IS 'the netted deltas of LiveEntry its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_media_absent_d7r7m6gqf7" IS 'the netted deltas of MediaAbsent its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_media_address_5rnowc7dve" IS 'the netted deltas of MediaAddress its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_media_url_es4mmrgndh" IS 'the netted deltas of MediaUrl its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_reference_target_qvsph7gvkj" IS 'the netted deltas of ReferenceTarget its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_repaired_revision_2gomk2x6ut" IS 'the netted deltas of RepairedRevision its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_response_rename_cxnt36qkdm" IS 'the netted deltas of ResponseRename its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_response_shape_ixua3cr7jn" IS 'the netted deltas of ResponseShape its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_response_value_shift_ykkpb55q23" IS 'the netted deltas of ResponseValueShift its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_section_25bw7ed2jw" IS 'the netted deltas of Section its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_structure_attribute_2nhsqnrbgf" IS 'the netted deltas of StructureAttribute its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_structure_rule_4relutpg7t" IS 'the netted deltas of StructureRule its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_structure_section_ica6rv2s3o" IS 'the netted deltas of StructureSection its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_structured_test_part_tikxieyzql" IS 'the netted deltas of StructuredTestPart its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_subsection_dage4x5nti" IS 'the netted deltas of Subsection its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_test_member_xd4qqn45bq" IS 'the netted deltas of TestMember its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_test_part_xhdsoq2s4q" IS 'the netted deltas of TestPart its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_test_structure_tczbjpono2" IS 'the netted deltas of TestStructure its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_test_tools_y2xdkwj5h6" IS 'the netted deltas of TestTools its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_version_document_5opdp44s22" IS 'the netted deltas of VersionDocument its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_version_item_count_3s53ylqmpw" IS 'the netted deltas of VersionItemCount its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_version_prompt_xkpypudwis" IS 'the netted deltas of VersionPrompt its netting returns to the one rule judge part that reads them';
