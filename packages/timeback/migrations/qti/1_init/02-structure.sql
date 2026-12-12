CREATE TABLE "qti"."adaptive_pool_item" (
  "document" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "item" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "item_package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__adaptive_pool_item_pk_7p5v5txdfc" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__adaptive_pool_item_nfc_document_yo6e7uzaus" CHECK (("pg_catalog"."octet_length"("document") = "pg_catalog"."char_length"("document") OR "qti"."__row_yn4nmfezbc"("document")) IS TRUE),
  CONSTRAINT "__adaptive_pool_item_nfc_item_apggqhx4tj" CHECK (("pg_catalog"."octet_length"("item") = "pg_catalog"."char_length"("item") OR "qti"."__row_zjpbck6bdo"("item")) IS TRUE),
  CONSTRAINT "__adaptive_pool_item_nfc_path_hfbn7et7ee" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."adaptive_ref" (
  "href" "qti"."__text_wbzfh3hlph" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "role" "qti"."adaptive_ref_role" NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__adaptive_ref_pk_7e4epumuex" PRIMARY KEY ("package", "path", "section", "role"),
  CONSTRAINT "__adaptive_ref_nfc_href_apteifvfw7" CHECK (("pg_catalog"."octet_length"("href") = "pg_catalog"."char_length"("href") OR "qti"."__row_umdufzhro6"("href")) IS TRUE),
  CONSTRAINT "__adaptive_ref_nfc_path_z3h3nembtx" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."adaptive_ref_target" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "role" "qti"."adaptive_ref_role" NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  "target" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__adaptive_ref_target_pk_l7joiwo4pk" PRIMARY KEY ("package", "path", "section", "role"),
  CONSTRAINT "__adaptive_ref_target_nfc_path_gd264surhf" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__adaptive_ref_target_nfc_target_xdx7g5crpc" CHECK (("pg_catalog"."octet_length"("target") = "pg_catalog"."char_length"("target") OR "qti"."__row_yn4nmfezbc"("target")) IS TRUE)
);

CREATE TABLE "qti"."adaptive_section" (
  "engine" "qti"."__text_jxk56jn7en" COMPRESSION lz4 NOT NULL,
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "part" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__adaptive_section_pk_3pcfhmjled" PRIMARY KEY ("package", "path", "section"),
  CONSTRAINT "__adaptive_section_nfc_engine_nrsueqc47o" CHECK (("pg_catalog"."octet_length"("engine") = "pg_catalog"."char_length"("engine") OR "qti"."__row_vvcq7hbmas"("engine")) IS TRUE),
  CONSTRAINT "__adaptive_section_nfc_identifier_pqwhj5aqwr" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__adaptive_section_nfc_path_pbzveot4rk" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."choice" (
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "interaction" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "response_identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__choice_pk_lpz37hc34u" PRIMARY KEY ("package", "path", "response_identifier", "identifier"),
  CONSTRAINT "__choice_nfc_identifier_hocn3lje46" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__choice_nfc_path_xbaitjjsiu" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__choice_nfc_response_identifier_vxnvdck4lt" CHECK (("pg_catalog"."octet_length"("response_identifier") = "pg_catalog"."char_length"("response_identifier") OR "qti"."__row_zjpbck6bdo"("response_identifier")) IS TRUE)
);

CREATE TABLE "qti"."content" (
  "text" "qti"."__text_bjfxs3mdq2" COMPRESSION lz4 NOT NULL,
  "digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "octets" "qti"."__domain_4rhue24ldm" GENERATED ALWAYS AS (("pg_catalog"."octet_length"("text")::bigint)::"qti"."__domain_4rhue24ldm") STORED NOT NULL,
  CONSTRAINT "__content_pk_adlxdbxsih" PRIMARY KEY ("digest"),
  CONSTRAINT "__content_check_content_pk_digest_kmemxx44om" CHECK (("digest" = "qti"."__text_digest_t4dd2q37je"("text")) IS TRUE),
  CONSTRAINT "__content_nfc_text_raauh4wg3v" CHECK (("pg_catalog"."octet_length"("text") = "pg_catalog"."char_length"("text") OR "qti"."__row_527usi4hoi"("text")) IS TRUE)
);

CREATE TABLE "qti"."custom_operator_call" (
  "class_name" "qti"."__text_tyirqatj7j" COMPRESSION lz4 NOT NULL,
  "element_children" "qti"."__domain_4rhue24ldm" NOT NULL,
  "has_open_attribute" boolean NOT NULL,
  "language" "qti"."expression_language" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__custom_operator_call_pk_irg4nv7a3b" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__custom_operator_call_nfc_class_name_2w7zeif5ik" CHECK (("pg_catalog"."octet_length"("class_name") = "pg_catalog"."char_length"("class_name") OR "qti"."__row_klin5ldi6k"("class_name")) IS TRUE),
  CONSTRAINT "__custom_operator_call_nfc_path_7fohdtyx4u" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."custom_operator_definition" (
  "definition" "qti"."__text_r4xjke3ypi" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__custom_operator_definition_pk_kgofkkpsq2" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__custom_operator_definition_nfc_definition_xzbu56o6qi" CHECK (("pg_catalog"."octet_length"("definition") = "pg_catalog"."char_length"("definition") OR "qti"."__row_k6nr22ncbz"("definition")) IS TRUE),
  CONSTRAINT "__custom_operator_definition_nfc_path_xgmj4hl2br" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."custom_operator_operand" (
  "all_members_base_value" boolean NOT NULL,
  "base_type" "qti"."value_base" NOT NULL,
  "cardinality" "qti"."value_cardinality" NOT NULL,
  "kind" "qti"."operand_kind" NOT NULL,
  "operator" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "rank" "qti"."__domain_4rhue24ldm" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "__package_mfjfdqwktg" "pg_catalog"."bytea" COMPRESSION lz4 GENERATED ALWAYS AS (CASE WHEN "rank" > 1::bigint THEN "package" END) STORED,
  "__pred_rank_4vfdvfjxwp" bigint GENERATED ALWAYS AS (CASE WHEN "rank" > 0::bigint THEN "rank"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__custom_operator_operand_pk_u7clxtqcs3" PRIMARY KEY ("package", "path", "operator", "rank"),
  CONSTRAINT "operand_rank_from_one" CHECK (("rank" >= 1::bigint) IS TRUE),
  CONSTRAINT "__custom_operator_operand_key_package_path_operator_x5j6lpfc3f" UNIQUE NULLS DISTINCT ("package", "path", "operator", "rank", "kind"),
  CONSTRAINT "__custom_operator_operand_nfc_path_coahss7m7y" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."declaration_name" (
  "cardinality" "qti"."cardinality" NOT NULL,
  "declaration_kind" "qti"."declaration_kind" NOT NULL,
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__declaration_name_pk_dn7lm6didd" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__declaration_name_key_package_path_identifier_chs6u4yn2z" UNIQUE NULLS DISTINCT ("identifier", "package", "path"),
  CONSTRAINT "__declaration_name_key_package_path_identifier_flr2shtfhf" UNIQUE NULLS DISTINCT ("package", "path", "identifier", "declaration_kind"),
  CONSTRAINT "__declaration_name_key_package_path_start_66hxnruycy" UNIQUE NULLS DISTINCT ("package", "path", "start", "identifier", "declaration_kind", "cardinality"),
  CONSTRAINT "__declaration_name_key_package_path_start_x36kb2rq6a" UNIQUE NULLS DISTINCT ("package", "path", "start", "declaration_kind"),
  CONSTRAINT "__declaration_name_nfc_identifier_a5zr3fpziu" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__declaration_name_nfc_path_etf7flivwc" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."digital_material" (
  "href" "qti"."__text_jxk56jn7en" COMPRESSION lz4 NOT NULL,
  "mime_type" "qti"."__text_r56z55hzo2" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "target" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__digital_material_pk_gkvnsmfxzr" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__digital_material_nfc_href_yo2woggme5" CHECK (("pg_catalog"."octet_length"("href") = "pg_catalog"."char_length"("href") OR "qti"."__row_vvcq7hbmas"("href")) IS TRUE),
  CONSTRAINT "__digital_material_nfc_mime_type_er6eypqzvi" CHECK (("pg_catalog"."octet_length"("mime_type") = "pg_catalog"."char_length"("mime_type") OR "qti"."__row_xa7j7w2ppi"("mime_type")) IS TRUE),
  CONSTRAINT "__digital_material_nfc_path_dho5erlkev" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__digital_material_nfc_target_uunhzpbwwm" CHECK (("pg_catalog"."octet_length"("target") = "pg_catalog"."char_length"("target") OR "qti"."__row_yn4nmfezbc"("target")) IS TRUE)
);

CREATE TABLE "qti"."document" (
  "digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "extractor" "qti"."extractor_version" NOT NULL,
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "root" "qti"."document_root" NOT NULL,
  CONSTRAINT "__document_pk_4kx3ps5ktb" PRIMARY KEY ("package", "path"),
  CONSTRAINT "__document_key_package_path_root_33gr5e42ms" UNIQUE NULLS DISTINCT ("package", "path", "root"),
  CONSTRAINT "__document_key_package_path_identifier_root_rl46gyxmyf" UNIQUE NULLS DISTINCT ("package", "path", "identifier", "root"),
  CONSTRAINT "__document_key_package_path_root_identifier_digest_d42v4wmf23" UNIQUE NULLS DISTINCT ("package", "path", "root", "identifier", "digest", "extractor"),
  CONSTRAINT "__document_nfc_identifier_46m7qk6z3b" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__document_nfc_path_4buwadz2vj" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."document_reference" (
  "kind" "qti"."reference_kind" NOT NULL,
  "name" "qti"."reference_attribute" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope" "qti"."reference_scope" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__document_reference_pk_mgr56kxigz" PRIMARY KEY ("package", "path", "start", "name"),
  CONSTRAINT "__document_reference_key_package_path_start_name_ebl73s6b7u" UNIQUE NULLS DISTINCT ("package", "path", "start", "name", "kind"),
  CONSTRAINT "__document_reference_key_package_path_start_name_djm4gwcfps" UNIQUE NULLS DISTINCT ("package", "path", "start", "name", "kind", "scope"),
  CONSTRAINT "__document_reference_nfc_path_y2vahb3ba2" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."foreign_prefixed_read" (
  "document" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "item_package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "member" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__foreign_prefixed_read_pk_nhv5fayhu2" PRIMARY KEY ("package", "path", "start", "member", "identifier"),
  CONSTRAINT "__foreign_prefixed_read_nfc_document_nn6idik6hb" CHECK (("pg_catalog"."octet_length"("document") = "pg_catalog"."char_length"("document") OR "qti"."__row_yn4nmfezbc"("document")) IS TRUE),
  CONSTRAINT "__foreign_prefixed_read_nfc_identifier_utummfnm4d" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__foreign_prefixed_read_nfc_path_hc53gqg4s6" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."interaction" (
  "declaration_kind" "qti"."declaration_kind" NOT NULL,
  "kind" "qti"."interaction_kind" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "response_identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__interaction_pk_6gsxu3brgo" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__interaction_key_package_path_response_identifier_zr26m6jciu" UNIQUE NULLS DISTINCT ("response_identifier", "package", "path"),
  CONSTRAINT "__interaction_key_package_path_start_response_m3572qc3rh" UNIQUE NULLS DISTINCT ("package", "path", "start", "response_identifier"),
  CONSTRAINT "__interaction_key_package_path_start_kind_ceelp3hzmb" UNIQUE NULLS DISTINCT ("package", "path", "start", "kind"),
  CONSTRAINT "__interaction_subset_declaration_kind_63xhyyv4ac" CHECK (("declaration_kind" = 1::smallint) IS TRUE),
  CONSTRAINT "__interaction_nfc_path_p3h5cwaxoq" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__interaction_nfc_response_identifier_3sx7dnmkoj" CHECK (("pg_catalog"."octet_length"("response_identifier") = "pg_catalog"."char_length"("response_identifier") OR "qti"."__row_zjpbck6bdo"("response_identifier")) IS TRUE)
);

CREATE TABLE "qti"."interaction_expected_length" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "value" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__interaction_expected_length_pk_zb4ue434tm" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__interaction_expected_length_nfc_path_jfx27p3fov" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."interaction_expected_lines" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "value" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__interaction_expected_lines_pk_tlbotxxtyg" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__interaction_expected_lines_nfc_path_7lfrqvq4x5" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."item_mode" (
  "adaptive" boolean NOT NULL,
  "has_autoplay" boolean NOT NULL,
  "has_partial_credit" boolean NOT NULL,
  "has_template_processing" boolean NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "root" "qti"."document_root" NOT NULL,
  "time_dependent" boolean NOT NULL,
  CONSTRAINT "__item_mode_pk_rmbrjefggb" PRIMARY KEY ("package", "path"),
  CONSTRAINT "__item_mode_subset_root_u7xxkwfhs3" CHECK (("root" = 0::smallint) IS TRUE),
  CONSTRAINT "__item_mode_nfc_path_bwrqxsbpt4" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."item_ref_section" (
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__item_ref_section_pk_hvikzxwy35" PRIMARY KEY ("package", "path", "start", "section"),
  CONSTRAINT "__item_ref_section_nfc_identifier_jgqsmw7wnh" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__item_ref_section_nfc_path_ycaiz5635p" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."item_ref_trait" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "trait" "qti"."item_trait_kind" NOT NULL,
  CONSTRAINT "__item_ref_trait_pk_cxyxdyjh2o" PRIMARY KEY ("package", "path", "start", "trait"),
  CONSTRAINT "__item_ref_trait_nfc_path_hhcabcrp25" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."late_submission" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__late_submission_pk_titaod5ytj" PRIMARY KEY ("package", "path", "scope"),
  CONSTRAINT "__late_submission_nfc_path_i262qleesw" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."max_attempts" (
  "attempts" integer NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__max_attempts_pk_knevuon7o4" PRIMARY KEY ("package", "path", "scope"),
  CONSTRAINT "max_attempts_counted" CHECK (("attempts" >= 1) IS TRUE),
  CONSTRAINT "__max_attempts_nfc_path_2bhyzo6r2d" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."max_time" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  "seconds" double precision NOT NULL,
  CONSTRAINT "__max_time_pk_mp4yxnznsv" PRIMARY KEY ("package", "path", "scope"),
  CONSTRAINT "max_time_finite" CHECK (("seconds" >= '0'::double precision AND "seconds" <= '1.7976931348623157e+308'::double precision) IS TRUE),
  CONSTRAINT "__max_time_nfc_path_mfhwiwopck" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."media" (
  "media_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "media_type" "qti"."media_type" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__media_pk_scp4yymok4" PRIMARY KEY ("package", "path"),
  CONSTRAINT "__media_nfc_path_icmughdchf" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."media_reference" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "target" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__media_reference_pk_xncuwxx7be" PRIMARY KEY ("package", "path", "target"),
  CONSTRAINT "__media_reference_nfc_path_hzj7wulwub" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__media_reference_nfc_target_2lngmjiork" CHECK (("pg_catalog"."octet_length"("target") = "pg_catalog"."char_length"("target") OR "qti"."__row_yn4nmfezbc"("target")) IS TRUE)
);

CREATE TABLE "qti"."min_time" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  "seconds" double precision NOT NULL,
  CONSTRAINT "__min_time_pk_u6lo4nrhad" PRIMARY KEY ("package", "path", "scope"),
  CONSTRAINT "min_time_finite" CHECK (("seconds" >= '0'::double precision AND "seconds" <= '1.7976931348623157e+308'::double precision) IS TRUE),
  CONSTRAINT "__min_time_nfc_path_cusqb7f5tq" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."normal_maximum" (
  "declaration_kind" "qti"."declaration_kind" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "value" double precision NOT NULL,
  CONSTRAINT "__normal_maximum_pk_zlhcz2bseu" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "normal_maximum_positive" CHECK (("value" > '0'::double precision AND "value" <= '1.7976931348623157e+308'::double precision) IS TRUE),
  CONSTRAINT "__normal_maximum_subset_declaration_kind_xahjiiwpol" CHECK (("declaration_kind" = 3::smallint) IS TRUE),
  CONSTRAINT "__normal_maximum_nfc_path_jrobidadqx" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."operand_literal" (
  "kind" "qti"."operand_kind" NOT NULL,
  "operator" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "rank" "qti"."__domain_4rhue24ldm" NOT NULL,
  "text" "qti"."__text_jxk56jn7en" COMPRESSION lz4 NOT NULL,
  "text_digest" "qti"."__sha256" COMPRESSION lz4 GENERATED ALWAYS AS ("qti"."__text_digest_t4dd2q37je"("text")) STORED NOT NULL,
  CONSTRAINT "__operand_literal_pk_qf756jubty" PRIMARY KEY ("package", "path", "operator", "rank"),
  CONSTRAINT "__operand_literal_subset_kind_km2xcemvfn" CHECK (("kind" = 0::smallint) IS TRUE),
  CONSTRAINT "__operand_literal_nfc_path_4o2dukee57" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__operand_literal_nfc_text_rzwnyi5lp6" CHECK (("pg_catalog"."octet_length"("text") = "pg_catalog"."char_length"("text") OR "qti"."__row_vvcq7hbmas"("text")) IS TRUE)
);

CREATE TABLE "qti"."operand_variable" (
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."operand_kind" NOT NULL,
  "operator" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "rank" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__operand_variable_pk_vovdjiw7vz" PRIMARY KEY ("package", "path", "operator", "rank"),
  CONSTRAINT "__operand_variable_subset_kind_7pn6cckvuu" CHECK (("kind" = 5::smallint) IS TRUE),
  CONSTRAINT "__operand_variable_nfc_identifier_kabwl5nlgu" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__operand_variable_nfc_path_jjagpl6dg3" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."outcome_external_scored" (
  "declaration_kind" "qti"."declaration_kind" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scored_by" "qti"."external_scored" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__outcome_external_scored_pk_fw7be37yav" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__outcome_external_scored_subset_declaration_kind_wpd4tde4lc" CHECK (("declaration_kind" = 3::smallint) IS TRUE),
  CONSTRAINT "__outcome_external_scored_nfc_path_jft3fhu3j2" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."outcome_hidden_from_candidate" (
  "declaration_kind" "qti"."declaration_kind" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__outcome_hidden_from_candidate_pk_2ws2lbibvl" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__outcome_hidden_from_candidate_subset_declaration_zhwqzx6f2j" CHECK (("declaration_kind" = 3::smallint) IS TRUE),
  CONSTRAINT "__outcome_hidden_from_candidate_nfc_path_7opoiwxst7" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."package" (
  "digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__package_pk_sg2cyzxgtm" PRIMARY KEY ("package")
);

CREATE TABLE "qti"."package_manifest" (
  "digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__package_manifest_pk_afbn6uatbh" PRIMARY KEY ("package")
);

CREATE TABLE "qti"."packaged_reference" (
  "kind" "qti"."reference_kind" NOT NULL,
  "name" "qti"."reference_attribute" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope" "qti"."reference_scope" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "target" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "target_root" "qti"."document_root" NOT NULL,
  CONSTRAINT "__packaged_reference_pk_djx6s5s3en" PRIMARY KEY ("package", "path", "start", "name"),
  CONSTRAINT "__packaged_reference_check_packaged_reference_in_n2stl7g556" CHECK (("qti"."__row_qmjnjzfxhg"("kind", "target_root")) IS TRUE),
  CONSTRAINT "__packaged_reference_subset_scope_lh366aljkc" CHECK (("scope" = 1::smallint) IS TRUE),
  CONSTRAINT "__packaged_reference_nfc_path_b6nqshymjj" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__packaged_reference_nfc_target_44gjwjctcz" CHECK (("pg_catalog"."octet_length"("target") = "pg_catalog"."char_length"("target") OR "qti"."__row_yn4nmfezbc"("target")) IS TRUE)
);

CREATE TABLE "qti"."rubric_block_view" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  "sole_view" boolean NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "view" "qti"."rubric_view" NOT NULL,
  CONSTRAINT "__rubric_block_view_pk_x6fcqoam6a" PRIMARY KEY ("package", "path", "start", "view"),
  CONSTRAINT "__rubric_block_view_nfc_path_uwfdvx4iwc" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."scope" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope_kind" "qti"."scope_kind" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__scope_pk_w7pzyk6tic" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__scope_key_package_path_start_scope_kind_erimpcssfj" UNIQUE NULLS DISTINCT ("package", "path", "start", "scope_kind"),
  CONSTRAINT "__scope_nfc_path_ddm4oln3lv" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."scorer_rubric" (
  "id" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "use" "qti"."__text_tyirqatj7j" COMPRESSION lz4 NOT NULL,
  "view" "qti"."rubric_view" NOT NULL,
  CONSTRAINT "__scorer_rubric_pk_lf2p6qpdlq" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__scorer_rubric_key_package_path_id_ipftwpdeu3" UNIQUE NULLS DISTINCT ("id", "package", "path"),
  CONSTRAINT "__scorer_rubric_subset_view_ilkbyipdut" CHECK (("view" = 3::smallint) IS TRUE),
  CONSTRAINT "__scorer_rubric_nfc_id_d3sxjladwg" CHECK (("pg_catalog"."octet_length"("id") = "pg_catalog"."char_length"("id") OR "qti"."__row_zjpbck6bdo"("id")) IS TRUE),
  CONSTRAINT "__scorer_rubric_nfc_path_7f3fzrnsfv" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__scorer_rubric_nfc_use_kld5ehh5uw" CHECK (("pg_catalog"."octet_length"("use") = "pg_catalog"."char_length"("use") OR "qti"."__row_klin5ldi6k"("use")) IS TRUE)
);

CREATE TABLE "qti"."section" (
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "ordinal" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "part" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope_kind" "qti"."scope_kind" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__section_pk_z4zr6k2j4z" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__section_key_package_path_identifier_yp5labf3dm" UNIQUE NULLS DISTINCT ("identifier", "package", "path"),
  CONSTRAINT "__section_key_package_path_start_part_ugjfrqdtmq" UNIQUE NULLS DISTINCT ("package", "path", "start", "part"),
  CONSTRAINT "__section_key_package_path_start_identifier_part_dn65bco4kl" UNIQUE NULLS DISTINCT ("package", "path", "start", "identifier", "part"),
  CONSTRAINT "__section_key_package_path_start_identifier_noztdixwas" UNIQUE NULLS DISTINCT ("package", "path", "start", "identifier"),
  CONSTRAINT "__section_key_package_path_start_part_ordinal_eftwfood3m" UNIQUE NULLS DISTINCT ("package", "path", "start", "part", "ordinal"),
  CONSTRAINT "__section_subset_scope_kind_4pmk3ftdc7" CHECK (("scope_kind" = 3::smallint) IS TRUE),
  CONSTRAINT "__section_nfc_identifier_s6lqqhhevx" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__section_nfc_path_7sfnt3jplf" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."section_shuffle" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__section_shuffle_pk_alnhymmsy7" PRIMARY KEY ("package", "path", "section"),
  CONSTRAINT "__section_shuffle_nfc_path_a6jvzsckj2" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."session_control" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  "setting" "qti"."session_setting" NOT NULL,
  "value" boolean NOT NULL,
  CONSTRAINT "__session_control_pk_xfoqwkk2gp" PRIMARY KEY ("package", "path", "scope", "setting"),
  CONSTRAINT "__session_control_nfc_path_fu7dviirlg" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."subsection" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "parent" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__subsection_pk_tnmoghuj7s" PRIMARY KEY ("package", "path", "section"),
  CONSTRAINT "subsection_after_parent" CHECK (("parent" < "section") IS TRUE),
  CONSTRAINT "__subsection_nfc_path_msseivwpxw" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."test_identifier" (
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope_kind" "qti"."scope_kind" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__test_identifier_pk_jdeul322bd" PRIMARY KEY ("package", "path", "identifier"),
  CONSTRAINT "__test_identifier_key_package_path_identifier_scope_hccixwk4qn" UNIQUE NULLS DISTINCT ("package", "path", "identifier", "scope_kind", "start"),
  CONSTRAINT "__test_identifier_subset_scope_kind_bypb22gkup" CHECK (("scope_kind" IN (2::smallint, 3::smallint, 4::smallint)) IS TRUE),
  CONSTRAINT "__test_identifier_nfc_identifier_vk3ke3fanv" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__test_identifier_nfc_path_jk7lmfbauo" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."test_member" (
  "document" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "item" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "item_package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "k" "qti"."__domain_4rhue24ldm" NOT NULL,
  "kind" "qti"."reference_kind" NOT NULL,
  "name" "qti"."reference_attribute" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "part" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "root" "qti"."document_root" NOT NULL,
  "scope_kind" "qti"."scope_kind" NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "__pred_k_og7hj4mata" bigint GENERATED ALWAYS AS (CASE WHEN "k" > 0::bigint THEN "k"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__test_member_pk_wet4lmmyby" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__test_member_key_package_path_item_c7fxpu3iqf" UNIQUE NULLS DISTINCT ("item", "package", "path"),
  CONSTRAINT "__test_member_key_package_path_k_denzc3bjp4" UNIQUE NULLS DISTINCT ("k", "package", "path"),
  CONSTRAINT "__test_member_key_package_path_start_section_item_m344wl3kxu" UNIQUE NULLS DISTINCT ("package", "path", "start", "section", "item", "item_package", "document"),
  CONSTRAINT "__test_member_key_package_path_start_item_package_5dvx3fp54b" UNIQUE NULLS DISTINCT ("package", "path", "start", "item_package", "document"),
  CONSTRAINT "__test_member_subset_kind_emkkbxb5ri" CHECK (("kind" = 0::smallint) IS TRUE),
  CONSTRAINT "__test_member_subset_root_c525qvkcwp" CHECK (("root" = 0::smallint) IS TRUE),
  CONSTRAINT "__test_member_subset_scope_kind_rr4mt3ceng" CHECK (("scope_kind" = 4::smallint) IS TRUE),
  CONSTRAINT "__test_member_nfc_document_rjqsb6zfqg" CHECK (("pg_catalog"."octet_length"("document") = "pg_catalog"."char_length"("document") OR "qti"."__row_yn4nmfezbc"("document")) IS TRUE),
  CONSTRAINT "__test_member_nfc_item_axaienvecn" CHECK (("pg_catalog"."octet_length"("item") = "pg_catalog"."char_length"("item") OR "qti"."__row_zjpbck6bdo"("item")) IS TRUE),
  CONSTRAINT "__test_member_nfc_path_ibhnqbrxmv" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."test_part" (
  "navigation" "qti"."navigation_mode" NOT NULL,
  "ordinal" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "part" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "parts" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope_kind" "qti"."scope_kind" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "submission" "qti"."submission_mode" NOT NULL,
  "__pred_ordinal_e545zctcav" bigint GENERATED ALWAYS AS (CASE WHEN "ordinal" > 0::bigint THEN "ordinal"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__test_part_pk_i7s6pcqhin" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__test_part_key_package_path_ordinal_mnnchhgp5w" UNIQUE NULLS DISTINCT ("ordinal", "package", "path"),
  CONSTRAINT "__test_part_key_package_path_part_lpmcohsi22" UNIQUE NULLS DISTINCT ("part", "package", "path"),
  CONSTRAINT "part_ordinal_below_parts" CHECK (("ordinal" < "parts") IS TRUE),
  CONSTRAINT "__test_part_key_package_path_start_ordinal_b5avolo6no" UNIQUE NULLS DISTINCT ("package", "path", "start", "ordinal"),
  CONSTRAINT "__test_part_subset_scope_kind_2u7xmb77ap" CHECK (("scope_kind" = 2::smallint) IS TRUE),
  CONSTRAINT "__test_part_nfc_part_77cjxfvgta" CHECK (("pg_catalog"."octet_length"("part") = "pg_catalog"."char_length"("part") OR "qti"."__row_zjpbck6bdo"("part")) IS TRUE),
  CONSTRAINT "__test_part_nfc_path_t6azhcn2ty" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."test_part_title" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "title" "qti"."__text_r4xjke3ypi" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__test_part_title_pk_ke3qn3yv23" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__test_part_title_nfc_path_fgumfqc5fc" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__test_part_title_nfc_title_u4oyouraxr" CHECK (("pg_catalog"."octet_length"("title") = "pg_catalog"."char_length"("title") OR "qti"."__row_k6nr22ncbz"("title")) IS TRUE)
);

CREATE TABLE "qti"."test_root" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "parts" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "root" "qti"."document_root" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "test" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "__pred_parts_32uebfen7t" bigint GENERATED ALWAYS AS (CASE WHEN "parts" > 0::bigint THEN "parts"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__test_root_pk_vsvtyf23xf" PRIMARY KEY ("package", "path"),
  CONSTRAINT "__test_root_key_package_path_parts_rvjcus2oj6" UNIQUE NULLS DISTINCT ("package", "path", "parts"),
  CONSTRAINT "test_parts_counted" CHECK (("parts" >= 1::bigint) IS TRUE),
  CONSTRAINT "__test_root_subset_root_hv3kqzexvb" CHECK (("root" = 2::smallint) IS TRUE),
  CONSTRAINT "__test_root_nfc_path_nsyycgbdxb" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__test_root_nfc_test_6yx3oqtbjc" CHECK (("pg_catalog"."octet_length"("test") = "pg_catalog"."char_length"("test") OR "qti"."__row_zjpbck6bdo"("test")) IS TRUE)
);

CREATE TABLE "qti"."typed_declaration_name" (
  "base_type" "qti"."base_type" NOT NULL,
  "cardinality" "qti"."cardinality" NOT NULL,
  "declaration_kind" "qti"."declaration_kind" NOT NULL,
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__typed_declaration_name_pk_eu2ynlgh72" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__typed_declaration_name_subset_cardinality_37rnqw52ip" CHECK (("cardinality" IN (0::smallint, 1::smallint, 2::smallint)) IS TRUE),
  CONSTRAINT "__typed_declaration_name_nfc_identifier_3saeqyljtv" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__typed_declaration_name_nfc_path_qhtbwlhs3x" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."uncounting_end_attempt" (
  "kind" "qti"."interaction_kind" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__uncounting_end_attempt_pk_a37vnfqwyb" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__uncounting_end_attempt_subset_kind_qe64mi6lh2" CHECK (("kind" = 4::smallint) IS TRUE),
  CONSTRAINT "__uncounting_end_attempt_nfc_path_njdnz6mxoz" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."undeliverable_test" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "rule" "qti"."undelivered_rule" NOT NULL,
  CONSTRAINT "__undeliverable_test_pk_cg73fhalx4" PRIMARY KEY ("package", "path", "rule"),
  CONSTRAINT "__undeliverable_test_nfc_path_2n35er45gi" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."unlimited_attempts" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__unlimited_attempts_pk_ritd6kw565" PRIMARY KEY ("package", "path", "scope"),
  CONSTRAINT "__unlimited_attempts_nfc_path_r3ubmltt65" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "timeback_stored"."body_content" (
  "body" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "octets" "qti"."__domain_4rhue24ldm" NOT NULL,
  "slots" "qti"."__domain_4rhue24ldm" NOT NULL,
  "body_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "__pred_slots_hbejr7dmuf" bigint GENERATED ALWAYS AS (CASE WHEN "slots" > 0::bigint THEN "slots"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__body_content_pk_dkkt2un6nz" PRIMARY KEY ("body_digest"),
  CONSTRAINT "__body_content_check_body_content_pk_body_digest_cbzzrij4pf" CHECK (("body_digest" = "pg_catalog"."sha256"("body")) IS TRUE),
  CONSTRAINT "__body_content_key_body_digest_octets_slots_xo2j4sdq4e" UNIQUE NULLS DISTINCT ("body_digest", "octets", "slots")
);

CREATE TABLE "timeback_stored"."body_slot" (
  "after" "qti"."__domain_4rhue24ldm" NOT NULL,
  "encoding" "timeback_stored"."slot_encoding" NOT NULL,
  "from" "qti"."__domain_4rhue24ldm" NOT NULL,
  "octets" "qti"."__domain_4rhue24ldm" NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "slots" "qti"."__domain_4rhue24ldm" NOT NULL,
  "to" "qti"."__domain_4rhue24ldm" NOT NULL,
  "body_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "media_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "__pred_place_py3ks2odc7" bigint GENERATED ALWAYS AS (CASE WHEN "place" > 0::bigint THEN "place"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__body_slot_pk_udzgtjjsly" PRIMARY KEY ("body_digest", "place"),
  CONSTRAINT "__body_slot_key_body_digest_place_to_6vxezeamwk" UNIQUE NULLS DISTINCT ("to", "body_digest", "place"),
  CONSTRAINT "body_slot_within" CHECK ((("after" = 0::bigint OR "place" > 0::bigint) AND "after" <= "from" AND "encoding" = 0::smallint AND "from" < "to" AND "place" < "slots" AND "to" <= "octets") IS TRUE)
);

CREATE TABLE "timeback_stored"."change_revision" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "floor" "qti"."__domain_4rhue24ldm" NOT NULL,
  "revision" "qti"."__domain_4rhue24ldm" NOT NULL,
  "seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  "source" "timeback_stored"."change_source" NOT NULL,
  CONSTRAINT "__change_revision_pk_gaqrpyuxvq" PRIMARY KEY ("identifier", "kind", "seq"),
  CONSTRAINT "revision_above_its_floor" CHECK (("floor" < "revision" OR "source" = 1::smallint) IS TRUE),
  CONSTRAINT "__change_revision_nfc_identifier_topf5skaxw" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE)
);

CREATE TABLE "timeback_stored"."choice_rename" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "forward" boolean NOT NULL,
  "fresh" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  "old" "qti"."__text_rxh6ocower" COMPRESSION lz4 NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "renames" "qti"."__domain_4rhue24ldm" NOT NULL,
  "response" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "set" "timeback_stored"."choice_set" NOT NULL,
  "shape" "timeback_stored"."choice_shape" NOT NULL,
  "__identifier_ikhoxo7ckw" "pg_catalog"."text" COMPRESSION lz4 COLLATE "pg_catalog"."pg_c_utf8" GENERATED ALWAYS AS (CASE WHEN "forward" = true THEN "identifier" END) STORED,
  "__pred_place_py3ks2odc7" bigint GENERATED ALWAYS AS (CASE WHEN "place" > 0::bigint THEN "place"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__choice_rename_pk_psondekmmx" PRIMARY KEY ("identifier", "kind", "number", "fresh"),
  CONSTRAINT "__choice_rename_key_identifier_kind_number_place_vsw2hp2qfy" UNIQUE NULLS DISTINCT ("place", "identifier", "kind", "number"),
  CONSTRAINT "two_set_rename_is_a_pair" CHECK (("set" = 1::smallint OR "shape" = 1::smallint) IS TRUE),
  CONSTRAINT "rename_place_within" CHECK (("place" < "renames") IS TRUE),
  CONSTRAINT "choice_rename_renames" CHECK (("fresh" <> "old") IS TRUE),
  CONSTRAINT "__choice_rename_nfc_identifier_omnoeigsrt" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__choice_rename_nfc_fresh_xbc6as4dol" CHECK (("pg_catalog"."octet_length"("fresh") = "pg_catalog"."char_length"("fresh") OR "qti"."__row_ff7tcfxrf7"("fresh")) IS TRUE),
  CONSTRAINT "__choice_rename_nfc_old_2ncyihh6pi" CHECK (("pg_catalog"."octet_length"("old") = "pg_catalog"."char_length"("old") OR "qti"."__row_4br4qpfq2v"("old")) IS TRUE),
  CONSTRAINT "__choice_rename_nfc_response_lnchigejn4" CHECK (("pg_catalog"."octet_length"("response") = "pg_catalog"."char_length"("response") OR "qti"."__row_ff7tcfxrf7"("response")) IS TRUE)
);

CREATE TABLE "timeback_stored"."content_json" (
  "octets" "qti"."__domain_4rhue24ldm" NOT NULL,
  "slots" "qti"."__domain_4rhue24ldm" NOT NULL,
  "text" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "xml_slots" "qti"."__domain_4rhue24ldm" NOT NULL,
  "content_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "__pred_slots_hbejr7dmuf" bigint GENERATED ALWAYS AS (CASE WHEN "slots" > 0::bigint THEN "slots"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__content_json_pk_igyixd5cac" PRIMARY KEY ("content_digest"),
  CONSTRAINT "__content_json_check_content_json_pk_content_digest_3avfbb7soi" CHECK (("content_digest" = "pg_catalog"."sha256"("text")) IS TRUE),
  CONSTRAINT "content_json_one_source_slot" CHECK (("xml_slots" <= 1::bigint) IS TRUE),
  CONSTRAINT "__content_json_key_content_digest_octets_slots_rkbjzb6wqe" UNIQUE NULLS DISTINCT ("content_digest", "octets", "slots")
);

CREATE TABLE "timeback_stored"."content_raw_xml" (
  "content_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__content_raw_xml_pk_w4jcs3hujm" PRIMARY KEY ("content_digest")
);

CREATE TABLE "timeback_stored"."document_change" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "at" "qti"."__domain_4rhue24ldm" NOT NULL,
  "created_at" "qti"."__domain_n5ybp26a7w" NOT NULL,
  "floor" "qti"."__domain_4rhue24ldm" NOT NULL,
  "has_metadata" boolean NOT NULL,
  "has_owner" boolean NOT NULL,
  "has_tools" boolean NOT NULL,
  "metadata_seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  "owner_seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  "seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  "source" "timeback_stored"."change_source" NOT NULL,
  "standing" "timeback_stored"."standing" NOT NULL,
  "tools_seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  "updated_at" "qti"."__domain_n5ybp26a7w" NOT NULL,
  "version" "qti"."__domain_4rhue24ldm" NOT NULL,
  "prior" bigint GENERATED ALWAYS AS (("seq"::numeric - (1::bigint)::numeric)::bigint) STORED NOT NULL,
  "__floor_7r5lu6i4m5" bigint GENERATED ALWAYS AS (CASE WHEN "source" = 0::smallint THEN "floor" END) STORED,
  "__pred_seq_jrs27cqvku" bigint GENERATED ALWAYS AS (CASE WHEN "seq" > 0::bigint THEN "seq"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__document_change_pk_iu7gnnkdmo" PRIMARY KEY ("identifier", "kind", "at"),
  CONSTRAINT "__document_change_key_kind_identifier_seq_l64gqlbrv6" UNIQUE NULLS DISTINCT ("seq", "kind", "identifier"),
  CONSTRAINT "__document_change_key_kind_identifier_seq_floor_ikntzkcd2g" UNIQUE NULLS DISTINCT ("kind", "identifier", "seq", "floor", "source"),
  CONSTRAINT "first_change_creates" CHECK ((("created_at" = "updated_at" AND "standing" = 0::smallint OR "source" = 1::smallint) AND "metadata_seq" = 0::bigint AND "owner_seq" = 0::bigint AND "tools_seq" = 0::bigint OR "seq" > 0::bigint) IS TRUE),
  CONSTRAINT "change_times_in_milliseconds" CHECK (("created_at" % 1000::bigint = 0::bigint AND "updated_at" % 1000::bigint = 0::bigint) IS TRUE),
  CONSTRAINT "loaded_at_no_floor" CHECK (("floor" = 0::bigint OR "source" = 0::smallint) IS TRUE),
  CONSTRAINT "created_before_updated" CHECK (("created_at" <= "updated_at" OR "source" = 1::smallint) IS TRUE),
  CONSTRAINT "tools_of_a_test" CHECK (("has_tools" = false AND "tools_seq" = 0::bigint OR "kind" = 2::smallint) IS TRUE),
  CONSTRAINT "__document_change_nfc_identifier_6lftqpumsh" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE)
);

CREATE TABLE "timeback_stored"."document_key" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "identifier_folded" "qti"."__text_otlzqfgi2h" COMPRESSION lz4 NOT NULL,
  "name" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "ordinal" "qti"."__domain_4rhue24ldm" NOT NULL,
  "ordinal_floor" "qti"."__domain_4rhue24ldm" NOT NULL,
  "__ordinal_floor_vnjq4spbw7" bigint GENERATED ALWAYS AS (CASE WHEN "ordinal_floor" > 0::bigint THEN "ordinal_floor" END) STORED,
  CONSTRAINT "__document_key_pk_jbvi6qx53q" PRIMARY KEY ("identifier", "kind"),
  CONSTRAINT "__document_key_key_kind_name_wbrzqoyfkd" UNIQUE NULLS DISTINCT ("name", "kind"),
  CONSTRAINT "created_after_the_load" CHECK (("ordinal_floor" = 0::bigint OR "ordinal_floor" < "ordinal") IS TRUE),
  CONSTRAINT "__document_key_key_kind_identifier_name_ea34kxx734" UNIQUE NULLS DISTINCT ("kind", "identifier", "name"),
  CONSTRAINT "__document_key_nfc_identifier_ealpkkxx35" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__document_key_nfc_identifier_folded_2lmqahhuwn" CHECK (("pg_catalog"."octet_length"("identifier_folded") = "pg_catalog"."char_length"("identifier_folded") OR "qti"."__row_aljrpkxk2j"("identifier_folded")) IS TRUE),
  CONSTRAINT "__document_key_nfc_name_65crtdf2yt" CHECK (("pg_catalog"."octet_length"("name") = "pg_catalog"."char_length"("name") OR "qti"."__row_zjpbck6bdo"("name")) IS TRUE)
);

CREATE TABLE "timeback_stored"."document_metadata" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  "strings" "qti"."__domain_4rhue24ldm" NOT NULL,
  "value" "qti"."__text_gkfqs6u7lv" COMPRESSION lz4 NOT NULL,
  "__pred_strings_joaa4tqfod" bigint GENERATED ALWAYS AS (CASE WHEN "strings" > 0::bigint THEN "strings"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__document_metadata_pk_e4n5xzsmzw" PRIMARY KEY ("identifier", "kind", "seq"),
  CONSTRAINT "__document_metadata_key_identifier_kind_seq_strings_oxdlatse76" UNIQUE NULLS DISTINCT ("identifier", "kind", "seq", "strings"),
  CONSTRAINT "__document_metadata_nfc_identifier_hdwubznm3v" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__document_metadata_nfc_value_g3jrb277ns" CHECK (("pg_catalog"."octet_length"("value") = "pg_catalog"."char_length"("value") OR "qti"."__row_ogzdyii7fc"("value")) IS TRUE)
);

CREATE TABLE "timeback_stored"."document_owner" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "owner" "qti"."__text_mcueyxbyk2" COMPRESSION lz4 NOT NULL,
  "seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__document_owner_pk_z7vugvv2qr" PRIMARY KEY ("identifier", "kind", "seq"),
  CONSTRAINT "__document_owner_nfc_identifier_7xzwuaoav2" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE)
);

CREATE TABLE "timeback_stored"."document_version" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "content" "timeback_stored"."version_content" NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  "seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  "prior" bigint GENERATED ALWAYS AS (("number"::numeric - (1::bigint)::numeric)::bigint) STORED NOT NULL,
  "__pred_number_paviinjjsj" bigint GENERATED ALWAYS AS (CASE WHEN "number" > 0::bigint THEN "number"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__document_version_pk_7rubs2chdj" PRIMARY KEY ("identifier", "kind", "number"),
  CONSTRAINT "__document_version_nfc_identifier_kxzllnecel" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE)
);

CREATE TABLE "timeback_stored"."feedback" (
  "created_at" "qti"."__domain_n5ybp26a7w" NOT NULL,
  "has_question" boolean NOT NULL,
  "identifier" "qti"."__text_hyov7n5kkc" COMPRESSION lz4 NOT NULL,
  "lesson_id" "qti"."__text_hyov7n5kkc" COMPRESSION lz4 NOT NULL,
  "ordinal" "qti"."__domain_4rhue24ldm" NOT NULL,
  "ordinal_floor" "qti"."__domain_4rhue24ldm" NOT NULL,
  "text_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "type" "timeback_stored"."feedback_type" NOT NULL,
  "updated_at" "qti"."__domain_n5ybp26a7w" NOT NULL,
  "user_id" "qti"."__text_hyov7n5kkc" COMPRESSION lz4 NOT NULL,
  "version" "qti"."__domain_4rhue24ldm" NOT NULL,
  "__identifier_qholk55yzy" "pg_catalog"."text" COMPRESSION lz4 COLLATE "pg_catalog"."pg_c_utf8" GENERATED ALWAYS AS (CASE WHEN "has_question" = true THEN "identifier" END) STORED,
  "__ordinal_floor_vnjq4spbw7" bigint GENERATED ALWAYS AS (CASE WHEN "ordinal_floor" > 0::bigint THEN "ordinal_floor" END) STORED,
  CONSTRAINT "__feedback_pk_iwfbmuqddl" PRIMARY KEY ("identifier", "ordinal"),
  CONSTRAINT "feedback_created_after_the_load" CHECK (("ordinal_floor" = 0::bigint OR "ordinal_floor" < "ordinal") IS TRUE),
  CONSTRAINT "feedback_times_in_milliseconds" CHECK (("created_at" % 1000::bigint = 0::bigint AND "updated_at" % 1000::bigint = 0::bigint) IS TRUE),
  CONSTRAINT "__feedback_nfc_identifier_i7ko72gs6g" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_qzrz3uplbr"("identifier")) IS TRUE),
  CONSTRAINT "__feedback_nfc_lesson_id_qs7wndv5vg" CHECK (("pg_catalog"."octet_length"("lesson_id") = "pg_catalog"."char_length"("lesson_id") OR "qti"."__row_qzrz3uplbr"("lesson_id")) IS TRUE),
  CONSTRAINT "__feedback_nfc_user_id_hgq2jjdnes" CHECK (("pg_catalog"."octet_length"("user_id") = "pg_catalog"."char_length"("user_id") OR "qti"."__row_qzrz3uplbr"("user_id")) IS TRUE),
  CONSTRAINT "__feedback_key_identifier_ordinal_type_5or46l5crk" UNIQUE NULLS DISTINCT ("__identifier_qholk55yzy", "ordinal", "type")
);

CREATE TABLE "timeback_stored"."feedback_question" (
  "identifier" "qti"."__text_hyov7n5kkc" COMPRESSION lz4 NOT NULL,
  "ordinal" "qti"."__domain_4rhue24ldm" NOT NULL,
  "question_id" "qti"."__text_hyov7n5kkc" COMPRESSION lz4 NOT NULL,
  "type" "timeback_stored"."feedback_type" NOT NULL,
  CONSTRAINT "__feedback_question_pk_ll6yaq3xe3" PRIMARY KEY ("question_id", "identifier", "ordinal"),
  CONSTRAINT "__feedback_question_key_identifier_ordinal_s74sjs7l5x" UNIQUE NULLS DISTINCT ("identifier", "ordinal"),
  CONSTRAINT "__feedback_question_nfc_identifier_35pbybuvnl" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_qzrz3uplbr"("identifier")) IS TRUE),
  CONSTRAINT "__feedback_question_nfc_question_id_trdfhothb7" CHECK (("pg_catalog"."octet_length"("question_id") = "pg_catalog"."char_length"("question_id") OR "qti"."__row_qzrz3uplbr"("question_id")) IS TRUE)
);

CREATE TABLE "timeback_stored"."feedback_question_withdrawn" (
  "identifier" "qti"."__text_hyov7n5kkc" COMPRESSION lz4 NOT NULL,
  "ordinal" "qti"."__domain_4rhue24ldm" NOT NULL,
  "question_id" "qti"."__text_hyov7n5kkc" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__feedback_question_withdrawn_pk_7wmpvfues7" PRIMARY KEY ("question_id", "identifier", "ordinal"),
  CONSTRAINT "__feedback_question_withdrawn_nfc_identifier_wwp6eoyifb" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_qzrz3uplbr"("identifier")) IS TRUE),
  CONSTRAINT "__feedback_question_withdrawn_nfc_question_id_trvpmhxnb7" CHECK (("pg_catalog"."octet_length"("question_id") = "pg_catalog"."char_length"("question_id") OR "qti"."__row_qzrz3uplbr"("question_id")) IS TRUE)
);

CREATE TABLE "timeback_stored"."feedback_text" (
  "text" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__feedback_text_pk_fuizl3stbe" PRIMARY KEY ("digest"),
  CONSTRAINT "__feedback_text_check_feedback_text_pk_digest_il3ilmfuis" CHECK (("digest" = "pg_catalog"."sha256"("text")) IS TRUE)
);

CREATE TABLE "timeback_stored"."feedback_withdrawn" (
  "at" "qti"."__domain_n5ybp26a7w" NOT NULL,
  "identifier" "qti"."__text_hyov7n5kkc" COMPRESSION lz4 NOT NULL,
  "ordinal" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__feedback_withdrawn_pk_bnskrknfva" PRIMARY KEY ("identifier", "ordinal"),
  CONSTRAINT "__feedback_withdrawn_nfc_identifier_r5y6wyggmd" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_qzrz3uplbr"("identifier")) IS TRUE)
);

CREATE TABLE "timeback_stored"."gap_rename" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "copy" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "gap" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "response" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "__pred_place_py3ks2odc7" bigint GENERATED ALWAYS AS (CASE WHEN "place" > 0::bigint THEN "place"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__gap_rename_pk_6hnqp2kbpk" PRIMARY KEY ("identifier", "kind", "number", "response", "gap", "place"),
  CONSTRAINT "gap_rename_first_keeps" CHECK (("copy" = "gap" OR "place" > 0::bigint) IS TRUE),
  CONSTRAINT "__gap_rename_nfc_identifier_t6hhcff2db" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__gap_rename_nfc_copy_aodtc7qzjr" CHECK (("pg_catalog"."octet_length"("copy") = "pg_catalog"."char_length"("copy") OR "qti"."__row_ff7tcfxrf7"("copy")) IS TRUE),
  CONSTRAINT "__gap_rename_nfc_gap_nzi73x34xb" CHECK (("pg_catalog"."octet_length"("gap") = "pg_catalog"."char_length"("gap") OR "qti"."__row_ff7tcfxrf7"("gap")) IS TRUE),
  CONSTRAINT "__gap_rename_nfc_response_5sxpv35ks3" CHECK (("pg_catalog"."octet_length"("response") = "pg_catalog"."char_length"("response") OR "qti"."__row_ff7tcfxrf7"("response")) IS TRUE)
);

CREATE TABLE "timeback_stored"."json_slot" (
  "after" "qti"."__domain_4rhue24ldm" NOT NULL,
  "encoding" "timeback_stored"."slot_encoding" NOT NULL,
  "from" "qti"."__domain_4rhue24ldm" NOT NULL,
  "octets" "qti"."__domain_4rhue24ldm" NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "slots" "qti"."__domain_4rhue24ldm" NOT NULL,
  "to" "qti"."__domain_4rhue24ldm" NOT NULL,
  "content_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "fill" "timeback_stored"."slot_fill" NOT NULL,
  "__pred_place_py3ks2odc7" bigint GENERATED ALWAYS AS (CASE WHEN "place" > 0::bigint THEN "place"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__json_slot_pk_cu56iznqpk" PRIMARY KEY ("content_digest", "place"),
  CONSTRAINT "__json_slot_key_content_digest_place_to_y7mtgqg32t" UNIQUE NULLS DISTINCT ("to", "content_digest", "place"),
  CONSTRAINT "json_xml_slot_is_a_value" CHECK ((("to"::numeric = "from"::numeric + (21::bigint)::numeric AND "encoding" = 1::smallint OR "fill" <> 1::smallint) AND ("encoding" = 0::smallint OR "fill" = 1::smallint)) IS TRUE),
  CONSTRAINT "json_slot_within" CHECK ((("after" = 0::bigint OR "place" > 0::bigint) AND "after" <= "from" AND "from" < "to" AND "place" < "slots" AND "to" <= "octets") IS TRUE),
  CONSTRAINT "__json_slot_key_content_digest_place_fill_mtr3secpec" UNIQUE NULLS DISTINCT ("content_digest", "place", "fill")
);

CREATE TABLE "timeback_stored"."json_slot_media" (
  "content_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "fill" "timeback_stored"."slot_fill" NOT NULL,
  "media_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__json_slot_media_pk_yntfp5n6a2" PRIMARY KEY ("content_digest", "place"),
  CONSTRAINT "__json_slot_media_subset_fill_clybmbsnpg" CHECK (("fill" = 0::smallint) IS TRUE)
);

CREATE TABLE "timeback_stored"."media_absent" (
  "status" "timeback_stored"."media_absent_status" NOT NULL,
  "url_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__media_absent_pk_mazbql7z3f" PRIMARY KEY ("url_digest")
);

CREATE TABLE "timeback_stored"."media_address" (
  "url" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "verdict" "timeback_stored"."media_verdict" NOT NULL,
  "url_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__media_address_pk_vgv3fibqsu" PRIMARY KEY ("url_digest"),
  CONSTRAINT "__media_address_check_media_address_pk_url_digest_xgfao6oawj" CHECK (("url_digest" = "pg_catalog"."sha256"("url")) IS TRUE)
);

CREATE TABLE "timeback_stored"."media_content_name" (
  "content_name" "qti"."__text_pitlhzcjbk" COMPRESSION lz4 NOT NULL,
  "url_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__media_content_name_pk_3ekz3qctq2" PRIMARY KEY ("url_digest"),
  CONSTRAINT "__media_content_name_key_content_name_url_digest_unwe26gc3q" UNIQUE NULLS DISTINCT ("content_name", "url_digest"),
  CONSTRAINT "__media_content_name_nfc_content_name_vsk24cazrz" CHECK (("pg_catalog"."octet_length"("content_name") = "pg_catalog"."char_length"("content_name") OR "qti"."__row_n5fq2vyhfe"("content_name")) IS TRUE)
);

CREATE TABLE "timeback_stored"."media_file" (
  "extension" "qti"."__text_4mr7cxz3mp" COMPRESSION lz4 NOT NULL,
  "media_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__media_file_pk_fa4bqmbqam" PRIMARY KEY ("media_digest")
);

CREATE TABLE "timeback_stored"."media_url" (
  "extension" "qti"."__text_4mr7cxz3mp" COMPRESSION lz4 NOT NULL,
  "media_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "url_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__media_url_pk_a2ezxxvcm5" PRIMARY KEY ("url_digest")
);

CREATE TABLE "timeback_stored"."metadata_facet" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "facet" "timeback_stored"."metadata_facet_kind" NOT NULL,
  "seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  "value" "qti"."__text_avfs7tfm26" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__metadata_facet_pk_37t7sv2g5d" PRIMARY KEY ("identifier", "kind", "seq", "facet"),
  CONSTRAINT "facet_of_a_test" CHECK (("kind" = 2::smallint) IS TRUE),
  CONSTRAINT "__metadata_facet_nfc_identifier_2wytrin22f" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__metadata_facet_nfc_value_yh7mlybjmh" CHECK (("pg_catalog"."octet_length"("value") = "pg_catalog"."char_length"("value") OR "qti"."__row_ufvgqluvhw"("value")) IS TRUE)
);

CREATE TABLE "timeback_stored"."metadata_string" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "depth" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_my2el2mew7" COMPRESSION lz4 NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  "strings" "qti"."__domain_4rhue24ldm" NOT NULL,
  "value" "qti"."__text_rq2ysxttxs" COMPRESSION lz4 NOT NULL,
  "value_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "__pred_place_py3ks2odc7" bigint GENERATED ALWAYS AS (CASE WHEN "place" > 0::bigint THEN "place"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__metadata_string_pk_asauju4aeo" PRIMARY KEY ("identifier", "kind", "seq", "depth", "path", "value_digest"),
  CONSTRAINT "__metadata_string_check_metadata_string_pk_atdwb2binn" CHECK (("value_digest" = "qti"."__text_digest_t4dd2q37je"("value")) IS TRUE),
  CONSTRAINT "__metadata_string_key_identifier_kind_seq_place_bxwysod7es" UNIQUE NULLS DISTINCT ("place", "identifier", "kind", "seq"),
  CONSTRAINT "string_place_within" CHECK (("place" < "strings") IS TRUE),
  CONSTRAINT "root_string_has_no_path" CHECK (("depth" > 0::bigint OR "path" = ''::"pg_catalog"."text") IS TRUE),
  CONSTRAINT "__metadata_string_nfc_identifier_n5y4vrlwvw" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__metadata_string_nfc_path_3y7uxbyy3m" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_kyvufww7gf"("path")) IS TRUE),
  CONSTRAINT "__metadata_string_nfc_value_mfdzl2hklu" CHECK (("pg_catalog"."octet_length"("value") = "pg_catalog"."char_length"("value") OR "qti"."__row_yrg6mxx4xk"("value")) IS TRUE)
);

CREATE TABLE "timeback_stored"."module_path" (
  "config_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "module" "qti"."__text_mb4mzfzd2y" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_avfs7tfm26" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__module_path_pk_buwzlzj4n6" PRIMARY KEY ("config_digest", "module"),
  CONSTRAINT "__module_path_nfc_module_zvjj4bwrud" CHECK (("pg_catalog"."octet_length"("module") = "pg_catalog"."char_length"("module") OR "qti"."__row_mw47szc45z"("module")) IS TRUE),
  CONSTRAINT "__module_path_nfc_path_6d2w3jepgy" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_ufvgqluvhw"("path")) IS TRUE)
);

CREATE TABLE "timeback_stored"."put_attempt" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "outcome" "timeback_stored"."put_outcome" NOT NULL,
  CONSTRAINT "__put_attempt_pk_dsgtnaifml" PRIMARY KEY ("identifier", "kind"),
  CONSTRAINT "no_put_at_another_revision" CHECK (("outcome" <> 1::smallint) IS TRUE),
  CONSTRAINT "no_put_the_caller_may_not_make" CHECK (("outcome" <> 0::smallint) IS TRUE),
  CONSTRAINT "no_put_of_a_missing_key" CHECK (("outcome" <> 2::smallint) IS TRUE),
  CONSTRAINT "__put_attempt_nfc_identifier_qwkdcn44fa" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE)
);

CREATE TABLE "timeback_stored"."reference_target" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "name" "qti"."reference_attribute" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "ref_kind" "qti"."reference_kind" NOT NULL,
  "scope" "qti"."reference_scope" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__reference_target_pk_4y26a62n73" PRIMARY KEY ("package", "path", "start", "name"),
  CONSTRAINT "__reference_target_key_package_path_start_name_kind_n3awawh5bm" UNIQUE NULLS DISTINCT ("kind", "identifier", "package", "path", "start", "name"),
  CONSTRAINT "__reference_target_check_reference_target_in_ref_sql25xaewj" CHECK (("qti"."__row_qmjnjzfxhg"("ref_kind", "kind")) IS TRUE),
  CONSTRAINT "__reference_target_subset_scope_c3rokzko67" CHECK (("scope" = 2::smallint) IS TRUE),
  CONSTRAINT "__reference_target_nfc_identifier_s452ojbqjf" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__reference_target_nfc_path_x2jyr7s6a7" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "timeback_stored"."repaired_revision" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__repaired_revision_pk_n4cya5ul2u" PRIMARY KEY ("identifier", "kind", "seq"),
  CONSTRAINT "__repaired_revision_nfc_identifier_m6ppvvzss6" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE)
);

CREATE TABLE "timeback_stored"."response_rename" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "copy" "qti"."__domain_4rhue24ldm" NOT NULL,
  "fresh" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  "old" "qti"."__text_rxh6ocower" COMPRESSION lz4 NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "rename_kind" "timeback_stored"."response_rename_kind" NOT NULL,
  "renamed_responses" "qti"."__domain_4rhue24ldm" NOT NULL,
  "__pred_place_py3ks2odc7" bigint GENERATED ALWAYS AS (CASE WHEN "place" > 0::bigint THEN "place"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__response_rename_pk_jt775gomd7" PRIMARY KEY ("identifier", "kind", "number", "fresh"),
  CONSTRAINT "__response_rename_key_identifier_kind_number_place_pa4r3akgai" UNIQUE NULLS DISTINCT ("place", "identifier", "kind", "number"),
  CONSTRAINT "__response_rename_key_kind_identifier_number_old_3xgxhpxp37" UNIQUE NULLS DISTINCT ("old", "copy", "kind", "identifier", "number"),
  CONSTRAINT "response_rename_place_within" CHECK (("place" < "renamed_responses") IS TRUE),
  CONSTRAINT "response_rename_one_target" CHECK (("copy" = 0::bigint OR "rename_kind" <> 0::smallint) IS TRUE),
  CONSTRAINT "response_rename_renames" CHECK (("fresh" <> "old") IS TRUE),
  CONSTRAINT "__response_rename_nfc_identifier_lur7naa6pl" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__response_rename_nfc_fresh_rtmlhbt6xn" CHECK (("pg_catalog"."octet_length"("fresh") = "pg_catalog"."char_length"("fresh") OR "qti"."__row_ff7tcfxrf7"("fresh")) IS TRUE),
  CONSTRAINT "__response_rename_nfc_old_jbmvolnnos" CHECK (("pg_catalog"."octet_length"("old") = "pg_catalog"."char_length"("old") OR "qti"."__row_4br4qpfq2v"("old")) IS TRUE)
);

CREATE TABLE "timeback_stored"."response_shape" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  "response" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "shape" "timeback_stored"."choice_shape" NOT NULL,
  CONSTRAINT "__response_shape_pk_6rydbhzifs" PRIMARY KEY ("identifier", "kind", "number", "response"),
  CONSTRAINT "__response_shape_key_kind_identifier_number_fzot3epvnt" UNIQUE NULLS DISTINCT ("kind", "identifier", "number", "response", "shape"),
  CONSTRAINT "__response_shape_nfc_identifier_ly2ynbhcrg" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__response_shape_nfc_response_lscq6ltvic" CHECK (("pg_catalog"."octet_length"("response") = "pg_catalog"."char_length"("response") OR "qti"."__row_ff7tcfxrf7"("response")) IS TRUE)
);

CREATE TABLE "timeback_stored"."response_value_shift" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  "offset" numeric COMPRESSION lz4 NOT NULL,
  "response" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__response_value_shift_pk_jg7re7ghg7" PRIMARY KEY ("identifier", "kind", "number", "response"),
  CONSTRAINT "response_shift_moves" CHECK (("offset" <> 0::numeric) IS TRUE),
  CONSTRAINT "__response_value_shift_nfc_identifier_622acep66n" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__response_value_shift_nfc_response_flfs7dudqb" CHECK (("pg_catalog"."octet_length"("response") = "pg_catalog"."char_length"("response") OR "qti"."__row_ff7tcfxrf7"("response")) IS TRUE)
);

CREATE TABLE "timeback_stored"."revision_floor" (
  "feedback_ordinal" "qti"."__domain_4rhue24ldm" NOT NULL,
  "floor" "qti"."__domain_4rhue24ldm" NOT NULL,
  "ordinal" "qti"."__domain_4rhue24ldm" NOT NULL,
  "source" "timeback_stored"."change_source" NOT NULL,
  CONSTRAINT "__revision_floor_pk_zgacb7glwb" PRIMARY KEY ("source"),
  CONSTRAINT "__revision_floor_key_ordinal_5aeas3xtjt" UNIQUE NULLS DISTINCT ("ordinal"),
  CONSTRAINT "__revision_floor_key_feedback_ordinal_7pbfwacnyk" UNIQUE NULLS DISTINCT ("feedback_ordinal"),
  CONSTRAINT "__revision_floor_key_source_floor_qczudiz54b" UNIQUE NULLS DISTINCT ("source", "floor"),
  CONSTRAINT "floor_of_the_store" CHECK (("floor" < 9223372036854775807::bigint AND "source" = 0::smallint) IS TRUE)
);

CREATE TABLE "timeback_stored"."source_bytes" (
  "bytes" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "octets" "qti"."__domain_4rhue24ldm" NOT NULL,
  "slots" "qti"."__domain_4rhue24ldm" NOT NULL,
  "source" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "__pred_slots_hbejr7dmuf" bigint GENERATED ALWAYS AS (CASE WHEN "slots" > 0::bigint THEN "slots"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__source_bytes_pk_fsmchb7qkt" PRIMARY KEY ("source"),
  CONSTRAINT "__source_bytes_check_source_bytes_pk_source_su2x44y7ek" CHECK (("source" = "pg_catalog"."sha256"("bytes")) IS TRUE),
  CONSTRAINT "__source_bytes_key_source_octets_slots_4ziwfuirzd" UNIQUE NULLS DISTINCT ("source", "octets", "slots")
);

CREATE TABLE "timeback_stored"."source_slot" (
  "after" "qti"."__domain_4rhue24ldm" NOT NULL,
  "encoding" "timeback_stored"."slot_encoding" NOT NULL,
  "from" "qti"."__domain_4rhue24ldm" NOT NULL,
  "octets" "qti"."__domain_4rhue24ldm" NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "slots" "qti"."__domain_4rhue24ldm" NOT NULL,
  "to" "qti"."__domain_4rhue24ldm" NOT NULL,
  "media_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "source" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "__pred_place_py3ks2odc7" bigint GENERATED ALWAYS AS (CASE WHEN "place" > 0::bigint THEN "place"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__source_slot_pk_lot4gts5z4" PRIMARY KEY ("source", "place"),
  CONSTRAINT "__source_slot_key_source_place_to_btaqaanejd" UNIQUE NULLS DISTINCT ("to", "source", "place"),
  CONSTRAINT "source_slot_within" CHECK ((("after" = 0::bigint OR "place" > 0::bigint) AND "after" <= "from" AND "encoding" = 2::smallint AND "from" < "to" AND "place" < "slots" AND "to" <= "octets") IS TRUE)
);

CREATE TABLE "timeback_stored"."structure_attribute" (
  "name" "timeback_stored"."structure_attribute_name" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope_kind" "qti"."scope_kind" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "value" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__structure_attribute_pk_xr5dhv3zlp" PRIMARY KEY ("package", "path", "start", "name"),
  CONSTRAINT "structure_attribute_of_its_element" CHECK ((("name" = 1::smallint OR "name" = 4::smallint) AND "scope_kind" = 3::smallint OR "name" = 0::smallint AND "scope_kind" = 4::smallint OR "name" <> 0::smallint AND "name" <> 4::smallint AND "scope_kind" = 2::smallint) IS TRUE),
  CONSTRAINT "__structure_attribute_subset_scope_kind_q77iteygyk" CHECK (("scope_kind" IN (2::smallint, 3::smallint, 4::smallint)) IS TRUE),
  CONSTRAINT "__structure_attribute_nfc_path_t27h7yh7l4" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "timeback_stored"."structure_item_ref" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "name" "qti"."reference_attribute" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "part" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "scope_kind" "qti"."scope_kind" NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "__pred_place_py3ks2odc7" bigint GENERATED ALWAYS AS (CASE WHEN "place" > 0::bigint THEN "place"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__structure_item_ref_pk_fjnwmtmsnr" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__structure_item_ref_key_package_path_part_section_zueazgrqzj" UNIQUE NULLS DISTINCT ("part", "section", "place", "package", "path"),
  CONSTRAINT "__structure_item_ref_subset_kind_getbtqwb6z" CHECK (("kind" = 0::smallint) IS TRUE),
  CONSTRAINT "__structure_item_ref_subset_scope_kind_mfk5tz6uud" CHECK (("scope_kind" = 4::smallint) IS TRUE),
  CONSTRAINT "__structure_item_ref_nfc_identifier_dejek4kh7n" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__structure_item_ref_nfc_path_jcd3c7lwor" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "timeback_stored"."structure_nested_ref" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "section" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__structure_nested_ref_pk_6rwqhovvjy" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__structure_nested_ref_nfc_path_d2k3lit227" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "timeback_stored"."structure_outcome" (
  "json" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "prior" bigint GENERATED ALWAYS AS (("place"::numeric - (1::bigint)::numeric)::bigint) STORED NOT NULL,
  "__pred_place_py3ks2odc7" bigint GENERATED ALWAYS AS (CASE WHEN "place" > 0::bigint THEN "place"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__structure_outcome_pk_ccydv6x7rb" PRIMARY KEY ("package", "path", "place"),
  CONSTRAINT "__structure_outcome_nfc_path_frgwvw25zo" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "timeback_stored"."structure_part" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "part" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope_kind" "qti"."scope_kind" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "prior" bigint GENERATED ALWAYS AS (("part"::numeric - (1::bigint)::numeric)::bigint) STORED NOT NULL,
  "__pred_part_5fw34pxdxz" bigint GENERATED ALWAYS AS (CASE WHEN "part" > 0::bigint THEN "part"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__structure_part_pk_7vuwws6ejl" PRIMARY KEY ("package", "path", "part"),
  CONSTRAINT "__structure_part_key_package_path_start_eqkhtwedno" UNIQUE NULLS DISTINCT ("start", "package", "path"),
  CONSTRAINT "__structure_part_key_package_path_part_start_gfeoadvcvi" UNIQUE NULLS DISTINCT ("package", "path", "part", "start"),
  CONSTRAINT "__structure_part_subset_scope_kind_jbayu37gnq" CHECK (("scope_kind" = 2::smallint) IS TRUE),
  CONSTRAINT "__structure_part_nfc_path_gnmabyqkiv" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "timeback_stored"."structure_rule" (
  "json" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "owner" "qti"."__domain_4rhue24ldm" NOT NULL,
  "owner_kind" "qti"."scope_kind" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "rule" "timeback_stored"."structure_rule_kind" NOT NULL,
  "prior" bigint GENERATED ALWAYS AS (("place"::numeric - (1::bigint)::numeric)::bigint) STORED NOT NULL,
  "__pred_place_py3ks2odc7" bigint GENERATED ALWAYS AS (CASE WHEN "place" > 0::bigint THEN "place"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__structure_rule_pk_2ojigcqglu" PRIMARY KEY ("package", "path", "owner", "rule", "place"),
  CONSTRAINT "__structure_rule_subset_owner_kind_d6r34k2ylb" CHECK (("owner_kind" IN (2::smallint, 3::smallint, 4::smallint)) IS TRUE),
  CONSTRAINT "__structure_rule_nfc_path_wsdykxhnxu" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "timeback_stored"."structure_section" (
  "fixed" boolean NOT NULL,
  "ordinal" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "part" "qti"."__domain_4rhue24ldm" NOT NULL,
  "part_start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "required" boolean NOT NULL,
  "scope_kind" "qti"."scope_kind" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "visible" boolean NOT NULL,
  "prior" bigint GENERATED ALWAYS AS (("ordinal"::numeric - (1::bigint)::numeric)::bigint) STORED NOT NULL,
  "__pred_ordinal_e545zctcav" bigint GENERATED ALWAYS AS (CASE WHEN "ordinal" > 0::bigint THEN "ordinal"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__structure_section_pk_7sjgn3qnhr" PRIMARY KEY ("package", "path", "part", "ordinal"),
  CONSTRAINT "__structure_section_key_package_path_start_yjf26fzg4r" UNIQUE NULLS DISTINCT ("start", "package", "path"),
  CONSTRAINT "__structure_section_subset_scope_kind_mt5swehbpz" CHECK (("scope_kind" = 3::smallint) IS TRUE),
  CONSTRAINT "__structure_section_nfc_path_a2tgtl5wlt" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "timeback_stored"."test_structure" (
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "root" "qti"."document_root" NOT NULL,
  CONSTRAINT "__test_structure_pk_r7dppjkwbz" PRIMARY KEY ("package", "path"),
  CONSTRAINT "__test_structure_subset_root_t4gz4c4utw" CHECK (("root" = 2::smallint) IS TRUE),
  CONSTRAINT "__test_structure_nfc_path_ixysc35j3z" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "timeback_stored"."test_tool" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "enabled" boolean NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  "tool" "qti"."__text_lrmd2myv2u" COMPRESSION lz4 NOT NULL,
  "tools" "qti"."__domain_4rhue24ldm" NOT NULL,
  "__pred_place_py3ks2odc7" bigint GENERATED ALWAYS AS (CASE WHEN "place" > 0::bigint THEN "place"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__test_tool_pk_i676jd6jya" PRIMARY KEY ("identifier", "kind", "seq", "tool"),
  CONSTRAINT "__test_tool_key_identifier_kind_seq_place_g2omn64bhy" UNIQUE NULLS DISTINCT ("place", "identifier", "kind", "seq"),
  CONSTRAINT "tool_place_within" CHECK (("place" < "tools") IS TRUE),
  CONSTRAINT "__test_tool_nfc_identifier_oz6fpnstzq" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__test_tool_nfc_tool_rhfbgqf5g2" CHECK (("pg_catalog"."octet_length"("tool") = "pg_catalog"."char_length"("tool") OR "qti"."__row_lsejgdgypl"("tool")) IS TRUE)
);

CREATE TABLE "timeback_stored"."test_tools" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  "tools" "qti"."__domain_4rhue24ldm" NOT NULL,
  "__pred_tools_c2n5zr3pzc" bigint GENERATED ALWAYS AS (CASE WHEN "tools" > 0::bigint THEN "tools"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__test_tools_pk_wc6y7766u7" PRIMARY KEY ("identifier", "kind", "seq"),
  CONSTRAINT "__test_tools_key_identifier_kind_seq_tools_orf7ihe45s" UNIQUE NULLS DISTINCT ("identifier", "kind", "seq", "tools"),
  CONSTRAINT "tools_are_a_test_s" CHECK (("kind" = 2::smallint) IS TRUE),
  CONSTRAINT "__test_tools_nfc_identifier_rl4fqml7n5" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE)
);

CREATE TABLE "timeback_stored"."title_bytes" (
  "bytes" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "title_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__title_bytes_pk_5giu5pqprl" PRIMARY KEY ("title_digest"),
  CONSTRAINT "__title_bytes_check_title_bytes_pk_title_digest_tkxltqnc7x" CHECK (("title_digest" = "pg_catalog"."sha256"("bytes")) IS TRUE)
);

CREATE TABLE "timeback_stored"."version_document" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "extractor" "qti"."extractor_version" NOT NULL,
  "name" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "renamed_responses" "qti"."__domain_4rhue24ldm" NOT NULL,
  "renames" "qti"."__domain_4rhue24ldm" NOT NULL,
  "repairs" "qti"."__domain_4rhue24ldm" NOT NULL,
  "root_title_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  "source" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "source_identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "title_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "__package_z7bupjeco2" "pg_catalog"."bytea" COMPRESSION lz4 GENERATED ALWAYS AS (CASE WHEN "kind" = 2::smallint THEN "package" END) STORED,
  "__pred_renamed_responses_wwjdyzixsa" bigint GENERATED ALWAYS AS (CASE WHEN "renamed_responses" > 0::bigint THEN "renamed_responses"::numeric - (1::bigint)::numeric END) STORED,
  "__pred_renames_bzecpjujl3" bigint GENERATED ALWAYS AS (CASE WHEN "renames" > 0::bigint THEN "renames"::numeric - (1::bigint)::numeric END) STORED,
  "__pred_repairs_sr6vxc25vs" bigint GENERATED ALWAYS AS (CASE WHEN "repairs" > 0::bigint THEN "repairs"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__version_document_pk_4uybhwznhe" PRIMARY KEY ("identifier", "kind", "number"),
  CONSTRAINT "__version_document_key_identifier_kind_number_kjzeg7bnmx" UNIQUE NULLS DISTINCT ("identifier", "kind", "number", "renamed_responses"),
  CONSTRAINT "__version_document_key_identifier_kind_number_jlaax5j2uv" UNIQUE NULLS DISTINCT ("identifier", "kind", "number", "repairs"),
  CONSTRAINT "__version_document_key_identifier_kind_number_vx6nmwyq7p" UNIQUE NULLS DISTINCT ("identifier", "kind", "number", "renames"),
  CONSTRAINT "__version_document_nfc_identifier_hcp3o2wl5d" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__version_document_nfc_name_ihdhapff5m" CHECK (("pg_catalog"."octet_length"("name") = "pg_catalog"."char_length"("name") OR "qti"."__row_zjpbck6bdo"("name")) IS TRUE),
  CONSTRAINT "__version_document_nfc_path_h7ps365vh7" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__version_document_nfc_source_identifier_poivnofssp" CHECK (("pg_catalog"."octet_length"("source_identifier") = "pg_catalog"."char_length"("source_identifier") OR "qti"."__row_27ymjuxbxk"("source_identifier")) IS TRUE)
);

CREATE TABLE "timeback_stored"."version_interaction" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  "type" "timeback_stored"."interaction_type" NOT NULL,
  CONSTRAINT "__version_interaction_pk_srlbksqf5p" PRIMARY KEY ("identifier", "kind", "number"),
  CONSTRAINT "__version_interaction_subset_kind_ica7cshcbk" CHECK (("kind" = 0::smallint) IS TRUE),
  CONSTRAINT "__version_interaction_nfc_identifier_7j65mqvr3s" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE)
);

CREATE TABLE "timeback_stored"."version_item_count" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "items" "qti"."__domain_4rhue24ldm" NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__version_item_count_pk_dz76zkrsmt" PRIMARY KEY ("identifier", "kind", "number"),
  CONSTRAINT "__version_item_count_nfc_identifier_ox4a4glbav" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE)
);

CREATE TABLE "timeback_stored"."version_item_type" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "item_type" "qti"."__text_avfs7tfm26" COMPRESSION lz4 NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__version_item_type_pk_p7tzlureio" PRIMARY KEY ("identifier", "kind", "number"),
  CONSTRAINT "__version_item_type_nfc_identifier_jxw555iqie" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__version_item_type_nfc_item_type_nuwli66fq3" CHECK (("pg_catalog"."octet_length"("item_type") = "pg_catalog"."char_length"("item_type") OR "qti"."__row_ufvgqluvhw"("item_type")) IS TRUE)
);

CREATE TABLE "timeback_stored"."version_json" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "body_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "content_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__version_json_pk_xqhifqhq4l" PRIMARY KEY ("identifier", "kind", "number"),
  CONSTRAINT "__version_json_nfc_identifier_zw5ljhy5rf" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE)
);

CREATE TABLE "timeback_stored"."version_listing" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  "title_folded" "qti"."__text_vg6ns7axef" COMPRESSION lz4 NOT NULL,
  "title_order" "qti"."__text_biufq35fez" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__version_listing_pk_oqq6alwcxf" PRIMARY KEY ("identifier", "kind", "number"),
  CONSTRAINT "__version_listing_nfc_identifier_4f2zgblnj5" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__version_listing_nfc_title_folded_hsookzwooj" CHECK (("pg_catalog"."octet_length"("title_folded") = "pg_catalog"."char_length"("title_folded") OR "qti"."__row_kbpnlsq6rp"("title_folded")) IS TRUE)
);

CREATE TABLE "timeback_stored"."version_prompt" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  "prompt_folded" "qti"."__text_vg6ns7axef" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__version_prompt_pk_zjrcfookrm" PRIMARY KEY ("identifier", "kind", "number"),
  CONSTRAINT "__version_prompt_nfc_identifier_b6n7zxgvmy" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__version_prompt_nfc_prompt_folded_447lsjgtzr" CHECK (("pg_catalog"."octet_length"("prompt_folded") = "pg_catalog"."char_length"("prompt_folded") OR "qti"."__row_kbpnlsq6rp"("prompt_folded")) IS TRUE)
);

CREATE TABLE "timeback_stored"."version_repair" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "repair" "qti"."__text_hukpkp6zfi" COMPRESSION lz4 NOT NULL,
  "repairs" "qti"."__domain_4rhue24ldm" NOT NULL,
  "__pred_place_py3ks2odc7" bigint GENERATED ALWAYS AS (CASE WHEN "place" > 0::bigint THEN "place"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__version_repair_pk_kw4lz7t7jy" PRIMARY KEY ("identifier", "kind", "number", "repair"),
  CONSTRAINT "__version_repair_key_identifier_kind_number_place_jjqgk2z4oj" UNIQUE NULLS DISTINCT ("place", "identifier", "kind", "number"),
  CONSTRAINT "repair_place_within" CHECK (("place" < "repairs") IS TRUE),
  CONSTRAINT "__version_repair_nfc_identifier_uypkcxkvqz" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE)
);

CREATE TABLE "timeback_stored"."version_sent" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  "sent" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__version_sent_pk_4b2pkn2abf" PRIMARY KEY ("identifier", "kind", "number"),
  CONSTRAINT "__version_sent_nfc_identifier_lrs6qn5mk5" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE)
);

