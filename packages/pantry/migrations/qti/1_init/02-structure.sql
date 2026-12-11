CREATE TABLE "qti"."adaptive_pool_item" (
  "document" "qti"."__text_viybvx6n34" NOT NULL,
  "item" "qti"."__text_m67ef6lq5w" NOT NULL,
  "item_package" "qti"."__text_223td4tbse" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__adaptive_pool_item_pk_7p5v5txdfc" PRIMARY KEY ("package", "path", "start")
);

CREATE TABLE "qti"."adaptive_ref" (
  "href" "qti"."__text_wbzfh3hlph" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "role" "qti"."adaptive_ref_role" NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__adaptive_ref_pk_7e4epumuex" PRIMARY KEY ("package", "path", "section", "role")
);

CREATE TABLE "qti"."adaptive_ref_target" (
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "role" "qti"."adaptive_ref_role" NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  "target" "qti"."__text_viybvx6n34" NOT NULL,
  CONSTRAINT "__adaptive_ref_target_pk_l7joiwo4pk" PRIMARY KEY ("package", "path", "section", "role")
);

CREATE TABLE "qti"."adaptive_section" (
  "engine" "qti"."__text_jxk56jn7en" NOT NULL,
  "identifier" "qti"."__text_m67ef6lq5w" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "part" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__adaptive_section_pk_3pcfhmjled" PRIMARY KEY ("package", "path", "section")
);

CREATE TABLE "qti"."choice" (
  "identifier" "qti"."__text_m67ef6lq5w" NOT NULL,
  "interaction" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "response_identifier" "qti"."__text_m67ef6lq5w" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__choice_pk_lpz37hc34u" PRIMARY KEY ("package", "path", "response_identifier", "identifier")
);

CREATE TABLE "qti"."content" (
  "text" "qti"."__text_bjfxs3mdq2" NOT NULL,
  "digest" "qti"."__sha256" NOT NULL,
  "octets" "qti"."__domain_4rhue24ldm" GENERATED ALWAYS AS (("pg_catalog"."octet_length"("text")::bigint)::"qti"."__domain_4rhue24ldm") STORED NOT NULL,
  CONSTRAINT "__content_pk_adlxdbxsih" PRIMARY KEY ("digest"),
  CONSTRAINT "__content_check_content_pk_digest_kmemxx44om" CHECK (("digest" = "qti"."__text_digest_t4dd2q37je"("text")) IS TRUE)
);

CREATE TABLE "qti"."custom_operator_call" (
  "class_name" "qti"."__text_tyirqatj7j" NOT NULL,
  "element_children" "qti"."__domain_4rhue24ldm" NOT NULL,
  "has_open_attribute" boolean NOT NULL,
  "language" "qti"."expression_language" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__custom_operator_call_pk_irg4nv7a3b" PRIMARY KEY ("package", "path", "start")
);

CREATE TABLE "qti"."custom_operator_definition" (
  "definition" "qti"."__text_r4xjke3ypi" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__custom_operator_definition_pk_kgofkkpsq2" PRIMARY KEY ("package", "path", "start")
);