CREATE TABLE "timeback_stored"."version_test_mode" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "mode" "timeback_stored"."test_mode_kind" NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  "value" "qti"."__text_avfs7tfm26" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__version_test_mode_pk_srkqnagii4" PRIMARY KEY ("identifier", "kind", "number", "mode", "value"),
  CONSTRAINT "__version_test_mode_nfc_identifier_pjiiatcnuv" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__version_test_mode_nfc_value_spnqwjk3gf" CHECK (("pg_catalog"."octet_length"("value") = "pg_catalog"."char_length"("value") OR "qti"."__row_ufvgqluvhw"("value")) IS TRUE)
);

CREATE TABLE "qti"."__judge_secret" ("secret") AS SELECT "pg_catalog"."sha256"("pg_catalog"."uuid_send"("pg_catalog"."gen_random_uuid"()) || "pg_catalog"."uuid_send"("pg_catalog"."gen_random_uuid"()));

ALTER TABLE "qti"."__judge_secret" ALTER COLUMN "secret" SET COMPRESSION lz4;

REVOKE ALL ON TABLE "qti"."__judge_secret" FROM PUBLIC;

CREATE TABLE "qti"."__sessions" (
  "__pid" integer NOT NULL,
  "__started" bigint NOT NULL,
  "__secret" "pg_catalog"."uuid" NOT NULL,
  CONSTRAINT "__sessions_pk" PRIMARY KEY ("__pid")
);

REVOKE ALL ON TABLE "qti"."__sessions" FROM PUBLIC;

CREATE UNIQUE INDEX "__choice_rename_key_kind_identifier_number_response_7vozjzl6nu" ON "timeback_stored"."choice_rename" USING btree ("kind", "__identifier_ikhoxo7ckw", "number", "response", "set", "old") WHERE "__identifier_ikhoxo7ckw" IS NOT NULL;

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."adaptive_pool_item"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."adaptive_ref"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."adaptive_ref_target"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."adaptive_section"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."choice"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."content"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."custom_operator_call"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."custom_operator_definition"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."custom_operator_operand"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."declaration_name"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."digital_material"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."document"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."document_reference"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."foreign_prefixed_read"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."interaction"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."interaction_expected_length"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."interaction_expected_lines"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."item_mode"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."item_ref_section"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."item_ref_trait"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."late_submission"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."max_attempts"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."max_time"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."media"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."media_reference"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."min_time"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."normal_maximum"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."operand_literal"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."operand_variable"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."outcome_external_scored"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."outcome_hidden_from_candidate"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."package"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."package_manifest"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."packaged_reference"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."rubric_block_view"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."scope"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."scorer_rubric"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."section"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."section_shuffle"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."session_control"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."subsection"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."test_identifier"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."test_member"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."test_part"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."test_part_title"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."test_root"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."typed_declaration_name"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."uncounting_end_attempt"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."undeliverable_test"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."unlimited_attempts"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."body_content"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."body_slot"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."change_revision"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."choice_rename"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."content_json"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."content_raw_xml"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."document_change"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."document_key"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."document_metadata"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."document_owner"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."document_version"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."feedback"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."feedback_question"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."feedback_question_withdrawn"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."feedback_text"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."feedback_withdrawn"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."gap_rename"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."json_slot"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."json_slot_media"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."media_absent"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."media_address"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."media_content_name"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."media_file"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."media_url"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."metadata_facet"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."metadata_string"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."module_path"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."put_attempt"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."reference_target"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."repaired_revision"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."response_rename"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."response_shape"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."response_value_shift"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."revision_floor"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."source_bytes"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."source_slot"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."structure_attribute"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."structure_item_ref"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."structure_nested_ref"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."structure_outcome"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."structure_part"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."structure_rule"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."structure_section"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."test_structure"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."test_tool"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."test_tools"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."title_bytes"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."version_document"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."version_interaction"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."version_item_count"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."version_item_type"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."version_json"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."version_listing"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."version_prompt"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."version_repair"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."version_sent"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."version_test_mode"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

ALTER TABLE "qti"."adaptive_pool_item" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."adaptive_ref" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."adaptive_ref_target" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."adaptive_section" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."choice" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."content" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."custom_operator_call" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."custom_operator_definition" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."custom_operator_operand" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."declaration_name" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."digital_material" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."document" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."document_reference" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."foreign_prefixed_read" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."interaction" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."interaction_expected_length" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."interaction_expected_lines" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."item_mode" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."item_ref_section" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."item_ref_trait" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."late_submission" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."max_attempts" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."max_time" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."media" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."media_reference" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."min_time" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."normal_maximum" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."operand_literal" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."operand_variable" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."outcome_external_scored" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."outcome_hidden_from_candidate" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."package" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."package_manifest" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."packaged_reference" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."rubric_block_view" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."scope" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."scorer_rubric" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."section" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."section_shuffle" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."session_control" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."subsection" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."test_identifier" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."test_member" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."test_part" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."test_part_title" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."test_root" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."typed_declaration_name" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."uncounting_end_attempt" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."undeliverable_test" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "qti"."unlimited_attempts" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."body_content" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."body_slot" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."change_revision" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."choice_rename" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."content_json" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."content_raw_xml" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."document_change" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."document_key" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."document_metadata" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."document_owner" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."document_version" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."feedback" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."feedback_question" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."feedback_question_withdrawn" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."feedback_text" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."feedback_withdrawn" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."gap_rename" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."json_slot" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."json_slot_media" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."media_absent" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."media_address" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."media_content_name" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."media_file" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."media_url" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."metadata_facet" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."metadata_string" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."module_path" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."put_attempt" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."reference_target" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."repaired_revision" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."response_rename" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."response_shape" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."response_value_shift" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."revision_floor" SET (autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."source_bytes" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."source_slot" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."structure_attribute" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."structure_item_ref" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."structure_nested_ref" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."structure_outcome" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."structure_part" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."structure_rule" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."structure_section" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."test_structure" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."test_tool" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."test_tools" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."title_bytes" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."version_document" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."version_interaction" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."version_item_count" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."version_item_type" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."version_json" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."version_listing" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."version_prompt" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."version_repair" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."version_sent" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."version_test_mode" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

CREATE TABLE "qti"."__stored_ysotk5jeif" (
  "package" "qti"."__sha256",
  "path" "qti"."__text_viybvx6n34"
);

ALTER TABLE "qti"."__stored_ysotk5jeif"
  ALTER COLUMN "package" SET COMPRESSION lz4,
  ALTER COLUMN "path" SET COMPRESSION lz4;

ALTER TABLE "qti"."__stored_ysotk5jeif" ADD CONSTRAINT "__canonical_57_db_38239_a_2_b_70_f_0_key_package_ix4mocomk4" PRIMARY KEY ("package", "path");

REVOKE ALL ON TABLE "qti"."__stored_ysotk5jeif" FROM PUBLIC;

CREATE TABLE "qti_traits"."__stored_ub2ta2fhfi" (
  "document" "qti"."__text_viybvx6n34",
  "item_package" "qti"."__sha256",
  "package" "qti"."__sha256",
  "path" "qti"."__text_viybvx6n34",
  "start" "qti"."__domain_4rhue24ldm",
  "trait" "qti"."item_trait_kind"
);

ALTER TABLE "qti_traits"."__stored_ub2ta2fhfi"
  ALTER COLUMN "document" SET COMPRESSION lz4,
  ALTER COLUMN "item_package" SET COMPRESSION lz4,
  ALTER COLUMN "package" SET COMPRESSION lz4,
  ALTER COLUMN "path" SET COMPRESSION lz4;

ALTER TABLE "qti_traits"."__stored_ub2ta2fhfi"
  ADD CONSTRAINT "__item_ref_trait_item_key_package_path_start_trait_psxpfbvp4o" PRIMARY KEY ("package", "path", "start", "trait"),
  ALTER COLUMN "document" SET NOT NULL,
  ALTER COLUMN "item_package" SET NOT NULL;

REVOKE ALL ON TABLE "qti_traits"."__stored_ub2ta2fhfi" FROM PUBLIC;

CREATE TABLE "qti_traits"."__stored_b7lpi43anj" (
  "package" "qti"."__sha256",
  "path" "qti"."__text_viybvx6n34",
  "trait" "qti"."item_trait_kind"
);

ALTER TABLE "qti_traits"."__stored_b7lpi43anj"
  ALTER COLUMN "package" SET COMPRESSION lz4,
  ALTER COLUMN "path" SET COMPRESSION lz4;

ALTER TABLE "qti_traits"."__stored_b7lpi43anj" ADD CONSTRAINT "__item_trait_key_package_path_trait_lts573lzni" PRIMARY KEY ("package", "path", "trait");

REVOKE ALL ON TABLE "qti_traits"."__stored_b7lpi43anj" FROM PUBLIC;

CREATE TABLE "timeback"."__stored_l4acmr55xi" (
  "ordinal" "qti"."__domain_4rhue24ldm",
  "package" "qti"."__sha256",
  "path" "qti"."__text_viybvx6n34",
  "start" "qti"."__domain_4rhue24ldm"
);

ALTER TABLE "timeback"."__stored_l4acmr55xi"
  ALTER COLUMN "package" SET COMPRESSION lz4,
  ALTER COLUMN "path" SET COMPRESSION lz4;

ALTER TABLE "timeback"."__stored_l4acmr55xi"
  ADD CONSTRAINT "__structured_test_part_key_ordinal_package_path_bwhnqlywvm" PRIMARY KEY ("package", "path", "ordinal"),
  ALTER COLUMN "start" SET NOT NULL;

REVOKE ALL ON TABLE "timeback"."__stored_l4acmr55xi" FROM PUBLIC;

CREATE TABLE "timeback"."__stored_pafa5soyjz" (
  "package" "qti"."__sha256",
  "path" "qti"."__text_viybvx6n34",
  "start" "qti"."__domain_4rhue24ldm"
);

ALTER TABLE "timeback"."__stored_pafa5soyjz"
  ALTER COLUMN "package" SET COMPRESSION lz4,
  ALTER COLUMN "path" SET COMPRESSION lz4;

ALTER TABLE "timeback"."__stored_pafa5soyjz" ADD CONSTRAINT "__structured_test_section_key_package_path_start_uqjrbtmnso" PRIMARY KEY ("package", "path", "start");

REVOKE ALL ON TABLE "timeback"."__stored_pafa5soyjz" FROM PUBLIC;

CREATE TABLE "timeback"."__stored_7vlqtmwgq3" (
  "identifier" "qti"."__text_hyov7n5kkc",
  "ordinal" "qti"."__domain_4rhue24ldm",
  "type" "timeback_stored"."feedback_type"
);

ALTER TABLE "timeback"."__stored_7vlqtmwgq3" ALTER COLUMN "identifier" SET COMPRESSION lz4;

ALTER TABLE "timeback"."__stored_7vlqtmwgq3"
  ADD CONSTRAINT "__live_feedback_key_identifier_ordinal_iqe3s24poc" PRIMARY KEY ("identifier", "ordinal"),
  ALTER COLUMN "type" SET NOT NULL;

REVOKE ALL ON TABLE "timeback"."__stored_7vlqtmwgq3" FROM PUBLIC;

CREATE TABLE "timeback"."__stored_bbka6wu3ss" (
  "identifier" "qti"."__text_hyov7n5kkc",
  "ordinal" "qti"."__domain_4rhue24ldm",
  "question_id" "qti"."__text_hyov7n5kkc"
);

ALTER TABLE "timeback"."__stored_bbka6wu3ss"
  ALTER COLUMN "identifier" SET COMPRESSION lz4,
  ALTER COLUMN "question_id" SET COMPRESSION lz4;

ALTER TABLE "timeback"."__stored_bbka6wu3ss" ADD CONSTRAINT "__live_question_feedback_key_identifier_ordinal_sz32m3wxwh" PRIMARY KEY ("question_id", "identifier", "ordinal");

REVOKE ALL ON TABLE "timeback"."__stored_bbka6wu3ss" FROM PUBLIC;

CREATE TABLE "timeback"."__stored_dqocumdrd6" (
  "at" "qti"."__domain_4rhue24ldm",
  "created_at" "qti"."__domain_n5ybp26a7w",
  "has_metadata" boolean,
  "has_owner" boolean,
  "has_tools" boolean,
  "identifier" "qti"."__text_lnwt7qfxxr",
  "kind" "qti"."document_root",
  "metadata_seq" "qti"."__domain_4rhue24ldm",
  "owner_seq" "qti"."__domain_4rhue24ldm",
  "revision" "qti"."__domain_4rhue24ldm",
  "seq" "qti"."__domain_4rhue24ldm",
  "standing" "timeback_stored"."standing",
  "tools_seq" "qti"."__domain_4rhue24ldm",
  "updated_at" "qti"."__domain_n5ybp26a7w",
  "version" "qti"."__domain_4rhue24ldm"
);

ALTER TABLE "timeback"."__stored_dqocumdrd6" ALTER COLUMN "identifier" SET COMPRESSION lz4;

ALTER TABLE "timeback"."__stored_dqocumdrd6"
  ADD CONSTRAINT "__current_change_key_at_identifier_kind_djry6nhgaw" PRIMARY KEY ("identifier", "kind", "at"),
  ALTER COLUMN "created_at" SET NOT NULL,
  ALTER COLUMN "has_metadata" SET NOT NULL,
  ALTER COLUMN "has_owner" SET NOT NULL,
  ALTER COLUMN "has_tools" SET NOT NULL,
  ALTER COLUMN "metadata_seq" SET NOT NULL,
  ALTER COLUMN "owner_seq" SET NOT NULL,
  ALTER COLUMN "revision" SET NOT NULL,
  ALTER COLUMN "seq" SET NOT NULL,
  ALTER COLUMN "standing" SET NOT NULL,
  ALTER COLUMN "tools_seq" SET NOT NULL,
  ALTER COLUMN "updated_at" SET NOT NULL,
  ALTER COLUMN "version" SET NOT NULL;

REVOKE ALL ON TABLE "timeback"."__stored_dqocumdrd6" FROM PUBLIC;

CREATE TABLE "timeback"."__stored_kdx3oittoi" (
  "at" "qti"."__domain_4rhue24ldm",
  "created_at" "qti"."__domain_n5ybp26a7w",
  "has_metadata" boolean,
  "has_owner" boolean,
  "identifier" "qti"."__text_lnwt7qfxxr",
  "identifier_folded" "qti"."__text_otlzqfgi2h",
  "kind" "qti"."document_root",
  "metadata_seq" "qti"."__domain_4rhue24ldm",
  "ordinal" "qti"."__domain_4rhue24ldm",
  "owner_seq" "qti"."__domain_4rhue24ldm",
  "title_folded" "qti"."__text_vg6ns7axef",
  "title_order" "qti"."__text_biufq35fez",
  "updated_at" "qti"."__domain_n5ybp26a7w",
  "version" "qti"."__domain_4rhue24ldm"
);

ALTER TABLE "timeback"."__stored_kdx3oittoi"
  ALTER COLUMN "identifier" SET COMPRESSION lz4,
  ALTER COLUMN "identifier_folded" SET COMPRESSION lz4,
  ALTER COLUMN "title_folded" SET COMPRESSION lz4,
  ALTER COLUMN "title_order" SET COMPRESSION lz4;

ALTER TABLE "timeback"."__stored_kdx3oittoi"
  ADD CONSTRAINT "__live_entry_key_at_identifier_kind_ricixxl6gk" PRIMARY KEY ("identifier", "kind", "at"),
  ALTER COLUMN "created_at" SET NOT NULL,
  ALTER COLUMN "has_metadata" SET NOT NULL,
  ALTER COLUMN "has_owner" SET NOT NULL,
  ALTER COLUMN "identifier_folded" SET NOT NULL,
  ALTER COLUMN "metadata_seq" SET NOT NULL,
  ALTER COLUMN "ordinal" SET NOT NULL,
  ALTER COLUMN "owner_seq" SET NOT NULL,
  ALTER COLUMN "title_folded" SET NOT NULL,
  ALTER COLUMN "title_order" SET NOT NULL,
  ALTER COLUMN "updated_at" SET NOT NULL,
  ALTER COLUMN "version" SET NOT NULL;

REVOKE ALL ON TABLE "timeback"."__stored_kdx3oittoi" FROM PUBLIC;

CREATE TABLE "timeback_lists"."__stored_pg4wshu53i" (
  "at" "qti"."__domain_4rhue24ldm",
  "created_at" "qti"."__domain_n5ybp26a7w",
  "facet" "timeback_stored"."list_facet",
  "identifier" "qti"."__text_lnwt7qfxxr",
  "kind" "qti"."document_root",
  "ordinal" "qti"."__domain_4rhue24ldm",
  "title_folded" "qti"."__text_vg6ns7axef",
  "title_order" "qti"."__text_biufq35fez",
  "updated_at" "qti"."__domain_n5ybp26a7w",
  "value" "qti"."__text_avfs7tfm26",
  "value_digest" "qti"."__sha256"
);

ALTER TABLE "timeback_lists"."__stored_pg4wshu53i"
  ALTER COLUMN "identifier" SET COMPRESSION lz4,
  ALTER COLUMN "title_folded" SET COMPRESSION lz4,
  ALTER COLUMN "title_order" SET COMPRESSION lz4,
  ALTER COLUMN "value" SET COMPRESSION lz4,
  ALTER COLUMN "value_digest" SET COMPRESSION lz4;

ALTER TABLE "timeback_lists"."__stored_pg4wshu53i"
  ADD CONSTRAINT "__live_facet_key_facet_identifier_kind_value_2tom3foqlu" PRIMARY KEY ("identifier", "kind", "facet", "value"),
  ALTER COLUMN "at" SET NOT NULL,
  ALTER COLUMN "created_at" SET NOT NULL,
  ALTER COLUMN "ordinal" SET NOT NULL,
  ALTER COLUMN "title_folded" SET NOT NULL,
  ALTER COLUMN "title_order" SET NOT NULL,
  ALTER COLUMN "updated_at" SET NOT NULL,
  ALTER COLUMN "value_digest" SET NOT NULL;

REVOKE ALL ON TABLE "timeback_lists"."__stored_pg4wshu53i" FROM PUBLIC;

CREATE TABLE "timeback_lists"."__stored_yn4lqvjkqo" (
  "at" "qti"."__domain_4rhue24ldm",
  "created_at" "qti"."__domain_n5ybp26a7w",
  "identifier" "qti"."__text_lnwt7qfxxr",
  "kind" "qti"."document_root",
  "ordinal" "qti"."__domain_4rhue24ldm",
  "owner" "qti"."__text_mcueyxbyk2",
  "owner_digest" "qti"."__sha256",
  "title_order" "qti"."__text_biufq35fez",
  "updated_at" "qti"."__domain_n5ybp26a7w"
);

ALTER TABLE "timeback_lists"."__stored_yn4lqvjkqo"
  ALTER COLUMN "identifier" SET COMPRESSION lz4,
  ALTER COLUMN "owner" SET COMPRESSION lz4,
  ALTER COLUMN "owner_digest" SET COMPRESSION lz4,
  ALTER COLUMN "title_order" SET COMPRESSION lz4;

ALTER TABLE "timeback_lists"."__stored_yn4lqvjkqo"
  ADD CONSTRAINT "__live_owner_key_identifier_kind_gx6p6q3zcg" PRIMARY KEY ("identifier", "kind"),
  ALTER COLUMN "at" SET NOT NULL,
  ALTER COLUMN "created_at" SET NOT NULL,
  ALTER COLUMN "ordinal" SET NOT NULL,
  ALTER COLUMN "owner" SET NOT NULL,
  ALTER COLUMN "owner_digest" SET NOT NULL,
  ALTER COLUMN "title_order" SET NOT NULL,
  ALTER COLUMN "updated_at" SET NOT NULL;

REVOKE ALL ON TABLE "timeback_lists"."__stored_yn4lqvjkqo" FROM PUBLIC;

CREATE UNIQUE INDEX "__structured_test_part_key_package_path_start_fbwbc6iebl" ON "timeback"."__stored_l4acmr55xi" USING btree ("package", "path", "start");

CREATE UNIQUE INDEX "__live_question_feedback_key_identifier_ordinal_rx6dr5q2uh" ON "timeback"."__stored_bbka6wu3ss" USING btree ("identifier", "ordinal");

CREATE UNIQUE INDEX "__current_change_key_identifier_kind_seq_blavgudy44" ON "timeback"."__stored_dqocumdrd6" USING btree ("identifier", "kind", "seq");

CREATE UNIQUE INDEX "__current_change_key_identifier_kind_ngkn5h4ldl" ON "timeback"."__stored_dqocumdrd6" USING btree ("identifier", "kind");

CREATE UNIQUE INDEX "__live_entry_key_identifier_kind_zqral4dm74" ON "timeback"."__stored_kdx3oittoi" USING btree ("identifier", "kind");

CREATE UNIQUE INDEX "__live_feedback_key_identifier_ax2yfbblsl" ON "timeback"."__stored_7vlqtmwgq3" USING btree ("identifier");

CREATE UNIQUE INDEX "__live_facet_key_identifier_facet_value_5h7xod26q4" ON "timeback_lists"."__stored_pg4wshu53i" USING btree ("identifier", "facet", "value");

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."__stored_ysotk5jeif"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti_traits"."__stored_ub2ta2fhfi"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti_traits"."__stored_b7lpi43anj"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback"."__stored_l4acmr55xi"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback"."__stored_pafa5soyjz"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback"."__stored_7vlqtmwgq3"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback"."__stored_bbka6wu3ss"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback"."__stored_dqocumdrd6"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback"."__stored_kdx3oittoi"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_lists"."__stored_pg4wshu53i"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_lists"."__stored_yn4lqvjkqo"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

INSERT INTO "qti"."__stored_ysotk5jeif" ("package", "path")
SELECT "r1"."c23" AS "package", "r1"."c24" AS "path"
FROM (SELECT DISTINCT "r2"."package", "r2"."path" FROM "qti"."typed_declaration_name" AS "r2" WHERE "r2"."base_type" = 2::smallint AND EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti"."declaration_name" AS "r4" WHERE "r4"."cardinality" = 0::smallint AND "r4"."declaration_kind" = 3::smallint AND "r4"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r4"."package" = "r2"."package" AND "r4"."path" = "r2"."path" AND "r4"."start" = "r2"."start" OFFSET 0) AS "r3"("c17"))) AS "r1"("c23", "c24");