CREATE TABLE "qti"."custom_operator_operand" (
  "all_members_base_value" boolean NOT NULL,
  "base_type" "qti"."value_base" NOT NULL,
  "cardinality" "qti"."value_cardinality" NOT NULL,
  "kind" "qti"."operand_kind" NOT NULL,
  "operator" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "rank" "qti"."__domain_4rhue24ldm" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "__package_mfjfdqwktg" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" GENERATED ALWAYS AS (CASE WHEN "rank" > 1::bigint THEN "package" END) STORED,
  "__pred_rank_4vfdvfjxwp" bigint GENERATED ALWAYS AS (CASE WHEN "rank" > 0::bigint THEN "rank"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__custom_operator_operand_pk_u7clxtqcs3" PRIMARY KEY ("package", "path", "operator", "rank"),
  CONSTRAINT "operand_rank_from_one" CHECK (("rank" >= 1::bigint) IS TRUE),
  CONSTRAINT "__custom_operator_operand_key_package_path_operator_x5j6lpfc3f" UNIQUE NULLS DISTINCT ("package", "path", "operator", "rank", "kind")
);

CREATE TABLE "qti"."declaration_name" (
  "cardinality" "qti"."cardinality" NOT NULL,
  "declaration_kind" "qti"."declaration_kind" NOT NULL,
  "identifier" "qti"."__text_m67ef6lq5w" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__declaration_name_pk_dn7lm6didd" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__declaration_name_key_package_path_identifier_chs6u4yn2z" UNIQUE NULLS DISTINCT ("package", "path", "identifier"),
  CONSTRAINT "__declaration_name_key_package_path_identifier_flr2shtfhf" UNIQUE NULLS DISTINCT ("package", "path", "identifier", "declaration_kind"),
  CONSTRAINT "__declaration_name_key_package_path_start_66hxnruycy" UNIQUE NULLS DISTINCT ("package", "path", "start", "identifier", "declaration_kind", "cardinality"),
  CONSTRAINT "__declaration_name_key_package_path_start_x36kb2rq6a" UNIQUE NULLS DISTINCT ("package", "path", "start", "declaration_kind")
);

CREATE TABLE "qti"."digital_material" (
  "href" "qti"."__text_jxk56jn7en" NOT NULL,
  "mime_type" "qti"."__text_r56z55hzo2" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "target" "qti"."__text_viybvx6n34" NOT NULL,
  CONSTRAINT "__digital_material_pk_gkvnsmfxzr" PRIMARY KEY ("package", "path", "start")
);

CREATE TABLE "qti"."document" (
  "digest" "qti"."__sha256" NOT NULL,
  "extractor" "qti"."extractor_version" NOT NULL,
  "identifier" "qti"."__text_m67ef6lq5w" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "root" "qti"."document_root" NOT NULL,
  CONSTRAINT "__document_pk_4kx3ps5ktb" PRIMARY KEY ("package", "path"),
  CONSTRAINT "__document_key_package_path_root_33gr5e42ms" UNIQUE NULLS DISTINCT ("package", "path", "root"),
  CONSTRAINT "__document_key_package_path_identifier_root_rl46gyxmyf" UNIQUE NULLS DISTINCT ("package", "path", "identifier", "root")
);

CREATE TABLE "qti"."document_reference" (
  "kind" "qti"."reference_kind" NOT NULL,
  "name" "qti"."reference_attribute" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "scope" "qti"."reference_scope" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__document_reference_pk_mgr56kxigz" PRIMARY KEY ("package", "path", "start", "name"),
  CONSTRAINT "__document_reference_key_package_path_start_name_ebl73s6b7u" UNIQUE NULLS DISTINCT ("package", "path", "start", "name", "kind"),
  CONSTRAINT "__document_reference_key_package_path_start_name_djm4gwcfps" UNIQUE NULLS DISTINCT ("package", "path", "start", "name", "kind", "scope")
);

CREATE TABLE "qti"."foreign_prefixed_read" (
  "document" "qti"."__text_viybvx6n34" NOT NULL,
  "identifier" "qti"."__text_m67ef6lq5w" NOT NULL,
  "item_package" "qti"."__text_223td4tbse" NOT NULL,
  "member" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__foreign_prefixed_read_pk_nhv5fayhu2" PRIMARY KEY ("package", "path", "start", "member", "identifier")
);

CREATE TABLE "qti"."interaction" (
  "declaration_kind" "qti"."declaration_kind" NOT NULL,
  "kind" "qti"."interaction_kind" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "response_identifier" "qti"."__text_m67ef6lq5w" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__interaction_pk_6gsxu3brgo" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__interaction_key_package_path_response_identifier_zr26m6jciu" UNIQUE NULLS DISTINCT ("package", "path", "response_identifier"),
  CONSTRAINT "__interaction_key_package_path_start_response_m3572qc3rh" UNIQUE NULLS DISTINCT ("package", "path", "start", "response_identifier"),
  CONSTRAINT "__interaction_key_package_path_start_kind_ceelp3hzmb" UNIQUE NULLS DISTINCT ("package", "path", "start", "kind"),
  CONSTRAINT "__interaction_subset_declaration_kind_63xhyyv4ac" CHECK (("declaration_kind" = 1::smallint) IS TRUE)
);

CREATE TABLE "qti"."interaction_expected_length" (
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "value" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__interaction_expected_length_pk_zb4ue434tm" PRIMARY KEY ("package", "path", "start")
);

CREATE TABLE "qti"."interaction_expected_lines" (
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "value" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__interaction_expected_lines_pk_tlbotxxtyg" PRIMARY KEY ("package", "path", "start")
);

CREATE TABLE "qti"."item_mode" (
  "adaptive" boolean NOT NULL,
  "has_autoplay" boolean NOT NULL,
  "has_partial_credit" boolean NOT NULL,
  "has_template_processing" boolean NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "root" "qti"."document_root" NOT NULL,
  "time_dependent" boolean NOT NULL,
  CONSTRAINT "__item_mode_pk_rmbrjefggb" PRIMARY KEY ("package", "path"),
  CONSTRAINT "__item_mode_subset_root_u7xxkwfhs3" CHECK (("root" = 0::smallint) IS TRUE)
);

CREATE TABLE "qti"."item_ref_section" (
  "identifier" "qti"."__text_m67ef6lq5w" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__item_ref_section_pk_hvikzxwy35" PRIMARY KEY ("package", "path", "start", "section")
);

CREATE TABLE "qti"."item_ref_trait" (
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "trait" "qti"."item_trait_kind" NOT NULL,
  CONSTRAINT "__item_ref_trait_pk_cxyxdyjh2o" PRIMARY KEY ("package", "path", "start", "trait")
);

CREATE TABLE "qti"."late_submission" (
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__late_submission_pk_titaod5ytj" PRIMARY KEY ("package", "path", "scope")
);

CREATE TABLE "qti"."max_attempts" (
  "attempts" integer NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__max_attempts_pk_knevuon7o4" PRIMARY KEY ("package", "path", "scope"),
  CONSTRAINT "max_attempts_counted" CHECK (("attempts" >= 1) IS TRUE)
);

CREATE TABLE "qti"."max_time" (
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  "seconds" double precision NOT NULL,
  CONSTRAINT "__max_time_pk_mp4yxnznsv" PRIMARY KEY ("package", "path", "scope"),
  CONSTRAINT "max_time_finite" CHECK (("seconds" >= '0'::double precision AND "seconds" <= '1.7976931348623157e+308'::double precision) IS TRUE)
);

CREATE TABLE "qti"."media" (
  "media_digest" "qti"."__sha256" NOT NULL,
  "media_type" "qti"."media_type" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  CONSTRAINT "__media_pk_scp4yymok4" PRIMARY KEY ("package", "path")
);

CREATE TABLE "qti"."media_reference" (
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "target" "qti"."__text_viybvx6n34" NOT NULL,
  CONSTRAINT "__media_reference_pk_xncuwxx7be" PRIMARY KEY ("package", "path", "target")
);

CREATE TABLE "qti"."min_time" (
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  "seconds" double precision NOT NULL,
  CONSTRAINT "__min_time_pk_u6lo4nrhad" PRIMARY KEY ("package", "path", "scope"),
  CONSTRAINT "min_time_finite" CHECK (("seconds" >= '0'::double precision AND "seconds" <= '1.7976931348623157e+308'::double precision) IS TRUE)
);

CREATE TABLE "qti"."normal_maximum" (
  "declaration_kind" "qti"."declaration_kind" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "value" double precision NOT NULL,
  CONSTRAINT "__normal_maximum_pk_zlhcz2bseu" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "normal_maximum_positive" CHECK (("value" > '0'::double precision AND "value" <= '1.7976931348623157e+308'::double precision) IS TRUE),
  CONSTRAINT "__normal_maximum_subset_declaration_kind_xahjiiwpol" CHECK (("declaration_kind" = 3::smallint) IS TRUE)
);

CREATE TABLE "qti"."operand_literal" (
  "kind" "qti"."operand_kind" NOT NULL,
  "operator" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "rank" "qti"."__domain_4rhue24ldm" NOT NULL,
  "text" "qti"."__text_jxk56jn7en" NOT NULL,
  "text_digest" "qti"."__sha256" GENERATED ALWAYS AS ("qti"."__text_digest_t4dd2q37je"("text")) STORED NOT NULL,
  CONSTRAINT "__operand_literal_pk_qf756jubty" PRIMARY KEY ("package", "path", "operator", "rank"),
  CONSTRAINT "__operand_literal_subset_kind_km2xcemvfn" CHECK (("kind" = 0::smallint) IS TRUE)
);

CREATE TABLE "qti"."operand_variable" (
  "identifier" "qti"."__text_m67ef6lq5w" NOT NULL,
  "kind" "qti"."operand_kind" NOT NULL,
  "operator" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "rank" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__operand_variable_pk_vovdjiw7vz" PRIMARY KEY ("package", "path", "operator", "rank"),
  CONSTRAINT "__operand_variable_subset_kind_7pn6cckvuu" CHECK (("kind" = 5::smallint) IS TRUE)
);

CREATE TABLE "qti"."outcome_external_scored" (
  "declaration_kind" "qti"."declaration_kind" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "scored_by" "qti"."external_scored" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__outcome_external_scored_pk_fw7be37yav" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__outcome_external_scored_subset_declaration_kind_wpd4tde4lc" CHECK (("declaration_kind" = 3::smallint) IS TRUE)
);

CREATE TABLE "qti"."outcome_hidden_from_candidate" (
  "declaration_kind" "qti"."declaration_kind" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__outcome_hidden_from_candidate_pk_2ws2lbibvl" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__outcome_hidden_from_candidate_subset_declaration_zhwqzx6f2j" CHECK (("declaration_kind" = 3::smallint) IS TRUE)
);

CREATE TABLE "qti"."package" (
  "digest" "qti"."__sha256" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  CONSTRAINT "__package_pk_sg2cyzxgtm" PRIMARY KEY ("package")
);

CREATE TABLE "qti"."package_manifest" (
  "digest" "qti"."__sha256" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  CONSTRAINT "__package_manifest_pk_afbn6uatbh" PRIMARY KEY ("package")
);

CREATE TABLE "qti"."packaged_reference" (
  "kind" "qti"."reference_kind" NOT NULL,
  "name" "qti"."reference_attribute" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "scope" "qti"."reference_scope" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "target" "qti"."__text_viybvx6n34" NOT NULL,
  "target_root" "qti"."document_root" NOT NULL,
  CONSTRAINT "__packaged_reference_pk_djx6s5s3en" PRIMARY KEY ("package", "path", "start", "name"),
  CONSTRAINT "__packaged_reference_check_packaged_reference_in_n2stl7g556" CHECK (("qti"."__row_qmjnjzfxhg"("kind", "target_root")) IS TRUE),
  CONSTRAINT "__packaged_reference_subset_scope_lh366aljkc" CHECK (("scope" = 1::smallint) IS TRUE)
);

CREATE TABLE "qti"."rubric_block_view" (
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  "sole_view" boolean NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "view" "qti"."rubric_view" NOT NULL,
  CONSTRAINT "__rubric_block_view_pk_x6fcqoam6a" PRIMARY KEY ("package", "path", "start", "view")
);

CREATE TABLE "qti"."scope" (
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "scope_kind" "qti"."scope_kind" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__scope_pk_w7pzyk6tic" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__scope_key_package_path_start_scope_kind_erimpcssfj" UNIQUE NULLS DISTINCT ("package", "path", "start", "scope_kind")
);

CREATE TABLE "qti"."scorer_rubric" (
  "id" "qti"."__text_m67ef6lq5w" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "use" "qti"."__text_tyirqatj7j" NOT NULL,
  "view" "qti"."rubric_view" NOT NULL,
  CONSTRAINT "__scorer_rubric_pk_lf2p6qpdlq" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__scorer_rubric_key_package_path_id_ipftwpdeu3" UNIQUE NULLS DISTINCT ("package", "path", "id"),
  CONSTRAINT "__scorer_rubric_subset_view_ilkbyipdut" CHECK (("view" = 3::smallint) IS TRUE)
);

CREATE TABLE "qti"."section" (
  "identifier" "qti"."__text_m67ef6lq5w" NOT NULL,
  "ordinal" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "part" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "scope_kind" "qti"."scope_kind" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__section_pk_z4zr6k2j4z" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__section_key_package_path_identifier_yp5labf3dm" UNIQUE NULLS DISTINCT ("package", "path", "identifier"),
  CONSTRAINT "__section_key_package_path_start_part_ugjfrqdtmq" UNIQUE NULLS DISTINCT ("package", "path", "start", "part"),
  CONSTRAINT "__section_key_package_path_start_identifier_part_dn65bco4kl" UNIQUE NULLS DISTINCT ("package", "path", "start", "identifier", "part"),
  CONSTRAINT "__section_key_package_path_start_identifier_noztdixwas" UNIQUE NULLS DISTINCT ("package", "path", "start", "identifier"),
  CONSTRAINT "__section_subset_scope_kind_4pmk3ftdc7" CHECK (("scope_kind" = 3::smallint) IS TRUE)
);

CREATE TABLE "qti"."section_shuffle" (
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__section_shuffle_pk_alnhymmsy7" PRIMARY KEY ("package", "path", "section")
);

CREATE TABLE "qti"."session_control" (
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  "setting" "qti"."session_setting" NOT NULL,
  "value" boolean NOT NULL,
  CONSTRAINT "__session_control_pk_xfoqwkk2gp" PRIMARY KEY ("package", "path", "scope", "setting")
);

CREATE TABLE "qti"."subsection" (
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "parent" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__subsection_pk_tnmoghuj7s" PRIMARY KEY ("package", "path", "section"),
  CONSTRAINT "subsection_after_parent" CHECK (("parent" < "section") IS TRUE)
);

CREATE TABLE "qti"."test_identifier" (
  "identifier" "qti"."__text_m67ef6lq5w" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "scope_kind" "qti"."scope_kind" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__test_identifier_pk_jdeul322bd" PRIMARY KEY ("package", "path", "identifier"),
  CONSTRAINT "__test_identifier_key_package_path_identifier_scope_hccixwk4qn" UNIQUE NULLS DISTINCT ("package", "path", "identifier", "scope_kind", "start"),
  CONSTRAINT "__test_identifier_subset_scope_kind_bypb22gkup" CHECK (("scope_kind" IN (2::smallint, 3::smallint, 4::smallint)) IS TRUE)
);

CREATE TABLE "qti"."test_member" (
  "document" "qti"."__text_viybvx6n34" NOT NULL,
  "item" "qti"."__text_m67ef6lq5w" NOT NULL,
  "item_package" "qti"."__text_223td4tbse" NOT NULL,
  "k" "qti"."__domain_4rhue24ldm" NOT NULL,
  "kind" "qti"."reference_kind" NOT NULL,
  "name" "qti"."reference_attribute" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "part" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "root" "qti"."document_root" NOT NULL,
  "scope_kind" "qti"."scope_kind" NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "__package_4niaq2gkuk" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" GENERATED ALWAYS AS (CASE WHEN "k" > 0::bigint THEN "package" END) STORED,
  "__pred_k_og7hj4mata" bigint GENERATED ALWAYS AS (CASE WHEN "k" > 0::bigint THEN "k"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__test_member_pk_wet4lmmyby" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__test_member_key_package_path_item_c7fxpu3iqf" UNIQUE NULLS DISTINCT ("package", "path", "item"),
  CONSTRAINT "__test_member_key_package_path_k_denzc3bjp4" UNIQUE NULLS DISTINCT ("package", "path", "k"),
  CONSTRAINT "__test_member_key_package_path_start_section_item_m344wl3kxu" UNIQUE NULLS DISTINCT ("package", "path", "start", "section", "item", "item_package", "document"),
  CONSTRAINT "__test_member_key_package_path_start_item_package_5dvx3fp54b" UNIQUE NULLS DISTINCT ("package", "path", "start", "item_package", "document"),
  CONSTRAINT "__test_member_subset_kind_emkkbxb5ri" CHECK (("kind" = 0::smallint) IS TRUE),
  CONSTRAINT "__test_member_subset_root_c525qvkcwp" CHECK (("root" = 0::smallint) IS TRUE),
  CONSTRAINT "__test_member_subset_scope_kind_rr4mt3ceng" CHECK (("scope_kind" = 4::smallint) IS TRUE)
);

CREATE TABLE "qti"."test_part" (
  "navigation" "qti"."navigation_mode" NOT NULL,
  "ordinal" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "part" "qti"."__text_m67ef6lq5w" NOT NULL,
  "parts" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "scope_kind" "qti"."scope_kind" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "submission" "qti"."submission_mode" NOT NULL,
  "__package_d76bdvvcwx" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" GENERATED ALWAYS AS (CASE WHEN "ordinal" > 0::bigint THEN "package" END) STORED,
  "__pred_ordinal_e545zctcav" bigint GENERATED ALWAYS AS (CASE WHEN "ordinal" > 0::bigint THEN "ordinal"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__test_part_pk_i7s6pcqhin" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__test_part_key_package_path_ordinal_mnnchhgp5w" UNIQUE NULLS DISTINCT ("package", "path", "ordinal"),
  CONSTRAINT "__test_part_key_package_path_part_lpmcohsi22" UNIQUE NULLS DISTINCT ("package", "path", "part"),
  CONSTRAINT "part_ordinal_below_parts" CHECK (("ordinal" < "parts") IS TRUE),
  CONSTRAINT "__test_part_subset_scope_kind_2u7xmb77ap" CHECK (("scope_kind" = 2::smallint) IS TRUE)
);

CREATE TABLE "qti"."test_part_title" (
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "title" "qti"."__text_r4xjke3ypi" NOT NULL,
  CONSTRAINT "__test_part_title_pk_ke3qn3yv23" PRIMARY KEY ("package", "path", "start")
);

CREATE TABLE "qti"."test_root" (
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "parts" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "root" "qti"."document_root" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "test" "qti"."__text_m67ef6lq5w" NOT NULL,
  "__pred_parts_32uebfen7t" bigint GENERATED ALWAYS AS (CASE WHEN "parts" > 0::bigint THEN "parts"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__test_root_pk_vsvtyf23xf" PRIMARY KEY ("package", "path"),
  CONSTRAINT "__test_root_key_package_path_parts_rvjcus2oj6" UNIQUE NULLS DISTINCT ("package", "path", "parts"),
  CONSTRAINT "test_parts_counted" CHECK (("parts" >= 1::bigint) IS TRUE),
  CONSTRAINT "__test_root_subset_root_hv3kqzexvb" CHECK (("root" = 2::smallint) IS TRUE)
);

CREATE TABLE "qti"."typed_declaration_name" (
  "base_type" "qti"."base_type" NOT NULL,
  "cardinality" "qti"."cardinality" NOT NULL,
  "declaration_kind" "qti"."declaration_kind" NOT NULL,
  "identifier" "qti"."__text_m67ef6lq5w" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__typed_declaration_name_pk_eu2ynlgh72" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__typed_declaration_name_subset_cardinality_37rnqw52ip" CHECK (("cardinality" IN (0::smallint, 1::smallint, 2::smallint)) IS TRUE)
);

CREATE TABLE "qti"."uncounting_end_attempt" (
  "kind" "qti"."interaction_kind" NOT NULL,
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__uncounting_end_attempt_pk_a37vnfqwyb" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__uncounting_end_attempt_subset_kind_qe64mi6lh2" CHECK (("kind" = 4::smallint) IS TRUE)
);

CREATE TABLE "qti"."undeliverable_test" (
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "rule" "qti"."undelivered_rule" NOT NULL,
  CONSTRAINT "__undeliverable_test_pk_cg73fhalx4" PRIMARY KEY ("package", "path", "rule")
);

CREATE TABLE "qti"."unlimited_attempts" (
  "package" "qti"."__text_223td4tbse" NOT NULL,
  "path" "qti"."__text_viybvx6n34" NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__unlimited_attempts_pk_ritd6kw565" PRIMARY KEY ("package", "path", "scope")
);

CREATE TABLE "qti"."__live_secret" ("secret") AS SELECT "pg_catalog"."sha256"("pg_catalog"."uuid_send"("pg_catalog"."gen_random_uuid"()) || "pg_catalog"."uuid_send"("pg_catalog"."gen_random_uuid"()));

REVOKE ALL ON TABLE "qti"."__live_secret" FROM PUBLIC;

CREATE TABLE "qti"."__sessions" (
  "__pid" integer NOT NULL,
  "__started" bigint NOT NULL,
  "__secret" "pg_catalog"."uuid" NOT NULL,
  CONSTRAINT "__sessions_pk" PRIMARY KEY ("__pid")
);

REVOKE ALL ON TABLE "qti"."__sessions" FROM PUBLIC;

CREATE TABLE "qti"."__stored_wyciv4xk6w" ("package", "path") AS
SELECT "r9"."c23" AS "package", "r9"."c24" AS "path"
FROM (SELECT DISTINCT "r1"."package", "r1"."path" FROM "qti"."typed_declaration_name" AS "r1" WHERE "r1"."base_type" = 2::smallint AND EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti"."declaration_name" AS "r4" WHERE "r4"."cardinality" = 0::smallint AND "r4"."declaration_kind" = 3::smallint AND "r4"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r4"."package" = "r1"."package" AND "r4"."path" = "r1"."path" AND "r4"."start" = "r1"."start" OFFSET 0) AS "r7"("c17"))) AS "r9"("c23", "c24")
WITH NO DATA;

ALTER TABLE "qti"."__stored_wyciv4xk6w" ADD CONSTRAINT "__canonical_232_fa_50_baa_3182_ee_key_package_path_g5nsr2c26n" PRIMARY KEY ("package", "path");

REVOKE ALL ON TABLE "qti"."__stored_wyciv4xk6w" FROM PUBLIC;

CREATE TABLE "qti_traits"."__stored_o6yobz577k" ("package", "path", "trait") AS
SELECT "r34"."c68" AS "package", "r34"."c69" AS "path", "r34"."c70"::"qti"."item_trait_kind" AS "trait"
FROM ((SELECT "r1"."package" AS "c68", "r1"."path" AS "c69", 0::smallint AS "c70" FROM "qti"."item_mode" AS "r1" WHERE "r1"."adaptive" = true UNION SELECT "r5"."package" AS "c68", "r5"."path" AS "c69", 4::smallint AS "c70" FROM "qti"."item_mode" AS "r5" WHERE "r5"."has_template_processing" = true UNION SELECT "r9"."package" AS "c68", "r9"."path" AS "c69", 3::smallint AS "c70" FROM "qti"."item_mode" AS "r9" WHERE "r9"."has_partial_credit" = true UNION SELECT "r13"."package" AS "c68", "r13"."path" AS "c69", 1::smallint AS "c70" FROM "qti"."item_mode" AS "r13" WHERE "r13"."has_autoplay" = true UNION SELECT "r17"."package" AS "c68", "r17"."path" AS "c69", 6::smallint AS "c70" FROM "qti"."interaction" AS "r17" WHERE "r17"."kind" = 21::smallint UNION SELECT "r21"."package" AS "c68", "r21"."path" AS "c69", 2::smallint AS "c70" FROM "qti"."typed_declaration_name" AS "r21" WHERE "r21"."base_type" = 10::smallint UNION SELECT "r25"."package" AS "c68", "r25"."path" AS "c69", 5::smallint AS "c70" FROM "qti"."document" AS "r25" WHERE "r25"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r29"."package" FROM "qti"."__stored_wyciv4xk6w" AS "r29" WHERE "r29"."package" = "r25"."package" AND "r29"."path" = "r25"."path" OFFSET 0) AS "r32"("c63")))) AS "r34"("c68", "c69", "c70")
WITH NO DATA;

ALTER TABLE "qti_traits"."__stored_o6yobz577k" ADD CONSTRAINT "__item_trait_key_package_path_trait_vqxgvwcvsy" PRIMARY KEY ("package", "path", "trait");

REVOKE ALL ON TABLE "qti_traits"."__stored_o6yobz577k" FROM PUBLIC;

CREATE TABLE "qti_traits"."__stored_4nlw2ykxps" ("document", "item_package", "package", "path", "start", "trait") AS
SELECT "r4"."c5" AS "document", "r4"."c6" AS "itemPackage", "r1"."package" AS "package", "r1"."path" AS "path", "r1"."start" AS "start", "r1"."trait" AS "trait"
FROM "qti"."item_ref_trait" AS "r1", LATERAL (SELECT "r3"."document", "r3"."item_package" FROM "qti"."test_member" AS "r3" WHERE "r1"."package" = "r3"."package" AND "r1"."path" = "r3"."path" AND "r1"."start" = "r3"."start" OFFSET 0) AS "r4"("c5", "c6")
WITH NO DATA;

ALTER TABLE "qti_traits"."__stored_4nlw2ykxps"
  ADD CONSTRAINT "__item_ref_trait_item_key_package_path_start_trait_3ri6w4hvdy" PRIMARY KEY ("package", "path", "start", "trait"),
  ALTER COLUMN "document" SET NOT NULL,
  ALTER COLUMN "item_package" SET NOT NULL;

REVOKE ALL ON TABLE "qti_traits"."__stored_4nlw2ykxps" FROM PUBLIC;

INSERT INTO "qti"."__stored_wyciv4xk6w" ("package", "path")
SELECT "r1"."c23" AS "package", "r1"."c24" AS "path"
FROM (SELECT DISTINCT "r2"."package", "r2"."path" FROM "qti"."typed_declaration_name" AS "r2" WHERE "r2"."base_type" = 2::smallint AND EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti"."declaration_name" AS "r4" WHERE "r4"."cardinality" = 0::smallint AND "r4"."declaration_kind" = 3::smallint AND "r4"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r4"."package" = "r2"."package" AND "r4"."path" = "r2"."path" AND "r4"."start" = "r2"."start" OFFSET 0) AS "r3"("c17"))) AS "r1"("c23", "c24");

INSERT INTO "qti_traits"."__stored_o6yobz577k" ("package", "path", "trait")
SELECT "r5"."c68" AS "package", "r5"."c69" AS "path", "r5"."c70"::"qti"."item_trait_kind" AS "trait"
FROM ((SELECT "r6"."c68", "r6"."c69", "r6"."c70" FROM (SELECT "r7"."package", "r7"."path", 0::smallint FROM "qti"."item_mode" AS "r7" WHERE "r7"."adaptive" = true OFFSET 0) AS "r6"("c68", "c69", "c70") UNION SELECT "r8"."c68", "r8"."c69", "r8"."c70" FROM (SELECT "r9"."package", "r9"."path", 4::smallint FROM "qti"."item_mode" AS "r9" WHERE "r9"."has_template_processing" = true OFFSET 0) AS "r8"("c68", "c69", "c70") UNION SELECT "r10"."c68", "r10"."c69", "r10"."c70" FROM (SELECT "r11"."package", "r11"."path", 3::smallint FROM "qti"."item_mode" AS "r11" WHERE "r11"."has_partial_credit" = true OFFSET 0) AS "r10"("c68", "c69", "c70") UNION SELECT "r12"."c68", "r12"."c69", "r12"."c70" FROM (SELECT "r13"."package", "r13"."path", 1::smallint FROM "qti"."item_mode" AS "r13" WHERE "r13"."has_autoplay" = true OFFSET 0) AS "r12"("c68", "c69", "c70") UNION SELECT "r14"."c68", "r14"."c69", "r14"."c70" FROM (SELECT "r15"."package", "r15"."path", 6::smallint FROM "qti"."interaction" AS "r15" WHERE "r15"."kind" = 21::smallint OFFSET 0) AS "r14"("c68", "c69", "c70") UNION SELECT "r16"."c68", "r16"."c69", "r16"."c70" FROM (SELECT "r17"."package", "r17"."path", 2::smallint FROM "qti"."typed_declaration_name" AS "r17" WHERE "r17"."base_type" = 10::smallint OFFSET 0) AS "r16"("c68", "c69", "c70") UNION SELECT "r18"."c68", "r18"."c69", "r18"."c70" FROM (SELECT "r19"."package", "r19"."path", 5::smallint FROM "qti"."document" AS "r19" WHERE "r19"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r21"."package" FROM "qti"."__stored_wyciv4xk6w" AS "r21" WHERE "r21"."package" = "r19"."package" AND "r21"."path" = "r19"."path" OFFSET 0) AS "r20"("c63")) OFFSET 0) AS "r18"("c68", "c69", "c70"))) AS "r5"("c68", "c69", "c70");

INSERT INTO "qti_traits"."__stored_4nlw2ykxps" ("document", "item_package", "package", "path", "start", "trait")
SELECT "r23"."c5" AS "document", "r23"."c6" AS "itemPackage", "r22"."package" AS "package", "r22"."path" AS "path", "r22"."start" AS "start", "r22"."trait" AS "trait"
FROM "qti"."item_ref_trait" AS "r22" CROSS JOIN LATERAL (SELECT "r24"."document", "r24"."item_package" FROM "qti"."test_member" AS "r24" WHERE "r22"."package" = "r24"."package" AND "r22"."path" = "r24"."path" AND "r22"."start" = "r24"."start" OFFSET 0) AS "r23"("c5", "c6");

CREATE TABLE "qti"."__package_founding_uhrajutine" (
  "package" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" NOT NULL,
  "__founder" "pg_catalog"."xid8" NOT NULL,
  CONSTRAINT "__package_founding_pk_bsmr6ynr7m" PRIMARY KEY ("package")
);

REVOKE ALL ON TABLE "qti"."__package_founding_uhrajutine" FROM PUBLIC;

ALTER TABLE "qti"."adaptive_pool_item"
  ADD CONSTRAINT "__adaptive_pool_item_fk_package_path_section_xcozvyc3h6" FOREIGN KEY ("package", "path", "section") REFERENCES "qti"."adaptive_section" ("package", "path", "section") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__adaptive_pool_item_fk_package_path_start_section_w3sin6fvce" FOREIGN KEY ("package", "path", "start", "section", "item", "item_package", "document") REFERENCES "qti"."test_member" ("package", "path", "start", "section", "item", "item_package", "document") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."adaptive_ref" ADD CONSTRAINT "__adaptive_ref_fk_package_path_section_yghkalwr24" FOREIGN KEY ("package", "path", "section") REFERENCES "qti"."adaptive_section" ("package", "path", "section") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."adaptive_ref_target" ADD CONSTRAINT "__adaptive_ref_target_fk_package_path_section_role_f2kuiqokwo" FOREIGN KEY ("package", "path", "section", "role") REFERENCES "qti"."adaptive_ref" ("package", "path", "section", "role") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."adaptive_section" ADD CONSTRAINT "__adaptive_section_fk_package_path_section_ei4drv4cwy" FOREIGN KEY ("package", "path", "section", "identifier", "part") REFERENCES "qti"."section" ("package", "path", "start", "identifier", "part") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."choice" ADD CONSTRAINT "__choice_fk_package_path_interaction_response_wqu3ze4y63" FOREIGN KEY ("package", "path", "interaction", "response_identifier") REFERENCES "qti"."interaction" ("package", "path", "start", "response_identifier") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."custom_operator_call" ADD CONSTRAINT "__custom_operator_call_fk_package_path_5y36vgob4s" FOREIGN KEY ("package", "path") REFERENCES "qti"."document" ("package", "path") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."custom_operator_definition" ADD CONSTRAINT "__custom_operator_definition_fk_package_path_start_zmhtgptxac" FOREIGN KEY ("package", "path", "start") REFERENCES "qti"."custom_operator_call" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."custom_operator_operand"
  ADD CONSTRAINT "__custom_operator_operand_fk_package_path_operator_4wc56kwndl" FOREIGN KEY ("package", "path", "operator") REFERENCES "qti"."custom_operator_call" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__custom_operator_operand_fk_package_path_operator_7drs7brd4f" FOREIGN KEY ("__package_mfjfdqwktg", "path", "operator", "__pred_rank_4vfdvfjxwp") REFERENCES "qti"."custom_operator_operand" ("package", "path", "operator", "rank") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."declaration_name" ADD CONSTRAINT "__declaration_name_fk_package_path_lgj7adt25v" FOREIGN KEY ("package", "path") REFERENCES "qti"."document" ("package", "path") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."digital_material"
  ADD CONSTRAINT "__digital_material_fk_package_path_kg4xmbtszd" FOREIGN KEY ("package", "path") REFERENCES "qti"."document" ("package", "path") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__digital_material_fk_package_target_p23gysyzr3" FOREIGN KEY ("package", "target") REFERENCES "qti"."media" ("package", "path") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."document"
  ADD CONSTRAINT "__document_fk_digest_5h5mtrze7p" FOREIGN KEY ("digest") REFERENCES "qti"."content" ("digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__document_fk_package_ltu3fu5ofn" FOREIGN KEY ("package") REFERENCES "qti"."package" ("package") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."document_reference" ADD CONSTRAINT "__document_reference_fk_package_path_666ynlikwp" FOREIGN KEY ("package", "path") REFERENCES "qti"."document" ("package", "path") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."foreign_prefixed_read"
  ADD CONSTRAINT "__foreign_prefixed_read_fk_item_package_document_e2alg44dz6" FOREIGN KEY ("item_package", "document", "identifier") REFERENCES "qti"."declaration_name" ("package", "path", "identifier") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__foreign_prefixed_read_fk_package_path_member_item_4isbwo42tk" FOREIGN KEY ("package", "path", "member", "item_package", "document") REFERENCES "qti"."test_member" ("package", "path", "start", "item_package", "document") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."interaction" ADD CONSTRAINT "__interaction_fk_package_path_response_identifier_f5rfvqf2xs" FOREIGN KEY ("package", "path", "response_identifier", "declaration_kind") REFERENCES "qti"."declaration_name" ("package", "path", "identifier", "declaration_kind") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."interaction_expected_length" ADD CONSTRAINT "__interaction_expected_length_fk_package_path_start_2va57b53ok" FOREIGN KEY ("package", "path", "start") REFERENCES "qti"."interaction" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."interaction_expected_lines" ADD CONSTRAINT "__interaction_expected_lines_fk_package_path_start_bix7wmpcw3" FOREIGN KEY ("package", "path", "start") REFERENCES "qti"."interaction" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."item_mode" ADD CONSTRAINT "__item_mode_fk_package_path_root_f372mvnmjy" FOREIGN KEY ("package", "path", "root") REFERENCES "qti"."document" ("package", "path", "root") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."item_ref_section"
  ADD CONSTRAINT "__item_ref_section_fk_package_path_section_iwa5wg5v4h" FOREIGN KEY ("package", "path", "section", "identifier") REFERENCES "qti"."section" ("package", "path", "start", "identifier") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__item_ref_section_fk_package_path_start_a4bqyxrgmc" FOREIGN KEY ("package", "path", "start") REFERENCES "qti"."test_member" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."item_ref_trait" ADD CONSTRAINT "__item_ref_trait_fk_package_path_start_gjjstlzj5r" FOREIGN KEY ("package", "path", "start") REFERENCES "qti"."test_member" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."late_submission" ADD CONSTRAINT "__late_submission_fk_package_path_scope_rwe7nuy2wa" FOREIGN KEY ("package", "path", "scope") REFERENCES "qti"."scope" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."max_attempts" ADD CONSTRAINT "__max_attempts_fk_package_path_scope_3onwbrgosk" FOREIGN KEY ("package", "path", "scope") REFERENCES "qti"."scope" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."max_time" ADD CONSTRAINT "__max_time_fk_package_path_scope_navxqxqqff" FOREIGN KEY ("package", "path", "scope") REFERENCES "qti"."scope" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."media" ADD CONSTRAINT "__media_fk_package_tk3i6jhyqa" FOREIGN KEY ("package") REFERENCES "qti"."package" ("package") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."media_reference"
  ADD CONSTRAINT "__media_reference_fk_package_path_p3y2jab3i6" FOREIGN KEY ("package", "path") REFERENCES "qti"."document" ("package", "path") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__media_reference_fk_package_target_fngqunnyzd" FOREIGN KEY ("package", "target") REFERENCES "qti"."media" ("package", "path") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."min_time" ADD CONSTRAINT "__min_time_fk_package_path_scope_woogeeppyi" FOREIGN KEY ("package", "path", "scope") REFERENCES "qti"."scope" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."normal_maximum" ADD CONSTRAINT "__normal_maximum_fk_package_path_start_declaration_3ybaqrvj4m" FOREIGN KEY ("package", "path", "start", "declaration_kind") REFERENCES "qti"."declaration_name" ("package", "path", "start", "declaration_kind") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."operand_literal" ADD CONSTRAINT "__operand_literal_fk_package_path_operator_rank_srgniydeoz" FOREIGN KEY ("package", "path", "operator", "rank", "kind") REFERENCES "qti"."custom_operator_operand" ("package", "path", "operator", "rank", "kind") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."operand_variable" ADD CONSTRAINT "__operand_variable_fk_package_path_operator_rank_2y4fsjzk7k" FOREIGN KEY ("package", "path", "operator", "rank", "kind") REFERENCES "qti"."custom_operator_operand" ("package", "path", "operator", "rank", "kind") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."outcome_external_scored" ADD CONSTRAINT "__outcome_external_scored_fk_package_path_start_cawjyva4ab" FOREIGN KEY ("package", "path", "start", "declaration_kind") REFERENCES "qti"."declaration_name" ("package", "path", "start", "declaration_kind") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."outcome_hidden_from_candidate" ADD CONSTRAINT "__outcome_hidden_from_candidate_fk_package_path_yciqoc74xo" FOREIGN KEY ("package", "path", "start", "declaration_kind") REFERENCES "qti"."declaration_name" ("package", "path", "start", "declaration_kind") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."package_manifest"
  ADD CONSTRAINT "__package_manifest_fk_digest_fy6dznzqcg" FOREIGN KEY ("digest") REFERENCES "qti"."content" ("digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__package_manifest_fk_package_fvbzpefegd" FOREIGN KEY ("package") REFERENCES "qti"."package" ("package") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."packaged_reference"
  ADD CONSTRAINT "__packaged_reference_fk_package_path_start_name_4p26764ezc" FOREIGN KEY ("package", "path", "start", "name", "kind", "scope") REFERENCES "qti"."document_reference" ("package", "path", "start", "name", "kind", "scope") MATCH SIMPLE,
  ADD CONSTRAINT "__packaged_reference_fk_package_target_target_root_wuezhzldgc" FOREIGN KEY ("package", "target", "target_root") REFERENCES "qti"."document" ("package", "path", "root") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."rubric_block_view" ADD CONSTRAINT "__rubric_block_view_fk_package_path_scope_clzztl5g7j" FOREIGN KEY ("package", "path", "scope") REFERENCES "qti"."scope" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."scope" ADD CONSTRAINT "__scope_fk_package_path_52brlbvins" FOREIGN KEY ("package", "path") REFERENCES "qti"."document" ("package", "path") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."scorer_rubric" ADD CONSTRAINT "__scorer_rubric_fk_package_path_start_view_3jnjqivtj5" FOREIGN KEY ("package", "path", "start", "view") REFERENCES "qti"."rubric_block_view" ("package", "path", "start", "view") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."section"
  ADD CONSTRAINT "__section_fk_package_path_identifier_scope_kind_lgsuw7imrf" FOREIGN KEY ("package", "path", "identifier", "scope_kind", "start") REFERENCES "qti"."test_identifier" ("package", "path", "identifier", "scope_kind", "start") MATCH SIMPLE,
  ADD CONSTRAINT "__section_fk_package_path_part_4caewbr42v" FOREIGN KEY ("package", "path", "part") REFERENCES "qti"."test_part" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__section_fk_package_path_start_scope_kind_rdtuknzcax" FOREIGN KEY ("package", "path", "start", "scope_kind") REFERENCES "qti"."scope" ("package", "path", "start", "scope_kind") MATCH SIMPLE;

ALTER TABLE "qti"."section_shuffle" ADD CONSTRAINT "__section_shuffle_fk_package_path_section_yok5334x3t" FOREIGN KEY ("package", "path", "section") REFERENCES "qti"."section" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."session_control" ADD CONSTRAINT "__session_control_fk_package_path_scope_bjodcip5ff" FOREIGN KEY ("package", "path", "scope") REFERENCES "qti"."scope" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."subsection"
  ADD CONSTRAINT "__subsection_fk_package_path_parent_oew7kxgra3" FOREIGN KEY ("package", "path", "parent") REFERENCES "qti"."section" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__subsection_fk_package_path_section_epmixysfjc" FOREIGN KEY ("package", "path", "section") REFERENCES "qti"."section" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."test_identifier" ADD CONSTRAINT "__test_identifier_fk_package_path_t4y2xuxpgy" FOREIGN KEY ("package", "path") REFERENCES "qti"."test_root" ("package", "path") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."test_member"
  ADD CONSTRAINT "__test_member_fk_item_package_document_root_nmrhfg5tgx" FOREIGN KEY ("item_package", "document", "root") REFERENCES "qti"."document" ("package", "path", "root") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__test_member_fk_package_path_item_scope_kind_start_hoswwzhbnb" FOREIGN KEY ("package", "path", "item", "scope_kind", "start") REFERENCES "qti"."test_identifier" ("package", "path", "identifier", "scope_kind", "start") MATCH SIMPLE,
  ADD CONSTRAINT "__test_member_fk_package_path_section_part_yqid5enw35" FOREIGN KEY ("package", "path", "section", "part") REFERENCES "qti"."section" ("package", "path", "start", "part") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__test_member_fk_package_path_start_name_kind_yu4wuujcfx" FOREIGN KEY ("package", "path", "start", "name", "kind") REFERENCES "qti"."document_reference" ("package", "path", "start", "name", "kind") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__test_member_fk_package_path_start_scope_kind_iqyottf6kf" FOREIGN KEY ("package", "path", "start", "scope_kind") REFERENCES "qti"."scope" ("package", "path", "start", "scope_kind") MATCH SIMPLE,
  ADD CONSTRAINT "__test_member_fk_package_path_pred_k_ecnwpzto76" FOREIGN KEY ("__package_4niaq2gkuk", "path", "__pred_k_og7hj4mata") REFERENCES "qti"."test_member" ("package", "path", "k") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."test_part"
  ADD CONSTRAINT "__test_part_fk_package_path_part_scope_kind_start_e3yynpzc43" FOREIGN KEY ("package", "path", "part", "scope_kind", "start") REFERENCES "qti"."test_identifier" ("package", "path", "identifier", "scope_kind", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__test_part_fk_package_path_parts_fci75zuzeq" FOREIGN KEY ("package", "path", "parts") REFERENCES "qti"."test_root" ("package", "path", "parts") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__test_part_fk_package_path_start_scope_kind_yosmtsogx4" FOREIGN KEY ("package", "path", "start", "scope_kind") REFERENCES "qti"."scope" ("package", "path", "start", "scope_kind") MATCH SIMPLE,
  ADD CONSTRAINT "__test_part_fk_package_path_pred_ordinal_6r66w4wdzc" FOREIGN KEY ("__package_d76bdvvcwx", "path", "__pred_ordinal_e545zctcav") REFERENCES "qti"."test_part" ("package", "path", "ordinal") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."test_part_title" ADD CONSTRAINT "__test_part_title_fk_package_path_start_oay54eyqlg" FOREIGN KEY ("package", "path", "start") REFERENCES "qti"."test_part" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."test_root"
  ADD CONSTRAINT "__test_root_fk_package_path_test_root_hl35lzar7h" FOREIGN KEY ("package", "path", "test", "root") REFERENCES "qti"."document" ("package", "path", "identifier", "root") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__test_root_fk_package_path_pred_parts_lo7qri3itv" FOREIGN KEY ("package", "path", "__pred_parts_32uebfen7t") REFERENCES "qti"."test_part" ("package", "path", "ordinal") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."typed_declaration_name" ADD CONSTRAINT "__typed_declaration_name_fk_package_path_start_uqqdbhbjbn" FOREIGN KEY ("package", "path", "start", "identifier", "declaration_kind", "cardinality") REFERENCES "qti"."declaration_name" ("package", "path", "start", "identifier", "declaration_kind", "cardinality") MATCH SIMPLE;

ALTER TABLE "qti"."uncounting_end_attempt" ADD CONSTRAINT "__uncounting_end_attempt_fk_package_path_start_kind_7opmnzn4zb" FOREIGN KEY ("package", "path", "start", "kind") REFERENCES "qti"."interaction" ("package", "path", "start", "kind") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."undeliverable_test" ADD CONSTRAINT "__undeliverable_test_fk_package_path_mfoa63pqjc" FOREIGN KEY ("package", "path") REFERENCES "qti"."test_root" ("package", "path") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."unlimited_attempts" ADD CONSTRAINT "__unlimited_attempts_fk_package_path_scope_ug4lthacnd" FOREIGN KEY ("package", "path", "scope") REFERENCES "qti"."scope" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

COMMENT ON CONSTRAINT "__adaptive_pool_item_pk_7p5v5txdfc" ON "qti"."adaptive_pool_item" IS 'primary key of AdaptivePoolItem';

COMMENT ON CONSTRAINT "__adaptive_ref_pk_7e4epumuex" ON "qti"."adaptive_ref" IS 'primary key of AdaptiveRef';

COMMENT ON CONSTRAINT "__adaptive_ref_target_pk_l7joiwo4pk" ON "qti"."adaptive_ref_target" IS 'primary key of AdaptiveRefTarget';

COMMENT ON CONSTRAINT "__adaptive_section_pk_3pcfhmjled" ON "qti"."adaptive_section" IS 'primary key of AdaptiveSection';

COMMENT ON CONSTRAINT "__choice_pk_lpz37hc34u" ON "qti"."choice" IS 'primary key of Choice';

COMMENT ON CONSTRAINT "__content_pk_adlxdbxsih" ON "qti"."content" IS 'primary key of Content';

COMMENT ON CONSTRAINT "__content_check_content_pk_digest_kmemxx44om" ON "qti"."content" IS 'check of Content for law primary key Content(digest)';

COMMENT ON CONSTRAINT "__custom_operator_call_pk_irg4nv7a3b" ON "qti"."custom_operator_call" IS 'primary key of CustomOperatorCall';

COMMENT ON CONSTRAINT "__custom_operator_definition_pk_kgofkkpsq2" ON "qti"."custom_operator_definition" IS 'primary key of CustomOperatorDefinition';

COMMENT ON CONSTRAINT "__custom_operator_operand_pk_u7clxtqcs3" ON "qti"."custom_operator_operand" IS 'primary key of CustomOperatorOperand';

COMMENT ON CONSTRAINT "__custom_operator_operand_key_package_path_operator_x5j6lpfc3f" ON "qti"."custom_operator_operand" IS 'key CustomOperatorOperand(package, path, operator, rank, kind)';

COMMENT ON CONSTRAINT "__declaration_name_pk_dn7lm6didd" ON "qti"."declaration_name" IS 'primary key of DeclarationName';

COMMENT ON CONSTRAINT "__declaration_name_key_package_path_identifier_chs6u4yn2z" ON "qti"."declaration_name" IS 'key DeclarationName(package, path, identifier)';

COMMENT ON CONSTRAINT "__declaration_name_key_package_path_identifier_flr2shtfhf" ON "qti"."declaration_name" IS 'key DeclarationName(package, path, identifier, declarationKind)';

COMMENT ON CONSTRAINT "__declaration_name_key_package_path_start_66hxnruycy" ON "qti"."declaration_name" IS 'key DeclarationName(package, path, start, identifier, declarationKind, cardinality)';

COMMENT ON CONSTRAINT "__declaration_name_key_package_path_start_x36kb2rq6a" ON "qti"."declaration_name" IS 'key DeclarationName(package, path, start, declarationKind)';

COMMENT ON CONSTRAINT "__digital_material_pk_gkvnsmfxzr" ON "qti"."digital_material" IS 'primary key of DigitalMaterial';

COMMENT ON CONSTRAINT "__document_pk_4kx3ps5ktb" ON "qti"."document" IS 'primary key of Document';

COMMENT ON CONSTRAINT "__document_key_package_path_root_33gr5e42ms" ON "qti"."document" IS 'key Document(package, path, root)';

COMMENT ON CONSTRAINT "__document_key_package_path_identifier_root_rl46gyxmyf" ON "qti"."document" IS 'key Document(package, path, identifier, root)';

COMMENT ON CONSTRAINT "__document_reference_pk_mgr56kxigz" ON "qti"."document_reference" IS 'primary key of DocumentReference';

COMMENT ON CONSTRAINT "__document_reference_key_package_path_start_name_ebl73s6b7u" ON "qti"."document_reference" IS 'key DocumentReference(package, path, start, name, kind)';

COMMENT ON CONSTRAINT "__document_reference_key_package_path_start_name_djm4gwcfps" ON "qti"."document_reference" IS 'key DocumentReference(package, path, start, name, kind, scope)';

COMMENT ON CONSTRAINT "__foreign_prefixed_read_pk_nhv5fayhu2" ON "qti"."foreign_prefixed_read" IS 'primary key of ForeignPrefixedRead';

COMMENT ON CONSTRAINT "__interaction_pk_6gsxu3brgo" ON "qti"."interaction" IS 'primary key of Interaction';

COMMENT ON CONSTRAINT "__interaction_key_package_path_response_identifier_zr26m6jciu" ON "qti"."interaction" IS 'key Interaction(package, path, responseIdentifier)';

COMMENT ON CONSTRAINT "__interaction_key_package_path_start_response_m3572qc3rh" ON "qti"."interaction" IS 'key Interaction(package, path, start, responseIdentifier)';

COMMENT ON CONSTRAINT "__interaction_key_package_path_start_kind_ceelp3hzmb" ON "qti"."interaction" IS 'key Interaction(package, path, start, kind)';

COMMENT ON CONSTRAINT "__interaction_subset_declaration_kind_63xhyyv4ac" ON "qti"."interaction" IS 'closed id subset check of Interaction.declarationKind';

COMMENT ON CONSTRAINT "__interaction_expected_length_pk_zb4ue434tm" ON "qti"."interaction_expected_length" IS 'primary key of InteractionExpectedLength';

COMMENT ON CONSTRAINT "__interaction_expected_lines_pk_tlbotxxtyg" ON "qti"."interaction_expected_lines" IS 'primary key of InteractionExpectedLines';

COMMENT ON CONSTRAINT "__item_mode_pk_rmbrjefggb" ON "qti"."item_mode" IS 'primary key of ItemMode';

COMMENT ON CONSTRAINT "__item_mode_subset_root_u7xxkwfhs3" ON "qti"."item_mode" IS 'closed id subset check of ItemMode.root';

COMMENT ON CONSTRAINT "__item_ref_section_pk_hvikzxwy35" ON "qti"."item_ref_section" IS 'primary key of ItemRefSection';

COMMENT ON CONSTRAINT "__item_ref_trait_pk_cxyxdyjh2o" ON "qti"."item_ref_trait" IS 'primary key of ItemRefTrait';

COMMENT ON CONSTRAINT "__late_submission_pk_titaod5ytj" ON "qti"."late_submission" IS 'primary key of LateSubmission';

COMMENT ON CONSTRAINT "__max_attempts_pk_knevuon7o4" ON "qti"."max_attempts" IS 'primary key of MaxAttempts';

COMMENT ON CONSTRAINT "__max_time_pk_mp4yxnznsv" ON "qti"."max_time" IS 'primary key of MaxTime';

COMMENT ON CONSTRAINT "__media_pk_scp4yymok4" ON "qti"."media" IS 'primary key of Media';

COMMENT ON CONSTRAINT "__media_reference_pk_xncuwxx7be" ON "qti"."media_reference" IS 'primary key of MediaReference';

COMMENT ON CONSTRAINT "__min_time_pk_u6lo4nrhad" ON "qti"."min_time" IS 'primary key of MinTime';

COMMENT ON CONSTRAINT "__normal_maximum_pk_zlhcz2bseu" ON "qti"."normal_maximum" IS 'primary key of NormalMaximum';

COMMENT ON CONSTRAINT "__normal_maximum_subset_declaration_kind_xahjiiwpol" ON "qti"."normal_maximum" IS 'closed id subset check of NormalMaximum.declarationKind';

COMMENT ON CONSTRAINT "__operand_literal_pk_qf756jubty" ON "qti"."operand_literal" IS 'primary key of OperandLiteral';

COMMENT ON CONSTRAINT "__operand_literal_subset_kind_km2xcemvfn" ON "qti"."operand_literal" IS 'closed id subset check of OperandLiteral.kind';

COMMENT ON CONSTRAINT "__operand_variable_pk_vovdjiw7vz" ON "qti"."operand_variable" IS 'primary key of OperandVariable';

COMMENT ON CONSTRAINT "__operand_variable_subset_kind_7pn6cckvuu" ON "qti"."operand_variable" IS 'closed id subset check of OperandVariable.kind';

COMMENT ON CONSTRAINT "__outcome_external_scored_pk_fw7be37yav" ON "qti"."outcome_external_scored" IS 'primary key of OutcomeExternalScored';

COMMENT ON CONSTRAINT "__outcome_external_scored_subset_declaration_kind_wpd4tde4lc" ON "qti"."outcome_external_scored" IS 'closed id subset check of OutcomeExternalScored.declarationKind';

COMMENT ON CONSTRAINT "__outcome_hidden_from_candidate_pk_2ws2lbibvl" ON "qti"."outcome_hidden_from_candidate" IS 'primary key of OutcomeHiddenFromCandidate';

COMMENT ON CONSTRAINT "__outcome_hidden_from_candidate_subset_declaration_zhwqzx6f2j" ON "qti"."outcome_hidden_from_candidate" IS 'closed id subset check of OutcomeHiddenFromCandidate.declarationKind';

COMMENT ON CONSTRAINT "__package_pk_sg2cyzxgtm" ON "qti"."package" IS 'primary key of Package';

COMMENT ON CONSTRAINT "__package_manifest_pk_afbn6uatbh" ON "qti"."package_manifest" IS 'primary key of PackageManifest';

COMMENT ON CONSTRAINT "__packaged_reference_pk_djx6s5s3en" ON "qti"."packaged_reference" IS 'primary key of PackagedReference';

COMMENT ON CONSTRAINT "__packaged_reference_check_packaged_reference_in_n2stl7g556" ON "qti"."packaged_reference" IS 'check of PackagedReference for law PackagedReference(kind, targetRoot) in RefKindRoot(kind, root)';

COMMENT ON CONSTRAINT "__packaged_reference_subset_scope_lh366aljkc" ON "qti"."packaged_reference" IS 'closed id subset check of PackagedReference.scope';

COMMENT ON CONSTRAINT "__rubric_block_view_pk_x6fcqoam6a" ON "qti"."rubric_block_view" IS 'primary key of RubricBlockView';

COMMENT ON CONSTRAINT "__scope_pk_w7pzyk6tic" ON "qti"."scope" IS 'primary key of Scope';

COMMENT ON CONSTRAINT "__scope_key_package_path_start_scope_kind_erimpcssfj" ON "qti"."scope" IS 'key Scope(package, path, start, scopeKind)';

COMMENT ON CONSTRAINT "__scorer_rubric_pk_lf2p6qpdlq" ON "qti"."scorer_rubric" IS 'primary key of ScorerRubric';

COMMENT ON CONSTRAINT "__scorer_rubric_key_package_path_id_ipftwpdeu3" ON "qti"."scorer_rubric" IS 'key ScorerRubric(package, path, id)';

COMMENT ON CONSTRAINT "__scorer_rubric_subset_view_ilkbyipdut" ON "qti"."scorer_rubric" IS 'closed id subset check of ScorerRubric.view';

COMMENT ON CONSTRAINT "__section_pk_z4zr6k2j4z" ON "qti"."section" IS 'primary key of Section';

COMMENT ON CONSTRAINT "__section_key_package_path_identifier_yp5labf3dm" ON "qti"."section" IS 'key Section(package, path, identifier)';

COMMENT ON CONSTRAINT "__section_key_package_path_start_part_ugjfrqdtmq" ON "qti"."section" IS 'key Section(package, path, start, part)';

COMMENT ON CONSTRAINT "__section_key_package_path_start_identifier_part_dn65bco4kl" ON "qti"."section" IS 'key Section(package, path, start, identifier, part)';

COMMENT ON CONSTRAINT "__section_key_package_path_start_identifier_noztdixwas" ON "qti"."section" IS 'key Section(package, path, start, identifier)';

COMMENT ON CONSTRAINT "__section_subset_scope_kind_4pmk3ftdc7" ON "qti"."section" IS 'closed id subset check of Section.scopeKind';

COMMENT ON CONSTRAINT "__section_shuffle_pk_alnhymmsy7" ON "qti"."section_shuffle" IS 'primary key of SectionShuffle';

COMMENT ON CONSTRAINT "__session_control_pk_xfoqwkk2gp" ON "qti"."session_control" IS 'primary key of SessionControl';

COMMENT ON CONSTRAINT "__subsection_pk_tnmoghuj7s" ON "qti"."subsection" IS 'primary key of Subsection';

COMMENT ON CONSTRAINT "__test_identifier_pk_jdeul322bd" ON "qti"."test_identifier" IS 'primary key of TestIdentifier';

COMMENT ON CONSTRAINT "__test_identifier_key_package_path_identifier_scope_hccixwk4qn" ON "qti"."test_identifier" IS 'key TestIdentifier(package, path, identifier, scopeKind, start)';

COMMENT ON CONSTRAINT "__test_identifier_subset_scope_kind_bypb22gkup" ON "qti"."test_identifier" IS 'closed id subset check of TestIdentifier.scopeKind';

COMMENT ON CONSTRAINT "__test_member_pk_wet4lmmyby" ON "qti"."test_member" IS 'primary key of TestMember';

COMMENT ON CONSTRAINT "__test_member_key_package_path_item_c7fxpu3iqf" ON "qti"."test_member" IS 'key TestMember(package, path, item)';

COMMENT ON CONSTRAINT "__test_member_key_package_path_k_denzc3bjp4" ON "qti"."test_member" IS 'key TestMember(package, path, k)';

COMMENT ON CONSTRAINT "__test_member_key_package_path_start_section_item_m344wl3kxu" ON "qti"."test_member" IS 'key TestMember(package, path, start, section, item, itemPackage, document)';

COMMENT ON CONSTRAINT "__test_member_key_package_path_start_item_package_5dvx3fp54b" ON "qti"."test_member" IS 'key TestMember(package, path, start, itemPackage, document)';

COMMENT ON CONSTRAINT "__test_member_subset_kind_emkkbxb5ri" ON "qti"."test_member" IS 'closed id subset check of TestMember.kind';

COMMENT ON CONSTRAINT "__test_member_subset_root_c525qvkcwp" ON "qti"."test_member" IS 'closed id subset check of TestMember.root';

COMMENT ON CONSTRAINT "__test_member_subset_scope_kind_rr4mt3ceng" ON "qti"."test_member" IS 'closed id subset check of TestMember.scopeKind';

COMMENT ON CONSTRAINT "__test_part_pk_i7s6pcqhin" ON "qti"."test_part" IS 'primary key of TestPart';

COMMENT ON CONSTRAINT "__test_part_key_package_path_ordinal_mnnchhgp5w" ON "qti"."test_part" IS 'key TestPart(package, path, ordinal)';

COMMENT ON CONSTRAINT "__test_part_key_package_path_part_lpmcohsi22" ON "qti"."test_part" IS 'key TestPart(package, path, part)';

COMMENT ON CONSTRAINT "__test_part_subset_scope_kind_2u7xmb77ap" ON "qti"."test_part" IS 'closed id subset check of TestPart.scopeKind';

COMMENT ON CONSTRAINT "__test_part_title_pk_ke3qn3yv23" ON "qti"."test_part_title" IS 'primary key of TestPartTitle';

COMMENT ON CONSTRAINT "__test_root_pk_vsvtyf23xf" ON "qti"."test_root" IS 'primary key of TestRoot';

COMMENT ON CONSTRAINT "__test_root_key_package_path_parts_rvjcus2oj6" ON "qti"."test_root" IS 'key TestRoot(package, path, parts)';

COMMENT ON CONSTRAINT "__test_root_subset_root_hv3kqzexvb" ON "qti"."test_root" IS 'closed id subset check of TestRoot.root';

COMMENT ON CONSTRAINT "__typed_declaration_name_pk_eu2ynlgh72" ON "qti"."typed_declaration_name" IS 'primary key of TypedDeclarationName';

COMMENT ON CONSTRAINT "__typed_declaration_name_subset_cardinality_37rnqw52ip" ON "qti"."typed_declaration_name" IS 'closed id subset check of TypedDeclarationName.cardinality';

COMMENT ON CONSTRAINT "__uncounting_end_attempt_pk_a37vnfqwyb" ON "qti"."uncounting_end_attempt" IS 'primary key of UncountingEndAttempt';

COMMENT ON CONSTRAINT "__uncounting_end_attempt_subset_kind_qe64mi6lh2" ON "qti"."uncounting_end_attempt" IS 'closed id subset check of UncountingEndAttempt.kind';

COMMENT ON CONSTRAINT "__undeliverable_test_pk_cg73fhalx4" ON "qti"."undeliverable_test" IS 'primary key of UndeliverableTest';

COMMENT ON CONSTRAINT "__unlimited_attempts_pk_ritd6kw565" ON "qti"."unlimited_attempts" IS 'primary key of UnlimitedAttempts';

COMMENT ON COLUMN "qti"."custom_operator_operand"."__package_mfjfdqwktg" IS 'package where Logic.gt(rank, 1n)';

COMMENT ON COLUMN "qti"."custom_operator_operand"."__pred_rank_4vfdvfjxwp" IS 'pred(rank)';

COMMENT ON COLUMN "qti"."test_member"."__package_4niaq2gkuk" IS 'package where Logic.gt(k, 0n)';

COMMENT ON COLUMN "qti"."test_member"."__pred_k_og7hj4mata" IS 'pred(k)';

COMMENT ON COLUMN "qti"."test_part"."__package_d76bdvvcwx" IS 'package where Logic.gt(ordinal, 0n)';

COMMENT ON COLUMN "qti"."test_part"."__pred_ordinal_e545zctcav" IS 'pred(ordinal)';

COMMENT ON COLUMN "qti"."test_root"."__pred_parts_32uebfen7t" IS 'pred(parts)';

COMMENT ON CONSTRAINT "__adaptive_pool_item_fk_package_path_section_xcozvyc3h6" ON "qti"."adaptive_pool_item" IS 'foreign key AdaptivePoolItem(package, path, section) to AdaptiveSection(package, path, section)';

COMMENT ON CONSTRAINT "__adaptive_pool_item_fk_package_path_start_section_w3sin6fvce" ON "qti"."adaptive_pool_item" IS 'foreign key AdaptivePoolItem(package, path, start, section, item, itemPackage, document) to TestMember(package, path, start, section, item, itemPackage, document)';

COMMENT ON CONSTRAINT "__adaptive_ref_fk_package_path_section_yghkalwr24" ON "qti"."adaptive_ref" IS 'foreign key AdaptiveRef(package, path, section) to AdaptiveSection(package, path, section)';

COMMENT ON CONSTRAINT "__adaptive_ref_target_fk_package_path_section_role_f2kuiqokwo" ON "qti"."adaptive_ref_target" IS 'foreign key AdaptiveRefTarget(package, path, section, role) to AdaptiveRef(package, path, section, role)';

COMMENT ON CONSTRAINT "__adaptive_section_fk_package_path_section_ei4drv4cwy" ON "qti"."adaptive_section" IS 'foreign key AdaptiveSection(package, path, section, identifier, part) to Section(package, path, start, identifier, part)';

COMMENT ON CONSTRAINT "__choice_fk_package_path_interaction_response_wqu3ze4y63" ON "qti"."choice" IS 'foreign key Choice(package, path, interaction, responseIdentifier) to Interaction(package, path, start, responseIdentifier)';

COMMENT ON CONSTRAINT "__custom_operator_call_fk_package_path_5y36vgob4s" ON "qti"."custom_operator_call" IS 'foreign key CustomOperatorCall(package, path) to Document(package, path)';

COMMENT ON CONSTRAINT "__custom_operator_definition_fk_package_path_start_zmhtgptxac" ON "qti"."custom_operator_definition" IS 'foreign key CustomOperatorDefinition(package, path, start) to CustomOperatorCall(package, path, start)';

COMMENT ON CONSTRAINT "__custom_operator_operand_fk_package_path_operator_4wc56kwndl" ON "qti"."custom_operator_operand" IS 'foreign key CustomOperatorOperand(package, path, operator) to CustomOperatorCall(package, path, start)';

COMMENT ON CONSTRAINT "__custom_operator_operand_fk_package_path_operator_7drs7brd4f" ON "qti"."custom_operator_operand" IS 'foreign key CustomOperatorOperand(package where Logic.gt(rank, 1n), path, operator, pred(rank)) to CustomOperatorOperand(package, path, operator, rank)';

COMMENT ON CONSTRAINT "__declaration_name_fk_package_path_lgj7adt25v" ON "qti"."declaration_name" IS 'foreign key DeclarationName(package, path) to Document(package, path)';

COMMENT ON CONSTRAINT "__digital_material_fk_package_path_kg4xmbtszd" ON "qti"."digital_material" IS 'foreign key DigitalMaterial(package, path) to Document(package, path)';

COMMENT ON CONSTRAINT "__digital_material_fk_package_target_p23gysyzr3" ON "qti"."digital_material" IS 'foreign key DigitalMaterial(package, target) to Media(package, path)';

COMMENT ON CONSTRAINT "__document_fk_digest_5h5mtrze7p" ON "qti"."document" IS 'foreign key Document(digest) to Content(digest)';

COMMENT ON CONSTRAINT "__document_fk_package_ltu3fu5ofn" ON "qti"."document" IS 'foreign key Document(package) to Package(package)';

COMMENT ON CONSTRAINT "__document_reference_fk_package_path_666ynlikwp" ON "qti"."document_reference" IS 'foreign key DocumentReference(package, path) to Document(package, path)';

COMMENT ON CONSTRAINT "__foreign_prefixed_read_fk_item_package_document_e2alg44dz6" ON "qti"."foreign_prefixed_read" IS 'foreign key ForeignPrefixedRead(itemPackage, document, identifier) to DeclarationName(package, path, identifier)';

COMMENT ON CONSTRAINT "__foreign_prefixed_read_fk_package_path_member_item_4isbwo42tk" ON "qti"."foreign_prefixed_read" IS 'foreign key ForeignPrefixedRead(package, path, member, itemPackage, document) to TestMember(package, path, start, itemPackage, document)';

COMMENT ON CONSTRAINT "__interaction_fk_package_path_response_identifier_f5rfvqf2xs" ON "qti"."interaction" IS 'foreign key Interaction(package, path, responseIdentifier, declarationKind) to DeclarationName(package, path, identifier, declarationKind)';

COMMENT ON CONSTRAINT "__interaction_expected_length_fk_package_path_start_2va57b53ok" ON "qti"."interaction_expected_length" IS 'foreign key InteractionExpectedLength(package, path, start) to Interaction(package, path, start)';

COMMENT ON CONSTRAINT "__interaction_expected_lines_fk_package_path_start_bix7wmpcw3" ON "qti"."interaction_expected_lines" IS 'foreign key InteractionExpectedLines(package, path, start) to Interaction(package, path, start)';

COMMENT ON CONSTRAINT "__item_mode_fk_package_path_root_f372mvnmjy" ON "qti"."item_mode" IS 'foreign key ItemMode(package, path, root) to Document(package, path, root)';

COMMENT ON CONSTRAINT "__item_ref_section_fk_package_path_section_iwa5wg5v4h" ON "qti"."item_ref_section" IS 'foreign key ItemRefSection(package, path, section, identifier) to Section(package, path, start, identifier)';

COMMENT ON CONSTRAINT "__item_ref_section_fk_package_path_start_a4bqyxrgmc" ON "qti"."item_ref_section" IS 'foreign key ItemRefSection(package, path, start) to TestMember(package, path, start)';

COMMENT ON CONSTRAINT "__item_ref_trait_fk_package_path_start_gjjstlzj5r" ON "qti"."item_ref_trait" IS 'foreign key ItemRefTrait(package, path, start) to TestMember(package, path, start)';

COMMENT ON CONSTRAINT "__late_submission_fk_package_path_scope_rwe7nuy2wa" ON "qti"."late_submission" IS 'foreign key LateSubmission(package, path, scope) to Scope(package, path, start)';

COMMENT ON CONSTRAINT "__max_attempts_fk_package_path_scope_3onwbrgosk" ON "qti"."max_attempts" IS 'foreign key MaxAttempts(package, path, scope) to Scope(package, path, start)';

COMMENT ON CONSTRAINT "__max_time_fk_package_path_scope_navxqxqqff" ON "qti"."max_time" IS 'foreign key MaxTime(package, path, scope) to Scope(package, path, start)';

COMMENT ON CONSTRAINT "__media_fk_package_tk3i6jhyqa" ON "qti"."media" IS 'foreign key Media(package) to Package(package)';

COMMENT ON CONSTRAINT "__media_reference_fk_package_path_p3y2jab3i6" ON "qti"."media_reference" IS 'foreign key MediaReference(package, path) to Document(package, path)';

COMMENT ON CONSTRAINT "__media_reference_fk_package_target_fngqunnyzd" ON "qti"."media_reference" IS 'foreign key MediaReference(package, target) to Media(package, path)';

COMMENT ON CONSTRAINT "__min_time_fk_package_path_scope_woogeeppyi" ON "qti"."min_time" IS 'foreign key MinTime(package, path, scope) to Scope(package, path, start)';

COMMENT ON CONSTRAINT "__normal_maximum_fk_package_path_start_declaration_3ybaqrvj4m" ON "qti"."normal_maximum" IS 'foreign key NormalMaximum(package, path, start, declarationKind) to DeclarationName(package, path, start, declarationKind)';

COMMENT ON CONSTRAINT "__operand_literal_fk_package_path_operator_rank_srgniydeoz" ON "qti"."operand_literal" IS 'foreign key OperandLiteral(package, path, operator, rank, kind) to CustomOperatorOperand(package, path, operator, rank, kind)';

COMMENT ON CONSTRAINT "__operand_variable_fk_package_path_operator_rank_2y4fsjzk7k" ON "qti"."operand_variable" IS 'foreign key OperandVariable(package, path, operator, rank, kind) to CustomOperatorOperand(package, path, operator, rank, kind)';

COMMENT ON CONSTRAINT "__outcome_external_scored_fk_package_path_start_cawjyva4ab" ON "qti"."outcome_external_scored" IS 'foreign key OutcomeExternalScored(package, path, start, declarationKind) to DeclarationName(package, path, start, declarationKind)';

COMMENT ON CONSTRAINT "__outcome_hidden_from_candidate_fk_package_path_yciqoc74xo" ON "qti"."outcome_hidden_from_candidate" IS 'foreign key OutcomeHiddenFromCandidate(package, path, start, declarationKind) to DeclarationName(package, path, start, declarationKind)';

COMMENT ON CONSTRAINT "__package_manifest_fk_digest_fy6dznzqcg" ON "qti"."package_manifest" IS 'foreign key PackageManifest(digest) to Content(digest)';

COMMENT ON CONSTRAINT "__package_manifest_fk_package_fvbzpefegd" ON "qti"."package_manifest" IS 'foreign key PackageManifest(package) to Package(package)';

COMMENT ON CONSTRAINT "__packaged_reference_fk_package_path_start_name_4p26764ezc" ON "qti"."packaged_reference" IS 'foreign key PackagedReference(package, path, start, name, kind, scope) to DocumentReference(package, path, start, name, kind, scope)';

COMMENT ON CONSTRAINT "__packaged_reference_fk_package_target_target_root_wuezhzldgc" ON "qti"."packaged_reference" IS 'foreign key PackagedReference(package, target, targetRoot) to Document(package, path, root)';

COMMENT ON CONSTRAINT "__rubric_block_view_fk_package_path_scope_clzztl5g7j" ON "qti"."rubric_block_view" IS 'foreign key RubricBlockView(package, path, scope) to Scope(package, path, start)';

COMMENT ON CONSTRAINT "__scope_fk_package_path_52brlbvins" ON "qti"."scope" IS 'foreign key Scope(package, path) to Document(package, path)';

COMMENT ON CONSTRAINT "__scorer_rubric_fk_package_path_start_view_3jnjqivtj5" ON "qti"."scorer_rubric" IS 'foreign key ScorerRubric(package, path, start, view) to RubricBlockView(package, path, start, view)';

COMMENT ON CONSTRAINT "__section_fk_package_path_identifier_scope_kind_lgsuw7imrf" ON "qti"."section" IS 'foreign key Section(package, path, identifier, scopeKind, start) to TestIdentifier(package, path, identifier, scopeKind, start)';

COMMENT ON CONSTRAINT "__section_fk_package_path_part_4caewbr42v" ON "qti"."section" IS 'foreign key Section(package, path, part) to TestPart(package, path, start)';

COMMENT ON CONSTRAINT "__section_fk_package_path_start_scope_kind_rdtuknzcax" ON "qti"."section" IS 'foreign key Section(package, path, start, scopeKind) to Scope(package, path, start, scopeKind)';

COMMENT ON CONSTRAINT "__section_shuffle_fk_package_path_section_yok5334x3t" ON "qti"."section_shuffle" IS 'foreign key SectionShuffle(package, path, section) to Section(package, path, start)';

COMMENT ON CONSTRAINT "__session_control_fk_package_path_scope_bjodcip5ff" ON "qti"."session_control" IS 'foreign key SessionControl(package, path, scope) to Scope(package, path, start)';

COMMENT ON CONSTRAINT "__subsection_fk_package_path_parent_oew7kxgra3" ON "qti"."subsection" IS 'foreign key Subsection(package, path, parent) to Section(package, path, start)';

COMMENT ON CONSTRAINT "__subsection_fk_package_path_section_epmixysfjc" ON "qti"."subsection" IS 'foreign key Subsection(package, path, section) to Section(package, path, start)';

COMMENT ON CONSTRAINT "__test_identifier_fk_package_path_t4y2xuxpgy" ON "qti"."test_identifier" IS 'foreign key TestIdentifier(package, path) to TestRoot(package, path)';

COMMENT ON CONSTRAINT "__test_member_fk_item_package_document_root_nmrhfg5tgx" ON "qti"."test_member" IS 'foreign key TestMember(itemPackage, document, root) to Document(package, path, root)';

COMMENT ON CONSTRAINT "__test_member_fk_package_path_item_scope_kind_start_hoswwzhbnb" ON "qti"."test_member" IS 'foreign key TestMember(package, path, item, scopeKind, start) to TestIdentifier(package, path, identifier, scopeKind, start)';

COMMENT ON CONSTRAINT "__test_member_fk_package_path_section_part_yqid5enw35" ON "qti"."test_member" IS 'foreign key TestMember(package, path, section, part) to Section(package, path, start, part)';

COMMENT ON CONSTRAINT "__test_member_fk_package_path_start_name_kind_yu4wuujcfx" ON "qti"."test_member" IS 'foreign key TestMember(package, path, start, name, kind) to DocumentReference(package, path, start, name, kind)';

COMMENT ON CONSTRAINT "__test_member_fk_package_path_start_scope_kind_iqyottf6kf" ON "qti"."test_member" IS 'foreign key TestMember(package, path, start, scopeKind) to Scope(package, path, start, scopeKind)';

COMMENT ON CONSTRAINT "__test_member_fk_package_path_pred_k_ecnwpzto76" ON "qti"."test_member" IS 'foreign key TestMember(package where Logic.gt(k, 0n), path, pred(k)) to TestMember(package, path, k)';

COMMENT ON CONSTRAINT "__test_part_fk_package_path_part_scope_kind_start_e3yynpzc43" ON "qti"."test_part" IS 'foreign key TestPart(package, path, part, scopeKind, start) to TestIdentifier(package, path, identifier, scopeKind, start)';

COMMENT ON CONSTRAINT "__test_part_fk_package_path_parts_fci75zuzeq" ON "qti"."test_part" IS 'foreign key TestPart(package, path, parts) to TestRoot(package, path, parts)';

COMMENT ON CONSTRAINT "__test_part_fk_package_path_start_scope_kind_yosmtsogx4" ON "qti"."test_part" IS 'foreign key TestPart(package, path, start, scopeKind) to Scope(package, path, start, scopeKind)';

COMMENT ON CONSTRAINT "__test_part_fk_package_path_pred_ordinal_6r66w4wdzc" ON "qti"."test_part" IS 'foreign key TestPart(package where Logic.gt(ordinal, 0n), path, pred(ordinal)) to TestPart(package, path, ordinal)';

COMMENT ON CONSTRAINT "__test_part_title_fk_package_path_start_oay54eyqlg" ON "qti"."test_part_title" IS 'foreign key TestPartTitle(package, path, start) to TestPart(package, path, start)';

COMMENT ON CONSTRAINT "__test_root_fk_package_path_test_root_hl35lzar7h" ON "qti"."test_root" IS 'foreign key TestRoot(package, path, test, root) to Document(package, path, identifier, root)';

COMMENT ON CONSTRAINT "__test_root_fk_package_path_pred_parts_lo7qri3itv" ON "qti"."test_root" IS 'foreign key TestRoot(package, path, pred(parts)) to TestPart(package, path, ordinal)';

COMMENT ON CONSTRAINT "__typed_declaration_name_fk_package_path_start_uqqdbhbjbn" ON "qti"."typed_declaration_name" IS 'foreign key TypedDeclarationName(package, path, start, identifier, declarationKind, cardinality) to DeclarationName(package, path, start, identifier, declarationKind, cardinality)';

COMMENT ON CONSTRAINT "__uncounting_end_attempt_fk_package_path_start_kind_7opmnzn4zb" ON "qti"."uncounting_end_attempt" IS 'foreign key UncountingEndAttempt(package, path, start, kind) to Interaction(package, path, start, kind)';

COMMENT ON CONSTRAINT "__undeliverable_test_fk_package_path_mfoa63pqjc" ON "qti"."undeliverable_test" IS 'foreign key UndeliverableTest(package, path) to TestRoot(package, path)';

COMMENT ON CONSTRAINT "__unlimited_attempts_fk_package_path_scope_ug4lthacnd" ON "qti"."unlimited_attempts" IS 'foreign key UnlimitedAttempts(package, path, scope) to Scope(package, path, start)';

COMMENT ON TABLE "qti"."__stored_wyciv4xk6w" IS 'stored canonical relation 232fa50baa3182ee8c6cd6c5d4230e871595edcfac6e02b97a8ffb85bd39e295';

COMMENT ON CONSTRAINT "__canonical_232_fa_50_baa_3182_ee_key_package_path_g5nsr2c26n" ON "qti"."__stored_wyciv4xk6w" IS 'key __canonical_232fa50baa3182ee(package, path)';

COMMENT ON TABLE "qti_traits"."__stored_o6yobz577k" IS 'stored canonical relation 1531ce0f1eeb54a158eff48e8ea3761536981588bbf9526a298a0f4b3d6aeebb';

COMMENT ON CONSTRAINT "__item_trait_key_package_path_trait_vqxgvwcvsy" ON "qti_traits"."__stored_o6yobz577k" IS 'key ItemTrait(package, path, trait)';

COMMENT ON TABLE "qti_traits"."__stored_4nlw2ykxps" IS 'stored canonical relation a823e83a028617ef0fcc005e42688ce8b996861217a6b1783e76c06c259b4e36';

COMMENT ON CONSTRAINT "__item_ref_trait_item_key_package_path_start_trait_3ri6w4hvdy" ON "qti_traits"."__stored_4nlw2ykxps" IS 'key ItemRefTraitItem(package, path, start, trait)';

COMMENT ON TABLE "qti"."__package_founding_uhrajutine" IS 'founding of unit Package';

COMMENT ON CONSTRAINT "__package_founding_pk_bsmr6ynr7m" ON "qti"."__package_founding_uhrajutine" IS 'key of the founding of unit Package';