INSERT INTO "qti_traits"."__stored_ub2ta2fhfi" ("document", "item_package", "package", "path", "start", "trait")
SELECT "r6"."c5" AS "document", "r6"."c6" AS "itemPackage", "r5"."package" AS "package", "r5"."path" AS "path", "r5"."start" AS "start", "r5"."trait" AS "trait"
FROM "qti"."item_ref_trait" AS "r5" CROSS JOIN LATERAL (SELECT "r7"."document", "r7"."item_package" FROM "qti"."test_member" AS "r7" WHERE "r5"."package" = "r7"."package" AND "r5"."path" = "r7"."path" AND "r5"."start" = "r7"."start" OFFSET 0) AS "r6"("c5", "c6");

INSERT INTO "qti_traits"."__stored_b7lpi43anj" ("package", "path", "trait")
SELECT "r8"."c68" AS "package", "r8"."c69" AS "path", "r8"."c70"::"qti"."item_trait_kind" AS "trait"
FROM ((SELECT "r9"."c68", "r9"."c69", "r9"."c70" FROM (SELECT "r10"."package", "r10"."path", 0::smallint FROM "qti"."item_mode" AS "r10" WHERE "r10"."adaptive" = true OFFSET 0) AS "r9"("c68", "c69", "c70") UNION SELECT "r11"."c68", "r11"."c69", "r11"."c70" FROM (SELECT "r12"."package", "r12"."path", 4::smallint FROM "qti"."item_mode" AS "r12" WHERE "r12"."has_template_processing" = true OFFSET 0) AS "r11"("c68", "c69", "c70") UNION SELECT "r13"."c68", "r13"."c69", "r13"."c70" FROM (SELECT "r14"."package", "r14"."path", 3::smallint FROM "qti"."item_mode" AS "r14" WHERE "r14"."has_partial_credit" = true OFFSET 0) AS "r13"("c68", "c69", "c70") UNION SELECT "r15"."c68", "r15"."c69", "r15"."c70" FROM (SELECT "r16"."package", "r16"."path", 1::smallint FROM "qti"."item_mode" AS "r16" WHERE "r16"."has_autoplay" = true OFFSET 0) AS "r15"("c68", "c69", "c70") UNION SELECT "r17"."c68", "r17"."c69", "r17"."c70" FROM (SELECT "r18"."package", "r18"."path", 6::smallint FROM "qti"."interaction" AS "r18" WHERE "r18"."kind" = 21::smallint OFFSET 0) AS "r17"("c68", "c69", "c70") UNION SELECT "r19"."c68", "r19"."c69", "r19"."c70" FROM (SELECT "r20"."package", "r20"."path", 2::smallint FROM "qti"."typed_declaration_name" AS "r20" WHERE "r20"."base_type" = 10::smallint OFFSET 0) AS "r19"("c68", "c69", "c70") UNION SELECT "r21"."c68", "r21"."c69", "r21"."c70" FROM (SELECT "r22"."package", "r22"."path", 5::smallint FROM "qti"."document" AS "r22" WHERE "r22"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r24"."package" FROM "qti"."__stored_ysotk5jeif" AS "r24" WHERE "r24"."package" = "r22"."package" AND "r24"."path" = "r22"."path" OFFSET 0) AS "r23"("c63")) OFFSET 0) AS "r21"("c68", "c69", "c70"))) AS "r8"("c68", "c69", "c70");

INSERT INTO "timeback"."__stored_l4acmr55xi" ("ordinal", "package", "path", "start")
SELECT "r25"."ordinal" AS "ordinal", "r25"."package" AS "package", "r25"."path" AS "path", "r25"."start" AS "start"
FROM "qti"."test_part" AS "r25"
WHERE EXISTS (SELECT 1 FROM (SELECT "r27"."package" FROM "timeback_stored"."test_structure" AS "r27" WHERE "r27"."package" = "r25"."package" AND "r27"."path" = "r25"."path" OFFSET 0) AS "r26"("c13"));

INSERT INTO "timeback"."__stored_pafa5soyjz" ("package", "path", "start")
SELECT "r28"."package" AS "package", "r28"."path" AS "path", "r28"."start" AS "start"
FROM "qti"."section" AS "r28"
WHERE EXISTS (SELECT 1 FROM (SELECT "r30"."package" FROM "timeback_stored"."test_structure" AS "r30" WHERE "r30"."package" = "r28"."package" AND "r30"."path" = "r28"."path" OFFSET 0) AS "r29"("c11")) AND NOT EXISTS (SELECT 1 FROM (SELECT "r32"."package" FROM "qti"."subsection" AS "r32" WHERE "r32"."package" = "r28"."package" AND "r32"."path" = "r28"."path" AND "r32"."section" = "r28"."start" OFFSET 0) AS "r31"("c22"));

INSERT INTO "timeback"."__stored_7vlqtmwgq3" ("identifier", "ordinal", "type")
SELECT "r33"."identifier" AS "identifier", "r33"."ordinal" AS "ordinal", "r33"."type" AS "type"
FROM "timeback_stored"."feedback" AS "r33"
WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r35"."identifier" FROM "timeback_stored"."feedback_withdrawn" AS "r35" WHERE "r35"."identifier" = "r33"."identifier" AND "r35"."ordinal" = "r33"."ordinal" OFFSET 0) AS "r34"("c11"));

INSERT INTO "timeback"."__stored_bbka6wu3ss" ("identifier", "ordinal", "question_id")
SELECT "r36"."identifier" AS "identifier", "r36"."ordinal" AS "ordinal", "r36"."question_id" AS "questionId"
FROM "timeback_stored"."feedback_question" AS "r36"
WHERE "r36"."type" = 1::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r38"."identifier" FROM "timeback_stored"."feedback_question_withdrawn" AS "r38" WHERE "r38"."identifier" = "r36"."identifier" AND "r38"."ordinal" = "r36"."ordinal" AND "r38"."question_id" = "r36"."question_id" OFFSET 0) AS "r37"("c14"));

INSERT INTO "timeback"."__stored_dqocumdrd6" ("at", "created_at", "has_metadata", "has_owner", "has_tools", "identifier", "kind", "metadata_seq", "owner_seq", "revision", "seq", "standing", "tools_seq", "updated_at", "version")
SELECT "r39"."at" AS "at", "r39"."created_at" AS "createdAt", "r39"."has_metadata" AS "hasMetadata", "r39"."has_owner" AS "hasOwner", "r39"."has_tools" AS "hasTools", "r39"."identifier" AS "identifier", "r39"."kind" AS "kind", "r39"."metadata_seq" AS "metadataSeq", "r39"."owner_seq" AS "ownerSeq", "r40"."c17" AS "revision", "r39"."seq" AS "seq", "r39"."standing" AS "standing", "r39"."tools_seq" AS "toolsSeq", "r39"."updated_at" AS "updatedAt", "r39"."version" AS "version"
FROM "timeback_stored"."document_change" AS "r39" CROSS JOIN LATERAL (SELECT "r41"."revision" FROM "timeback_stored"."change_revision" AS "r41" WHERE "r39"."identifier" = "r41"."identifier" AND "r39"."kind" = "r41"."kind" AND "r39"."seq" = "r41"."seq" OFFSET 0) AS "r40"("c17")
WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r43"."identifier" FROM "timeback_stored"."document_change" AS "r43" WHERE "r43"."prior" = "r39"."seq" AND "r43"."identifier" = "r39"."identifier" AND "r43"."kind" = "r39"."kind" AND "r43"."seq" = LEAST("r39"."seq", 9223372036854775806::bigint) + 1::bigint OFFSET 0) AS "r42"("c43"));

INSERT INTO "timeback"."__stored_kdx3oittoi" ("at", "created_at", "has_metadata", "has_owner", "identifier", "identifier_folded", "kind", "metadata_seq", "ordinal", "owner_seq", "title_folded", "title_order", "updated_at", "version")
SELECT "r44"."at" AS "at", "r44"."created_at" AS "createdAt", "r44"."has_metadata" AS "hasMetadata", "r44"."has_owner" AS "hasOwner", "r44"."identifier" AS "identifier", "r47"."c14" AS "identifierFolded", "r44"."kind" AS "kind", "r44"."metadata_seq" AS "metadataSeq", "r47"."c16" AS "ordinal", "r44"."owner_seq" AS "ownerSeq", "r45"."c20" AS "titleFolded", "r45"."c21" AS "titleOrder", "r44"."updated_at" AS "updatedAt", "r44"."version" AS "version"
FROM "timeback_stored"."document_change" AS "r44" CROSS JOIN LATERAL (SELECT "r46"."title_folded", "r46"."title_order" FROM "timeback_stored"."version_listing" AS "r46" WHERE "r44"."identifier" = "r46"."identifier" AND "r44"."kind" = "r46"."kind" AND "r44"."version" = "r46"."number" OFFSET 0) AS "r45"("c20", "c21") CROSS JOIN LATERAL (SELECT "r48"."identifier_folded", "r48"."ordinal" FROM "timeback_stored"."document_key" AS "r48" WHERE "r44"."identifier" = "r48"."identifier" AND "r44"."kind" = "r48"."kind" OFFSET 0) AS "r47"("c14", "c16")
WHERE "r44"."standing" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r50"."identifier" FROM "timeback_stored"."document_change" AS "r50" WHERE "r50"."prior" = "r44"."seq" AND "r50"."identifier" = "r44"."identifier" AND "r50"."kind" = "r44"."kind" AND "r50"."seq" = LEAST("r44"."seq", 9223372036854775806::bigint) + 1::bigint OFFSET 0) AS "r49"("c46"));

INSERT INTO "timeback_lists"."__stored_pg4wshu53i" ("at", "created_at", "facet", "identifier", "kind", "ordinal", "title_folded", "title_order", "updated_at", "value", "value_digest")
SELECT "r51"."c250"::"qti"."__domain_4rhue24ldm" AS "at", "r51"."c251"::"qti"."__domain_n5ybp26a7w" AS "createdAt", "r51"."c252"::"timeback_stored"."list_facet" AS "facet", "r51"."c253"::"qti"."__text_lnwt7qfxxr" AS "identifier", "r51"."c254" AS "kind", "r51"."c255"::"qti"."__domain_4rhue24ldm" AS "ordinal", "r51"."c256"::"qti"."__text_vg6ns7axef" AS "titleFolded", "r51"."c257"::"qti"."__text_biufq35fez" AS "titleOrder", "r51"."c258"::"qti"."__domain_n5ybp26a7w" AS "updatedAt", "r51"."c259" AS "value", "r51"."c260"::"qti"."__sha256" AS "valueDigest"
FROM ((SELECT "r52"."c250", "r52"."c251", "r52"."c252", "r52"."c253", "r52"."c254", "r52"."c255", "r52"."c256", "r52"."c257", "r52"."c258", "r52"."c259", "r52"."c260" FROM (SELECT "r53"."at", "r53"."created_at", 4::smallint, "r53"."identifier", "r53"."kind", "r53"."ordinal", "r53"."title_folded", "r53"."title_order", "r53"."updated_at", "r54"."c16", "qti"."__text_digest_t4dd2q37je"("r54"."c16") FROM "timeback"."__stored_kdx3oittoi" AS "r53" CROSS JOIN LATERAL (SELECT "r55"."item_type" FROM "timeback_stored"."version_item_type" AS "r55" WHERE "r53"."identifier" = "r55"."identifier" AND "r53"."kind" = "r55"."kind" AND "r53"."version" = "r55"."number" OFFSET 0) AS "r54"("c16") WHERE "r53"."kind" = 0::smallint OFFSET 0) AS "r52"("c250", "c251", "c252", "c253", "c254", "c255", "c256", "c257", "c258", "c259", "c260") UNION ALL SELECT "r56"."c250", "r56"."c251", "r56"."c252", "r56"."c253", "r56"."c254", "r56"."c255", "r56"."c256", "r56"."c257", "r56"."c258", "r56"."c259", "r56"."c260" FROM (SELECT "r57"."at", "r57"."created_at", 2::smallint, "r57"."identifier", "r57"."kind", "r57"."ordinal", "r57"."title_folded", "r57"."title_order", "r57"."updated_at", "r58"."c68", "qti"."__text_digest_t4dd2q37je"("r58"."c68") FROM "timeback"."__stored_kdx3oittoi" AS "r57" CROSS JOIN LATERAL (SELECT "r59"."value" FROM "timeback_stored"."metadata_facet" AS "r59" WHERE "r57"."identifier" = "r59"."identifier" AND "r57"."kind" = "r59"."kind" AND "r57"."metadata_seq" = "r59"."seq" AND "r59"."facet" = 1::smallint OFFSET 0) AS "r58"("c68") WHERE "r57"."kind" = 2::smallint OFFSET 0) AS "r56"("c250", "c251", "c252", "c253", "c254", "c255", "c256", "c257", "c258", "c259", "c260") UNION ALL SELECT "r60"."c250", "r60"."c251", "r60"."c252", "r60"."c253", "r60"."c254", "r60"."c255", "r60"."c256", "r60"."c257", "r60"."c258", "r60"."c259", "r60"."c260" FROM (SELECT "r61"."at", "r61"."created_at", 0::smallint, "r61"."identifier", "r61"."kind", "r61"."ordinal", "r61"."title_folded", "r61"."title_order", "r61"."updated_at", "r62"."c118", "qti"."__text_digest_t4dd2q37je"("r62"."c118") FROM "timeback"."__stored_kdx3oittoi" AS "r61" CROSS JOIN LATERAL (SELECT "r63"."value" FROM "timeback_stored"."metadata_facet" AS "r63" WHERE "r61"."identifier" = "r63"."identifier" AND "r61"."kind" = "r63"."kind" AND "r61"."metadata_seq" = "r63"."seq" AND "r63"."facet" = 0::smallint OFFSET 0) AS "r62"("c118") WHERE "r61"."kind" = 2::smallint OFFSET 0) AS "r60"("c250", "c251", "c252", "c253", "c254", "c255", "c256", "c257", "c258", "c259", "c260") UNION ALL SELECT "r64"."c250", "r64"."c251", "r64"."c252", "r64"."c253", "r64"."c254", "r64"."c255", "r64"."c256", "r64"."c257", "r64"."c258", "r64"."c259", "r64"."c260" FROM (SELECT "r66"."c150", "r66"."c151", 1::smallint, "r65"."identifier", "r65"."kind", "r66"."c158", "r66"."c160", "r66"."c161", "r66"."c162", "r65"."value", "qti"."__text_digest_t4dd2q37je"("r65"."value") FROM "timeback_stored"."version_test_mode" AS "r65" CROSS JOIN LATERAL (SELECT "r67"."at", "r67"."created_at", "r67"."ordinal", "r67"."title_folded", "r67"."title_order", "r67"."updated_at" FROM "timeback"."__stored_kdx3oittoi" AS "r67" WHERE "r65"."identifier" = "r67"."identifier" AND "r65"."kind" = "r67"."kind" AND "r65"."number" = "r67"."version" OFFSET 0) AS "r66"("c150", "c151", "c158", "c160", "c161", "c162") WHERE "r65"."mode" = 0::smallint AND "r65"."kind" = 2::smallint OFFSET 0) AS "r64"("c250", "c251", "c252", "c253", "c254", "c255", "c256", "c257", "c258", "c259", "c260") UNION ALL SELECT "r68"."c250", "r68"."c251", "r68"."c252", "r68"."c253", "r68"."c254", "r68"."c255", "r68"."c256", "r68"."c257", "r68"."c258", "r68"."c259", "r68"."c260" FROM (SELECT "r70"."c200", "r70"."c201", 3::smallint, "r69"."identifier", "r69"."kind", "r70"."c208", "r70"."c210", "r70"."c211", "r70"."c212", "r69"."value", "qti"."__text_digest_t4dd2q37je"("r69"."value") FROM "timeback_stored"."version_test_mode" AS "r69" CROSS JOIN LATERAL (SELECT "r71"."at", "r71"."created_at", "r71"."ordinal", "r71"."title_folded", "r71"."title_order", "r71"."updated_at" FROM "timeback"."__stored_kdx3oittoi" AS "r71" WHERE "r69"."identifier" = "r71"."identifier" AND "r69"."kind" = "r71"."kind" AND "r69"."number" = "r71"."version" OFFSET 0) AS "r70"("c200", "c201", "c208", "c210", "c211", "c212") WHERE "r69"."mode" = 1::smallint AND "r69"."kind" = 2::smallint OFFSET 0) AS "r68"("c250", "c251", "c252", "c253", "c254", "c255", "c256", "c257", "c258", "c259", "c260"))) AS "r51"("c250", "c251", "c252", "c253", "c254", "c255", "c256", "c257", "c258", "c259", "c260");

INSERT INTO "timeback_lists"."__stored_yn4lqvjkqo" ("at", "created_at", "identifier", "kind", "ordinal", "owner", "owner_digest", "title_order", "updated_at")
SELECT "r72"."at"::"qti"."__domain_4rhue24ldm" AS "at", "r72"."created_at"::"qti"."__domain_n5ybp26a7w" AS "createdAt", "r72"."identifier"::"qti"."__text_lnwt7qfxxr" AS "identifier", "r72"."kind" AS "kind", "r72"."ordinal"::"qti"."__domain_4rhue24ldm" AS "ordinal", "r73"."c17" AS "owner", "qti"."__text_digest_t4dd2q37je"("r73"."c17")::"qti"."__sha256" AS "ownerDigest", "r72"."title_order"::"qti"."__text_biufq35fez" AS "titleOrder", "r72"."updated_at"::"qti"."__domain_n5ybp26a7w" AS "updatedAt"
FROM "timeback"."__stored_kdx3oittoi" AS "r72" CROSS JOIN LATERAL (SELECT "r74"."owner" FROM "timeback_stored"."document_owner" AS "r74" WHERE "r72"."identifier" = "r74"."identifier" AND "r72"."kind" = "r74"."kind" AND "r72"."owner_seq" = "r74"."seq" OFFSET 0) AS "r73"("c17")
WHERE "r72"."has_owner" = true;

CREATE TABLE "qti"."__timeback_key_head_2rcllqvhhn" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "__instant" "qti"."__domain_4rhue24ldm" NOT NULL,
  "__stamper" "pg_catalog"."xid8" NOT NULL,
  CONSTRAINT "__timeback_key_head_pk_w6r3fghaad" PRIMARY KEY ("identifier", "kind")
);

REVOKE ALL ON TABLE "qti"."__timeback_key_head_2rcllqvhhn" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__stamp_timeback_key_ukjpa3ov2v"("__children_1" "qti"."__text_lnwt7qfxxr"[], "__children_2" "qti"."document_root"[]) RETURNS TABLE("identifier" "qti"."__text_lnwt7qfxxr", "kind" "qti"."document_root", "__instant" "qti"."__domain_4rhue24ldm")
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN QUERY WITH "r1"("c1", "c2", "c3", "c4") AS ( INSERT INTO "qti"."__timeback_key_head_2rcllqvhhn" AS "r2" ("identifier", "kind", "__instant", "__stamper") SELECT DISTINCT "r3"."c1", ("__children_2")["r3"."c2"], "qti"."__now"(), '0'::"pg_catalog"."xid8" FROM "pg_catalog"."unnest"("__children_1") WITH ORDINALITY AS "r3"("c1", "c2") ORDER BY "r3"."c1", ("__children_2")["r3"."c2"] ON CONFLICT ON CONSTRAINT "__timeback_key_head_pk_w6r3fghaad" DO SELECT FOR NO KEY UPDATE RETURNING "r2"."identifier" AS "c1", "r2"."kind" AS "c2", "r2"."__instant" AS "c3", "r2"."__stamper" AS "c4" ) SELECT "r4"."c1" AS "c1", "r4"."c2" AS "c2", CASE WHEN "r4"."c4" = "pg_catalog"."pg_current_xact_id"() THEN "r4"."c3" WHEN "r4"."c4" = '0'::"pg_catalog"."xid8" THEN "qti"."__now"() ELSE GREATEST("qti"."__now"(), "r4"."c3" + 1::bigint) END::"qti"."__domain_4rhue24ldm" AS "c3" FROM "r1" AS "r4" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__stamp_timeback_key_ukjpa3ov2v"("qti"."__text_lnwt7qfxxr"[], "qti"."document_root"[]) FROM PUBLIC;

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."__timeback_key_head_2rcllqvhhn"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TABLE "qti"."__package_founding_uhrajutine" (
  "package" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "__founder" "pg_catalog"."xid8" NOT NULL,
  "__judged" "pg_catalog"."uuid" NOT NULL,
  CONSTRAINT "__package_founding_pk_bsmr6ynr7m" PRIMARY KEY ("package")
);

REVOKE ALL ON TABLE "qti"."__package_founding_uhrajutine" FROM PUBLIC;

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."__package_founding_uhrajutine"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TABLE "qti"."__timeback_body_founding_amwskuitir" (
  "body_digest" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "__founder" "pg_catalog"."xid8" NOT NULL,
  "__judged" "pg_catalog"."uuid" NOT NULL,
  CONSTRAINT "__timeback_body_founding_pk_nfcbvydl7u" PRIMARY KEY ("body_digest")
);

REVOKE ALL ON TABLE "qti"."__timeback_body_founding_amwskuitir" FROM PUBLIC;

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."__timeback_body_founding_amwskuitir"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TABLE "qti"."__timeback_content_founding_qfj2eloc3p" (
  "content_digest" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "__founder" "pg_catalog"."xid8" NOT NULL,
  "__judged" "pg_catalog"."uuid" NOT NULL,
  CONSTRAINT "__timeback_content_founding_pk_x7pkkumfvw" PRIMARY KEY ("content_digest")
);

REVOKE ALL ON TABLE "qti"."__timeback_content_founding_qfj2eloc3p" FROM PUBLIC;

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."__timeback_content_founding_qfj2eloc3p"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TABLE "qti"."__timeback_media_founding_n6hkmgydkf" (
  "media_digest" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "__founder" "pg_catalog"."xid8" NOT NULL,
  "__judged" "pg_catalog"."uuid" NOT NULL,
  CONSTRAINT "__timeback_media_founding_pk_pzcgwe47ys" PRIMARY KEY ("media_digest")
);

REVOKE ALL ON TABLE "qti"."__timeback_media_founding_n6hkmgydkf" FROM PUBLIC;

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."__timeback_media_founding_n6hkmgydkf"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TABLE "qti"."__timeback_source_founding_muv5gvwt5k" (
  "source" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "__founder" "pg_catalog"."xid8" NOT NULL,
  "__judged" "pg_catalog"."uuid" NOT NULL,
  CONSTRAINT "__timeback_source_founding_pk_loh54fq5iw" PRIMARY KEY ("source")
);

REVOKE ALL ON TABLE "qti"."__timeback_source_founding_muv5gvwt5k" FROM PUBLIC;

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."__timeback_source_founding_muv5gvwt5k"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TABLE "qti"."__timeback_title_founding_nntyizchds" (
  "title_digest" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "__founder" "pg_catalog"."xid8" NOT NULL,
  "__judged" "pg_catalog"."uuid" NOT NULL,
  CONSTRAINT "__timeback_title_founding_pk_prteqlycvj" PRIMARY KEY ("title_digest")
);

REVOKE ALL ON TABLE "qti"."__timeback_title_founding_nntyizchds" FROM PUBLIC;

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."__timeback_title_founding_nntyizchds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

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
  ADD CONSTRAINT "__test_member_fk_package_path_pred_k_hfvqu6dshr" FOREIGN KEY ("package", "path", "__pred_k_og7hj4mata") REFERENCES "qti"."test_member" ("package", "path", "k") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."test_part"
  ADD CONSTRAINT "__test_part_fk_package_path_part_scope_kind_start_e3yynpzc43" FOREIGN KEY ("package", "path", "part", "scope_kind", "start") REFERENCES "qti"."test_identifier" ("package", "path", "identifier", "scope_kind", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__test_part_fk_package_path_parts_fci75zuzeq" FOREIGN KEY ("package", "path", "parts") REFERENCES "qti"."test_root" ("package", "path", "parts") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__test_part_fk_package_path_start_scope_kind_yosmtsogx4" FOREIGN KEY ("package", "path", "start", "scope_kind") REFERENCES "qti"."scope" ("package", "path", "start", "scope_kind") MATCH SIMPLE,
  ADD CONSTRAINT "__test_part_fk_package_path_pred_ordinal_4gxbf2ukgd" FOREIGN KEY ("package", "path", "__pred_ordinal_e545zctcav") REFERENCES "qti"."test_part" ("package", "path", "ordinal") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."test_part_title" ADD CONSTRAINT "__test_part_title_fk_package_path_start_oay54eyqlg" FOREIGN KEY ("package", "path", "start") REFERENCES "qti"."test_part" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."test_root"
  ADD CONSTRAINT "__test_root_fk_package_path_test_root_hl35lzar7h" FOREIGN KEY ("package", "path", "test", "root") REFERENCES "qti"."document" ("package", "path", "identifier", "root") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__test_root_fk_package_path_pred_parts_lo7qri3itv" FOREIGN KEY ("package", "path", "__pred_parts_32uebfen7t") REFERENCES "qti"."test_part" ("package", "path", "ordinal") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."typed_declaration_name" ADD CONSTRAINT "__typed_declaration_name_fk_package_path_start_uqqdbhbjbn" FOREIGN KEY ("package", "path", "start", "identifier", "declaration_kind", "cardinality") REFERENCES "qti"."declaration_name" ("package", "path", "start", "identifier", "declaration_kind", "cardinality") MATCH SIMPLE;

ALTER TABLE "qti"."uncounting_end_attempt" ADD CONSTRAINT "__uncounting_end_attempt_fk_package_path_start_kind_7opmnzn4zb" FOREIGN KEY ("package", "path", "start", "kind") REFERENCES "qti"."interaction" ("package", "path", "start", "kind") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."undeliverable_test" ADD CONSTRAINT "__undeliverable_test_fk_package_path_mfoa63pqjc" FOREIGN KEY ("package", "path") REFERENCES "qti"."test_root" ("package", "path") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "qti"."unlimited_attempts" ADD CONSTRAINT "__unlimited_attempts_fk_package_path_scope_ug4lthacnd" FOREIGN KEY ("package", "path", "scope") REFERENCES "qti"."scope" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."body_content" ADD CONSTRAINT "__body_content_fk_body_digest_pred_slots_atct4gs5bb" FOREIGN KEY ("body_digest", "__pred_slots_hbejr7dmuf") REFERENCES "timeback_stored"."body_slot" ("body_digest", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."body_slot"
  ADD CONSTRAINT "__body_slot_fk_body_digest_octets_slots_nycqtkyig7" FOREIGN KEY ("body_digest", "octets", "slots") REFERENCES "timeback_stored"."body_content" ("body_digest", "octets", "slots") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__body_slot_fk_body_digest_pred_place_after_bdghkevwyq" FOREIGN KEY ("body_digest", "__pred_place_py3ks2odc7", "after") REFERENCES "timeback_stored"."body_slot" ("body_digest", "place", "to") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."change_revision" ADD CONSTRAINT "__change_revision_fk_kind_identifier_seq_floor_phjqecd5eh" FOREIGN KEY ("kind", "identifier", "seq", "floor", "source") REFERENCES "timeback_stored"."document_change" ("kind", "identifier", "seq", "floor", "source") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."choice_rename"
  ADD CONSTRAINT "__choice_rename_fk_identifier_kind_number_renames_6befqmfn3f" FOREIGN KEY ("identifier", "kind", "number", "renames") REFERENCES "timeback_stored"."version_document" ("identifier", "kind", "number", "renames") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__choice_rename_fk_identifier_kind_number_pred_ktkx27ieus" FOREIGN KEY ("identifier", "kind", "number", "__pred_place_py3ks2odc7") REFERENCES "timeback_stored"."choice_rename" ("identifier", "kind", "number", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__choice_rename_fk_kind_identifier_number_response_p3vyypr7zb" FOREIGN KEY ("kind", "identifier", "number", "response", "shape") REFERENCES "timeback_stored"."response_shape" ("kind", "identifier", "number", "response", "shape") MATCH SIMPLE;

ALTER TABLE "timeback_stored"."content_json" ADD CONSTRAINT "__content_json_fk_content_digest_pred_slots_eo5ybwjfnw" FOREIGN KEY ("content_digest", "__pred_slots_hbejr7dmuf") REFERENCES "timeback_stored"."json_slot" ("content_digest", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."document_change"
  ADD CONSTRAINT "__document_change_fk_kind_identifier_b3d5gap3mx" FOREIGN KEY ("kind", "identifier") REFERENCES "timeback_stored"."document_key" ("kind", "identifier") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__document_change_fk_kind_identifier_version_42oauvyfj4" FOREIGN KEY ("kind", "identifier", "version") REFERENCES "timeback_stored"."version_document" ("kind", "identifier", "number") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__document_change_fk_kind_identifier_pred_seq_psp6wpipj2" FOREIGN KEY ("kind", "identifier", "__pred_seq_jrs27cqvku") REFERENCES "timeback_stored"."document_change" ("kind", "identifier", "seq") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__document_change_fk_source_floor_55odnkko23" FOREIGN KEY ("source", "__floor_7r5lu6i4m5") REFERENCES "timeback_stored"."revision_floor" ("source", "floor") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."document_key" ADD CONSTRAINT "__document_key_fk_ordinal_floor_loq7yk3olo" FOREIGN KEY ("__ordinal_floor_vnjq4spbw7") REFERENCES "timeback_stored"."revision_floor" ("ordinal") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."document_metadata" ADD CONSTRAINT "__document_metadata_fk_identifier_kind_seq_pred_46dy3mi2kc" FOREIGN KEY ("identifier", "kind", "seq", "__pred_strings_joaa4tqfod") REFERENCES "timeback_stored"."metadata_string" ("identifier", "kind", "seq", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."document_version"
  ADD CONSTRAINT "__document_version_fk_kind_identifier_swzgqbjztu" FOREIGN KEY ("kind", "identifier") REFERENCES "timeback_stored"."document_key" ("kind", "identifier") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__document_version_fk_kind_identifier_seq_hbzelt6w7r" FOREIGN KEY ("kind", "identifier", "seq") REFERENCES "timeback_stored"."document_change" ("kind", "identifier", "seq") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__document_version_fk_kind_identifier_pred_number_ls73sbk7es" FOREIGN KEY ("kind", "identifier", "__pred_number_paviinjjsj") REFERENCES "timeback_stored"."document_version" ("kind", "identifier", "number") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."feedback"
  ADD CONSTRAINT "__feedback_fk_text_digest_2dzex7p5mz" FOREIGN KEY ("text_digest") REFERENCES "timeback_stored"."feedback_text" ("digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__feedback_fk_identifier_ordinal_j7vhfini5c" FOREIGN KEY ("__identifier_qholk55yzy", "ordinal") REFERENCES "timeback_stored"."feedback_question" ("identifier", "ordinal") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__feedback_fk_ordinal_floor_6mbipp6sje" FOREIGN KEY ("__ordinal_floor_vnjq4spbw7") REFERENCES "timeback_stored"."revision_floor" ("feedback_ordinal") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."feedback_question" ADD CONSTRAINT "__feedback_question_fk_identifier_ordinal_type_hwiks35zdi" FOREIGN KEY ("identifier", "ordinal", "type") REFERENCES "timeback_stored"."feedback" ("__identifier_qholk55yzy", "ordinal", "type") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."feedback_question_withdrawn"
  ADD CONSTRAINT "__feedback_question_withdrawn_fk_identifier_ordinal_shbnzcfgaa" FOREIGN KEY ("identifier", "ordinal") REFERENCES "timeback_stored"."feedback_withdrawn" ("identifier", "ordinal") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__feedback_question_withdrawn_fk_question_id_gxrtwcthbp" FOREIGN KEY ("question_id", "identifier", "ordinal") REFERENCES "timeback_stored"."feedback_question" ("question_id", "identifier", "ordinal") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."feedback_withdrawn" ADD CONSTRAINT "__feedback_withdrawn_fk_identifier_ordinal_eefx2hicqe" FOREIGN KEY ("identifier", "ordinal") REFERENCES "timeback_stored"."feedback" ("identifier", "ordinal") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."gap_rename" ADD CONSTRAINT "__gap_rename_fk_kind_identifier_number_response_gap_d3s6wxbwxd" FOREIGN KEY ("kind", "identifier", "number", "response", "gap", "__pred_place_py3ks2odc7") REFERENCES "timeback_stored"."gap_rename" ("kind", "identifier", "number", "response", "gap", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."json_slot"
  ADD CONSTRAINT "__json_slot_fk_content_digest_octets_slots_d76x7k4cot" FOREIGN KEY ("content_digest", "octets", "slots") REFERENCES "timeback_stored"."content_json" ("content_digest", "octets", "slots") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__json_slot_fk_content_digest_pred_place_after_4dk6v3obnc" FOREIGN KEY ("content_digest", "__pred_place_py3ks2odc7", "after") REFERENCES "timeback_stored"."json_slot" ("content_digest", "place", "to") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."json_slot_media" ADD CONSTRAINT "__json_slot_media_fk_content_digest_place_fill_4mtnqxqnx5" FOREIGN KEY ("content_digest", "place", "fill") REFERENCES "timeback_stored"."json_slot" ("content_digest", "place", "fill") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."media_content_name" ADD CONSTRAINT "__media_content_name_fk_url_digest_66sija5nag" FOREIGN KEY ("url_digest") REFERENCES "timeback_stored"."media_address" ("url_digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."metadata_string"
  ADD CONSTRAINT "__metadata_string_fk_identifier_kind_seq_strings_exkpmkidwd" FOREIGN KEY ("identifier", "kind", "seq", "strings") REFERENCES "timeback_stored"."document_metadata" ("identifier", "kind", "seq", "strings") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__metadata_string_fk_identifier_kind_seq_pred_place_ykr35ocxzv" FOREIGN KEY ("identifier", "kind", "seq", "__pred_place_py3ks2odc7") REFERENCES "timeback_stored"."metadata_string" ("identifier", "kind", "seq", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."module_path" ADD CONSTRAINT "__module_path_fk_config_digest_c3la4tbwuv" FOREIGN KEY ("config_digest") REFERENCES "timeback_stored"."media_file" ("media_digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."reference_target"
  ADD CONSTRAINT "__reference_target_fk_package_v4d3hyfw3d" FOREIGN KEY ("package") REFERENCES "qti"."package" ("package") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__reference_target_fk_package_path_start_name_ref_apwtx3c6tz" FOREIGN KEY ("package", "path", "start", "name", "ref_kind", "scope") REFERENCES "qti"."document_reference" ("package", "path", "start", "name", "kind", "scope") MATCH SIMPLE;

ALTER TABLE "timeback_stored"."repaired_revision" ADD CONSTRAINT "__repaired_revision_fk_kind_identifier_seq_6i7ara4met" FOREIGN KEY ("kind", "identifier", "seq") REFERENCES "timeback_stored"."change_revision" ("kind", "identifier", "seq") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."response_rename"
  ADD CONSTRAINT "__response_rename_fk_identifier_kind_number_renamed_7gpa33uzbk" FOREIGN KEY ("identifier", "kind", "number", "renamed_responses") REFERENCES "timeback_stored"."version_document" ("identifier", "kind", "number", "renamed_responses") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__response_rename_fk_identifier_kind_number_pred_67vur4gqw3" FOREIGN KEY ("identifier", "kind", "number", "__pred_place_py3ks2odc7") REFERENCES "timeback_stored"."response_rename" ("identifier", "kind", "number", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."source_bytes" ADD CONSTRAINT "__source_bytes_fk_source_pred_slots_hmo46ezt4i" FOREIGN KEY ("source", "__pred_slots_hbejr7dmuf") REFERENCES "timeback_stored"."source_slot" ("source", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."source_slot"
  ADD CONSTRAINT "__source_slot_fk_source_octets_slots_6yhiyp7h6e" FOREIGN KEY ("source", "octets", "slots") REFERENCES "timeback_stored"."source_bytes" ("source", "octets", "slots") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__source_slot_fk_source_pred_place_after_74zfbwsboa" FOREIGN KEY ("source", "__pred_place_py3ks2odc7", "after") REFERENCES "timeback_stored"."source_slot" ("source", "place", "to") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."structure_item_ref"
  ADD CONSTRAINT "__structure_item_ref_fk_package_path_part_section_7bpjq2fk2y" FOREIGN KEY ("package", "path", "part", "section") REFERENCES "timeback_stored"."structure_section" ("package", "path", "part", "ordinal") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__structure_item_ref_fk_package_path_part_section_vzoxedit24" FOREIGN KEY ("package", "path", "part", "section", "__pred_place_py3ks2odc7") REFERENCES "timeback_stored"."structure_item_ref" ("package", "path", "part", "section", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__structure_item_ref_fk_package_path_start_name_rtvmikde7a" FOREIGN KEY ("package", "path", "start", "name", "kind", "identifier") REFERENCES "timeback_stored"."reference_target" ("package", "path", "start", "name", "kind", "identifier") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__structure_item_ref_fk_package_path_start_scope_65jdq2firx" FOREIGN KEY ("package", "path", "start", "scope_kind") REFERENCES "qti"."scope" ("package", "path", "start", "scope_kind") MATCH SIMPLE;

ALTER TABLE "timeback_stored"."structure_nested_ref" ADD CONSTRAINT "__structure_nested_ref_fk_package_path_start_57a3ecrsln" FOREIGN KEY ("package", "path", "start") REFERENCES "timeback_stored"."structure_item_ref" ("package", "path", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."structure_outcome"
  ADD CONSTRAINT "__structure_outcome_fk_package_path_pd5k2g7r44" FOREIGN KEY ("package", "path") REFERENCES "timeback_stored"."test_structure" ("package", "path") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__structure_outcome_fk_package_path_pred_place_cd3f445hpb" FOREIGN KEY ("package", "path", "__pred_place_py3ks2odc7") REFERENCES "timeback_stored"."structure_outcome" ("package", "path", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."structure_part"
  ADD CONSTRAINT "__structure_part_fk_package_path_zcvqbwuovp" FOREIGN KEY ("package", "path") REFERENCES "timeback_stored"."test_structure" ("package", "path") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__structure_part_fk_package_path_start_part_maeuuwoofl" FOREIGN KEY ("package", "path", "start", "part") REFERENCES "qti"."test_part" ("package", "path", "start", "ordinal") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__structure_part_fk_package_path_start_scope_kind_qzza3u7f6s" FOREIGN KEY ("package", "path", "start", "scope_kind") REFERENCES "qti"."scope" ("package", "path", "start", "scope_kind") MATCH SIMPLE,
  ADD CONSTRAINT "__structure_part_fk_package_path_pred_part_owjmkfi6bx" FOREIGN KEY ("package", "path", "__pred_part_5fw34pxdxz") REFERENCES "timeback_stored"."structure_part" ("package", "path", "part") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."structure_rule" ADD CONSTRAINT "__structure_rule_fk_package_path_owner_rule_pred_yfjlm7nxnr" FOREIGN KEY ("package", "path", "owner", "rule", "__pred_place_py3ks2odc7") REFERENCES "timeback_stored"."structure_rule" ("package", "path", "owner", "rule", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."structure_section"
  ADD CONSTRAINT "__structure_section_fk_package_path_part_part_start_rvu6c57lss" FOREIGN KEY ("package", "path", "part", "part_start") REFERENCES "timeback_stored"."structure_part" ("package", "path", "part", "start") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__structure_section_fk_package_path_part_pred_5bfjooinzs" FOREIGN KEY ("package", "path", "part", "__pred_ordinal_e545zctcav") REFERENCES "timeback_stored"."structure_section" ("package", "path", "part", "ordinal") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__structure_section_fk_package_path_start_part_digqujpifo" FOREIGN KEY ("package", "path", "start", "part_start", "ordinal") REFERENCES "qti"."section" ("package", "path", "start", "part", "ordinal") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__structure_section_fk_package_path_start_scope_ovyu2l774k" FOREIGN KEY ("package", "path", "start", "scope_kind") REFERENCES "qti"."scope" ("package", "path", "start", "scope_kind") MATCH SIMPLE;

ALTER TABLE "timeback_stored"."test_structure" ADD CONSTRAINT "__test_structure_fk_package_path_root_qitolhx4ga" FOREIGN KEY ("package", "path", "root") REFERENCES "qti"."document" ("package", "path", "root") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."test_tool"
  ADD CONSTRAINT "__test_tool_fk_identifier_kind_seq_tools_omruqrt4vj" FOREIGN KEY ("identifier", "kind", "seq", "tools") REFERENCES "timeback_stored"."test_tools" ("identifier", "kind", "seq", "tools") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__test_tool_fk_identifier_kind_seq_pred_place_bp3j65m2zn" FOREIGN KEY ("identifier", "kind", "seq", "__pred_place_py3ks2odc7") REFERENCES "timeback_stored"."test_tool" ("identifier", "kind", "seq", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."test_tools" ADD CONSTRAINT "__test_tools_fk_identifier_kind_seq_pred_tools_2lee6dsz4m" FOREIGN KEY ("identifier", "kind", "seq", "__pred_tools_c2n5zr3pzc") REFERENCES "timeback_stored"."test_tool" ("identifier", "kind", "seq", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."version_document"
  ADD CONSTRAINT "__version_document_fk_identifier_kind_number_pred_orgax5l435" FOREIGN KEY ("identifier", "kind", "number", "__pred_renamed_responses_wwjdyzixsa") REFERENCES "timeback_stored"."response_rename" ("identifier", "kind", "number", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_document_fk_identifier_kind_number_pred_iwslqlsxdl" FOREIGN KEY ("identifier", "kind", "number", "__pred_renames_bzecpjujl3") REFERENCES "timeback_stored"."choice_rename" ("identifier", "kind", "number", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_document_fk_identifier_kind_number_pred_64fttseqn4" FOREIGN KEY ("identifier", "kind", "number", "__pred_repairs_sr6vxc25vs") REFERENCES "timeback_stored"."version_repair" ("identifier", "kind", "number", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_document_fk_kind_identifier_name_guyudwagzf" FOREIGN KEY ("kind", "identifier", "name") REFERENCES "timeback_stored"."document_key" ("kind", "identifier", "name") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_document_fk_kind_identifier_number_mcu6ogytfm" FOREIGN KEY ("kind", "identifier", "number") REFERENCES "timeback_stored"."version_listing" ("kind", "identifier", "number") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_document_fk_kind_identifier_number_26alg5ffn5" FOREIGN KEY ("kind", "identifier", "number") REFERENCES "timeback_stored"."version_sent" ("kind", "identifier", "number") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_document_fk_package_fjmjippj4o" FOREIGN KEY ("package") REFERENCES "qti"."package" ("package") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_document_fk_package_path_kind_name_digest_hklt4qyzaf" FOREIGN KEY ("package", "path", "kind", "name", "digest", "extractor") REFERENCES "qti"."document" ("package", "path", "root", "identifier", "digest", "extractor") MATCH SIMPLE,
  ADD CONSTRAINT "__version_document_fk_root_title_digest_iwcbqnbkhc" FOREIGN KEY ("root_title_digest") REFERENCES "timeback_stored"."title_bytes" ("title_digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_document_fk_source_6leeb33g7y" FOREIGN KEY ("source") REFERENCES "timeback_stored"."source_bytes" ("source") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_document_fk_title_digest_f3zpnmmqkj" FOREIGN KEY ("title_digest") REFERENCES "timeback_stored"."title_bytes" ("title_digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_document_fk_package_path_5nqvbybl7l" FOREIGN KEY ("__package_z7bupjeco2", "path") REFERENCES "timeback_stored"."test_structure" ("package", "path") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."version_interaction" ADD CONSTRAINT "__version_interaction_fk_kind_identifier_number_pbyr2zfuql" FOREIGN KEY ("kind", "identifier", "number") REFERENCES "timeback_stored"."version_document" ("kind", "identifier", "number") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."version_json"
  ADD CONSTRAINT "__version_json_fk_body_digest_e7esgfhxxi" FOREIGN KEY ("body_digest") REFERENCES "timeback_stored"."body_content" ("body_digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_json_fk_content_digest_wua3xmsk2w" FOREIGN KEY ("content_digest") REFERENCES "timeback_stored"."content_json" ("content_digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_json_fk_kind_identifier_number_kgitg3b34e" FOREIGN KEY ("kind", "identifier", "number") REFERENCES "timeback_stored"."version_document" ("kind", "identifier", "number") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."version_listing" ADD CONSTRAINT "__version_listing_fk_kind_identifier_number_h7pbjaif2q" FOREIGN KEY ("kind", "identifier", "number") REFERENCES "timeback_stored"."version_document" ("kind", "identifier", "number") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."version_repair"
  ADD CONSTRAINT "__version_repair_fk_identifier_kind_number_repairs_lxilr3xwah" FOREIGN KEY ("identifier", "kind", "number", "repairs") REFERENCES "timeback_stored"."version_document" ("identifier", "kind", "number", "repairs") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_repair_fk_identifier_kind_number_pred_stkt2megce" FOREIGN KEY ("identifier", "kind", "number", "__pred_place_py3ks2odc7") REFERENCES "timeback_stored"."version_repair" ("identifier", "kind", "number", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."version_sent" ADD CONSTRAINT "__version_sent_fk_kind_identifier_number_nagwhhsfi4" FOREIGN KEY ("kind", "identifier", "number") REFERENCES "timeback_stored"."version_document" ("kind", "identifier", "number") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

COMMENT ON CONSTRAINT "__adaptive_pool_item_pk_7p5v5txdfc" ON "qti"."adaptive_pool_item" IS 'primary key of AdaptivePoolItem';

COMMENT ON CONSTRAINT "__adaptive_pool_item_nfc_document_yo6e7uzaus" ON "qti"."adaptive_pool_item" IS 'NFC check of AdaptivePoolItem.document';

COMMENT ON CONSTRAINT "__adaptive_pool_item_nfc_item_apggqhx4tj" ON "qti"."adaptive_pool_item" IS 'NFC check of AdaptivePoolItem.item';

COMMENT ON CONSTRAINT "__adaptive_pool_item_nfc_path_hfbn7et7ee" ON "qti"."adaptive_pool_item" IS 'NFC check of AdaptivePoolItem.path';

COMMENT ON CONSTRAINT "__adaptive_ref_pk_7e4epumuex" ON "qti"."adaptive_ref" IS 'primary key of AdaptiveRef';

COMMENT ON CONSTRAINT "__adaptive_ref_nfc_href_apteifvfw7" ON "qti"."adaptive_ref" IS 'NFC check of AdaptiveRef.href';

COMMENT ON CONSTRAINT "__adaptive_ref_nfc_path_z3h3nembtx" ON "qti"."adaptive_ref" IS 'NFC check of AdaptiveRef.path';

COMMENT ON CONSTRAINT "__adaptive_ref_target_pk_l7joiwo4pk" ON "qti"."adaptive_ref_target" IS 'primary key of AdaptiveRefTarget';

COMMENT ON CONSTRAINT "__adaptive_ref_target_nfc_path_gd264surhf" ON "qti"."adaptive_ref_target" IS 'NFC check of AdaptiveRefTarget.path';

COMMENT ON CONSTRAINT "__adaptive_ref_target_nfc_target_xdx7g5crpc" ON "qti"."adaptive_ref_target" IS 'NFC check of AdaptiveRefTarget.target';

COMMENT ON CONSTRAINT "__adaptive_section_pk_3pcfhmjled" ON "qti"."adaptive_section" IS 'primary key of AdaptiveSection';

COMMENT ON CONSTRAINT "__adaptive_section_nfc_engine_nrsueqc47o" ON "qti"."adaptive_section" IS 'NFC check of AdaptiveSection.engine';

COMMENT ON CONSTRAINT "__adaptive_section_nfc_identifier_pqwhj5aqwr" ON "qti"."adaptive_section" IS 'NFC check of AdaptiveSection.identifier';

COMMENT ON CONSTRAINT "__adaptive_section_nfc_path_pbzveot4rk" ON "qti"."adaptive_section" IS 'NFC check of AdaptiveSection.path';

COMMENT ON CONSTRAINT "__choice_pk_lpz37hc34u" ON "qti"."choice" IS 'primary key of Choice';

COMMENT ON CONSTRAINT "__choice_nfc_identifier_hocn3lje46" ON "qti"."choice" IS 'NFC check of Choice.identifier';

COMMENT ON CONSTRAINT "__choice_nfc_path_xbaitjjsiu" ON "qti"."choice" IS 'NFC check of Choice.path';

COMMENT ON CONSTRAINT "__choice_nfc_response_identifier_vxnvdck4lt" ON "qti"."choice" IS 'NFC check of Choice.responseIdentifier';

COMMENT ON CONSTRAINT "__content_pk_adlxdbxsih" ON "qti"."content" IS 'primary key of Content';

COMMENT ON CONSTRAINT "__content_check_content_pk_digest_kmemxx44om" ON "qti"."content" IS 'check of Content for law primary key Content(digest)';

COMMENT ON CONSTRAINT "__content_nfc_text_raauh4wg3v" ON "qti"."content" IS 'NFC check of Content.text';

COMMENT ON CONSTRAINT "__custom_operator_call_pk_irg4nv7a3b" ON "qti"."custom_operator_call" IS 'primary key of CustomOperatorCall';

COMMENT ON CONSTRAINT "__custom_operator_call_nfc_class_name_2w7zeif5ik" ON "qti"."custom_operator_call" IS 'NFC check of CustomOperatorCall.className';

COMMENT ON CONSTRAINT "__custom_operator_call_nfc_path_7fohdtyx4u" ON "qti"."custom_operator_call" IS 'NFC check of CustomOperatorCall.path';

COMMENT ON CONSTRAINT "__custom_operator_definition_pk_kgofkkpsq2" ON "qti"."custom_operator_definition" IS 'primary key of CustomOperatorDefinition';

COMMENT ON CONSTRAINT "__custom_operator_definition_nfc_definition_xzbu56o6qi" ON "qti"."custom_operator_definition" IS 'NFC check of CustomOperatorDefinition.definition';

COMMENT ON CONSTRAINT "__custom_operator_definition_nfc_path_xgmj4hl2br" ON "qti"."custom_operator_definition" IS 'NFC check of CustomOperatorDefinition.path';

COMMENT ON CONSTRAINT "__custom_operator_operand_pk_u7clxtqcs3" ON "qti"."custom_operator_operand" IS 'primary key of CustomOperatorOperand';

COMMENT ON CONSTRAINT "__custom_operator_operand_key_package_path_operator_x5j6lpfc3f" ON "qti"."custom_operator_operand" IS 'key CustomOperatorOperand(package, path, operator, rank, kind)';

COMMENT ON CONSTRAINT "__custom_operator_operand_nfc_path_coahss7m7y" ON "qti"."custom_operator_operand" IS 'NFC check of CustomOperatorOperand.path';

COMMENT ON CONSTRAINT "__declaration_name_pk_dn7lm6didd" ON "qti"."declaration_name" IS 'primary key of DeclarationName';

COMMENT ON CONSTRAINT "__declaration_name_key_package_path_identifier_chs6u4yn2z" ON "qti"."declaration_name" IS 'key DeclarationName(package, path, identifier)';

COMMENT ON CONSTRAINT "__declaration_name_key_package_path_identifier_flr2shtfhf" ON "qti"."declaration_name" IS 'key DeclarationName(package, path, identifier, declarationKind)';

COMMENT ON CONSTRAINT "__declaration_name_key_package_path_start_66hxnruycy" ON "qti"."declaration_name" IS 'key DeclarationName(package, path, start, identifier, declarationKind, cardinality)';

COMMENT ON CONSTRAINT "__declaration_name_key_package_path_start_x36kb2rq6a" ON "qti"."declaration_name" IS 'key DeclarationName(package, path, start, declarationKind)';

COMMENT ON CONSTRAINT "__declaration_name_nfc_identifier_a5zr3fpziu" ON "qti"."declaration_name" IS 'NFC check of DeclarationName.identifier';

COMMENT ON CONSTRAINT "__declaration_name_nfc_path_etf7flivwc" ON "qti"."declaration_name" IS 'NFC check of DeclarationName.path';

COMMENT ON CONSTRAINT "__digital_material_pk_gkvnsmfxzr" ON "qti"."digital_material" IS 'primary key of DigitalMaterial';

COMMENT ON CONSTRAINT "__digital_material_nfc_href_yo2woggme5" ON "qti"."digital_material" IS 'NFC check of DigitalMaterial.href';

COMMENT ON CONSTRAINT "__digital_material_nfc_mime_type_er6eypqzvi" ON "qti"."digital_material" IS 'NFC check of DigitalMaterial.mimeType';

COMMENT ON CONSTRAINT "__digital_material_nfc_path_dho5erlkev" ON "qti"."digital_material" IS 'NFC check of DigitalMaterial.path';

COMMENT ON CONSTRAINT "__digital_material_nfc_target_uunhzpbwwm" ON "qti"."digital_material" IS 'NFC check of DigitalMaterial.target';

COMMENT ON CONSTRAINT "__document_pk_4kx3ps5ktb" ON "qti"."document" IS 'primary key of Document';

COMMENT ON CONSTRAINT "__document_key_package_path_root_33gr5e42ms" ON "qti"."document" IS 'key Document(package, path, root)';

COMMENT ON CONSTRAINT "__document_key_package_path_identifier_root_rl46gyxmyf" ON "qti"."document" IS 'key Document(package, path, identifier, root)';

COMMENT ON CONSTRAINT "__document_key_package_path_root_identifier_digest_d42v4wmf23" ON "qti"."document" IS 'key Document(package, path, root, identifier, digest, extractor)';

COMMENT ON CONSTRAINT "__document_nfc_identifier_46m7qk6z3b" ON "qti"."document" IS 'NFC check of Document.identifier';

COMMENT ON CONSTRAINT "__document_nfc_path_4buwadz2vj" ON "qti"."document" IS 'NFC check of Document.path';

COMMENT ON CONSTRAINT "__document_reference_pk_mgr56kxigz" ON "qti"."document_reference" IS 'primary key of DocumentReference';

COMMENT ON CONSTRAINT "__document_reference_key_package_path_start_name_ebl73s6b7u" ON "qti"."document_reference" IS 'key DocumentReference(package, path, start, name, kind)';

COMMENT ON CONSTRAINT "__document_reference_key_package_path_start_name_djm4gwcfps" ON "qti"."document_reference" IS 'key DocumentReference(package, path, start, name, kind, scope)';

COMMENT ON CONSTRAINT "__document_reference_nfc_path_y2vahb3ba2" ON "qti"."document_reference" IS 'NFC check of DocumentReference.path';

COMMENT ON CONSTRAINT "__foreign_prefixed_read_pk_nhv5fayhu2" ON "qti"."foreign_prefixed_read" IS 'primary key of ForeignPrefixedRead';

COMMENT ON CONSTRAINT "__foreign_prefixed_read_nfc_document_nn6idik6hb" ON "qti"."foreign_prefixed_read" IS 'NFC check of ForeignPrefixedRead.document';

COMMENT ON CONSTRAINT "__foreign_prefixed_read_nfc_identifier_utummfnm4d" ON "qti"."foreign_prefixed_read" IS 'NFC check of ForeignPrefixedRead.identifier';

COMMENT ON CONSTRAINT "__foreign_prefixed_read_nfc_path_hc53gqg4s6" ON "qti"."foreign_prefixed_read" IS 'NFC check of ForeignPrefixedRead.path';

COMMENT ON CONSTRAINT "__interaction_pk_6gsxu3brgo" ON "qti"."interaction" IS 'primary key of Interaction';

COMMENT ON CONSTRAINT "__interaction_key_package_path_response_identifier_zr26m6jciu" ON "qti"."interaction" IS 'key Interaction(package, path, responseIdentifier)';

COMMENT ON CONSTRAINT "__interaction_key_package_path_start_response_m3572qc3rh" ON "qti"."interaction" IS 'key Interaction(package, path, start, responseIdentifier)';

COMMENT ON CONSTRAINT "__interaction_key_package_path_start_kind_ceelp3hzmb" ON "qti"."interaction" IS 'key Interaction(package, path, start, kind)';

COMMENT ON CONSTRAINT "__interaction_subset_declaration_kind_63xhyyv4ac" ON "qti"."interaction" IS 'closed id subset check of Interaction.declarationKind';

COMMENT ON CONSTRAINT "__interaction_nfc_path_p3h5cwaxoq" ON "qti"."interaction" IS 'NFC check of Interaction.path';

COMMENT ON CONSTRAINT "__interaction_nfc_response_identifier_3sx7dnmkoj" ON "qti"."interaction" IS 'NFC check of Interaction.responseIdentifier';

COMMENT ON CONSTRAINT "__interaction_expected_length_pk_zb4ue434tm" ON "qti"."interaction_expected_length" IS 'primary key of InteractionExpectedLength';

COMMENT ON CONSTRAINT "__interaction_expected_length_nfc_path_jfx27p3fov" ON "qti"."interaction_expected_length" IS 'NFC check of InteractionExpectedLength.path';

COMMENT ON CONSTRAINT "__interaction_expected_lines_pk_tlbotxxtyg" ON "qti"."interaction_expected_lines" IS 'primary key of InteractionExpectedLines';

COMMENT ON CONSTRAINT "__interaction_expected_lines_nfc_path_7lfrqvq4x5" ON "qti"."interaction_expected_lines" IS 'NFC check of InteractionExpectedLines.path';

COMMENT ON CONSTRAINT "__item_mode_pk_rmbrjefggb" ON "qti"."item_mode" IS 'primary key of ItemMode';

COMMENT ON CONSTRAINT "__item_mode_subset_root_u7xxkwfhs3" ON "qti"."item_mode" IS 'closed id subset check of ItemMode.root';

COMMENT ON CONSTRAINT "__item_mode_nfc_path_bwrqxsbpt4" ON "qti"."item_mode" IS 'NFC check of ItemMode.path';

COMMENT ON CONSTRAINT "__item_ref_section_pk_hvikzxwy35" ON "qti"."item_ref_section" IS 'primary key of ItemRefSection';

COMMENT ON CONSTRAINT "__item_ref_section_nfc_identifier_jgqsmw7wnh" ON "qti"."item_ref_section" IS 'NFC check of ItemRefSection.identifier';

COMMENT ON CONSTRAINT "__item_ref_section_nfc_path_ycaiz5635p" ON "qti"."item_ref_section" IS 'NFC check of ItemRefSection.path';

COMMENT ON CONSTRAINT "__item_ref_trait_pk_cxyxdyjh2o" ON "qti"."item_ref_trait" IS 'primary key of ItemRefTrait';

COMMENT ON CONSTRAINT "__item_ref_trait_nfc_path_hhcabcrp25" ON "qti"."item_ref_trait" IS 'NFC check of ItemRefTrait.path';

COMMENT ON CONSTRAINT "__late_submission_pk_titaod5ytj" ON "qti"."late_submission" IS 'primary key of LateSubmission';

COMMENT ON CONSTRAINT "__late_submission_nfc_path_i262qleesw" ON "qti"."late_submission" IS 'NFC check of LateSubmission.path';

COMMENT ON CONSTRAINT "__max_attempts_pk_knevuon7o4" ON "qti"."max_attempts" IS 'primary key of MaxAttempts';

COMMENT ON CONSTRAINT "__max_attempts_nfc_path_2bhyzo6r2d" ON "qti"."max_attempts" IS 'NFC check of MaxAttempts.path';

COMMENT ON CONSTRAINT "__max_time_pk_mp4yxnznsv" ON "qti"."max_time" IS 'primary key of MaxTime';

COMMENT ON CONSTRAINT "__max_time_nfc_path_mfhwiwopck" ON "qti"."max_time" IS 'NFC check of MaxTime.path';

COMMENT ON CONSTRAINT "__media_pk_scp4yymok4" ON "qti"."media" IS 'primary key of Media';

COMMENT ON CONSTRAINT "__media_nfc_path_icmughdchf" ON "qti"."media" IS 'NFC check of Media.path';

COMMENT ON CONSTRAINT "__media_reference_pk_xncuwxx7be" ON "qti"."media_reference" IS 'primary key of MediaReference';

COMMENT ON CONSTRAINT "__media_reference_nfc_path_hzj7wulwub" ON "qti"."media_reference" IS 'NFC check of MediaReference.path';

COMMENT ON CONSTRAINT "__media_reference_nfc_target_2lngmjiork" ON "qti"."media_reference" IS 'NFC check of MediaReference.target';

COMMENT ON CONSTRAINT "__min_time_pk_u6lo4nrhad" ON "qti"."min_time" IS 'primary key of MinTime';

COMMENT ON CONSTRAINT "__min_time_nfc_path_cusqb7f5tq" ON "qti"."min_time" IS 'NFC check of MinTime.path';

COMMENT ON CONSTRAINT "__normal_maximum_pk_zlhcz2bseu" ON "qti"."normal_maximum" IS 'primary key of NormalMaximum';

COMMENT ON CONSTRAINT "__normal_maximum_subset_declaration_kind_xahjiiwpol" ON "qti"."normal_maximum" IS 'closed id subset check of NormalMaximum.declarationKind';

COMMENT ON CONSTRAINT "__normal_maximum_nfc_path_jrobidadqx" ON "qti"."normal_maximum" IS 'NFC check of NormalMaximum.path';

COMMENT ON CONSTRAINT "__operand_literal_pk_qf756jubty" ON "qti"."operand_literal" IS 'primary key of OperandLiteral';

COMMENT ON CONSTRAINT "__operand_literal_subset_kind_km2xcemvfn" ON "qti"."operand_literal" IS 'closed id subset check of OperandLiteral.kind';

COMMENT ON CONSTRAINT "__operand_literal_nfc_path_4o2dukee57" ON "qti"."operand_literal" IS 'NFC check of OperandLiteral.path';

COMMENT ON CONSTRAINT "__operand_literal_nfc_text_rzwnyi5lp6" ON "qti"."operand_literal" IS 'NFC check of OperandLiteral.text';

COMMENT ON CONSTRAINT "__operand_variable_pk_vovdjiw7vz" ON "qti"."operand_variable" IS 'primary key of OperandVariable';

COMMENT ON CONSTRAINT "__operand_variable_subset_kind_7pn6cckvuu" ON "qti"."operand_variable" IS 'closed id subset check of OperandVariable.kind';

COMMENT ON CONSTRAINT "__operand_variable_nfc_identifier_kabwl5nlgu" ON "qti"."operand_variable" IS 'NFC check of OperandVariable.identifier';

COMMENT ON CONSTRAINT "__operand_variable_nfc_path_jjagpl6dg3" ON "qti"."operand_variable" IS 'NFC check of OperandVariable.path';

COMMENT ON CONSTRAINT "__outcome_external_scored_pk_fw7be37yav" ON "qti"."outcome_external_scored" IS 'primary key of OutcomeExternalScored';

COMMENT ON CONSTRAINT "__outcome_external_scored_subset_declaration_kind_wpd4tde4lc" ON "qti"."outcome_external_scored" IS 'closed id subset check of OutcomeExternalScored.declarationKind';

COMMENT ON CONSTRAINT "__outcome_external_scored_nfc_path_jft3fhu3j2" ON "qti"."outcome_external_scored" IS 'NFC check of OutcomeExternalScored.path';

COMMENT ON CONSTRAINT "__outcome_hidden_from_candidate_pk_2ws2lbibvl" ON "qti"."outcome_hidden_from_candidate" IS 'primary key of OutcomeHiddenFromCandidate';

COMMENT ON CONSTRAINT "__outcome_hidden_from_candidate_subset_declaration_zhwqzx6f2j" ON "qti"."outcome_hidden_from_candidate" IS 'closed id subset check of OutcomeHiddenFromCandidate.declarationKind';

COMMENT ON CONSTRAINT "__outcome_hidden_from_candidate_nfc_path_7opoiwxst7" ON "qti"."outcome_hidden_from_candidate" IS 'NFC check of OutcomeHiddenFromCandidate.path';

COMMENT ON CONSTRAINT "__package_pk_sg2cyzxgtm" ON "qti"."package" IS 'primary key of Package';

COMMENT ON CONSTRAINT "__package_manifest_pk_afbn6uatbh" ON "qti"."package_manifest" IS 'primary key of PackageManifest';

COMMENT ON CONSTRAINT "__packaged_reference_pk_djx6s5s3en" ON "qti"."packaged_reference" IS 'primary key of PackagedReference';

COMMENT ON CONSTRAINT "__packaged_reference_check_packaged_reference_in_n2stl7g556" ON "qti"."packaged_reference" IS 'check of PackagedReference for law PackagedReference(kind, targetRoot) in RefKindRoot(kind, root)';

COMMENT ON CONSTRAINT "__packaged_reference_subset_scope_lh366aljkc" ON "qti"."packaged_reference" IS 'closed id subset check of PackagedReference.scope';

COMMENT ON CONSTRAINT "__packaged_reference_nfc_path_b6nqshymjj" ON "qti"."packaged_reference" IS 'NFC check of PackagedReference.path';

COMMENT ON CONSTRAINT "__packaged_reference_nfc_target_44gjwjctcz" ON "qti"."packaged_reference" IS 'NFC check of PackagedReference.target';

COMMENT ON CONSTRAINT "__rubric_block_view_pk_x6fcqoam6a" ON "qti"."rubric_block_view" IS 'primary key of RubricBlockView';

COMMENT ON CONSTRAINT "__rubric_block_view_nfc_path_uwfdvx4iwc" ON "qti"."rubric_block_view" IS 'NFC check of RubricBlockView.path';

COMMENT ON CONSTRAINT "__scope_pk_w7pzyk6tic" ON "qti"."scope" IS 'primary key of Scope';

COMMENT ON CONSTRAINT "__scope_key_package_path_start_scope_kind_erimpcssfj" ON "qti"."scope" IS 'key Scope(package, path, start, scopeKind)';

COMMENT ON CONSTRAINT "__scope_nfc_path_ddm4oln3lv" ON "qti"."scope" IS 'NFC check of Scope.path';

COMMENT ON CONSTRAINT "__scorer_rubric_pk_lf2p6qpdlq" ON "qti"."scorer_rubric" IS 'primary key of ScorerRubric';

COMMENT ON CONSTRAINT "__scorer_rubric_key_package_path_id_ipftwpdeu3" ON "qti"."scorer_rubric" IS 'key ScorerRubric(package, path, id)';

COMMENT ON CONSTRAINT "__scorer_rubric_subset_view_ilkbyipdut" ON "qti"."scorer_rubric" IS 'closed id subset check of ScorerRubric.view';

COMMENT ON CONSTRAINT "__scorer_rubric_nfc_id_d3sxjladwg" ON "qti"."scorer_rubric" IS 'NFC check of ScorerRubric.id';

COMMENT ON CONSTRAINT "__scorer_rubric_nfc_path_7f3fzrnsfv" ON "qti"."scorer_rubric" IS 'NFC check of ScorerRubric.path';

COMMENT ON CONSTRAINT "__scorer_rubric_nfc_use_kld5ehh5uw" ON "qti"."scorer_rubric" IS 'NFC check of ScorerRubric.use';

COMMENT ON CONSTRAINT "__section_pk_z4zr6k2j4z" ON "qti"."section" IS 'primary key of Section';

COMMENT ON CONSTRAINT "__section_key_package_path_identifier_yp5labf3dm" ON "qti"."section" IS 'key Section(package, path, identifier)';

COMMENT ON CONSTRAINT "__section_key_package_path_start_part_ugjfrqdtmq" ON "qti"."section" IS 'key Section(package, path, start, part)';

COMMENT ON CONSTRAINT "__section_key_package_path_start_identifier_part_dn65bco4kl" ON "qti"."section" IS 'key Section(package, path, start, identifier, part)';

COMMENT ON CONSTRAINT "__section_key_package_path_start_identifier_noztdixwas" ON "qti"."section" IS 'key Section(package, path, start, identifier)';

COMMENT ON CONSTRAINT "__section_key_package_path_start_part_ordinal_eftwfood3m" ON "qti"."section" IS 'key Section(package, path, start, part, ordinal)';

COMMENT ON CONSTRAINT "__section_subset_scope_kind_4pmk3ftdc7" ON "qti"."section" IS 'closed id subset check of Section.scopeKind';

COMMENT ON CONSTRAINT "__section_nfc_identifier_s6lqqhhevx" ON "qti"."section" IS 'NFC check of Section.identifier';

COMMENT ON CONSTRAINT "__section_nfc_path_7sfnt3jplf" ON "qti"."section" IS 'NFC check of Section.path';

COMMENT ON CONSTRAINT "__section_shuffle_pk_alnhymmsy7" ON "qti"."section_shuffle" IS 'primary key of SectionShuffle';

COMMENT ON CONSTRAINT "__section_shuffle_nfc_path_a6jvzsckj2" ON "qti"."section_shuffle" IS 'NFC check of SectionShuffle.path';

COMMENT ON CONSTRAINT "__session_control_pk_xfoqwkk2gp" ON "qti"."session_control" IS 'primary key of SessionControl';

COMMENT ON CONSTRAINT "__session_control_nfc_path_fu7dviirlg" ON "qti"."session_control" IS 'NFC check of SessionControl.path';

COMMENT ON CONSTRAINT "__subsection_pk_tnmoghuj7s" ON "qti"."subsection" IS 'primary key of Subsection';

COMMENT ON CONSTRAINT "__subsection_nfc_path_msseivwpxw" ON "qti"."subsection" IS 'NFC check of Subsection.path';

COMMENT ON CONSTRAINT "__test_identifier_pk_jdeul322bd" ON "qti"."test_identifier" IS 'primary key of TestIdentifier';

COMMENT ON CONSTRAINT "__test_identifier_key_package_path_identifier_scope_hccixwk4qn" ON "qti"."test_identifier" IS 'key TestIdentifier(package, path, identifier, scopeKind, start)';

COMMENT ON CONSTRAINT "__test_identifier_subset_scope_kind_bypb22gkup" ON "qti"."test_identifier" IS 'closed id subset check of TestIdentifier.scopeKind';

COMMENT ON CONSTRAINT "__test_identifier_nfc_identifier_vk3ke3fanv" ON "qti"."test_identifier" IS 'NFC check of TestIdentifier.identifier';

COMMENT ON CONSTRAINT "__test_identifier_nfc_path_jk7lmfbauo" ON "qti"."test_identifier" IS 'NFC check of TestIdentifier.path';

COMMENT ON CONSTRAINT "__test_member_pk_wet4lmmyby" ON "qti"."test_member" IS 'primary key of TestMember';

COMMENT ON CONSTRAINT "__test_member_key_package_path_item_c7fxpu3iqf" ON "qti"."test_member" IS 'key TestMember(package, path, item)';

COMMENT ON CONSTRAINT "__test_member_key_package_path_k_denzc3bjp4" ON "qti"."test_member" IS 'key TestMember(package, path, k)';

COMMENT ON CONSTRAINT "__test_member_key_package_path_start_section_item_m344wl3kxu" ON "qti"."test_member" IS 'key TestMember(package, path, start, section, item, itemPackage, document)';

COMMENT ON CONSTRAINT "__test_member_key_package_path_start_item_package_5dvx3fp54b" ON "qti"."test_member" IS 'key TestMember(package, path, start, itemPackage, document)';

COMMENT ON CONSTRAINT "__test_member_subset_kind_emkkbxb5ri" ON "qti"."test_member" IS 'closed id subset check of TestMember.kind';

COMMENT ON CONSTRAINT "__test_member_subset_root_c525qvkcwp" ON "qti"."test_member" IS 'closed id subset check of TestMember.root';

COMMENT ON CONSTRAINT "__test_member_subset_scope_kind_rr4mt3ceng" ON "qti"."test_member" IS 'closed id subset check of TestMember.scopeKind';

COMMENT ON CONSTRAINT "__test_member_nfc_document_rjqsb6zfqg" ON "qti"."test_member" IS 'NFC check of TestMember.document';

COMMENT ON CONSTRAINT "__test_member_nfc_item_axaienvecn" ON "qti"."test_member" IS 'NFC check of TestMember.item';

COMMENT ON CONSTRAINT "__test_member_nfc_path_ibhnqbrxmv" ON "qti"."test_member" IS 'NFC check of TestMember.path';

COMMENT ON CONSTRAINT "__test_part_pk_i7s6pcqhin" ON "qti"."test_part" IS 'primary key of TestPart';

COMMENT ON CONSTRAINT "__test_part_key_package_path_ordinal_mnnchhgp5w" ON "qti"."test_part" IS 'key TestPart(package, path, ordinal)';

COMMENT ON CONSTRAINT "__test_part_key_package_path_part_lpmcohsi22" ON "qti"."test_part" IS 'key TestPart(package, path, part)';

COMMENT ON CONSTRAINT "__test_part_key_package_path_start_ordinal_b5avolo6no" ON "qti"."test_part" IS 'key TestPart(package, path, start, ordinal)';

COMMENT ON CONSTRAINT "__test_part_subset_scope_kind_2u7xmb77ap" ON "qti"."test_part" IS 'closed id subset check of TestPart.scopeKind';

COMMENT ON CONSTRAINT "__test_part_nfc_part_77cjxfvgta" ON "qti"."test_part" IS 'NFC check of TestPart.part';

COMMENT ON CONSTRAINT "__test_part_nfc_path_t6azhcn2ty" ON "qti"."test_part" IS 'NFC check of TestPart.path';

COMMENT ON CONSTRAINT "__test_part_title_pk_ke3qn3yv23" ON "qti"."test_part_title" IS 'primary key of TestPartTitle';

COMMENT ON CONSTRAINT "__test_part_title_nfc_path_fgumfqc5fc" ON "qti"."test_part_title" IS 'NFC check of TestPartTitle.path';

COMMENT ON CONSTRAINT "__test_part_title_nfc_title_u4oyouraxr" ON "qti"."test_part_title" IS 'NFC check of TestPartTitle.title';

COMMENT ON CONSTRAINT "__test_root_pk_vsvtyf23xf" ON "qti"."test_root" IS 'primary key of TestRoot';

COMMENT ON CONSTRAINT "__test_root_key_package_path_parts_rvjcus2oj6" ON "qti"."test_root" IS 'key TestRoot(package, path, parts)';

COMMENT ON CONSTRAINT "__test_root_subset_root_hv3kqzexvb" ON "qti"."test_root" IS 'closed id subset check of TestRoot.root';

COMMENT ON CONSTRAINT "__test_root_nfc_path_nsyycgbdxb" ON "qti"."test_root" IS 'NFC check of TestRoot.path';

COMMENT ON CONSTRAINT "__test_root_nfc_test_6yx3oqtbjc" ON "qti"."test_root" IS 'NFC check of TestRoot.test';

COMMENT ON CONSTRAINT "__typed_declaration_name_pk_eu2ynlgh72" ON "qti"."typed_declaration_name" IS 'primary key of TypedDeclarationName';

COMMENT ON CONSTRAINT "__typed_declaration_name_subset_cardinality_37rnqw52ip" ON "qti"."typed_declaration_name" IS 'closed id subset check of TypedDeclarationName.cardinality';

COMMENT ON CONSTRAINT "__typed_declaration_name_nfc_identifier_3saeqyljtv" ON "qti"."typed_declaration_name" IS 'NFC check of TypedDeclarationName.identifier';

COMMENT ON CONSTRAINT "__typed_declaration_name_nfc_path_qhtbwlhs3x" ON "qti"."typed_declaration_name" IS 'NFC check of TypedDeclarationName.path';

COMMENT ON CONSTRAINT "__uncounting_end_attempt_pk_a37vnfqwyb" ON "qti"."uncounting_end_attempt" IS 'primary key of UncountingEndAttempt';

COMMENT ON CONSTRAINT "__uncounting_end_attempt_subset_kind_qe64mi6lh2" ON "qti"."uncounting_end_attempt" IS 'closed id subset check of UncountingEndAttempt.kind';

COMMENT ON CONSTRAINT "__uncounting_end_attempt_nfc_path_njdnz6mxoz" ON "qti"."uncounting_end_attempt" IS 'NFC check of UncountingEndAttempt.path';

COMMENT ON CONSTRAINT "__undeliverable_test_pk_cg73fhalx4" ON "qti"."undeliverable_test" IS 'primary key of UndeliverableTest';

COMMENT ON CONSTRAINT "__undeliverable_test_nfc_path_2n35er45gi" ON "qti"."undeliverable_test" IS 'NFC check of UndeliverableTest.path';

COMMENT ON CONSTRAINT "__unlimited_attempts_pk_ritd6kw565" ON "qti"."unlimited_attempts" IS 'primary key of UnlimitedAttempts';

COMMENT ON CONSTRAINT "__unlimited_attempts_nfc_path_r3ubmltt65" ON "qti"."unlimited_attempts" IS 'NFC check of UnlimitedAttempts.path';

COMMENT ON CONSTRAINT "__body_content_pk_dkkt2un6nz" ON "timeback_stored"."body_content" IS 'primary key of BodyContent';

COMMENT ON CONSTRAINT "__body_content_check_body_content_pk_body_digest_cbzzrij4pf" ON "timeback_stored"."body_content" IS 'check of BodyContent for law primary key BodyContent(bodyDigest)';

COMMENT ON CONSTRAINT "__body_content_key_body_digest_octets_slots_xo2j4sdq4e" ON "timeback_stored"."body_content" IS 'key BodyContent(bodyDigest, octets, slots)';

COMMENT ON CONSTRAINT "__body_slot_pk_udzgtjjsly" ON "timeback_stored"."body_slot" IS 'primary key of BodySlot';

COMMENT ON CONSTRAINT "__body_slot_key_body_digest_place_to_6vxezeamwk" ON "timeback_stored"."body_slot" IS 'key BodySlot(bodyDigest, place, to)';

COMMENT ON CONSTRAINT "__change_revision_pk_gaqrpyuxvq" ON "timeback_stored"."change_revision" IS 'primary key of ChangeRevision';

COMMENT ON CONSTRAINT "__change_revision_nfc_identifier_topf5skaxw" ON "timeback_stored"."change_revision" IS 'NFC check of ChangeRevision.identifier';

COMMENT ON CONSTRAINT "__choice_rename_pk_psondekmmx" ON "timeback_stored"."choice_rename" IS 'primary key of ChoiceRename';

COMMENT ON CONSTRAINT "__choice_rename_key_identifier_kind_number_place_vsw2hp2qfy" ON "timeback_stored"."choice_rename" IS 'key ChoiceRename(identifier, kind, number, place)';

COMMENT ON CONSTRAINT "__choice_rename_nfc_identifier_omnoeigsrt" ON "timeback_stored"."choice_rename" IS 'NFC check of ChoiceRename.identifier';

COMMENT ON CONSTRAINT "__choice_rename_nfc_fresh_xbc6as4dol" ON "timeback_stored"."choice_rename" IS 'NFC check of ChoiceRename.fresh';

COMMENT ON CONSTRAINT "__choice_rename_nfc_old_2ncyihh6pi" ON "timeback_stored"."choice_rename" IS 'NFC check of ChoiceRename.old';

COMMENT ON CONSTRAINT "__choice_rename_nfc_response_lnchigejn4" ON "timeback_stored"."choice_rename" IS 'NFC check of ChoiceRename.response';

COMMENT ON CONSTRAINT "__content_json_pk_igyixd5cac" ON "timeback_stored"."content_json" IS 'primary key of ContentJson';

COMMENT ON CONSTRAINT "__content_json_check_content_json_pk_content_digest_3avfbb7soi" ON "timeback_stored"."content_json" IS 'check of ContentJson for law primary key ContentJson(contentDigest)';

COMMENT ON CONSTRAINT "__content_json_key_content_digest_octets_slots_rkbjzb6wqe" ON "timeback_stored"."content_json" IS 'key ContentJson(contentDigest, octets, slots)';

COMMENT ON CONSTRAINT "__content_raw_xml_pk_w4jcs3hujm" ON "timeback_stored"."content_raw_xml" IS 'primary key of ContentRawXml';

COMMENT ON CONSTRAINT "__document_change_pk_iu7gnnkdmo" ON "timeback_stored"."document_change" IS 'primary key of DocumentChange';

COMMENT ON CONSTRAINT "__document_change_key_kind_identifier_seq_l64gqlbrv6" ON "timeback_stored"."document_change" IS 'key DocumentChange(kind, identifier, seq)';

COMMENT ON CONSTRAINT "__document_change_key_kind_identifier_seq_floor_ikntzkcd2g" ON "timeback_stored"."document_change" IS 'key DocumentChange(kind, identifier, seq, floor, source)';

COMMENT ON CONSTRAINT "__document_change_nfc_identifier_6lftqpumsh" ON "timeback_stored"."document_change" IS 'NFC check of DocumentChange.identifier';

COMMENT ON CONSTRAINT "__document_key_pk_jbvi6qx53q" ON "timeback_stored"."document_key" IS 'primary key of DocumentKey';

COMMENT ON CONSTRAINT "__document_key_key_kind_name_wbrzqoyfkd" ON "timeback_stored"."document_key" IS 'key DocumentKey(kind, name)';

COMMENT ON CONSTRAINT "__document_key_key_kind_identifier_name_ea34kxx734" ON "timeback_stored"."document_key" IS 'key DocumentKey(kind, identifier, name)';

COMMENT ON CONSTRAINT "__document_key_nfc_identifier_ealpkkxx35" ON "timeback_stored"."document_key" IS 'NFC check of DocumentKey.identifier';

COMMENT ON CONSTRAINT "__document_key_nfc_identifier_folded_2lmqahhuwn" ON "timeback_stored"."document_key" IS 'NFC check of DocumentKey.identifierFolded';

COMMENT ON CONSTRAINT "__document_key_nfc_name_65crtdf2yt" ON "timeback_stored"."document_key" IS 'NFC check of DocumentKey.name';

COMMENT ON CONSTRAINT "__document_metadata_pk_e4n5xzsmzw" ON "timeback_stored"."document_metadata" IS 'primary key of DocumentMetadata';

COMMENT ON CONSTRAINT "__document_metadata_key_identifier_kind_seq_strings_oxdlatse76" ON "timeback_stored"."document_metadata" IS 'key DocumentMetadata(identifier, kind, seq, strings)';

COMMENT ON CONSTRAINT "__document_metadata_nfc_identifier_hdwubznm3v" ON "timeback_stored"."document_metadata" IS 'NFC check of DocumentMetadata.identifier';

COMMENT ON CONSTRAINT "__document_metadata_nfc_value_g3jrb277ns" ON "timeback_stored"."document_metadata" IS 'NFC check of DocumentMetadata.value';

COMMENT ON CONSTRAINT "__document_owner_pk_z7vugvv2qr" ON "timeback_stored"."document_owner" IS 'primary key of DocumentOwner';

COMMENT ON CONSTRAINT "__document_owner_nfc_identifier_7xzwuaoav2" ON "timeback_stored"."document_owner" IS 'NFC check of DocumentOwner.identifier';

COMMENT ON CONSTRAINT "__document_version_pk_7rubs2chdj" ON "timeback_stored"."document_version" IS 'primary key of DocumentVersion';

COMMENT ON CONSTRAINT "__document_version_nfc_identifier_kxzllnecel" ON "timeback_stored"."document_version" IS 'NFC check of DocumentVersion.identifier';

COMMENT ON CONSTRAINT "__feedback_pk_iwfbmuqddl" ON "timeback_stored"."feedback" IS 'primary key of Feedback';

COMMENT ON CONSTRAINT "__feedback_nfc_identifier_i7ko72gs6g" ON "timeback_stored"."feedback" IS 'NFC check of Feedback.identifier';

COMMENT ON CONSTRAINT "__feedback_nfc_lesson_id_qs7wndv5vg" ON "timeback_stored"."feedback" IS 'NFC check of Feedback.lessonId';

COMMENT ON CONSTRAINT "__feedback_nfc_user_id_hgq2jjdnes" ON "timeback_stored"."feedback" IS 'NFC check of Feedback.userId';

COMMENT ON CONSTRAINT "__feedback_question_pk_ll6yaq3xe3" ON "timeback_stored"."feedback_question" IS 'primary key of FeedbackQuestion';

COMMENT ON CONSTRAINT "__feedback_question_key_identifier_ordinal_s74sjs7l5x" ON "timeback_stored"."feedback_question" IS 'key FeedbackQuestion(identifier, ordinal)';

COMMENT ON CONSTRAINT "__feedback_question_nfc_identifier_35pbybuvnl" ON "timeback_stored"."feedback_question" IS 'NFC check of FeedbackQuestion.identifier';

COMMENT ON CONSTRAINT "__feedback_question_nfc_question_id_trdfhothb7" ON "timeback_stored"."feedback_question" IS 'NFC check of FeedbackQuestion.questionId';

COMMENT ON CONSTRAINT "__feedback_question_withdrawn_pk_7wmpvfues7" ON "timeback_stored"."feedback_question_withdrawn" IS 'primary key of FeedbackQuestionWithdrawn';

COMMENT ON CONSTRAINT "__feedback_question_withdrawn_nfc_identifier_wwp6eoyifb" ON "timeback_stored"."feedback_question_withdrawn" IS 'NFC check of FeedbackQuestionWithdrawn.identifier';

COMMENT ON CONSTRAINT "__feedback_question_withdrawn_nfc_question_id_trvpmhxnb7" ON "timeback_stored"."feedback_question_withdrawn" IS 'NFC check of FeedbackQuestionWithdrawn.questionId';

COMMENT ON CONSTRAINT "__feedback_text_pk_fuizl3stbe" ON "timeback_stored"."feedback_text" IS 'primary key of FeedbackText';

COMMENT ON CONSTRAINT "__feedback_text_check_feedback_text_pk_digest_il3ilmfuis" ON "timeback_stored"."feedback_text" IS 'check of FeedbackText for law primary key FeedbackText(digest)';

COMMENT ON CONSTRAINT "__feedback_withdrawn_pk_bnskrknfva" ON "timeback_stored"."feedback_withdrawn" IS 'primary key of FeedbackWithdrawn';

COMMENT ON CONSTRAINT "__feedback_withdrawn_nfc_identifier_r5y6wyggmd" ON "timeback_stored"."feedback_withdrawn" IS 'NFC check of FeedbackWithdrawn.identifier';

COMMENT ON CONSTRAINT "__gap_rename_pk_6hnqp2kbpk" ON "timeback_stored"."gap_rename" IS 'primary key of GapRename';

COMMENT ON CONSTRAINT "__gap_rename_nfc_identifier_t6hhcff2db" ON "timeback_stored"."gap_rename" IS 'NFC check of GapRename.identifier';

COMMENT ON CONSTRAINT "__gap_rename_nfc_copy_aodtc7qzjr" ON "timeback_stored"."gap_rename" IS 'NFC check of GapRename.copy';

COMMENT ON CONSTRAINT "__gap_rename_nfc_gap_nzi73x34xb" ON "timeback_stored"."gap_rename" IS 'NFC check of GapRename.gap';

COMMENT ON CONSTRAINT "__gap_rename_nfc_response_5sxpv35ks3" ON "timeback_stored"."gap_rename" IS 'NFC check of GapRename.response';

COMMENT ON CONSTRAINT "__json_slot_pk_cu56iznqpk" ON "timeback_stored"."json_slot" IS 'primary key of JsonSlot';

COMMENT ON CONSTRAINT "__json_slot_key_content_digest_place_to_y7mtgqg32t" ON "timeback_stored"."json_slot" IS 'key JsonSlot(contentDigest, place, to)';

COMMENT ON CONSTRAINT "__json_slot_key_content_digest_place_fill_mtr3secpec" ON "timeback_stored"."json_slot" IS 'key JsonSlot(contentDigest, place, fill)';

COMMENT ON CONSTRAINT "__json_slot_media_pk_yntfp5n6a2" ON "timeback_stored"."json_slot_media" IS 'primary key of JsonSlotMedia';

COMMENT ON CONSTRAINT "__json_slot_media_subset_fill_clybmbsnpg" ON "timeback_stored"."json_slot_media" IS 'closed id subset check of JsonSlotMedia.fill';

COMMENT ON CONSTRAINT "__media_absent_pk_mazbql7z3f" ON "timeback_stored"."media_absent" IS 'primary key of MediaAbsent';

COMMENT ON CONSTRAINT "__media_address_pk_vgv3fibqsu" ON "timeback_stored"."media_address" IS 'primary key of MediaAddress';

COMMENT ON CONSTRAINT "__media_address_check_media_address_pk_url_digest_xgfao6oawj" ON "timeback_stored"."media_address" IS 'check of MediaAddress for law primary key MediaAddress(urlDigest)';

COMMENT ON CONSTRAINT "__media_content_name_pk_3ekz3qctq2" ON "timeback_stored"."media_content_name" IS 'primary key of MediaContentName';

COMMENT ON CONSTRAINT "__media_content_name_key_content_name_url_digest_unwe26gc3q" ON "timeback_stored"."media_content_name" IS 'key MediaContentName(contentName, urlDigest)';

COMMENT ON CONSTRAINT "__media_content_name_nfc_content_name_vsk24cazrz" ON "timeback_stored"."media_content_name" IS 'NFC check of MediaContentName.contentName';

COMMENT ON CONSTRAINT "__media_file_pk_fa4bqmbqam" ON "timeback_stored"."media_file" IS 'primary key of MediaFile';

COMMENT ON CONSTRAINT "__media_url_pk_a2ezxxvcm5" ON "timeback_stored"."media_url" IS 'primary key of MediaUrl';

COMMENT ON CONSTRAINT "__metadata_facet_pk_37t7sv2g5d" ON "timeback_stored"."metadata_facet" IS 'primary key of MetadataFacet';

COMMENT ON CONSTRAINT "__metadata_facet_nfc_identifier_2wytrin22f" ON "timeback_stored"."metadata_facet" IS 'NFC check of MetadataFacet.identifier';

COMMENT ON CONSTRAINT "__metadata_facet_nfc_value_yh7mlybjmh" ON "timeback_stored"."metadata_facet" IS 'NFC check of MetadataFacet.value';

COMMENT ON CONSTRAINT "__metadata_string_pk_asauju4aeo" ON "timeback_stored"."metadata_string" IS 'primary key of MetadataString';

COMMENT ON CONSTRAINT "__metadata_string_check_metadata_string_pk_atdwb2binn" ON "timeback_stored"."metadata_string" IS 'check of MetadataString for law primary key MetadataString(identifier, kind, seq, depth, path, valueDigest)';

COMMENT ON CONSTRAINT "__metadata_string_key_identifier_kind_seq_place_bxwysod7es" ON "timeback_stored"."metadata_string" IS 'key MetadataString(identifier, kind, seq, place)';

COMMENT ON CONSTRAINT "__metadata_string_nfc_identifier_n5y4vrlwvw" ON "timeback_stored"."metadata_string" IS 'NFC check of MetadataString.identifier';

COMMENT ON CONSTRAINT "__metadata_string_nfc_path_3y7uxbyy3m" ON "timeback_stored"."metadata_string" IS 'NFC check of MetadataString.path';

COMMENT ON CONSTRAINT "__metadata_string_nfc_value_mfdzl2hklu" ON "timeback_stored"."metadata_string" IS 'NFC check of MetadataString.value';

COMMENT ON CONSTRAINT "__module_path_pk_buwzlzj4n6" ON "timeback_stored"."module_path" IS 'primary key of ModulePath';

COMMENT ON CONSTRAINT "__module_path_nfc_module_zvjj4bwrud" ON "timeback_stored"."module_path" IS 'NFC check of ModulePath.module';

COMMENT ON CONSTRAINT "__module_path_nfc_path_6d2w3jepgy" ON "timeback_stored"."module_path" IS 'NFC check of ModulePath.path';

COMMENT ON CONSTRAINT "__put_attempt_pk_dsgtnaifml" ON "timeback_stored"."put_attempt" IS 'primary key of PutAttempt';

COMMENT ON CONSTRAINT "__put_attempt_nfc_identifier_qwkdcn44fa" ON "timeback_stored"."put_attempt" IS 'NFC check of PutAttempt.identifier';

COMMENT ON CONSTRAINT "__reference_target_pk_4y26a62n73" ON "timeback_stored"."reference_target" IS 'primary key of ReferenceTarget';

COMMENT ON CONSTRAINT "__reference_target_key_package_path_start_name_kind_n3awawh5bm" ON "timeback_stored"."reference_target" IS 'key ReferenceTarget(package, path, start, name, kind, identifier)';

COMMENT ON CONSTRAINT "__reference_target_check_reference_target_in_ref_sql25xaewj" ON "timeback_stored"."reference_target" IS 'check of ReferenceTarget for law ReferenceTarget(refKind, kind) in RefKindRoot(kind, root)';

COMMENT ON CONSTRAINT "__reference_target_subset_scope_c3rokzko67" ON "timeback_stored"."reference_target" IS 'closed id subset check of ReferenceTarget.scope';

COMMENT ON CONSTRAINT "__reference_target_nfc_identifier_s452ojbqjf" ON "timeback_stored"."reference_target" IS 'NFC check of ReferenceTarget.identifier';

COMMENT ON CONSTRAINT "__reference_target_nfc_path_x2jyr7s6a7" ON "timeback_stored"."reference_target" IS 'NFC check of ReferenceTarget.path';

COMMENT ON CONSTRAINT "__repaired_revision_pk_n4cya5ul2u" ON "timeback_stored"."repaired_revision" IS 'primary key of RepairedRevision';

COMMENT ON CONSTRAINT "__repaired_revision_nfc_identifier_m6ppvvzss6" ON "timeback_stored"."repaired_revision" IS 'NFC check of RepairedRevision.identifier';

COMMENT ON CONSTRAINT "__response_rename_pk_jt775gomd7" ON "timeback_stored"."response_rename" IS 'primary key of ResponseRename';

COMMENT ON CONSTRAINT "__response_rename_key_identifier_kind_number_place_pa4r3akgai" ON "timeback_stored"."response_rename" IS 'key ResponseRename(identifier, kind, number, place)';

COMMENT ON CONSTRAINT "__response_rename_key_kind_identifier_number_old_3xgxhpxp37" ON "timeback_stored"."response_rename" IS 'key ResponseRename(kind, identifier, number, old, copy)';

COMMENT ON CONSTRAINT "__response_rename_nfc_identifier_lur7naa6pl" ON "timeback_stored"."response_rename" IS 'NFC check of ResponseRename.identifier';

COMMENT ON CONSTRAINT "__response_rename_nfc_fresh_rtmlhbt6xn" ON "timeback_stored"."response_rename" IS 'NFC check of ResponseRename.fresh';

COMMENT ON CONSTRAINT "__response_rename_nfc_old_jbmvolnnos" ON "timeback_stored"."response_rename" IS 'NFC check of ResponseRename.old';

COMMENT ON CONSTRAINT "__response_shape_pk_6rydbhzifs" ON "timeback_stored"."response_shape" IS 'primary key of ResponseShape';

COMMENT ON CONSTRAINT "__response_shape_key_kind_identifier_number_fzot3epvnt" ON "timeback_stored"."response_shape" IS 'key ResponseShape(kind, identifier, number, response, shape)';

COMMENT ON CONSTRAINT "__response_shape_nfc_identifier_ly2ynbhcrg" ON "timeback_stored"."response_shape" IS 'NFC check of ResponseShape.identifier';

COMMENT ON CONSTRAINT "__response_shape_nfc_response_lscq6ltvic" ON "timeback_stored"."response_shape" IS 'NFC check of ResponseShape.response';

COMMENT ON CONSTRAINT "__response_value_shift_pk_jg7re7ghg7" ON "timeback_stored"."response_value_shift" IS 'primary key of ResponseValueShift';

COMMENT ON CONSTRAINT "__response_value_shift_nfc_identifier_622acep66n" ON "timeback_stored"."response_value_shift" IS 'NFC check of ResponseValueShift.identifier';

COMMENT ON CONSTRAINT "__response_value_shift_nfc_response_flfs7dudqb" ON "timeback_stored"."response_value_shift" IS 'NFC check of ResponseValueShift.response';

COMMENT ON CONSTRAINT "__revision_floor_pk_zgacb7glwb" ON "timeback_stored"."revision_floor" IS 'primary key of RevisionFloor';

COMMENT ON CONSTRAINT "__revision_floor_key_ordinal_5aeas3xtjt" ON "timeback_stored"."revision_floor" IS 'key RevisionFloor(ordinal)';

COMMENT ON CONSTRAINT "__revision_floor_key_feedback_ordinal_7pbfwacnyk" ON "timeback_stored"."revision_floor" IS 'key RevisionFloor(feedbackOrdinal)';

COMMENT ON CONSTRAINT "__revision_floor_key_source_floor_qczudiz54b" ON "timeback_stored"."revision_floor" IS 'key RevisionFloor(source, floor)';

COMMENT ON CONSTRAINT "__source_bytes_pk_fsmchb7qkt" ON "timeback_stored"."source_bytes" IS 'primary key of SourceBytes';

COMMENT ON CONSTRAINT "__source_bytes_check_source_bytes_pk_source_su2x44y7ek" ON "timeback_stored"."source_bytes" IS 'check of SourceBytes for law primary key SourceBytes(source)';

COMMENT ON CONSTRAINT "__source_bytes_key_source_octets_slots_4ziwfuirzd" ON "timeback_stored"."source_bytes" IS 'key SourceBytes(source, octets, slots)';

COMMENT ON CONSTRAINT "__source_slot_pk_lot4gts5z4" ON "timeback_stored"."source_slot" IS 'primary key of SourceSlot';

COMMENT ON CONSTRAINT "__source_slot_key_source_place_to_btaqaanejd" ON "timeback_stored"."source_slot" IS 'key SourceSlot(source, place, to)';

COMMENT ON CONSTRAINT "__structure_attribute_pk_xr5dhv3zlp" ON "timeback_stored"."structure_attribute" IS 'primary key of StructureAttribute';

COMMENT ON CONSTRAINT "__structure_attribute_subset_scope_kind_q77iteygyk" ON "timeback_stored"."structure_attribute" IS 'closed id subset check of StructureAttribute.scopeKind';

COMMENT ON CONSTRAINT "__structure_attribute_nfc_path_t27h7yh7l4" ON "timeback_stored"."structure_attribute" IS 'NFC check of StructureAttribute.path';

COMMENT ON CONSTRAINT "__structure_item_ref_pk_fjnwmtmsnr" ON "timeback_stored"."structure_item_ref" IS 'primary key of StructureItemRef';

COMMENT ON CONSTRAINT "__structure_item_ref_key_package_path_part_section_zueazgrqzj" ON "timeback_stored"."structure_item_ref" IS 'key StructureItemRef(package, path, part, section, place)';

COMMENT ON CONSTRAINT "__structure_item_ref_subset_kind_getbtqwb6z" ON "timeback_stored"."structure_item_ref" IS 'closed id subset check of StructureItemRef.kind';

COMMENT ON CONSTRAINT "__structure_item_ref_subset_scope_kind_mfk5tz6uud" ON "timeback_stored"."structure_item_ref" IS 'closed id subset check of StructureItemRef.scopeKind';

COMMENT ON CONSTRAINT "__structure_item_ref_nfc_identifier_dejek4kh7n" ON "timeback_stored"."structure_item_ref" IS 'NFC check of StructureItemRef.identifier';

COMMENT ON CONSTRAINT "__structure_item_ref_nfc_path_jcd3c7lwor" ON "timeback_stored"."structure_item_ref" IS 'NFC check of StructureItemRef.path';

COMMENT ON CONSTRAINT "__structure_nested_ref_pk_6rwqhovvjy" ON "timeback_stored"."structure_nested_ref" IS 'primary key of StructureNestedRef';

COMMENT ON CONSTRAINT "__structure_nested_ref_nfc_path_d2k3lit227" ON "timeback_stored"."structure_nested_ref" IS 'NFC check of StructureNestedRef.path';

COMMENT ON CONSTRAINT "__structure_outcome_pk_ccydv6x7rb" ON "timeback_stored"."structure_outcome" IS 'primary key of StructureOutcome';

COMMENT ON CONSTRAINT "__structure_outcome_nfc_path_frgwvw25zo" ON "timeback_stored"."structure_outcome" IS 'NFC check of StructureOutcome.path';

COMMENT ON CONSTRAINT "__structure_part_pk_7vuwws6ejl" ON "timeback_stored"."structure_part" IS 'primary key of StructurePart';

COMMENT ON CONSTRAINT "__structure_part_key_package_path_start_eqkhtwedno" ON "timeback_stored"."structure_part" IS 'key StructurePart(package, path, start)';

COMMENT ON CONSTRAINT "__structure_part_key_package_path_part_start_gfeoadvcvi" ON "timeback_stored"."structure_part" IS 'key StructurePart(package, path, part, start)';

COMMENT ON CONSTRAINT "__structure_part_subset_scope_kind_jbayu37gnq" ON "timeback_stored"."structure_part" IS 'closed id subset check of StructurePart.scopeKind';

COMMENT ON CONSTRAINT "__structure_part_nfc_path_gnmabyqkiv" ON "timeback_stored"."structure_part" IS 'NFC check of StructurePart.path';

COMMENT ON CONSTRAINT "__structure_rule_pk_2ojigcqglu" ON "timeback_stored"."structure_rule" IS 'primary key of StructureRule';

COMMENT ON CONSTRAINT "__structure_rule_subset_owner_kind_d6r34k2ylb" ON "timeback_stored"."structure_rule" IS 'closed id subset check of StructureRule.ownerKind';

COMMENT ON CONSTRAINT "__structure_rule_nfc_path_wsdykxhnxu" ON "timeback_stored"."structure_rule" IS 'NFC check of StructureRule.path';

COMMENT ON CONSTRAINT "__structure_section_pk_7sjgn3qnhr" ON "timeback_stored"."structure_section" IS 'primary key of StructureSection';

COMMENT ON CONSTRAINT "__structure_section_key_package_path_start_yjf26fzg4r" ON "timeback_stored"."structure_section" IS 'key StructureSection(package, path, start)';

COMMENT ON CONSTRAINT "__structure_section_subset_scope_kind_mt5swehbpz" ON "timeback_stored"."structure_section" IS 'closed id subset check of StructureSection.scopeKind';

COMMENT ON CONSTRAINT "__structure_section_nfc_path_a2tgtl5wlt" ON "timeback_stored"."structure_section" IS 'NFC check of StructureSection.path';

COMMENT ON CONSTRAINT "__test_structure_pk_r7dppjkwbz" ON "timeback_stored"."test_structure" IS 'primary key of TestStructure';

COMMENT ON CONSTRAINT "__test_structure_subset_root_t4gz4c4utw" ON "timeback_stored"."test_structure" IS 'closed id subset check of TestStructure.root';

COMMENT ON CONSTRAINT "__test_structure_nfc_path_ixysc35j3z" ON "timeback_stored"."test_structure" IS 'NFC check of TestStructure.path';

COMMENT ON CONSTRAINT "__test_tool_pk_i676jd6jya" ON "timeback_stored"."test_tool" IS 'primary key of TestTool';

COMMENT ON CONSTRAINT "__test_tool_key_identifier_kind_seq_place_g2omn64bhy" ON "timeback_stored"."test_tool" IS 'key TestTool(identifier, kind, seq, place)';

COMMENT ON CONSTRAINT "__test_tool_nfc_identifier_oz6fpnstzq" ON "timeback_stored"."test_tool" IS 'NFC check of TestTool.identifier';

COMMENT ON CONSTRAINT "__test_tool_nfc_tool_rhfbgqf5g2" ON "timeback_stored"."test_tool" IS 'NFC check of TestTool.tool';

COMMENT ON CONSTRAINT "__test_tools_pk_wc6y7766u7" ON "timeback_stored"."test_tools" IS 'primary key of TestTools';

COMMENT ON CONSTRAINT "__test_tools_key_identifier_kind_seq_tools_orf7ihe45s" ON "timeback_stored"."test_tools" IS 'key TestTools(identifier, kind, seq, tools)';

COMMENT ON CONSTRAINT "__test_tools_nfc_identifier_rl4fqml7n5" ON "timeback_stored"."test_tools" IS 'NFC check of TestTools.identifier';

COMMENT ON CONSTRAINT "__title_bytes_pk_5giu5pqprl" ON "timeback_stored"."title_bytes" IS 'primary key of TitleBytes';

COMMENT ON CONSTRAINT "__title_bytes_check_title_bytes_pk_title_digest_tkxltqnc7x" ON "timeback_stored"."title_bytes" IS 'check of TitleBytes for law primary key TitleBytes(titleDigest)';

COMMENT ON CONSTRAINT "__version_document_pk_4uybhwznhe" ON "timeback_stored"."version_document" IS 'primary key of VersionDocument';

COMMENT ON CONSTRAINT "__version_document_key_identifier_kind_number_kjzeg7bnmx" ON "timeback_stored"."version_document" IS 'key VersionDocument(identifier, kind, number, renamedResponses)';

COMMENT ON CONSTRAINT "__version_document_key_identifier_kind_number_jlaax5j2uv" ON "timeback_stored"."version_document" IS 'key VersionDocument(identifier, kind, number, repairs)';

COMMENT ON CONSTRAINT "__version_document_key_identifier_kind_number_vx6nmwyq7p" ON "timeback_stored"."version_document" IS 'key VersionDocument(identifier, kind, number, renames)';

COMMENT ON CONSTRAINT "__version_document_nfc_identifier_hcp3o2wl5d" ON "timeback_stored"."version_document" IS 'NFC check of VersionDocument.identifier';

COMMENT ON CONSTRAINT "__version_document_nfc_name_ihdhapff5m" ON "timeback_stored"."version_document" IS 'NFC check of VersionDocument.name';

COMMENT ON CONSTRAINT "__version_document_nfc_path_h7ps365vh7" ON "timeback_stored"."version_document" IS 'NFC check of VersionDocument.path';

COMMENT ON CONSTRAINT "__version_document_nfc_source_identifier_poivnofssp" ON "timeback_stored"."version_document" IS 'NFC check of VersionDocument.sourceIdentifier';

COMMENT ON CONSTRAINT "__version_interaction_pk_srlbksqf5p" ON "timeback_stored"."version_interaction" IS 'primary key of VersionInteraction';

COMMENT ON CONSTRAINT "__version_interaction_subset_kind_ica7cshcbk" ON "timeback_stored"."version_interaction" IS 'closed id subset check of VersionInteraction.kind';

COMMENT ON CONSTRAINT "__version_interaction_nfc_identifier_7j65mqvr3s" ON "timeback_stored"."version_interaction" IS 'NFC check of VersionInteraction.identifier';

COMMENT ON CONSTRAINT "__version_item_count_pk_dz76zkrsmt" ON "timeback_stored"."version_item_count" IS 'primary key of VersionItemCount';

COMMENT ON CONSTRAINT "__version_item_count_nfc_identifier_ox4a4glbav" ON "timeback_stored"."version_item_count" IS 'NFC check of VersionItemCount.identifier';

COMMENT ON CONSTRAINT "__version_item_type_pk_p7tzlureio" ON "timeback_stored"."version_item_type" IS 'primary key of VersionItemType';

COMMENT ON CONSTRAINT "__version_item_type_nfc_identifier_jxw555iqie" ON "timeback_stored"."version_item_type" IS 'NFC check of VersionItemType.identifier';

COMMENT ON CONSTRAINT "__version_item_type_nfc_item_type_nuwli66fq3" ON "timeback_stored"."version_item_type" IS 'NFC check of VersionItemType.itemType';

COMMENT ON CONSTRAINT "__version_json_pk_xqhifqhq4l" ON "timeback_stored"."version_json" IS 'primary key of VersionJson';

COMMENT ON CONSTRAINT "__version_json_nfc_identifier_zw5ljhy5rf" ON "timeback_stored"."version_json" IS 'NFC check of VersionJson.identifier';

COMMENT ON CONSTRAINT "__version_listing_pk_oqq6alwcxf" ON "timeback_stored"."version_listing" IS 'primary key of VersionListing';

COMMENT ON CONSTRAINT "__version_listing_nfc_identifier_4f2zgblnj5" ON "timeback_stored"."version_listing" IS 'NFC check of VersionListing.identifier';

COMMENT ON CONSTRAINT "__version_listing_nfc_title_folded_hsookzwooj" ON "timeback_stored"."version_listing" IS 'NFC check of VersionListing.titleFolded';

COMMENT ON CONSTRAINT "__version_prompt_pk_zjrcfookrm" ON "timeback_stored"."version_prompt" IS 'primary key of VersionPrompt';

COMMENT ON CONSTRAINT "__version_prompt_nfc_identifier_b6n7zxgvmy" ON "timeback_stored"."version_prompt" IS 'NFC check of VersionPrompt.identifier';

COMMENT ON CONSTRAINT "__version_prompt_nfc_prompt_folded_447lsjgtzr" ON "timeback_stored"."version_prompt" IS 'NFC check of VersionPrompt.promptFolded';

COMMENT ON CONSTRAINT "__version_repair_pk_kw4lz7t7jy" ON "timeback_stored"."version_repair" IS 'primary key of VersionRepair';

COMMENT ON CONSTRAINT "__version_repair_key_identifier_kind_number_place_jjqgk2z4oj" ON "timeback_stored"."version_repair" IS 'key VersionRepair(identifier, kind, number, place)';

COMMENT ON CONSTRAINT "__version_repair_nfc_identifier_uypkcxkvqz" ON "timeback_stored"."version_repair" IS 'NFC check of VersionRepair.identifier';

COMMENT ON CONSTRAINT "__version_sent_pk_4b2pkn2abf" ON "timeback_stored"."version_sent" IS 'primary key of VersionSent';

COMMENT ON CONSTRAINT "__version_sent_nfc_identifier_lrs6qn5mk5" ON "timeback_stored"."version_sent" IS 'NFC check of VersionSent.identifier';

COMMENT ON CONSTRAINT "__version_test_mode_pk_srkqnagii4" ON "timeback_stored"."version_test_mode" IS 'primary key of VersionTestMode';

COMMENT ON CONSTRAINT "__version_test_mode_nfc_identifier_pjiiatcnuv" ON "timeback_stored"."version_test_mode" IS 'NFC check of VersionTestMode.identifier';

COMMENT ON CONSTRAINT "__version_test_mode_nfc_value_spnqwjk3gf" ON "timeback_stored"."version_test_mode" IS 'NFC check of VersionTestMode.value';

COMMENT ON COLUMN "qti"."custom_operator_operand"."__package_mfjfdqwktg" IS 'package where Logic.gt(rank, 1n)';

COMMENT ON COLUMN "qti"."custom_operator_operand"."__pred_rank_4vfdvfjxwp" IS 'pred(rank)';

COMMENT ON COLUMN "qti"."test_member"."__pred_k_og7hj4mata" IS 'pred(k)';

COMMENT ON COLUMN "qti"."test_part"."__pred_ordinal_e545zctcav" IS 'pred(ordinal)';

COMMENT ON COLUMN "qti"."test_root"."__pred_parts_32uebfen7t" IS 'pred(parts)';

COMMENT ON COLUMN "timeback_stored"."body_content"."__pred_slots_hbejr7dmuf" IS 'pred(slots)';

COMMENT ON COLUMN "timeback_stored"."body_slot"."__pred_place_py3ks2odc7" IS 'pred(place)';

COMMENT ON COLUMN "timeback_stored"."choice_rename"."__identifier_ikhoxo7ckw" IS 'identifier where forward';

COMMENT ON COLUMN "timeback_stored"."choice_rename"."__pred_place_py3ks2odc7" IS 'pred(place)';

COMMENT ON COLUMN "timeback_stored"."content_json"."__pred_slots_hbejr7dmuf" IS 'pred(slots)';

COMMENT ON COLUMN "timeback_stored"."document_change"."__floor_7r5lu6i4m5" IS 'floor where Logic.eq(source, "store")';

COMMENT ON COLUMN "timeback_stored"."document_change"."__pred_seq_jrs27cqvku" IS 'pred(seq)';

COMMENT ON COLUMN "timeback_stored"."document_key"."__ordinal_floor_vnjq4spbw7" IS 'ordinalFloor where Logic.gt(ordinalFloor, 0n)';

COMMENT ON COLUMN "timeback_stored"."document_metadata"."__pred_strings_joaa4tqfod" IS 'pred(strings)';

COMMENT ON COLUMN "timeback_stored"."document_version"."__pred_number_paviinjjsj" IS 'pred(number)';

COMMENT ON COLUMN "timeback_stored"."feedback"."__identifier_qholk55yzy" IS 'identifier where hasQuestion';

COMMENT ON COLUMN "timeback_stored"."feedback"."__ordinal_floor_vnjq4spbw7" IS 'ordinalFloor where Logic.gt(ordinalFloor, 0n)';

COMMENT ON COLUMN "timeback_stored"."gap_rename"."__pred_place_py3ks2odc7" IS 'pred(place)';

COMMENT ON COLUMN "timeback_stored"."json_slot"."__pred_place_py3ks2odc7" IS 'pred(place)';

COMMENT ON COLUMN "timeback_stored"."metadata_string"."__pred_place_py3ks2odc7" IS 'pred(place)';

COMMENT ON COLUMN "timeback_stored"."response_rename"."__pred_place_py3ks2odc7" IS 'pred(place)';

COMMENT ON COLUMN "timeback_stored"."source_bytes"."__pred_slots_hbejr7dmuf" IS 'pred(slots)';

COMMENT ON COLUMN "timeback_stored"."source_slot"."__pred_place_py3ks2odc7" IS 'pred(place)';

COMMENT ON COLUMN "timeback_stored"."structure_item_ref"."__pred_place_py3ks2odc7" IS 'pred(place)';

COMMENT ON COLUMN "timeback_stored"."structure_outcome"."__pred_place_py3ks2odc7" IS 'pred(place)';

COMMENT ON COLUMN "timeback_stored"."structure_part"."__pred_part_5fw34pxdxz" IS 'pred(part)';

COMMENT ON COLUMN "timeback_stored"."structure_rule"."__pred_place_py3ks2odc7" IS 'pred(place)';

COMMENT ON COLUMN "timeback_stored"."structure_section"."__pred_ordinal_e545zctcav" IS 'pred(ordinal)';

COMMENT ON COLUMN "timeback_stored"."test_tool"."__pred_place_py3ks2odc7" IS 'pred(place)';

COMMENT ON COLUMN "timeback_stored"."test_tools"."__pred_tools_c2n5zr3pzc" IS 'pred(tools)';

COMMENT ON COLUMN "timeback_stored"."version_document"."__package_z7bupjeco2" IS 'package where Logic.eq(kind, "test")';

COMMENT ON COLUMN "timeback_stored"."version_document"."__pred_renamed_responses_wwjdyzixsa" IS 'pred(renamedResponses)';

COMMENT ON COLUMN "timeback_stored"."version_document"."__pred_renames_bzecpjujl3" IS 'pred(renames)';

COMMENT ON COLUMN "timeback_stored"."version_document"."__pred_repairs_sr6vxc25vs" IS 'pred(repairs)';

COMMENT ON COLUMN "timeback_stored"."version_repair"."__pred_place_py3ks2odc7" IS 'pred(place)';

COMMENT ON CONSTRAINT "__feedback_key_identifier_ordinal_type_5or46l5crk" ON "timeback_stored"."feedback" IS 'key Feedback(identifier where hasQuestion, ordinal, type)';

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

COMMENT ON CONSTRAINT "__test_member_fk_package_path_pred_k_hfvqu6dshr" ON "qti"."test_member" IS 'foreign key TestMember(package, path, pred(k)) to TestMember(package, path, k)';

COMMENT ON CONSTRAINT "__test_part_fk_package_path_part_scope_kind_start_e3yynpzc43" ON "qti"."test_part" IS 'foreign key TestPart(package, path, part, scopeKind, start) to TestIdentifier(package, path, identifier, scopeKind, start)';

COMMENT ON CONSTRAINT "__test_part_fk_package_path_parts_fci75zuzeq" ON "qti"."test_part" IS 'foreign key TestPart(package, path, parts) to TestRoot(package, path, parts)';

COMMENT ON CONSTRAINT "__test_part_fk_package_path_start_scope_kind_yosmtsogx4" ON "qti"."test_part" IS 'foreign key TestPart(package, path, start, scopeKind) to Scope(package, path, start, scopeKind)';

COMMENT ON CONSTRAINT "__test_part_fk_package_path_pred_ordinal_4gxbf2ukgd" ON "qti"."test_part" IS 'foreign key TestPart(package, path, pred(ordinal)) to TestPart(package, path, ordinal)';

COMMENT ON CONSTRAINT "__test_part_title_fk_package_path_start_oay54eyqlg" ON "qti"."test_part_title" IS 'foreign key TestPartTitle(package, path, start) to TestPart(package, path, start)';

COMMENT ON CONSTRAINT "__test_root_fk_package_path_test_root_hl35lzar7h" ON "qti"."test_root" IS 'foreign key TestRoot(package, path, test, root) to Document(package, path, identifier, root)';

COMMENT ON CONSTRAINT "__test_root_fk_package_path_pred_parts_lo7qri3itv" ON "qti"."test_root" IS 'foreign key TestRoot(package, path, pred(parts)) to TestPart(package, path, ordinal)';

COMMENT ON CONSTRAINT "__typed_declaration_name_fk_package_path_start_uqqdbhbjbn" ON "qti"."typed_declaration_name" IS 'foreign key TypedDeclarationName(package, path, start, identifier, declarationKind, cardinality) to DeclarationName(package, path, start, identifier, declarationKind, cardinality)';

COMMENT ON CONSTRAINT "__uncounting_end_attempt_fk_package_path_start_kind_7opmnzn4zb" ON "qti"."uncounting_end_attempt" IS 'foreign key UncountingEndAttempt(package, path, start, kind) to Interaction(package, path, start, kind)';

COMMENT ON CONSTRAINT "__undeliverable_test_fk_package_path_mfoa63pqjc" ON "qti"."undeliverable_test" IS 'foreign key UndeliverableTest(package, path) to TestRoot(package, path)';

COMMENT ON CONSTRAINT "__unlimited_attempts_fk_package_path_scope_ug4lthacnd" ON "qti"."unlimited_attempts" IS 'foreign key UnlimitedAttempts(package, path, scope) to Scope(package, path, start)';

COMMENT ON CONSTRAINT "__body_content_fk_body_digest_pred_slots_atct4gs5bb" ON "timeback_stored"."body_content" IS 'foreign key BodyContent(bodyDigest, pred(slots)) to BodySlot(bodyDigest, place)';

COMMENT ON CONSTRAINT "__body_slot_fk_body_digest_octets_slots_nycqtkyig7" ON "timeback_stored"."body_slot" IS 'foreign key BodySlot(bodyDigest, octets, slots) to BodyContent(bodyDigest, octets, slots)';

COMMENT ON CONSTRAINT "__body_slot_fk_body_digest_pred_place_after_bdghkevwyq" ON "timeback_stored"."body_slot" IS 'foreign key BodySlot(bodyDigest, pred(place), after) to BodySlot(bodyDigest, place, to)';

COMMENT ON CONSTRAINT "__change_revision_fk_kind_identifier_seq_floor_phjqecd5eh" ON "timeback_stored"."change_revision" IS 'foreign key ChangeRevision(kind, identifier, seq, floor, source) to DocumentChange(kind, identifier, seq, floor, source)';

COMMENT ON CONSTRAINT "__choice_rename_fk_identifier_kind_number_renames_6befqmfn3f" ON "timeback_stored"."choice_rename" IS 'foreign key ChoiceRename(identifier, kind, number, renames) to VersionDocument(identifier, kind, number, renames)';

COMMENT ON CONSTRAINT "__choice_rename_fk_identifier_kind_number_pred_ktkx27ieus" ON "timeback_stored"."choice_rename" IS 'foreign key ChoiceRename(identifier, kind, number, pred(place)) to ChoiceRename(identifier, kind, number, place)';

COMMENT ON CONSTRAINT "__choice_rename_fk_kind_identifier_number_response_p3vyypr7zb" ON "timeback_stored"."choice_rename" IS 'foreign key ChoiceRename(kind, identifier, number, response, shape) to ResponseShape(kind, identifier, number, response, shape)';

COMMENT ON CONSTRAINT "__content_json_fk_content_digest_pred_slots_eo5ybwjfnw" ON "timeback_stored"."content_json" IS 'foreign key ContentJson(contentDigest, pred(slots)) to JsonSlot(contentDigest, place)';

COMMENT ON CONSTRAINT "__document_change_fk_kind_identifier_b3d5gap3mx" ON "timeback_stored"."document_change" IS 'foreign key DocumentChange(kind, identifier) to DocumentKey(kind, identifier)';

COMMENT ON CONSTRAINT "__document_change_fk_kind_identifier_version_42oauvyfj4" ON "timeback_stored"."document_change" IS 'foreign key DocumentChange(kind, identifier, version) to VersionDocument(kind, identifier, number)';

COMMENT ON CONSTRAINT "__document_change_fk_kind_identifier_pred_seq_psp6wpipj2" ON "timeback_stored"."document_change" IS 'foreign key DocumentChange(kind, identifier, pred(seq)) to DocumentChange(kind, identifier, seq)';

COMMENT ON CONSTRAINT "__document_change_fk_source_floor_55odnkko23" ON "timeback_stored"."document_change" IS 'foreign key DocumentChange(source, floor where Logic.eq(source, "store")) to RevisionFloor(source, floor)';

COMMENT ON CONSTRAINT "__document_key_fk_ordinal_floor_loq7yk3olo" ON "timeback_stored"."document_key" IS 'foreign key DocumentKey(ordinalFloor where Logic.gt(ordinalFloor, 0n)) to RevisionFloor(ordinal)';

COMMENT ON CONSTRAINT "__document_metadata_fk_identifier_kind_seq_pred_46dy3mi2kc" ON "timeback_stored"."document_metadata" IS 'foreign key DocumentMetadata(identifier, kind, seq, pred(strings)) to MetadataString(identifier, kind, seq, place)';

COMMENT ON CONSTRAINT "__document_version_fk_kind_identifier_swzgqbjztu" ON "timeback_stored"."document_version" IS 'foreign key DocumentVersion(kind, identifier) to DocumentKey(kind, identifier)';

COMMENT ON CONSTRAINT "__document_version_fk_kind_identifier_seq_hbzelt6w7r" ON "timeback_stored"."document_version" IS 'foreign key DocumentVersion(kind, identifier, seq) to DocumentChange(kind, identifier, seq)';

COMMENT ON CONSTRAINT "__document_version_fk_kind_identifier_pred_number_ls73sbk7es" ON "timeback_stored"."document_version" IS 'foreign key DocumentVersion(kind, identifier, pred(number)) to DocumentVersion(kind, identifier, number)';

COMMENT ON CONSTRAINT "__feedback_fk_text_digest_2dzex7p5mz" ON "timeback_stored"."feedback" IS 'foreign key Feedback(textDigest) to FeedbackText(digest)';

COMMENT ON CONSTRAINT "__feedback_fk_identifier_ordinal_j7vhfini5c" ON "timeback_stored"."feedback" IS 'foreign key Feedback(identifier where hasQuestion, ordinal) to FeedbackQuestion(identifier, ordinal)';

COMMENT ON CONSTRAINT "__feedback_fk_ordinal_floor_6mbipp6sje" ON "timeback_stored"."feedback" IS 'foreign key Feedback(ordinalFloor where Logic.gt(ordinalFloor, 0n)) to RevisionFloor(feedbackOrdinal)';

COMMENT ON CONSTRAINT "__feedback_question_fk_identifier_ordinal_type_hwiks35zdi" ON "timeback_stored"."feedback_question" IS 'foreign key FeedbackQuestion(identifier, ordinal, type) to Feedback(identifier where hasQuestion, ordinal, type)';

COMMENT ON CONSTRAINT "__feedback_question_withdrawn_fk_identifier_ordinal_shbnzcfgaa" ON "timeback_stored"."feedback_question_withdrawn" IS 'foreign key FeedbackQuestionWithdrawn(identifier, ordinal) to FeedbackWithdrawn(identifier, ordinal)';

COMMENT ON CONSTRAINT "__feedback_question_withdrawn_fk_question_id_gxrtwcthbp" ON "timeback_stored"."feedback_question_withdrawn" IS 'foreign key FeedbackQuestionWithdrawn(questionId, identifier, ordinal) to FeedbackQuestion(questionId, identifier, ordinal)';

COMMENT ON CONSTRAINT "__feedback_withdrawn_fk_identifier_ordinal_eefx2hicqe" ON "timeback_stored"."feedback_withdrawn" IS 'foreign key FeedbackWithdrawn(identifier, ordinal) to Feedback(identifier, ordinal)';

COMMENT ON CONSTRAINT "__gap_rename_fk_kind_identifier_number_response_gap_d3s6wxbwxd" ON "timeback_stored"."gap_rename" IS 'foreign key GapRename(kind, identifier, number, response, gap, pred(place)) to GapRename(kind, identifier, number, response, gap, place)';

COMMENT ON CONSTRAINT "__json_slot_fk_content_digest_octets_slots_d76x7k4cot" ON "timeback_stored"."json_slot" IS 'foreign key JsonSlot(contentDigest, octets, slots) to ContentJson(contentDigest, octets, slots)';

COMMENT ON CONSTRAINT "__json_slot_fk_content_digest_pred_place_after_4dk6v3obnc" ON "timeback_stored"."json_slot" IS 'foreign key JsonSlot(contentDigest, pred(place), after) to JsonSlot(contentDigest, place, to)';

COMMENT ON CONSTRAINT "__json_slot_media_fk_content_digest_place_fill_4mtnqxqnx5" ON "timeback_stored"."json_slot_media" IS 'foreign key JsonSlotMedia(contentDigest, place, fill) to JsonSlot(contentDigest, place, fill)';

COMMENT ON CONSTRAINT "__media_content_name_fk_url_digest_66sija5nag" ON "timeback_stored"."media_content_name" IS 'foreign key MediaContentName(urlDigest) to MediaAddress(urlDigest)';

COMMENT ON CONSTRAINT "__metadata_string_fk_identifier_kind_seq_strings_exkpmkidwd" ON "timeback_stored"."metadata_string" IS 'foreign key MetadataString(identifier, kind, seq, strings) to DocumentMetadata(identifier, kind, seq, strings)';

COMMENT ON CONSTRAINT "__metadata_string_fk_identifier_kind_seq_pred_place_ykr35ocxzv" ON "timeback_stored"."metadata_string" IS 'foreign key MetadataString(identifier, kind, seq, pred(place)) to MetadataString(identifier, kind, seq, place)';

COMMENT ON CONSTRAINT "__module_path_fk_config_digest_c3la4tbwuv" ON "timeback_stored"."module_path" IS 'foreign key ModulePath(configDigest) to MediaFile(mediaDigest)';

COMMENT ON CONSTRAINT "__reference_target_fk_package_v4d3hyfw3d" ON "timeback_stored"."reference_target" IS 'foreign key ReferenceTarget(package) to Package(package)';

COMMENT ON CONSTRAINT "__reference_target_fk_package_path_start_name_ref_apwtx3c6tz" ON "timeback_stored"."reference_target" IS 'foreign key ReferenceTarget(package, path, start, name, refKind, scope) to DocumentReference(package, path, start, name, kind, scope)';

COMMENT ON CONSTRAINT "__repaired_revision_fk_kind_identifier_seq_6i7ara4met" ON "timeback_stored"."repaired_revision" IS 'foreign key RepairedRevision(kind, identifier, seq) to ChangeRevision(kind, identifier, seq)';

COMMENT ON CONSTRAINT "__response_rename_fk_identifier_kind_number_renamed_7gpa33uzbk" ON "timeback_stored"."response_rename" IS 'foreign key ResponseRename(identifier, kind, number, renamedResponses) to VersionDocument(identifier, kind, number, renamedResponses)';

COMMENT ON CONSTRAINT "__response_rename_fk_identifier_kind_number_pred_67vur4gqw3" ON "timeback_stored"."response_rename" IS 'foreign key ResponseRename(identifier, kind, number, pred(place)) to ResponseRename(identifier, kind, number, place)';

COMMENT ON CONSTRAINT "__source_bytes_fk_source_pred_slots_hmo46ezt4i" ON "timeback_stored"."source_bytes" IS 'foreign key SourceBytes(source, pred(slots)) to SourceSlot(source, place)';

COMMENT ON CONSTRAINT "__source_slot_fk_source_octets_slots_6yhiyp7h6e" ON "timeback_stored"."source_slot" IS 'foreign key SourceSlot(source, octets, slots) to SourceBytes(source, octets, slots)';

COMMENT ON CONSTRAINT "__source_slot_fk_source_pred_place_after_74zfbwsboa" ON "timeback_stored"."source_slot" IS 'foreign key SourceSlot(source, pred(place), after) to SourceSlot(source, place, to)';

COMMENT ON CONSTRAINT "__structure_item_ref_fk_package_path_part_section_7bpjq2fk2y" ON "timeback_stored"."structure_item_ref" IS 'foreign key StructureItemRef(package, path, part, section) to StructureSection(package, path, part, ordinal)';

COMMENT ON CONSTRAINT "__structure_item_ref_fk_package_path_part_section_vzoxedit24" ON "timeback_stored"."structure_item_ref" IS 'foreign key StructureItemRef(package, path, part, section, pred(place)) to StructureItemRef(package, path, part, section, place)';

COMMENT ON CONSTRAINT "__structure_item_ref_fk_package_path_start_name_rtvmikde7a" ON "timeback_stored"."structure_item_ref" IS 'foreign key StructureItemRef(package, path, start, name, kind, identifier) to ReferenceTarget(package, path, start, name, kind, identifier)';

COMMENT ON CONSTRAINT "__structure_item_ref_fk_package_path_start_scope_65jdq2firx" ON "timeback_stored"."structure_item_ref" IS 'foreign key StructureItemRef(package, path, start, scopeKind) to Scope(package, path, start, scopeKind)';

COMMENT ON CONSTRAINT "__structure_nested_ref_fk_package_path_start_57a3ecrsln" ON "timeback_stored"."structure_nested_ref" IS 'foreign key StructureNestedRef(package, path, start) to StructureItemRef(package, path, start)';

COMMENT ON CONSTRAINT "__structure_outcome_fk_package_path_pd5k2g7r44" ON "timeback_stored"."structure_outcome" IS 'foreign key StructureOutcome(package, path) to TestStructure(package, path)';

COMMENT ON CONSTRAINT "__structure_outcome_fk_package_path_pred_place_cd3f445hpb" ON "timeback_stored"."structure_outcome" IS 'foreign key StructureOutcome(package, path, pred(place)) to StructureOutcome(package, path, place)';

COMMENT ON CONSTRAINT "__structure_part_fk_package_path_zcvqbwuovp" ON "timeback_stored"."structure_part" IS 'foreign key StructurePart(package, path) to TestStructure(package, path)';

COMMENT ON CONSTRAINT "__structure_part_fk_package_path_start_part_maeuuwoofl" ON "timeback_stored"."structure_part" IS 'foreign key StructurePart(package, path, start, part) to TestPart(package, path, start, ordinal)';

COMMENT ON CONSTRAINT "__structure_part_fk_package_path_start_scope_kind_qzza3u7f6s" ON "timeback_stored"."structure_part" IS 'foreign key StructurePart(package, path, start, scopeKind) to Scope(package, path, start, scopeKind)';

COMMENT ON CONSTRAINT "__structure_part_fk_package_path_pred_part_owjmkfi6bx" ON "timeback_stored"."structure_part" IS 'foreign key StructurePart(package, path, pred(part)) to StructurePart(package, path, part)';

COMMENT ON CONSTRAINT "__structure_rule_fk_package_path_owner_rule_pred_yfjlm7nxnr" ON "timeback_stored"."structure_rule" IS 'foreign key StructureRule(package, path, owner, rule, pred(place)) to StructureRule(package, path, owner, rule, place)';

COMMENT ON CONSTRAINT "__structure_section_fk_package_path_part_part_start_rvu6c57lss" ON "timeback_stored"."structure_section" IS 'foreign key StructureSection(package, path, part, partStart) to StructurePart(package, path, part, start)';

COMMENT ON CONSTRAINT "__structure_section_fk_package_path_part_pred_5bfjooinzs" ON "timeback_stored"."structure_section" IS 'foreign key StructureSection(package, path, part, pred(ordinal)) to StructureSection(package, path, part, ordinal)';

COMMENT ON CONSTRAINT "__structure_section_fk_package_path_start_part_digqujpifo" ON "timeback_stored"."structure_section" IS 'foreign key StructureSection(package, path, start, partStart, ordinal) to Section(package, path, start, part, ordinal)';

COMMENT ON CONSTRAINT "__structure_section_fk_package_path_start_scope_ovyu2l774k" ON "timeback_stored"."structure_section" IS 'foreign key StructureSection(package, path, start, scopeKind) to Scope(package, path, start, scopeKind)';

COMMENT ON CONSTRAINT "__test_structure_fk_package_path_root_qitolhx4ga" ON "timeback_stored"."test_structure" IS 'foreign key TestStructure(package, path, root) to Document(package, path, root)';

COMMENT ON CONSTRAINT "__test_tool_fk_identifier_kind_seq_tools_omruqrt4vj" ON "timeback_stored"."test_tool" IS 'foreign key TestTool(identifier, kind, seq, tools) to TestTools(identifier, kind, seq, tools)';

COMMENT ON CONSTRAINT "__test_tool_fk_identifier_kind_seq_pred_place_bp3j65m2zn" ON "timeback_stored"."test_tool" IS 'foreign key TestTool(identifier, kind, seq, pred(place)) to TestTool(identifier, kind, seq, place)';

COMMENT ON CONSTRAINT "__test_tools_fk_identifier_kind_seq_pred_tools_2lee6dsz4m" ON "timeback_stored"."test_tools" IS 'foreign key TestTools(identifier, kind, seq, pred(tools)) to TestTool(identifier, kind, seq, place)';

COMMENT ON CONSTRAINT "__version_document_fk_identifier_kind_number_pred_orgax5l435" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(identifier, kind, number, pred(renamedResponses)) to ResponseRename(identifier, kind, number, place)';

COMMENT ON CONSTRAINT "__version_document_fk_identifier_kind_number_pred_iwslqlsxdl" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(identifier, kind, number, pred(renames)) to ChoiceRename(identifier, kind, number, place)';

COMMENT ON CONSTRAINT "__version_document_fk_identifier_kind_number_pred_64fttseqn4" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(identifier, kind, number, pred(repairs)) to VersionRepair(identifier, kind, number, place)';

COMMENT ON CONSTRAINT "__version_document_fk_kind_identifier_name_guyudwagzf" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(kind, identifier, name) to DocumentKey(kind, identifier, name)';

COMMENT ON CONSTRAINT "__version_document_fk_kind_identifier_number_mcu6ogytfm" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(kind, identifier, number) to VersionListing(kind, identifier, number)';

COMMENT ON CONSTRAINT "__version_document_fk_kind_identifier_number_26alg5ffn5" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(kind, identifier, number) to VersionSent(kind, identifier, number)';

COMMENT ON CONSTRAINT "__version_document_fk_package_fjmjippj4o" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(package) to Package(package)';

COMMENT ON CONSTRAINT "__version_document_fk_package_path_kind_name_digest_hklt4qyzaf" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(package, path, kind, name, digest, extractor) to Document(package, path, root, identifier, digest, extractor)';

COMMENT ON CONSTRAINT "__version_document_fk_root_title_digest_iwcbqnbkhc" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(rootTitleDigest) to TitleBytes(titleDigest)';

COMMENT ON CONSTRAINT "__version_document_fk_source_6leeb33g7y" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(source) to SourceBytes(source)';

COMMENT ON CONSTRAINT "__version_document_fk_title_digest_f3zpnmmqkj" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(titleDigest) to TitleBytes(titleDigest)';

COMMENT ON CONSTRAINT "__version_document_fk_package_path_5nqvbybl7l" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(package where Logic.eq(kind, "test"), path) to TestStructure(package, path)';

COMMENT ON CONSTRAINT "__version_interaction_fk_kind_identifier_number_pbyr2zfuql" ON "timeback_stored"."version_interaction" IS 'foreign key VersionInteraction(kind, identifier, number) to VersionDocument(kind, identifier, number)';

COMMENT ON CONSTRAINT "__version_json_fk_body_digest_e7esgfhxxi" ON "timeback_stored"."version_json" IS 'foreign key VersionJson(bodyDigest) to BodyContent(bodyDigest)';

COMMENT ON CONSTRAINT "__version_json_fk_content_digest_wua3xmsk2w" ON "timeback_stored"."version_json" IS 'foreign key VersionJson(contentDigest) to ContentJson(contentDigest)';

COMMENT ON CONSTRAINT "__version_json_fk_kind_identifier_number_kgitg3b34e" ON "timeback_stored"."version_json" IS 'foreign key VersionJson(kind, identifier, number) to VersionDocument(kind, identifier, number)';

COMMENT ON CONSTRAINT "__version_listing_fk_kind_identifier_number_h7pbjaif2q" ON "timeback_stored"."version_listing" IS 'foreign key VersionListing(kind, identifier, number) to VersionDocument(kind, identifier, number)';

COMMENT ON CONSTRAINT "__version_repair_fk_identifier_kind_number_repairs_lxilr3xwah" ON "timeback_stored"."version_repair" IS 'foreign key VersionRepair(identifier, kind, number, repairs) to VersionDocument(identifier, kind, number, repairs)';

COMMENT ON CONSTRAINT "__version_repair_fk_identifier_kind_number_pred_stkt2megce" ON "timeback_stored"."version_repair" IS 'foreign key VersionRepair(identifier, kind, number, pred(place)) to VersionRepair(identifier, kind, number, place)';

COMMENT ON CONSTRAINT "__version_sent_fk_kind_identifier_number_nagwhhsfi4" ON "timeback_stored"."version_sent" IS 'foreign key VersionSent(kind, identifier, number) to VersionDocument(kind, identifier, number)';

COMMENT ON TABLE "qti"."__timeback_key_head_2rcllqvhhn" IS 'head table of unit TimebackKey';

COMMENT ON CONSTRAINT "__timeback_key_head_pk_w6r3fghaad" ON "qti"."__timeback_key_head_2rcllqvhhn" IS 'primary key of the head table of unit TimebackKey';

COMMENT ON FUNCTION "qti"."__stamp_timeback_key_ukjpa3ov2v"("qti"."__text_lnwt7qfxxr"[], "qti"."document_root"[]) IS 'stamp function of unit TimebackKey';

COMMENT ON TABLE "qti"."__stored_ysotk5jeif" IS 'stored canonical relation 57db38239a2b70f01889836193e1f40df295a850f87f27f51c76ed723b8111ad';

COMMENT ON CONSTRAINT "__canonical_57_db_38239_a_2_b_70_f_0_key_package_ix4mocomk4" ON "qti"."__stored_ysotk5jeif" IS 'key __canonical_57db38239a2b70f0(package, path)';

COMMENT ON TABLE "qti_traits"."__stored_ub2ta2fhfi" IS 'stored canonical relation 377a68ffc86b698e2243254d17744ca92e85f97369f79d0c1ae34c3676bfd710';

COMMENT ON CONSTRAINT "__item_ref_trait_item_key_package_path_start_trait_psxpfbvp4o" ON "qti_traits"."__stored_ub2ta2fhfi" IS 'key ItemRefTraitItem(package, path, start, trait)';

COMMENT ON TABLE "qti_traits"."__stored_b7lpi43anj" IS 'stored canonical relation e5195ea416a396f583cb748ef2fd4f26af99988e0b269612696125637204728c';

COMMENT ON CONSTRAINT "__item_trait_key_package_path_trait_lts573lzni" ON "qti_traits"."__stored_b7lpi43anj" IS 'key ItemTrait(package, path, trait)';

COMMENT ON TABLE "timeback"."__stored_l4acmr55xi" IS 'stored canonical relation 1bad0dfffd708bd6ad9cc010219478bfebff1be32b2ed6fb5ba9a3570d854664';

COMMENT ON CONSTRAINT "__structured_test_part_key_ordinal_package_path_bwhnqlywvm" ON "timeback"."__stored_l4acmr55xi" IS 'key StructuredTestPart(ordinal, package, path)';

COMMENT ON TABLE "timeback"."__stored_pafa5soyjz" IS 'stored canonical relation 23e6dcb9fb73e6269485475da049fc1a5aa4a535b40c5cf0c82a6f0f13c38955';

COMMENT ON CONSTRAINT "__structured_test_section_key_package_path_start_uqjrbtmnso" ON "timeback"."__stored_pafa5soyjz" IS 'key StructuredTestSection(package, path, start)';

COMMENT ON TABLE "timeback"."__stored_7vlqtmwgq3" IS 'stored canonical relation 4ee610a9089c363e4e64eb53943f4638ee7dd05e944ac19df3012ca62a75fcf9';

COMMENT ON CONSTRAINT "__live_feedback_key_identifier_ordinal_iqe3s24poc" ON "timeback"."__stored_7vlqtmwgq3" IS 'key LiveFeedback(identifier, ordinal)';

COMMENT ON TABLE "timeback"."__stored_bbka6wu3ss" IS 'stored canonical relation 5483e1d2ae2681d0619e35a4e52e6e405a5d2600c1e4fa13329cdbb08ac83ccd';

COMMENT ON CONSTRAINT "__live_question_feedback_key_identifier_ordinal_sz32m3wxwh" ON "timeback"."__stored_bbka6wu3ss" IS 'key LiveQuestionFeedback(identifier, ordinal, questionId)';

COMMENT ON TABLE "timeback"."__stored_dqocumdrd6" IS 'stored canonical relation 6814750da93d12e5680830a7ac43d9f893c31bdccc803bcb68b2f117d505c7d5';

COMMENT ON CONSTRAINT "__current_change_key_at_identifier_kind_djry6nhgaw" ON "timeback"."__stored_dqocumdrd6" IS 'key CurrentChange(at, identifier, kind)';

COMMENT ON TABLE "timeback"."__stored_kdx3oittoi" IS 'stored canonical relation 83a2d25c5113f1e18daa1dfa02890ae47e5484c02f1b5d3144de18a27cf69f10';

COMMENT ON CONSTRAINT "__live_entry_key_at_identifier_kind_ricixxl6gk" ON "timeback"."__stored_kdx3oittoi" IS 'key LiveEntry(at, identifier, kind)';

COMMENT ON TABLE "timeback_lists"."__stored_pg4wshu53i" IS 'stored canonical relation 84cb05816d5f0f058f30f51e020b5ce4a130eb21c09c91b7937ead4820a6fc43';

COMMENT ON CONSTRAINT "__live_facet_key_facet_identifier_kind_value_2tom3foqlu" ON "timeback_lists"."__stored_pg4wshu53i" IS 'key LiveFacet(facet, identifier, kind, value)';

COMMENT ON TABLE "timeback_lists"."__stored_yn4lqvjkqo" IS 'stored canonical relation 958444c29c7a62fa54779c3360e0ddb6b647ca1374ad1282751c64452f69f45d';

COMMENT ON CONSTRAINT "__live_owner_key_identifier_kind_gx6p6q3zcg" ON "timeback_lists"."__stored_yn4lqvjkqo" IS 'key LiveOwner(identifier, kind)';

COMMENT ON INDEX "timeback"."__structured_test_part_key_package_path_start_fbwbc6iebl" IS 'key StructuredTestPart(package, path, start)';

COMMENT ON INDEX "timeback"."__live_question_feedback_key_identifier_ordinal_rx6dr5q2uh" IS 'key LiveQuestionFeedback(identifier, ordinal)';

COMMENT ON INDEX "timeback"."__current_change_key_identifier_kind_seq_blavgudy44" IS 'key CurrentChange(identifier, kind, seq)';

COMMENT ON INDEX "timeback"."__current_change_key_identifier_kind_ngkn5h4ldl" IS 'key CurrentChange(identifier, kind)';

COMMENT ON INDEX "timeback"."__live_entry_key_identifier_kind_zqral4dm74" IS 'key LiveEntry(identifier, kind)';

COMMENT ON INDEX "timeback"."__live_feedback_key_identifier_ax2yfbblsl" IS 'key LiveFeedback(identifier)';

COMMENT ON INDEX "timeback_lists"."__live_facet_key_identifier_facet_value_5h7xod26q4" IS 'key LiveFacet(identifier, facet, value)';

COMMENT ON INDEX "timeback_stored"."__choice_rename_key_kind_identifier_number_response_7vozjzl6nu" IS 'key ChoiceRename(kind, identifier where forward, number, response, set, old)';

COMMENT ON TABLE "qti"."__package_founding_uhrajutine" IS 'founding of unit Package';

COMMENT ON CONSTRAINT "__package_founding_pk_bsmr6ynr7m" ON "qti"."__package_founding_uhrajutine" IS 'key of the founding of unit Package';

COMMENT ON TABLE "qti"."__timeback_body_founding_amwskuitir" IS 'founding of unit TimebackBody';

COMMENT ON CONSTRAINT "__timeback_body_founding_pk_nfcbvydl7u" ON "qti"."__timeback_body_founding_amwskuitir" IS 'key of the founding of unit TimebackBody';

COMMENT ON TABLE "qti"."__timeback_content_founding_qfj2eloc3p" IS 'founding of unit TimebackContent';

COMMENT ON CONSTRAINT "__timeback_content_founding_pk_x7pkkumfvw" ON "qti"."__timeback_content_founding_qfj2eloc3p" IS 'key of the founding of unit TimebackContent';

COMMENT ON TABLE "qti"."__timeback_media_founding_n6hkmgydkf" IS 'founding of unit TimebackMedia';

COMMENT ON CONSTRAINT "__timeback_media_founding_pk_pzcgwe47ys" ON "qti"."__timeback_media_founding_n6hkmgydkf" IS 'key of the founding of unit TimebackMedia';

COMMENT ON TABLE "qti"."__timeback_source_founding_muv5gvwt5k" IS 'founding of unit TimebackSource';

COMMENT ON CONSTRAINT "__timeback_source_founding_pk_loh54fq5iw" ON "qti"."__timeback_source_founding_muv5gvwt5k" IS 'key of the founding of unit TimebackSource';

COMMENT ON TABLE "qti"."__timeback_title_founding_nntyizchds" IS 'founding of unit TimebackTitle';

COMMENT ON CONSTRAINT "__timeback_title_founding_pk_prteqlycvj" ON "qti"."__timeback_title_founding_nntyizchds" IS 'key of the founding of unit TimebackTitle';
