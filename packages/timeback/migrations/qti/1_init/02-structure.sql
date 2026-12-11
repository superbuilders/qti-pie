CREATE TABLE "qti"."adaptive_pool_item" (
  "document" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "item" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "item_package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__adaptive_pool_item_pk_7p5v5txdfc" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__adaptive_pool_item_nfc_document_yo6e7uzaus" CHECK (("pg_catalog"."octet_length"("document") = "pg_catalog"."char_length"("document") OR "qti"."__row_yn4nmfezbc"("document")) IS TRUE),
  CONSTRAINT "__adaptive_pool_item_nfc_item_apggqhx4tj" CHECK (("pg_catalog"."octet_length"("item") = "pg_catalog"."char_length"("item") OR "qti"."__row_zjpbck6bdo"("item")) IS TRUE),
  CONSTRAINT "__adaptive_pool_item_nfc_item_package_oi4xol7z25" CHECK (("pg_catalog"."octet_length"("item_package") = "pg_catalog"."char_length"("item_package") OR "qti"."__row_ff7tcfxrf7"("item_package")) IS TRUE),
  CONSTRAINT "__adaptive_pool_item_nfc_package_73c6dqq5ty" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__adaptive_pool_item_nfc_path_hfbn7et7ee" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."adaptive_ref" (
  "href" "qti"."__text_wbzfh3hlph" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "role" "qti"."adaptive_ref_role" NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__adaptive_ref_pk_7e4epumuex" PRIMARY KEY ("package", "path", "section", "role"),
  CONSTRAINT "__adaptive_ref_nfc_href_apteifvfw7" CHECK (("pg_catalog"."octet_length"("href") = "pg_catalog"."char_length"("href") OR "qti"."__row_umdufzhro6"("href")) IS TRUE),
  CONSTRAINT "__adaptive_ref_nfc_package_spwbigeym7" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__adaptive_ref_nfc_path_z3h3nembtx" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."adaptive_ref_target" (
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "role" "qti"."adaptive_ref_role" NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  "target" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__adaptive_ref_target_pk_l7joiwo4pk" PRIMARY KEY ("package", "path", "section", "role"),
  CONSTRAINT "__adaptive_ref_target_nfc_package_geffpldnst" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__adaptive_ref_target_nfc_path_gd264surhf" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__adaptive_ref_target_nfc_target_xdx7g5crpc" CHECK (("pg_catalog"."octet_length"("target") = "pg_catalog"."char_length"("target") OR "qti"."__row_yn4nmfezbc"("target")) IS TRUE)
);

CREATE TABLE "qti"."adaptive_section" (
  "engine" "qti"."__text_jxk56jn7en" COMPRESSION lz4 NOT NULL,
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "part" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__adaptive_section_pk_3pcfhmjled" PRIMARY KEY ("package", "path", "section"),
  CONSTRAINT "__adaptive_section_nfc_engine_nrsueqc47o" CHECK (("pg_catalog"."octet_length"("engine") = "pg_catalog"."char_length"("engine") OR "qti"."__row_vvcq7hbmas"("engine")) IS TRUE),
  CONSTRAINT "__adaptive_section_nfc_identifier_pqwhj5aqwr" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__adaptive_section_nfc_package_5zllsknscq" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__adaptive_section_nfc_path_pbzveot4rk" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."choice" (
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "interaction" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "response_identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__choice_pk_lpz37hc34u" PRIMARY KEY ("package", "path", "response_identifier", "identifier"),
  CONSTRAINT "__choice_nfc_identifier_hocn3lje46" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__choice_nfc_package_jej6wlehvy" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__choice_nfc_path_xbaitjjsiu" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__choice_nfc_response_identifier_vxnvdck4lt" CHECK (("pg_catalog"."octet_length"("response_identifier") = "pg_catalog"."char_length"("response_identifier") OR "qti"."__row_zjpbck6bdo"("response_identifier")) IS TRUE)
);

CREATE TABLE "qti"."content" (
  "text" "qti"."__text_bjfxs3mdq2" COMPRESSION lz4 NOT NULL,
  "digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "octets" "qti"."__domain_4rhue24ldm" GENERATED ALWAYS AS (("pg_catalog"."octet_length"("text")::bigint)::"qti"."__domain_4rhue24ldm") STORED NOT NULL,
  CONSTRAINT "__content_pk_adlxdbxsih" PRIMARY KEY ("digest"),
  CONSTRAINT "__content_check_content_pk_digest_kmemxx44om" CHECK (("digest" = "qti"."__text_digest_t4dd2q37je"("text")) IS TRUE),
  CONSTRAINT "__content_key_digest_octets_2qfl2h2j5a" UNIQUE NULLS DISTINCT ("digest", "octets"),
  CONSTRAINT "__content_nfc_text_raauh4wg3v" CHECK (("pg_catalog"."octet_length"("text") = "pg_catalog"."char_length"("text") OR "qti"."__row_527usi4hoi"("text")) IS TRUE)
);

CREATE TABLE "qti"."custom_operator_call" (
  "class_name" "qti"."__text_tyirqatj7j" COMPRESSION lz4 NOT NULL,
  "element_children" "qti"."__domain_4rhue24ldm" NOT NULL,
  "has_open_attribute" boolean NOT NULL,
  "language" "qti"."expression_language" NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__custom_operator_call_pk_irg4nv7a3b" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__custom_operator_call_nfc_class_name_2w7zeif5ik" CHECK (("pg_catalog"."octet_length"("class_name") = "pg_catalog"."char_length"("class_name") OR "qti"."__row_klin5ldi6k"("class_name")) IS TRUE),
  CONSTRAINT "__custom_operator_call_nfc_package_3yuwwufhli" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__custom_operator_call_nfc_path_7fohdtyx4u" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."custom_operator_definition" (
  "definition" "qti"."__text_r4xjke3ypi" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__custom_operator_definition_pk_kgofkkpsq2" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__custom_operator_definition_nfc_definition_xzbu56o6qi" CHECK (("pg_catalog"."octet_length"("definition") = "pg_catalog"."char_length"("definition") OR "qti"."__row_k6nr22ncbz"("definition")) IS TRUE),
  CONSTRAINT "__custom_operator_definition_nfc_package_kjada54weq" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__custom_operator_definition_nfc_path_xgmj4hl2br" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."custom_operator_operand" (
  "all_members_base_value" boolean NOT NULL,
  "base_type" "qti"."value_base" NOT NULL,
  "cardinality" "qti"."value_cardinality" NOT NULL,
  "kind" "qti"."operand_kind" NOT NULL,
  "operator" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "rank" "qti"."__domain_4rhue24ldm" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "__package_mfjfdqwktg" "pg_catalog"."text" COMPRESSION lz4 COLLATE "pg_catalog"."pg_c_utf8" GENERATED ALWAYS AS (CASE WHEN "rank" > 1::bigint THEN "package" END) STORED,
  "__pred_rank_4vfdvfjxwp" bigint GENERATED ALWAYS AS (CASE WHEN "rank" > 0::bigint THEN "rank"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__custom_operator_operand_pk_u7clxtqcs3" PRIMARY KEY ("package", "path", "operator", "rank"),
  CONSTRAINT "operand_rank_from_one" CHECK (("rank" >= 1::bigint) IS TRUE),
  CONSTRAINT "__custom_operator_operand_key_package_path_operator_x5j6lpfc3f" UNIQUE NULLS DISTINCT ("package", "path", "operator", "rank", "kind"),
  CONSTRAINT "__custom_operator_operand_nfc_package_g6nwu3ocwu" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__custom_operator_operand_nfc_path_coahss7m7y" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."declaration_name" (
  "cardinality" "qti"."cardinality" NOT NULL,
  "declaration_kind" "qti"."declaration_kind" NOT NULL,
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__declaration_name_pk_dn7lm6didd" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__declaration_name_key_package_path_identifier_chs6u4yn2z" UNIQUE NULLS DISTINCT ("identifier", "package", "path"),
  CONSTRAINT "__declaration_name_key_package_path_identifier_flr2shtfhf" UNIQUE NULLS DISTINCT ("package", "path", "identifier", "declaration_kind"),
  CONSTRAINT "__declaration_name_key_package_path_start_66hxnruycy" UNIQUE NULLS DISTINCT ("package", "path", "start", "identifier", "declaration_kind", "cardinality"),
  CONSTRAINT "__declaration_name_key_package_path_start_x36kb2rq6a" UNIQUE NULLS DISTINCT ("package", "path", "start", "declaration_kind"),
  CONSTRAINT "__declaration_name_nfc_identifier_a5zr3fpziu" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__declaration_name_nfc_package_nredrx7sgg" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__declaration_name_nfc_path_etf7flivwc" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."digital_material" (
  "href" "qti"."__text_jxk56jn7en" COMPRESSION lz4 NOT NULL,
  "mime_type" "qti"."__text_r56z55hzo2" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "target" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__digital_material_pk_gkvnsmfxzr" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__digital_material_nfc_href_yo2woggme5" CHECK (("pg_catalog"."octet_length"("href") = "pg_catalog"."char_length"("href") OR "qti"."__row_vvcq7hbmas"("href")) IS TRUE),
  CONSTRAINT "__digital_material_nfc_mime_type_er6eypqzvi" CHECK (("pg_catalog"."octet_length"("mime_type") = "pg_catalog"."char_length"("mime_type") OR "qti"."__row_xa7j7w2ppi"("mime_type")) IS TRUE),
  CONSTRAINT "__digital_material_nfc_package_riussy3liv" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__digital_material_nfc_path_dho5erlkev" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__digital_material_nfc_target_uunhzpbwwm" CHECK (("pg_catalog"."octet_length"("target") = "pg_catalog"."char_length"("target") OR "qti"."__row_yn4nmfezbc"("target")) IS TRUE)
);

CREATE TABLE "qti"."document" (
  "digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "extractor" "qti"."extractor_version" NOT NULL,
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "root" "qti"."document_root" NOT NULL,
  CONSTRAINT "__document_pk_4kx3ps5ktb" PRIMARY KEY ("package", "path"),
  CONSTRAINT "__document_key_package_path_root_33gr5e42ms" UNIQUE NULLS DISTINCT ("package", "path", "root"),
  CONSTRAINT "__document_key_package_path_identifier_root_rl46gyxmyf" UNIQUE NULLS DISTINCT ("package", "path", "identifier", "root"),
  CONSTRAINT "__document_key_package_path_root_identifier_digest_d42v4wmf23" UNIQUE NULLS DISTINCT ("package", "path", "root", "identifier", "digest", "extractor"),
  CONSTRAINT "__document_nfc_identifier_46m7qk6z3b" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__document_nfc_package_2dxq3g4ezh" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__document_nfc_path_4buwadz2vj" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."document_reference" (
  "kind" "qti"."reference_kind" NOT NULL,
  "name" "qti"."reference_attribute" NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope" "qti"."reference_scope" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__document_reference_pk_mgr56kxigz" PRIMARY KEY ("package", "path", "start", "name"),
  CONSTRAINT "__document_reference_key_package_path_start_name_ebl73s6b7u" UNIQUE NULLS DISTINCT ("package", "path", "start", "name", "kind"),
  CONSTRAINT "__document_reference_key_package_path_start_name_djm4gwcfps" UNIQUE NULLS DISTINCT ("package", "path", "start", "name", "kind", "scope"),
  CONSTRAINT "__document_reference_nfc_package_z5l4xd42p3" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__document_reference_nfc_path_y2vahb3ba2" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."foreign_prefixed_read" (
  "document" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "item_package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "member" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__foreign_prefixed_read_pk_nhv5fayhu2" PRIMARY KEY ("package", "path", "start", "member", "identifier"),
  CONSTRAINT "__foreign_prefixed_read_nfc_document_nn6idik6hb" CHECK (("pg_catalog"."octet_length"("document") = "pg_catalog"."char_length"("document") OR "qti"."__row_yn4nmfezbc"("document")) IS TRUE),
  CONSTRAINT "__foreign_prefixed_read_nfc_identifier_utummfnm4d" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__foreign_prefixed_read_nfc_item_package_lcxddv5ee3" CHECK (("pg_catalog"."octet_length"("item_package") = "pg_catalog"."char_length"("item_package") OR "qti"."__row_ff7tcfxrf7"("item_package")) IS TRUE),
  CONSTRAINT "__foreign_prefixed_read_nfc_package_ylvjvgz26t" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__foreign_prefixed_read_nfc_path_hc53gqg4s6" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."interaction" (
  "declaration_kind" "qti"."declaration_kind" NOT NULL,
  "kind" "qti"."interaction_kind" NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "response_identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__interaction_pk_6gsxu3brgo" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__interaction_key_package_path_response_identifier_zr26m6jciu" UNIQUE NULLS DISTINCT ("response_identifier", "package", "path"),
  CONSTRAINT "__interaction_key_package_path_start_response_m3572qc3rh" UNIQUE NULLS DISTINCT ("package", "path", "start", "response_identifier"),
  CONSTRAINT "__interaction_key_package_path_start_kind_ceelp3hzmb" UNIQUE NULLS DISTINCT ("package", "path", "start", "kind"),
  CONSTRAINT "__interaction_subset_declaration_kind_63xhyyv4ac" CHECK (("declaration_kind" = 1::smallint) IS TRUE),
  CONSTRAINT "__interaction_nfc_package_5vu5sbvw3g" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__interaction_nfc_path_p3h5cwaxoq" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__interaction_nfc_response_identifier_3sx7dnmkoj" CHECK (("pg_catalog"."octet_length"("response_identifier") = "pg_catalog"."char_length"("response_identifier") OR "qti"."__row_zjpbck6bdo"("response_identifier")) IS TRUE)
);

CREATE TABLE "qti"."interaction_expected_length" (
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "value" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__interaction_expected_length_pk_zb4ue434tm" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__interaction_expected_length_nfc_package_4niuguqarp" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__interaction_expected_length_nfc_path_jfx27p3fov" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."interaction_expected_lines" (
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "value" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__interaction_expected_lines_pk_tlbotxxtyg" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__interaction_expected_lines_nfc_package_kmrj7anmmp" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__interaction_expected_lines_nfc_path_7lfrqvq4x5" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."item_mode" (
  "adaptive" boolean NOT NULL,
  "has_autoplay" boolean NOT NULL,
  "has_partial_credit" boolean NOT NULL,
  "has_template_processing" boolean NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "root" "qti"."document_root" NOT NULL,
  "time_dependent" boolean NOT NULL,
  CONSTRAINT "__item_mode_pk_rmbrjefggb" PRIMARY KEY ("package", "path"),
  CONSTRAINT "__item_mode_subset_root_u7xxkwfhs3" CHECK (("root" = 0::smallint) IS TRUE),
  CONSTRAINT "__item_mode_nfc_package_kamluowozl" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__item_mode_nfc_path_bwrqxsbpt4" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."item_ref_section" (
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__item_ref_section_pk_hvikzxwy35" PRIMARY KEY ("package", "path", "start", "section"),
  CONSTRAINT "__item_ref_section_nfc_identifier_jgqsmw7wnh" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__item_ref_section_nfc_package_i2hzluvu3b" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__item_ref_section_nfc_path_ycaiz5635p" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."item_ref_trait" (
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "trait" "qti"."item_trait_kind" NOT NULL,
  CONSTRAINT "__item_ref_trait_pk_cxyxdyjh2o" PRIMARY KEY ("package", "path", "start", "trait"),
  CONSTRAINT "__item_ref_trait_nfc_package_su62tw6aia" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__item_ref_trait_nfc_path_hhcabcrp25" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."late_submission" (
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__late_submission_pk_titaod5ytj" PRIMARY KEY ("package", "path", "scope"),
  CONSTRAINT "__late_submission_nfc_package_gw4ph47ftt" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__late_submission_nfc_path_i262qleesw" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."max_attempts" (
  "attempts" integer NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__max_attempts_pk_knevuon7o4" PRIMARY KEY ("package", "path", "scope"),
  CONSTRAINT "max_attempts_counted" CHECK (("attempts" >= 1) IS TRUE),
  CONSTRAINT "__max_attempts_nfc_package_e6wytc3xhu" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__max_attempts_nfc_path_2bhyzo6r2d" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."max_time" (
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  "seconds" double precision NOT NULL,
  CONSTRAINT "__max_time_pk_mp4yxnznsv" PRIMARY KEY ("package", "path", "scope"),
  CONSTRAINT "max_time_finite" CHECK (("seconds" >= '0'::double precision AND "seconds" <= '1.7976931348623157e+308'::double precision) IS TRUE),
  CONSTRAINT "__max_time_nfc_package_fhprkm2f2c" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__max_time_nfc_path_mfhwiwopck" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."media" (
  "media_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "media_type" "qti"."media_type" NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__media_pk_scp4yymok4" PRIMARY KEY ("package", "path"),
  CONSTRAINT "__media_nfc_package_mxw7ymnva4" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__media_nfc_path_icmughdchf" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."media_reference" (
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "target" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__media_reference_pk_xncuwxx7be" PRIMARY KEY ("package", "path", "target"),
  CONSTRAINT "__media_reference_nfc_package_i5lqcrbwav" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__media_reference_nfc_path_hzj7wulwub" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__media_reference_nfc_target_2lngmjiork" CHECK (("pg_catalog"."octet_length"("target") = "pg_catalog"."char_length"("target") OR "qti"."__row_yn4nmfezbc"("target")) IS TRUE)
);

CREATE TABLE "qti"."min_time" (
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  "seconds" double precision NOT NULL,
  CONSTRAINT "__min_time_pk_u6lo4nrhad" PRIMARY KEY ("package", "path", "scope"),
  CONSTRAINT "min_time_finite" CHECK (("seconds" >= '0'::double precision AND "seconds" <= '1.7976931348623157e+308'::double precision) IS TRUE),
  CONSTRAINT "__min_time_nfc_package_yrcnwv6yrf" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__min_time_nfc_path_cusqb7f5tq" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."normal_maximum" (
  "declaration_kind" "qti"."declaration_kind" NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "value" double precision NOT NULL,
  CONSTRAINT "__normal_maximum_pk_zlhcz2bseu" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "normal_maximum_positive" CHECK (("value" > '0'::double precision AND "value" <= '1.7976931348623157e+308'::double precision) IS TRUE),
  CONSTRAINT "__normal_maximum_subset_declaration_kind_xahjiiwpol" CHECK (("declaration_kind" = 3::smallint) IS TRUE),
  CONSTRAINT "__normal_maximum_nfc_package_bacs5tc63p" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__normal_maximum_nfc_path_jrobidadqx" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."operand_literal" (
  "kind" "qti"."operand_kind" NOT NULL,
  "operator" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "rank" "qti"."__domain_4rhue24ldm" NOT NULL,
  "text" "qti"."__text_jxk56jn7en" COMPRESSION lz4 NOT NULL,
  "text_digest" "qti"."__sha256" COMPRESSION lz4 GENERATED ALWAYS AS ("qti"."__text_digest_t4dd2q37je"("text")) STORED NOT NULL,
  CONSTRAINT "__operand_literal_pk_qf756jubty" PRIMARY KEY ("package", "path", "operator", "rank"),
  CONSTRAINT "__operand_literal_subset_kind_km2xcemvfn" CHECK (("kind" = 0::smallint) IS TRUE),
  CONSTRAINT "__operand_literal_nfc_package_afds7ybwhj" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__operand_literal_nfc_path_4o2dukee57" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__operand_literal_nfc_text_rzwnyi5lp6" CHECK (("pg_catalog"."octet_length"("text") = "pg_catalog"."char_length"("text") OR "qti"."__row_vvcq7hbmas"("text")) IS TRUE)
);

CREATE TABLE "qti"."operand_variable" (
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."operand_kind" NOT NULL,
  "operator" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "rank" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__operand_variable_pk_vovdjiw7vz" PRIMARY KEY ("package", "path", "operator", "rank"),
  CONSTRAINT "__operand_variable_subset_kind_7pn6cckvuu" CHECK (("kind" = 5::smallint) IS TRUE),
  CONSTRAINT "__operand_variable_nfc_identifier_kabwl5nlgu" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__operand_variable_nfc_package_z7kricotok" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__operand_variable_nfc_path_jjagpl6dg3" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."outcome_external_scored" (
  "declaration_kind" "qti"."declaration_kind" NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scored_by" "qti"."external_scored" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__outcome_external_scored_pk_fw7be37yav" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__outcome_external_scored_subset_declaration_kind_wpd4tde4lc" CHECK (("declaration_kind" = 3::smallint) IS TRUE),
  CONSTRAINT "__outcome_external_scored_nfc_package_dx4sognaen" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__outcome_external_scored_nfc_path_jft3fhu3j2" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."outcome_hidden_from_candidate" (
  "declaration_kind" "qti"."declaration_kind" NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__outcome_hidden_from_candidate_pk_2ws2lbibvl" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__outcome_hidden_from_candidate_subset_declaration_zhwqzx6f2j" CHECK (("declaration_kind" = 3::smallint) IS TRUE),
  CONSTRAINT "__outcome_hidden_from_candidate_nfc_package_bvd7i6xxw4" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__outcome_hidden_from_candidate_nfc_path_7opoiwxst7" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."package" (
  "digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__package_pk_sg2cyzxgtm" PRIMARY KEY ("package"),
  CONSTRAINT "__package_nfc_package_7qxunnhtwp" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE)
);

CREATE TABLE "qti"."package_manifest" (
  "digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__package_manifest_pk_afbn6uatbh" PRIMARY KEY ("package"),
  CONSTRAINT "__package_manifest_nfc_package_cnjsljwsui" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE)
);

CREATE TABLE "qti"."packaged_reference" (
  "kind" "qti"."reference_kind" NOT NULL,
  "name" "qti"."reference_attribute" NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope" "qti"."reference_scope" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "target" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "target_root" "qti"."document_root" NOT NULL,
  CONSTRAINT "__packaged_reference_pk_djx6s5s3en" PRIMARY KEY ("package", "path", "start", "name"),
  CONSTRAINT "__packaged_reference_check_packaged_reference_in_n2stl7g556" CHECK (("qti"."__row_qmjnjzfxhg"("kind", "target_root")) IS TRUE),
  CONSTRAINT "__packaged_reference_subset_scope_lh366aljkc" CHECK (("scope" = 1::smallint) IS TRUE),
  CONSTRAINT "__packaged_reference_nfc_package_w7sanm6ctq" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__packaged_reference_nfc_path_b6nqshymjj" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__packaged_reference_nfc_target_44gjwjctcz" CHECK (("pg_catalog"."octet_length"("target") = "pg_catalog"."char_length"("target") OR "qti"."__row_yn4nmfezbc"("target")) IS TRUE)
);

CREATE TABLE "qti"."rubric_block_view" (
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  "sole_view" boolean NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "view" "qti"."rubric_view" NOT NULL,
  CONSTRAINT "__rubric_block_view_pk_x6fcqoam6a" PRIMARY KEY ("package", "path", "start", "view"),
  CONSTRAINT "__rubric_block_view_nfc_package_fwszhipavx" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__rubric_block_view_nfc_path_uwfdvx4iwc" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."scope" (
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope_kind" "qti"."scope_kind" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__scope_pk_w7pzyk6tic" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__scope_key_package_path_start_scope_kind_erimpcssfj" UNIQUE NULLS DISTINCT ("package", "path", "start", "scope_kind"),
  CONSTRAINT "__scope_nfc_package_4a7okfc2j5" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__scope_nfc_path_ddm4oln3lv" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."scorer_rubric" (
  "id" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "use" "qti"."__text_tyirqatj7j" COMPRESSION lz4 NOT NULL,
  "view" "qti"."rubric_view" NOT NULL,
  CONSTRAINT "__scorer_rubric_pk_lf2p6qpdlq" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__scorer_rubric_key_package_path_id_ipftwpdeu3" UNIQUE NULLS DISTINCT ("id", "package", "path"),
  CONSTRAINT "__scorer_rubric_subset_view_ilkbyipdut" CHECK (("view" = 3::smallint) IS TRUE),
  CONSTRAINT "__scorer_rubric_nfc_id_d3sxjladwg" CHECK (("pg_catalog"."octet_length"("id") = "pg_catalog"."char_length"("id") OR "qti"."__row_zjpbck6bdo"("id")) IS TRUE),
  CONSTRAINT "__scorer_rubric_nfc_package_mqvmw3jmet" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__scorer_rubric_nfc_path_7f3fzrnsfv" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__scorer_rubric_nfc_use_kld5ehh5uw" CHECK (("pg_catalog"."octet_length"("use") = "pg_catalog"."char_length"("use") OR "qti"."__row_klin5ldi6k"("use")) IS TRUE)
);

CREATE TABLE "qti"."section" (
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "ordinal" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "part" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope_kind" "qti"."scope_kind" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__section_pk_z4zr6k2j4z" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__section_key_package_path_identifier_yp5labf3dm" UNIQUE NULLS DISTINCT ("identifier", "package", "path"),
  CONSTRAINT "__section_key_package_path_start_part_ugjfrqdtmq" UNIQUE NULLS DISTINCT ("package", "path", "start", "part"),
  CONSTRAINT "__section_key_package_path_start_identifier_part_dn65bco4kl" UNIQUE NULLS DISTINCT ("package", "path", "start", "identifier", "part"),
  CONSTRAINT "__section_key_package_path_start_identifier_noztdixwas" UNIQUE NULLS DISTINCT ("package", "path", "start", "identifier"),
  CONSTRAINT "__section_subset_scope_kind_4pmk3ftdc7" CHECK (("scope_kind" = 3::smallint) IS TRUE),
  CONSTRAINT "__section_nfc_identifier_s6lqqhhevx" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__section_nfc_package_takle5f6do" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__section_nfc_path_7sfnt3jplf" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."section_shuffle" (
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__section_shuffle_pk_alnhymmsy7" PRIMARY KEY ("package", "path", "section"),
  CONSTRAINT "__section_shuffle_nfc_package_jblmyvimqa" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__section_shuffle_nfc_path_a6jvzsckj2" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."session_control" (
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  "setting" "qti"."session_setting" NOT NULL,
  "value" boolean NOT NULL,
  CONSTRAINT "__session_control_pk_xfoqwkk2gp" PRIMARY KEY ("package", "path", "scope", "setting"),
  CONSTRAINT "__session_control_nfc_package_6cjw5sddd7" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__session_control_nfc_path_fu7dviirlg" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."subsection" (
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "parent" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "section" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__subsection_pk_tnmoghuj7s" PRIMARY KEY ("package", "path", "section"),
  CONSTRAINT "subsection_after_parent" CHECK (("parent" < "section") IS TRUE),
  CONSTRAINT "__subsection_nfc_package_7zysi2b7wr" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__subsection_nfc_path_msseivwpxw" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."test_identifier" (
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope_kind" "qti"."scope_kind" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__test_identifier_pk_jdeul322bd" PRIMARY KEY ("package", "path", "identifier"),
  CONSTRAINT "__test_identifier_key_package_path_identifier_scope_hccixwk4qn" UNIQUE NULLS DISTINCT ("package", "path", "identifier", "scope_kind", "start"),
  CONSTRAINT "__test_identifier_subset_scope_kind_bypb22gkup" CHECK (("scope_kind" IN (2::smallint, 3::smallint, 4::smallint)) IS TRUE),
  CONSTRAINT "__test_identifier_nfc_identifier_vk3ke3fanv" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__test_identifier_nfc_package_ypoomuaqro" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__test_identifier_nfc_path_jk7lmfbauo" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."test_member" (
  "document" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "item" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "item_package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "k" "qti"."__domain_4rhue24ldm" NOT NULL,
  "kind" "qti"."reference_kind" NOT NULL,
  "name" "qti"."reference_attribute" NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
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
  CONSTRAINT "__test_member_nfc_item_package_clbaiwzqh2" CHECK (("pg_catalog"."octet_length"("item_package") = "pg_catalog"."char_length"("item_package") OR "qti"."__row_ff7tcfxrf7"("item_package")) IS TRUE),
  CONSTRAINT "__test_member_nfc_package_r6jutryjsz" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__test_member_nfc_path_ibhnqbrxmv" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."test_part" (
  "navigation" "qti"."navigation_mode" NOT NULL,
  "ordinal" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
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
  CONSTRAINT "__test_part_subset_scope_kind_2u7xmb77ap" CHECK (("scope_kind" = 2::smallint) IS TRUE),
  CONSTRAINT "__test_part_nfc_package_3bnnwrgeds" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__test_part_nfc_part_77cjxfvgta" CHECK (("pg_catalog"."octet_length"("part") = "pg_catalog"."char_length"("part") OR "qti"."__row_zjpbck6bdo"("part")) IS TRUE),
  CONSTRAINT "__test_part_nfc_path_t6azhcn2ty" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."test_part_title" (
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "title" "qti"."__text_r4xjke3ypi" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__test_part_title_pk_ke3qn3yv23" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__test_part_title_nfc_package_widry2rnv4" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__test_part_title_nfc_path_fgumfqc5fc" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__test_part_title_nfc_title_u4oyouraxr" CHECK (("pg_catalog"."octet_length"("title") = "pg_catalog"."char_length"("title") OR "qti"."__row_k6nr22ncbz"("title")) IS TRUE)
);

CREATE TABLE "qti"."test_root" (
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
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
  CONSTRAINT "__test_root_nfc_package_wnlqsadw6e" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__test_root_nfc_path_nsyycgbdxb" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__test_root_nfc_test_6yx3oqtbjc" CHECK (("pg_catalog"."octet_length"("test") = "pg_catalog"."char_length"("test") OR "qti"."__row_zjpbck6bdo"("test")) IS TRUE)
);

CREATE TABLE "qti"."typed_declaration_name" (
  "base_type" "qti"."base_type" NOT NULL,
  "cardinality" "qti"."cardinality" NOT NULL,
  "declaration_kind" "qti"."declaration_kind" NOT NULL,
  "identifier" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__typed_declaration_name_pk_eu2ynlgh72" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__typed_declaration_name_subset_cardinality_37rnqw52ip" CHECK (("cardinality" IN (0::smallint, 1::smallint, 2::smallint)) IS TRUE),
  CONSTRAINT "__typed_declaration_name_nfc_identifier_3saeqyljtv" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_zjpbck6bdo"("identifier")) IS TRUE),
  CONSTRAINT "__typed_declaration_name_nfc_package_sxve2vuhmb" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__typed_declaration_name_nfc_path_qhtbwlhs3x" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."uncounting_end_attempt" (
  "kind" "qti"."interaction_kind" NOT NULL,
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__uncounting_end_attempt_pk_a37vnfqwyb" PRIMARY KEY ("package", "path", "start"),
  CONSTRAINT "__uncounting_end_attempt_subset_kind_qe64mi6lh2" CHECK (("kind" = 4::smallint) IS TRUE),
  CONSTRAINT "__uncounting_end_attempt_nfc_package_unujl2piw7" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__uncounting_end_attempt_nfc_path_njdnz6mxoz" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."undeliverable_test" (
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "rule" "qti"."undelivered_rule" NOT NULL,
  CONSTRAINT "__undeliverable_test_pk_cg73fhalx4" PRIMARY KEY ("package", "path", "rule"),
  CONSTRAINT "__undeliverable_test_nfc_package_mbygo3a5c7" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__undeliverable_test_nfc_path_2n35er45gi" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "qti"."unlimited_attempts" (
  "package" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "scope" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__unlimited_attempts_pk_ritd6kw565" PRIMARY KEY ("package", "path", "scope"),
  CONSTRAINT "__unlimited_attempts_nfc_package_l6pk6kflgs" CHECK (("pg_catalog"."octet_length"("package") = "pg_catalog"."char_length"("package") OR "qti"."__row_ff7tcfxrf7"("package")) IS TRUE),
  CONSTRAINT "__unlimited_attempts_nfc_path_r3ubmltt65" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "timeback_stored"."body_content" (
  "body" "qti"."__text_rq2ysxttxs" COMPRESSION lz4 NOT NULL,
  "slots" "qti"."__domain_4rhue24ldm" NOT NULL,
  "body_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "octets" "qti"."__domain_4rhue24ldm" GENERATED ALWAYS AS (("pg_catalog"."octet_length"("body")::bigint)::"qti"."__domain_4rhue24ldm") STORED NOT NULL,
  "__pred_slots_hbejr7dmuf" bigint GENERATED ALWAYS AS (CASE WHEN "slots" > 0::bigint THEN "slots"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__body_content_pk_dkkt2un6nz" PRIMARY KEY ("body_digest"),
  CONSTRAINT "__body_content_check_body_content_pk_body_digest_cbzzrij4pf" CHECK (("body_digest" = "qti"."__text_digest_t4dd2q37je"("body")) IS TRUE),
  CONSTRAINT "__body_content_key_body_digest_octets_slots_xo2j4sdq4e" UNIQUE NULLS DISTINCT ("body_digest", "octets", "slots"),
  CONSTRAINT "__body_content_nfc_body_u7q4zbmwds" CHECK (("pg_catalog"."octet_length"("body") = "pg_catalog"."char_length"("body") OR "qti"."__row_yrg6mxx4xk"("body")) IS TRUE)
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
  "target" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "__pred_place_py3ks2odc7" bigint GENERATED ALWAYS AS (CASE WHEN "place" > 0::bigint THEN "place"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__body_slot_pk_udzgtjjsly" PRIMARY KEY ("body_digest", "place"),
  CONSTRAINT "__body_slot_key_body_digest_place_to_6vxezeamwk" UNIQUE NULLS DISTINCT ("to", "body_digest", "place"),
  CONSTRAINT "body_slot_holds_no_xml" CHECK (("encoding" <> 1::smallint) IS TRUE),
  CONSTRAINT "body_slot_within" CHECK ((("after" = 0::bigint OR "place" > 0::bigint) AND "after" <= "from" AND "from" < "to" AND "place" < "slots" AND "to" <= "octets") IS TRUE),
  CONSTRAINT "__body_slot_nfc_target_qdoe7nn4v7" CHECK (("pg_catalog"."octet_length"("target") = "pg_catalog"."char_length"("target") OR "qti"."__row_yn4nmfezbc"("target")) IS TRUE)
);

CREATE TABLE "timeback_stored"."choice_rename" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "forward" boolean NOT NULL,
  "fresh" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  "old" "qti"."__text_rxh6ocower" COMPRESSION lz4 NOT NULL,
  "response" "qti"."__text_223td4tbse" COMPRESSION lz4 NOT NULL,
  "set" "timeback_stored"."choice_set" NOT NULL,
  "__index_renames_xw2dlislji" bigint NOT NULL,
  "__next_renames_fqfga6izt2" bigint NOT NULL,
  "__predecessor_renames_qgzfzfpdbd" bigint GENERATED ALWAYS AS (CASE WHEN "__index_renames_xw2dlislji" > 0::bigint THEN "__index_renames_xw2dlislji"::numeric - (1::bigint)::numeric END) STORED,
  "__identifier_ikhoxo7ckw" "pg_catalog"."text" COMPRESSION lz4 COLLATE "pg_catalog"."pg_c_utf8" GENERATED ALWAYS AS (CASE WHEN "forward" = true THEN "identifier" END) STORED,
  CONSTRAINT "__choice_rename_pk_psondekmmx" PRIMARY KEY ("identifier", "kind", "number", "fresh"),
  CONSTRAINT "choice_rename_renames" CHECK (("fresh" <> "old") IS TRUE),
  CONSTRAINT "__choice_rename_nfc_identifier_omnoeigsrt" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__choice_rename_nfc_fresh_xbc6as4dol" CHECK (("pg_catalog"."octet_length"("fresh") = "pg_catalog"."char_length"("fresh") OR "qti"."__row_ff7tcfxrf7"("fresh")) IS TRUE),
  CONSTRAINT "__choice_rename_nfc_old_2ncyihh6pi" CHECK (("pg_catalog"."octet_length"("old") = "pg_catalog"."char_length"("old") OR "qti"."__row_4br4qpfq2v"("old")) IS TRUE),
  CONSTRAINT "__choice_rename_nfc_response_lnchigejn4" CHECK (("pg_catalog"."octet_length"("response") = "pg_catalog"."char_length"("response") OR "qti"."__row_ff7tcfxrf7"("response")) IS TRUE),
  CONSTRAINT "__choice_rename_key_identifier_kind_number_index_qkqqcnvfjm" UNIQUE NULLS DISTINCT ("identifier", "kind", "number", "__index_renames_xw2dlislji"),
  CONSTRAINT "__choice_rename_key_identifier_kind_number_index_unpbunj5wt" UNIQUE NULLS DISTINCT ("identifier", "kind", "number", "__index_renames_xw2dlislji", "__next_renames_fqfga6izt2"),
  CONSTRAINT "__choice_rename_check_choice_rename_counted_version_v6uuyisb5a" CHECK (("__index_renames_xw2dlislji" >= 0::bigint) IS TRUE)
);

CREATE TABLE "timeback_stored"."content_json" (
  "extractor" "qti"."extractor_version" NOT NULL,
  "slots" "qti"."__domain_4rhue24ldm" NOT NULL,
  "text" "qti"."__text_rq2ysxttxs" COMPRESSION lz4 NOT NULL,
  "xml" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "xml_place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "xml_slots" "qti"."__domain_4rhue24ldm" NOT NULL,
  "octets" "qti"."__domain_4rhue24ldm" GENERATED ALWAYS AS (("pg_catalog"."octet_length"("text")::bigint)::"qti"."__domain_4rhue24ldm") STORED NOT NULL,
  "__pred_slots_hbejr7dmuf" bigint GENERATED ALWAYS AS (CASE WHEN "slots" > 0::bigint THEN "slots"::numeric - (1::bigint)::numeric END) STORED,
  "__pred_xml_slots_gfxzgcev5s" bigint GENERATED ALWAYS AS (CASE WHEN "xml_slots" > 0::bigint THEN "xml_slots"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__content_json_pk_igyixd5cac" PRIMARY KEY ("xml", "extractor"),
  CONSTRAINT "__content_json_key_xml_extractor_octets_slots_wp4iuc2vs2" UNIQUE NULLS DISTINCT ("xml", "extractor", "octets", "slots"),
  CONSTRAINT "__content_json_key_xml_extractor_xml_slots_qe5ayv5czi" UNIQUE NULLS DISTINCT ("xml", "extractor", "xml_slots"),
  CONSTRAINT "__content_json_nfc_text_nst3wud5iz" CHECK (("pg_catalog"."octet_length"("text") = "pg_catalog"."char_length"("text") OR "qti"."__row_yrg6mxx4xk"("text")) IS TRUE)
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
  "revision" "qti"."__domain_4rhue24ldm" NOT NULL,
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
  CONSTRAINT "revision_above_its_floor" CHECK ((("floor" = 0::bigint OR "source" = 0::smallint) AND "floor" < "revision") IS TRUE),
  CONSTRAINT "first_change_creates" CHECK ((("created_at" = "updated_at" AND "standing" = 0::smallint OR "source" = 1::smallint) AND "metadata_seq" = 0::bigint AND "owner_seq" = 0::bigint AND "tools_seq" = 0::bigint OR "seq" > 0::bigint) IS TRUE),
  CONSTRAINT "created_before_updated" CHECK (("created_at" <= "updated_at" OR "source" = 1::smallint) IS TRUE),
  CONSTRAINT "tools_of_a_test" CHECK (("has_tools" = false AND "tools_seq" = 0::bigint OR "kind" = 2::smallint) IS TRUE),
  CONSTRAINT "__document_change_nfc_identifier_6lftqpumsh" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE)
);

CREATE TABLE "timeback_stored"."document_key" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "name" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__document_key_pk_jbvi6qx53q" PRIMARY KEY ("identifier", "kind"),
  CONSTRAINT "__document_key_key_kind_name_wbrzqoyfkd" UNIQUE NULLS DISTINCT ("name", "kind"),
  CONSTRAINT "__document_key_key_kind_identifier_name_ea34kxx734" UNIQUE NULLS DISTINCT ("kind", "identifier", "name"),
  CONSTRAINT "__document_key_nfc_identifier_ealpkkxx35" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__document_key_nfc_name_65crtdf2yt" CHECK (("pg_catalog"."octet_length"("name") = "pg_catalog"."char_length"("name") OR "qti"."__row_zjpbck6bdo"("name")) IS TRUE)
);

CREATE TABLE "timeback_stored"."document_metadata" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  "strings" "qti"."__domain_4rhue24ldm" NOT NULL,
  "value" "qti"."__text_3shm2emosd" COMPRESSION lz4 NOT NULL,
  "__identifier_ebc53g5epm" "pg_catalog"."text" COMPRESSION lz4 COLLATE "pg_catalog"."pg_c_utf8" GENERATED ALWAYS AS (CASE WHEN "strings" > 0::bigint THEN "identifier" END) STORED,
  "__pred_strings_joaa4tqfod" bigint GENERATED ALWAYS AS (CASE WHEN "strings" > 0::bigint THEN "strings"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__document_metadata_pk_e4n5xzsmzw" PRIMARY KEY ("identifier", "kind", "seq"),
  CONSTRAINT "__document_metadata_nfc_identifier_hdwubznm3v" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__document_metadata_nfc_value_g3jrb277ns" CHECK (("pg_catalog"."octet_length"("value") = "pg_catalog"."char_length"("value") OR "qti"."__row_6ljqd7nhlr"("value")) IS TRUE),
  CONSTRAINT "__document_metadata_key_identifier_kind_seq_43i3clz6nj" UNIQUE NULLS DISTINCT ("__identifier_ebc53g5epm", "kind", "seq")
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

CREATE TABLE "timeback_stored"."json_slot" (
  "after" "qti"."__domain_4rhue24ldm" NOT NULL,
  "encoding" "timeback_stored"."slot_encoding" NOT NULL,
  "from" "qti"."__domain_4rhue24ldm" NOT NULL,
  "octets" "qti"."__domain_4rhue24ldm" NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "slots" "qti"."__domain_4rhue24ldm" NOT NULL,
  "to" "qti"."__domain_4rhue24ldm" NOT NULL,
  "extractor" "qti"."extractor_version" NOT NULL,
  "fill" "timeback_stored"."slot_fill" NOT NULL,
  "xml" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "__pred_place_py3ks2odc7" bigint GENERATED ALWAYS AS (CASE WHEN "place" > 0::bigint THEN "place"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__json_slot_pk_cu56iznqpk" PRIMARY KEY ("xml", "extractor", "place"),
  CONSTRAINT "__json_slot_key_xml_extractor_place_to_ewjfbj5udz" UNIQUE NULLS DISTINCT ("to", "xml", "extractor", "place"),
  CONSTRAINT "__json_slot_key_xml_extractor_place_fill_qot4ldaetk" UNIQUE NULLS DISTINCT ("xml", "extractor", "place", "fill"),
  CONSTRAINT "json_slot_within" CHECK ((("after" = 0::bigint OR "place" > 0::bigint) AND "after" <= "from" AND "from" < "to" AND "place" < "slots" AND "to" <= "octets") IS TRUE),
  CONSTRAINT "json_xml_slot_is_a_value" CHECK ((("to"::numeric = "from"::numeric + (2::bigint)::numeric AND "encoding" = 1::smallint OR "fill" <> 2::smallint) AND ("encoding" <> 1::smallint OR "fill" = 2::smallint)) IS TRUE)
);

CREATE TABLE "timeback_stored"."json_slot_media" (
  "extractor" "qti"."extractor_version" NOT NULL,
  "fill" "timeback_stored"."slot_fill" NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "target" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "xml" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__json_slot_media_pk_yntfp5n6a2" PRIMARY KEY ("xml", "extractor", "place"),
  CONSTRAINT "__json_slot_media_subset_fill_clybmbsnpg" CHECK (("fill" = 0::smallint) IS TRUE),
  CONSTRAINT "__json_slot_media_nfc_target_n6lcdbtpsv" CHECK (("pg_catalog"."octet_length"("target") = "pg_catalog"."char_length"("target") OR "qti"."__row_yn4nmfezbc"("target")) IS TRUE)
);

CREATE TABLE "timeback_stored"."json_slot_reference" (
  "extractor" "qti"."extractor_version" NOT NULL,
  "fill" "timeback_stored"."slot_fill" NOT NULL,
  "name" "qti"."reference_attribute" NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "xml" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__json_slot_reference_pk_4vu73lucz4" PRIMARY KEY ("xml", "extractor", "place"),
  CONSTRAINT "__json_slot_reference_key_xml_extractor_start_name_crq6kc6tpp" UNIQUE NULLS DISTINCT ("start", "name", "xml", "extractor"),
  CONSTRAINT "__json_slot_reference_subset_fill_bpv7ifec3c" CHECK (("fill" = 1::smallint) IS TRUE)
);

CREATE TABLE "timeback_stored"."metadata_string" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "depth" "qti"."__domain_4rhue24ldm" NOT NULL,
  "path" "qti"."__text_my2el2mew7" COMPRESSION lz4 NOT NULL,
  "seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  "value" "qti"."__text_rq2ysxttxs" COMPRESSION lz4 NOT NULL,
  "value_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "__index_strings_axgcr22lz4" bigint NOT NULL,
  "__next_strings_c7mjxfxouh" bigint NOT NULL,
  "__predecessor_strings_dvd7mt5n24" bigint GENERATED ALWAYS AS (CASE WHEN "__index_strings_axgcr22lz4" > 0::bigint THEN "__index_strings_axgcr22lz4"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__metadata_string_pk_asauju4aeo" PRIMARY KEY ("identifier", "kind", "seq", "depth", "path", "value_digest"),
  CONSTRAINT "__metadata_string_check_metadata_string_pk_atdwb2binn" CHECK (("value_digest" = "qti"."__text_digest_t4dd2q37je"("value")) IS TRUE),
  CONSTRAINT "root_string_has_no_path" CHECK (("depth" > 0::bigint OR "path" = ''::"pg_catalog"."text") IS TRUE),
  CONSTRAINT "__metadata_string_nfc_identifier_n5y4vrlwvw" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__metadata_string_nfc_path_3y7uxbyy3m" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_kyvufww7gf"("path")) IS TRUE),
  CONSTRAINT "__metadata_string_nfc_value_mfdzl2hklu" CHECK (("pg_catalog"."octet_length"("value") = "pg_catalog"."char_length"("value") OR "qti"."__row_yrg6mxx4xk"("value")) IS TRUE),
  CONSTRAINT "__metadata_string_key_identifier_kind_seq_index_fj3b23dhsq" UNIQUE NULLS DISTINCT ("identifier", "kind", "seq", "__index_strings_axgcr22lz4"),
  CONSTRAINT "__metadata_string_key_identifier_kind_seq_index_sxigbh7yha" UNIQUE NULLS DISTINCT ("identifier", "kind", "seq", "__index_strings_axgcr22lz4", "__next_strings_c7mjxfxouh"),
  CONSTRAINT "__metadata_string_check_metadata_string_counted_j2y2n37xvy" CHECK (("__index_strings_axgcr22lz4" >= 0::bigint) IS TRUE)
);

CREATE TABLE "timeback_stored"."package_bundle" (
  "bundle" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__text_7jjymam5jm" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__package_bundle_pk_75re54g7o6" PRIMARY KEY ("package"),
  CONSTRAINT "__package_bundle_key_bundle_iquotfmdn4" UNIQUE NULLS DISTINCT ("bundle")
);

CREATE TABLE "timeback_stored"."reference_target" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "name" "qti"."reference_attribute" NOT NULL,
  "package" "qti"."__text_7jjymam5jm" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "ref_kind" "qti"."reference_kind" NOT NULL,
  "scope" "qti"."reference_scope" NOT NULL,
  "served" "qti"."__text_75isarcvl6" COMPRESSION lz4 NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__reference_target_pk_4y26a62n73" PRIMARY KEY ("package", "path", "start", "name"),
  CONSTRAINT "__reference_target_check_reference_target_in_ref_sql25xaewj" CHECK (("qti"."__row_qmjnjzfxhg"("ref_kind", "kind")) IS TRUE),
  CONSTRAINT "__reference_target_subset_scope_c3rokzko67" CHECK (("scope" = 2::smallint) IS TRUE),
  CONSTRAINT "__reference_target_nfc_identifier_s452ojbqjf" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__reference_target_nfc_path_x2jyr7s6a7" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__reference_target_nfc_served_f6a3ssizfj" CHECK (("pg_catalog"."octet_length"("served") = "pg_catalog"."char_length"("served") OR "qti"."__row_pydhxqrj5x"("served")) IS TRUE)
);

CREATE TABLE "timeback_stored"."revision_floor" (
  "floor" "qti"."__domain_4rhue24ldm" NOT NULL,
  "source" "timeback_stored"."change_source" NOT NULL,
  CONSTRAINT "__revision_floor_pk_zgacb7glwb" PRIMARY KEY ("source"),
  CONSTRAINT "__revision_floor_key_source_floor_qczudiz54b" UNIQUE NULLS DISTINCT ("source", "floor"),
  CONSTRAINT "floor_of_the_store" CHECK (("floor" < 9223372036854775807::bigint AND "source" = 0::smallint) IS TRUE)
);

CREATE TABLE "timeback_stored"."source_bytes" (
  "bytes" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__source_bytes_pk_fsmchb7qkt" PRIMARY KEY ("digest"),
  CONSTRAINT "__source_bytes_check_source_bytes_pk_digest_63u42darpg" CHECK (("digest" = "pg_catalog"."sha256"("bytes")) IS TRUE)
);

CREATE TABLE "timeback_stored"."test_tool" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "enabled" boolean NOT NULL,
  "seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  "tool" "qti"."__text_lrmd2myv2u" COMPRESSION lz4 NOT NULL,
  "__index_tools_bteol4cbju" bigint NOT NULL,
  "__next_tools_iwl72nvoj2" bigint NOT NULL,
  "__predecessor_tools_eaox2qezsm" bigint GENERATED ALWAYS AS (CASE WHEN "__index_tools_bteol4cbju" > 0::bigint THEN "__index_tools_bteol4cbju"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__test_tool_pk_i676jd6jya" PRIMARY KEY ("identifier", "kind", "seq", "tool"),
  CONSTRAINT "__test_tool_nfc_identifier_oz6fpnstzq" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__test_tool_nfc_tool_rhfbgqf5g2" CHECK (("pg_catalog"."octet_length"("tool") = "pg_catalog"."char_length"("tool") OR "qti"."__row_lsejgdgypl"("tool")) IS TRUE),
  CONSTRAINT "__test_tool_key_identifier_kind_seq_index_tools_ehxx4khnjt" UNIQUE NULLS DISTINCT ("identifier", "kind", "seq", "__index_tools_bteol4cbju"),
  CONSTRAINT "__test_tool_key_identifier_kind_seq_index_tools_44lyihj4jk" UNIQUE NULLS DISTINCT ("identifier", "kind", "seq", "__index_tools_bteol4cbju", "__next_tools_iwl72nvoj2"),
  CONSTRAINT "__test_tool_check_test_tool_counted_test_tools_ivebjbxefp" CHECK (("__index_tools_bteol4cbju" >= 0::bigint) IS TRUE)
);

CREATE TABLE "timeback_stored"."test_tools" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  "tools" "qti"."__domain_4rhue24ldm" NOT NULL,
  "__identifier_viqbpd6b4b" "pg_catalog"."text" COMPRESSION lz4 COLLATE "pg_catalog"."pg_c_utf8" GENERATED ALWAYS AS (CASE WHEN "tools" > 0::bigint THEN "identifier" END) STORED,
  "__pred_tools_c2n5zr3pzc" bigint GENERATED ALWAYS AS (CASE WHEN "tools" > 0::bigint THEN "tools"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__test_tools_pk_wc6y7766u7" PRIMARY KEY ("identifier", "kind", "seq"),
  CONSTRAINT "tools_are_a_test_s" CHECK (("kind" = 2::smallint) IS TRUE),
  CONSTRAINT "__test_tools_nfc_identifier_rl4fqml7n5" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__test_tools_key_identifier_kind_seq_p2mudce6fo" UNIQUE NULLS DISTINCT ("__identifier_viqbpd6b4b", "kind", "seq")
);

CREATE TABLE "timeback_stored"."version_document" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "body_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "extractor" "qti"."extractor_version" NOT NULL,
  "name" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__text_7jjymam5jm" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "renames" "qti"."__domain_4rhue24ldm" NOT NULL,
  "repairs" "qti"."__domain_4rhue24ldm" NOT NULL,
  "seq" "qti"."__domain_4rhue24ldm" NOT NULL,
  "source" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "__identifier_kqi4bee4u6" "pg_catalog"."text" COMPRESSION lz4 COLLATE "pg_catalog"."pg_c_utf8" GENERATED ALWAYS AS (CASE WHEN "renames" > 0::bigint THEN "identifier" END) STORED,
  "__identifier_fljrklssik" "pg_catalog"."text" COMPRESSION lz4 COLLATE "pg_catalog"."pg_c_utf8" GENERATED ALWAYS AS (CASE WHEN "repairs" > 0::bigint THEN "identifier" END) STORED,
  "__pred_renames_bzecpjujl3" bigint GENERATED ALWAYS AS (CASE WHEN "renames" > 0::bigint THEN "renames"::numeric - (1::bigint)::numeric END) STORED,
  "__pred_repairs_sr6vxc25vs" bigint GENERATED ALWAYS AS (CASE WHEN "repairs" > 0::bigint THEN "repairs"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__version_document_pk_4uybhwznhe" PRIMARY KEY ("identifier", "kind", "number"),
  CONSTRAINT "__version_document_nfc_identifier_hcp3o2wl5d" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__version_document_nfc_name_ihdhapff5m" CHECK (("pg_catalog"."octet_length"("name") = "pg_catalog"."char_length"("name") OR "qti"."__row_zjpbck6bdo"("name")) IS TRUE),
  CONSTRAINT "__version_document_nfc_path_h7ps365vh7" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE),
  CONSTRAINT "__version_document_key_identifier_kind_number_kyssp2xbod" UNIQUE NULLS DISTINCT ("__identifier_kqi4bee4u6", "kind", "number"),
  CONSTRAINT "__version_document_key_identifier_kind_number_jrvlxpn7hj" UNIQUE NULLS DISTINCT ("__identifier_fljrklssik", "kind", "number")
);

CREATE TABLE "timeback_stored"."version_repair" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  "repair" "timeback_stored"."repair_id" NOT NULL,
  "__index_repairs_kwcqvnhtps" bigint NOT NULL,
  "__next_repairs_kwozk3tupx" bigint NOT NULL,
  "__predecessor_repairs_is7bqjwlzb" bigint GENERATED ALWAYS AS (CASE WHEN "__index_repairs_kwcqvnhtps" > 0::bigint THEN "__index_repairs_kwcqvnhtps"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__version_repair_pk_kw4lz7t7jy" PRIMARY KEY ("identifier", "kind", "number", "repair"),
  CONSTRAINT "__version_repair_nfc_identifier_uypkcxkvqz" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE),
  CONSTRAINT "__version_repair_key_identifier_kind_number_index_gysjlkor6q" UNIQUE NULLS DISTINCT ("identifier", "kind", "number", "__index_repairs_kwcqvnhtps"),
  CONSTRAINT "__version_repair_key_identifier_kind_number_index_tooxmahc6n" UNIQUE NULLS DISTINCT ("identifier", "kind", "number", "__index_repairs_kwcqvnhtps", "__next_repairs_kwozk3tupx"),
  CONSTRAINT "__version_repair_check_version_repair_counted_2igixu26vq" CHECK (("__index_repairs_kwcqvnhtps" >= 0::bigint) IS TRUE)
);

CREATE TABLE "timeback_stored"."xml_slot" (
  "after" "qti"."__domain_4rhue24ldm" NOT NULL,
  "encoding" "timeback_stored"."slot_encoding" NOT NULL,
  "from" "qti"."__domain_4rhue24ldm" NOT NULL,
  "octets" "qti"."__domain_4rhue24ldm" NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "slots" "qti"."__domain_4rhue24ldm" NOT NULL,
  "to" "qti"."__domain_4rhue24ldm" NOT NULL,
  "extractor" "qti"."extractor_version" NOT NULL,
  "fill" "timeback_stored"."slot_fill" NOT NULL,
  "xml" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "__pred_place_py3ks2odc7" bigint GENERATED ALWAYS AS (CASE WHEN "place" > 0::bigint THEN "place"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__xml_slot_pk_mdat3gfz4h" PRIMARY KEY ("xml", "extractor", "place"),
  CONSTRAINT "__xml_slot_key_xml_extractor_place_to_km67vrsyb6" UNIQUE NULLS DISTINCT ("to", "xml", "extractor", "place"),
  CONSTRAINT "xml_slot_within" CHECK ((("after" = 0::bigint OR "place" > 0::bigint) AND "after" <= "from" AND "from" < "to" AND "place" < "slots" AND "to" <= "octets") IS TRUE),
  CONSTRAINT "__xml_slot_key_xml_extractor_place_fill_xo7gmhaiga" UNIQUE NULLS DISTINCT ("xml", "extractor", "place", "fill"),
  CONSTRAINT "xml_slot_holds_no_xml" CHECK (("encoding" <> 1::smallint AND "fill" <> 2::smallint) IS TRUE)
);

CREATE TABLE "timeback_stored"."xml_slot_media" (
  "extractor" "qti"."extractor_version" NOT NULL,
  "fill" "timeback_stored"."slot_fill" NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "target" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  "xml" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__xml_slot_media_pk_hcoyai6fej" PRIMARY KEY ("xml", "extractor", "place"),
  CONSTRAINT "__xml_slot_media_subset_fill_rghx4lxqjc" CHECK (("fill" = 0::smallint) IS TRUE),
  CONSTRAINT "__xml_slot_media_nfc_target_nyckwl3lj3" CHECK (("pg_catalog"."octet_length"("target") = "pg_catalog"."char_length"("target") OR "qti"."__row_yn4nmfezbc"("target")) IS TRUE)
);

CREATE TABLE "timeback_stored"."xml_slot_reference" (
  "extractor" "qti"."extractor_version" NOT NULL,
  "fill" "timeback_stored"."slot_fill" NOT NULL,
  "name" "qti"."reference_attribute" NOT NULL,
  "place" "qti"."__domain_4rhue24ldm" NOT NULL,
  "start" "qti"."__domain_4rhue24ldm" NOT NULL,
  "xml" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__xml_slot_reference_pk_vnzb244x45" PRIMARY KEY ("xml", "extractor", "place"),
  CONSTRAINT "__xml_slot_reference_key_xml_extractor_start_name_vvvisd5ais" UNIQUE NULLS DISTINCT ("start", "name", "xml", "extractor"),
  CONSTRAINT "__xml_slot_reference_subset_fill_4ggjn7stnp" CHECK (("fill" = 1::smallint) IS TRUE)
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
  BEFORE TRUNCATE ON "timeback_stored"."choice_rename"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."content_json"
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
  BEFORE TRUNCATE ON "timeback_stored"."json_slot"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."json_slot_media"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."json_slot_reference"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."metadata_string"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."package_bundle"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."reference_target"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."revision_floor"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."source_bytes"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."test_tool"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."test_tools"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."version_document"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."version_repair"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."xml_slot"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."xml_slot_media"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."xml_slot_reference"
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

ALTER TABLE "timeback_stored"."choice_rename" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."content_json" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."document_change" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."document_key" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."document_metadata" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."document_owner" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."document_version" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."json_slot" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."json_slot_media" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."json_slot_reference" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."metadata_string" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."package_bundle" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."reference_target" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."revision_floor" SET (autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."source_bytes" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."test_tool" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."test_tools" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."version_document" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."version_repair" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."xml_slot" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."xml_slot_media" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."xml_slot_reference" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

CREATE TABLE "qti"."__stored_wyciv4xk6w" (
  "package" "qti"."__text_223td4tbse",
  "path" "qti"."__text_viybvx6n34"
);

ALTER TABLE "qti"."__stored_wyciv4xk6w"
  ALTER COLUMN "package" SET COMPRESSION lz4,
  ALTER COLUMN "path" SET COMPRESSION lz4;

ALTER TABLE "qti"."__stored_wyciv4xk6w" ADD CONSTRAINT "__canonical_232_fa_50_baa_3182_ee_key_package_path_g5nsr2c26n" PRIMARY KEY ("package", "path");

REVOKE ALL ON TABLE "qti"."__stored_wyciv4xk6w" FROM PUBLIC;

CREATE TABLE "qti_traits"."__stored_o6yobz577k" (
  "package" "qti"."__text_223td4tbse",
  "path" "qti"."__text_viybvx6n34",
  "trait" "qti"."item_trait_kind"
);

ALTER TABLE "qti_traits"."__stored_o6yobz577k"
  ALTER COLUMN "package" SET COMPRESSION lz4,
  ALTER COLUMN "path" SET COMPRESSION lz4;

ALTER TABLE "qti_traits"."__stored_o6yobz577k" ADD CONSTRAINT "__item_trait_key_package_path_trait_vqxgvwcvsy" PRIMARY KEY ("package", "path", "trait");

REVOKE ALL ON TABLE "qti_traits"."__stored_o6yobz577k" FROM PUBLIC;

CREATE TABLE "qti_traits"."__stored_4nlw2ykxps" (
  "document" "qti"."__text_viybvx6n34",
  "item_package" "qti"."__text_223td4tbse",
  "package" "qti"."__text_223td4tbse",
  "path" "qti"."__text_viybvx6n34",
  "start" "qti"."__domain_4rhue24ldm",
  "trait" "qti"."item_trait_kind"
);

ALTER TABLE "qti_traits"."__stored_4nlw2ykxps"
  ALTER COLUMN "document" SET COMPRESSION lz4,
  ALTER COLUMN "item_package" SET COMPRESSION lz4,
  ALTER COLUMN "package" SET COMPRESSION lz4,
  ALTER COLUMN "path" SET COMPRESSION lz4;

ALTER TABLE "qti_traits"."__stored_4nlw2ykxps"
  ADD CONSTRAINT "__item_ref_trait_item_key_package_path_start_trait_3ri6w4hvdy" PRIMARY KEY ("package", "path", "start", "trait"),
  ALTER COLUMN "document" SET NOT NULL,
  ALTER COLUMN "item_package" SET NOT NULL;

REVOKE ALL ON TABLE "qti_traits"."__stored_4nlw2ykxps" FROM PUBLIC;

CREATE TABLE "timeback"."__stored_2t5q6mixyv" (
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

ALTER TABLE "timeback"."__stored_2t5q6mixyv" ALTER COLUMN "identifier" SET COMPRESSION lz4;

ALTER TABLE "timeback"."__stored_2t5q6mixyv"
  ADD CONSTRAINT "__current_change_key_at_identifier_kind_esrtzlczn5" PRIMARY KEY ("identifier", "kind", "at"),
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

REVOKE ALL ON TABLE "timeback"."__stored_2t5q6mixyv" FROM PUBLIC;

CREATE UNIQUE INDEX "__current_change_key_identifier_kind_seq_edbcghiuow" ON "timeback"."__stored_2t5q6mixyv" USING btree ("identifier", "kind", "seq");

CREATE UNIQUE INDEX "__current_change_key_identifier_kind_ngkn5h4ldl" ON "timeback"."__stored_2t5q6mixyv" USING btree ("identifier", "kind");

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."__stored_wyciv4xk6w"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti_traits"."__stored_o6yobz577k"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti_traits"."__stored_4nlw2ykxps"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback"."__stored_2t5q6mixyv"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

INSERT INTO "qti"."__stored_wyciv4xk6w" ("package", "path")
SELECT "r1"."c23" AS "package", "r1"."c24" AS "path"
FROM (SELECT DISTINCT "r2"."package", "r2"."path" FROM "qti"."typed_declaration_name" AS "r2" WHERE "r2"."base_type" = 2::smallint AND EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti"."declaration_name" AS "r4" WHERE "r4"."cardinality" = 0::smallint AND "r4"."declaration_kind" = 3::smallint AND "r4"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r4"."package" = "r2"."package" AND "r4"."path" = "r2"."path" AND "r4"."start" = "r2"."start" OFFSET 0) AS "r3"("c17"))) AS "r1"("c23", "c24");

INSERT INTO "qti_traits"."__stored_o6yobz577k" ("package", "path", "trait")
SELECT "r5"."c68" AS "package", "r5"."c69" AS "path", "r5"."c70"::"qti"."item_trait_kind" AS "trait"
FROM ((SELECT "r6"."c68", "r6"."c69", "r6"."c70" FROM (SELECT "r7"."package", "r7"."path", 0::smallint FROM "qti"."item_mode" AS "r7" WHERE "r7"."adaptive" = true OFFSET 0) AS "r6"("c68", "c69", "c70") UNION SELECT "r8"."c68", "r8"."c69", "r8"."c70" FROM (SELECT "r9"."package", "r9"."path", 4::smallint FROM "qti"."item_mode" AS "r9" WHERE "r9"."has_template_processing" = true OFFSET 0) AS "r8"("c68", "c69", "c70") UNION SELECT "r10"."c68", "r10"."c69", "r10"."c70" FROM (SELECT "r11"."package", "r11"."path", 3::smallint FROM "qti"."item_mode" AS "r11" WHERE "r11"."has_partial_credit" = true OFFSET 0) AS "r10"("c68", "c69", "c70") UNION SELECT "r12"."c68", "r12"."c69", "r12"."c70" FROM (SELECT "r13"."package", "r13"."path", 1::smallint FROM "qti"."item_mode" AS "r13" WHERE "r13"."has_autoplay" = true OFFSET 0) AS "r12"("c68", "c69", "c70") UNION SELECT "r14"."c68", "r14"."c69", "r14"."c70" FROM (SELECT "r15"."package", "r15"."path", 6::smallint FROM "qti"."interaction" AS "r15" WHERE "r15"."kind" = 21::smallint OFFSET 0) AS "r14"("c68", "c69", "c70") UNION SELECT "r16"."c68", "r16"."c69", "r16"."c70" FROM (SELECT "r17"."package", "r17"."path", 2::smallint FROM "qti"."typed_declaration_name" AS "r17" WHERE "r17"."base_type" = 10::smallint OFFSET 0) AS "r16"("c68", "c69", "c70") UNION SELECT "r18"."c68", "r18"."c69", "r18"."c70" FROM (SELECT "r19"."package", "r19"."path", 5::smallint FROM "qti"."document" AS "r19" WHERE "r19"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r21"."package" FROM "qti"."__stored_wyciv4xk6w" AS "r21" WHERE "r21"."package" = "r19"."package" AND "r21"."path" = "r19"."path" OFFSET 0) AS "r20"("c63")) OFFSET 0) AS "r18"("c68", "c69", "c70"))) AS "r5"("c68", "c69", "c70");

INSERT INTO "qti_traits"."__stored_4nlw2ykxps" ("document", "item_package", "package", "path", "start", "trait")
SELECT "r23"."c5" AS "document", "r23"."c6" AS "itemPackage", "r22"."package" AS "package", "r22"."path" AS "path", "r22"."start" AS "start", "r22"."trait" AS "trait"
FROM "qti"."item_ref_trait" AS "r22" CROSS JOIN LATERAL (SELECT "r24"."document", "r24"."item_package" FROM "qti"."test_member" AS "r24" WHERE "r22"."package" = "r24"."package" AND "r22"."path" = "r24"."path" AND "r22"."start" = "r24"."start" OFFSET 0) AS "r23"("c5", "c6");

INSERT INTO "timeback"."__stored_2t5q6mixyv" ("at", "created_at", "has_metadata", "has_owner", "has_tools", "identifier", "kind", "metadata_seq", "owner_seq", "revision", "seq", "standing", "tools_seq", "updated_at", "version")
SELECT "r25"."at" AS "at", "r25"."created_at" AS "createdAt", "r25"."has_metadata" AS "hasMetadata", "r25"."has_owner" AS "hasOwner", "r25"."has_tools" AS "hasTools", "r25"."identifier" AS "identifier", "r25"."kind" AS "kind", "r25"."metadata_seq" AS "metadataSeq", "r25"."owner_seq" AS "ownerSeq", "r25"."revision" AS "revision", "r25"."seq" AS "seq", "r25"."standing" AS "standing", "r25"."tools_seq" AS "toolsSeq", "r25"."updated_at" AS "updatedAt", "r25"."version" AS "version"
FROM "timeback_stored"."document_change" AS "r25"
WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r27"."identifier" FROM "timeback_stored"."document_change" AS "r27" WHERE "r27"."prior" = "r25"."seq" AND "r27"."identifier" = "r25"."identifier" AND "r27"."kind" = "r25"."kind" AND "r27"."seq" = LEAST("r25"."seq", 9223372036854775806::bigint) + 1::bigint OFFSET 0) AS "r26"("c40"));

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
  "package" "pg_catalog"."text" COMPRESSION lz4 COLLATE "pg_catalog"."pg_c_utf8" NOT NULL,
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

CREATE TABLE "qti"."__timeback_text_founding_ohruka7y2k" (
  "extractor" smallint NOT NULL,
  "xml" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "__founder" "pg_catalog"."xid8" NOT NULL,
  "__judged" "pg_catalog"."uuid" NOT NULL,
  CONSTRAINT "__timeback_text_founding_pk_q3rfmg3gjg" PRIMARY KEY ("extractor", "xml")
);

REVOKE ALL ON TABLE "qti"."__timeback_text_founding_ohruka7y2k" FROM PUBLIC;

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."__timeback_text_founding_ohruka7y2k"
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

ALTER TABLE "timeback_stored"."choice_rename"
  ADD CONSTRAINT "__choice_rename_fk_identifier_kind_number_xlnaucsrkx" FOREIGN KEY ("identifier", "kind", "number") REFERENCES "timeback_stored"."version_document" ("__identifier_kqi4bee4u6", "kind", "number") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__choice_rename_fk_identifier_kind_number_vyezt6wgqq" FOREIGN KEY ("identifier", "kind", "number", "__predecessor_renames_qgzfzfpdbd", "__index_renames_xw2dlislji") REFERENCES "timeback_stored"."choice_rename" ("identifier", "kind", "number", "__index_renames_xw2dlislji", "__next_renames_fqfga6izt2") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."content_json"
  ADD CONSTRAINT "__content_json_fk_xml_dhyzby6q55" FOREIGN KEY ("xml") REFERENCES "qti"."content" ("digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__content_json_fk_xml_extractor_pred_slots_qp6fc5olno" FOREIGN KEY ("xml", "extractor", "__pred_slots_hbejr7dmuf") REFERENCES "timeback_stored"."json_slot" ("xml", "extractor", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__content_json_fk_xml_extractor_pred_xml_slots_yn4zn7r6nx" FOREIGN KEY ("xml", "extractor", "__pred_xml_slots_gfxzgcev5s") REFERENCES "timeback_stored"."xml_slot" ("xml", "extractor", "place") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."document_change"
  ADD CONSTRAINT "__document_change_fk_kind_identifier_b3d5gap3mx" FOREIGN KEY ("kind", "identifier") REFERENCES "timeback_stored"."document_key" ("kind", "identifier") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__document_change_fk_kind_identifier_version_42oauvyfj4" FOREIGN KEY ("kind", "identifier", "version") REFERENCES "timeback_stored"."version_document" ("kind", "identifier", "number") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__document_change_fk_kind_identifier_pred_seq_psp6wpipj2" FOREIGN KEY ("kind", "identifier", "__pred_seq_jrs27cqvku") REFERENCES "timeback_stored"."document_change" ("kind", "identifier", "seq") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__document_change_fk_source_floor_55odnkko23" FOREIGN KEY ("source", "__floor_7r5lu6i4m5") REFERENCES "timeback_stored"."revision_floor" ("source", "floor") MATCH SIMPLE;

ALTER TABLE "timeback_stored"."document_metadata" ADD CONSTRAINT "__document_metadata_fk_identifier_kind_seq_pred_ib2wofinnu" FOREIGN KEY ("identifier", "kind", "seq", "__pred_strings_joaa4tqfod", "__pred_strings_joaa4tqfod") REFERENCES "timeback_stored"."metadata_string" ("identifier", "kind", "seq", "__index_strings_axgcr22lz4", "__next_strings_c7mjxfxouh") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."document_version"
  ADD CONSTRAINT "__document_version_fk_kind_identifier_swzgqbjztu" FOREIGN KEY ("kind", "identifier") REFERENCES "timeback_stored"."document_key" ("kind", "identifier") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__document_version_fk_kind_identifier_seq_hbzelt6w7r" FOREIGN KEY ("kind", "identifier", "seq") REFERENCES "timeback_stored"."document_change" ("kind", "identifier", "seq") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__document_version_fk_kind_identifier_pred_number_ls73sbk7es" FOREIGN KEY ("kind", "identifier", "__pred_number_paviinjjsj") REFERENCES "timeback_stored"."document_version" ("kind", "identifier", "number") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."json_slot"
  ADD CONSTRAINT "__json_slot_fk_xml_extractor_octets_slots_5x7mr7gxkx" FOREIGN KEY ("xml", "extractor", "octets", "slots") REFERENCES "timeback_stored"."content_json" ("xml", "extractor", "octets", "slots") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__json_slot_fk_xml_extractor_pred_place_after_o4rsxhtd6x" FOREIGN KEY ("xml", "extractor", "__pred_place_py3ks2odc7", "after") REFERENCES "timeback_stored"."json_slot" ("xml", "extractor", "place", "to") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."json_slot_media" ADD CONSTRAINT "__json_slot_media_fk_xml_extractor_place_fill_exd5bakmvy" FOREIGN KEY ("xml", "extractor", "place", "fill") REFERENCES "timeback_stored"."json_slot" ("xml", "extractor", "place", "fill") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."json_slot_reference" ADD CONSTRAINT "__json_slot_reference_fk_xml_extractor_place_fill_gj7whve5mw" FOREIGN KEY ("xml", "extractor", "place", "fill") REFERENCES "timeback_stored"."json_slot" ("xml", "extractor", "place", "fill") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."metadata_string"
  ADD CONSTRAINT "__metadata_string_fk_identifier_kind_seq_2xko2ymzy4" FOREIGN KEY ("identifier", "kind", "seq") REFERENCES "timeback_stored"."document_metadata" ("__identifier_ebc53g5epm", "kind", "seq") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__metadata_string_fk_identifier_kind_seq_cypejlivk5" FOREIGN KEY ("identifier", "kind", "seq", "__predecessor_strings_dvd7mt5n24", "__index_strings_axgcr22lz4") REFERENCES "timeback_stored"."metadata_string" ("identifier", "kind", "seq", "__index_strings_axgcr22lz4", "__next_strings_c7mjxfxouh") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."package_bundle" ADD CONSTRAINT "__package_bundle_fk_package_ufdwieh7e7" FOREIGN KEY ("package") REFERENCES "qti"."package" ("package") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."reference_target"
  ADD CONSTRAINT "__reference_target_fk_package_dtqgmnbhvw" FOREIGN KEY ("package") REFERENCES "timeback_stored"."package_bundle" ("package") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__reference_target_fk_package_path_start_name_ref_apwtx3c6tz" FOREIGN KEY ("package", "path", "start", "name", "ref_kind", "scope") REFERENCES "qti"."document_reference" ("package", "path", "start", "name", "kind", "scope") MATCH SIMPLE;

ALTER TABLE "timeback_stored"."test_tool"
  ADD CONSTRAINT "__test_tool_fk_identifier_kind_seq_jue3dierma" FOREIGN KEY ("identifier", "kind", "seq") REFERENCES "timeback_stored"."test_tools" ("__identifier_viqbpd6b4b", "kind", "seq") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__test_tool_fk_identifier_kind_seq_predecessor_lawlgyumzr" FOREIGN KEY ("identifier", "kind", "seq", "__predecessor_tools_eaox2qezsm", "__index_tools_bteol4cbju") REFERENCES "timeback_stored"."test_tool" ("identifier", "kind", "seq", "__index_tools_bteol4cbju", "__next_tools_iwl72nvoj2") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."test_tools" ADD CONSTRAINT "__test_tools_fk_identifier_kind_seq_pred_tools_pred_ciwzaudtiw" FOREIGN KEY ("identifier", "kind", "seq", "__pred_tools_c2n5zr3pzc", "__pred_tools_c2n5zr3pzc") REFERENCES "timeback_stored"."test_tool" ("identifier", "kind", "seq", "__index_tools_bteol4cbju", "__next_tools_iwl72nvoj2") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."version_document"
  ADD CONSTRAINT "__version_document_fk_body_digest_grtdmjpl4x" FOREIGN KEY ("body_digest") REFERENCES "timeback_stored"."body_content" ("body_digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_document_fk_digest_extractor_ktd25bpbxg" FOREIGN KEY ("digest", "extractor") REFERENCES "timeback_stored"."content_json" ("xml", "extractor") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_document_fk_identifier_kind_number_pred_mnbklli5cx" FOREIGN KEY ("identifier", "kind", "number", "__pred_renames_bzecpjujl3", "__pred_renames_bzecpjujl3") REFERENCES "timeback_stored"."choice_rename" ("identifier", "kind", "number", "__index_renames_xw2dlislji", "__next_renames_fqfga6izt2") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_document_fk_identifier_kind_number_pred_mmh3ypu7qc" FOREIGN KEY ("identifier", "kind", "number", "__pred_repairs_sr6vxc25vs", "__pred_repairs_sr6vxc25vs") REFERENCES "timeback_stored"."version_repair" ("identifier", "kind", "number", "__index_repairs_kwcqvnhtps", "__next_repairs_kwozk3tupx") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_document_fk_kind_identifier_name_guyudwagzf" FOREIGN KEY ("kind", "identifier", "name") REFERENCES "timeback_stored"."document_key" ("kind", "identifier", "name") MATCH SIMPLE,
  ADD CONSTRAINT "__version_document_fk_package_nrxbps7ixo" FOREIGN KEY ("package") REFERENCES "timeback_stored"."package_bundle" ("package") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_document_fk_package_path_kind_name_digest_hklt4qyzaf" FOREIGN KEY ("package", "path", "kind", "name", "digest", "extractor") REFERENCES "qti"."document" ("package", "path", "root", "identifier", "digest", "extractor") MATCH SIMPLE;

ALTER TABLE "timeback_stored"."version_repair"
  ADD CONSTRAINT "__version_repair_fk_identifier_kind_number_yt63ep2zju" FOREIGN KEY ("identifier", "kind", "number") REFERENCES "timeback_stored"."version_document" ("__identifier_fljrklssik", "kind", "number") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_repair_fk_identifier_kind_number_tvqyqx2alt" FOREIGN KEY ("identifier", "kind", "number", "__predecessor_repairs_is7bqjwlzb", "__index_repairs_kwcqvnhtps") REFERENCES "timeback_stored"."version_repair" ("identifier", "kind", "number", "__index_repairs_kwcqvnhtps", "__next_repairs_kwozk3tupx") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."xml_slot"
  ADD CONSTRAINT "__xml_slot_fk_xml_extractor_slots_7l3i66d2v3" FOREIGN KEY ("xml", "extractor", "slots") REFERENCES "timeback_stored"."content_json" ("xml", "extractor", "xml_slots") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__xml_slot_fk_xml_extractor_pred_place_after_v6ginw6bvc" FOREIGN KEY ("xml", "extractor", "__pred_place_py3ks2odc7", "after") REFERENCES "timeback_stored"."xml_slot" ("xml", "extractor", "place", "to") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__xml_slot_fk_xml_octets_2jkqbzr4ww" FOREIGN KEY ("xml", "octets") REFERENCES "qti"."content" ("digest", "octets") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."xml_slot_media" ADD CONSTRAINT "__xml_slot_media_fk_xml_extractor_place_fill_i7k7qow3fv" FOREIGN KEY ("xml", "extractor", "place", "fill") REFERENCES "timeback_stored"."xml_slot" ("xml", "extractor", "place", "fill") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."xml_slot_reference" ADD CONSTRAINT "__xml_slot_reference_fk_xml_extractor_place_fill_n5pqlqltwo" FOREIGN KEY ("xml", "extractor", "place", "fill") REFERENCES "timeback_stored"."xml_slot" ("xml", "extractor", "place", "fill") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

COMMENT ON CONSTRAINT "__adaptive_pool_item_pk_7p5v5txdfc" ON "qti"."adaptive_pool_item" IS 'primary key of AdaptivePoolItem';

COMMENT ON CONSTRAINT "__adaptive_pool_item_nfc_document_yo6e7uzaus" ON "qti"."adaptive_pool_item" IS 'NFC check of AdaptivePoolItem.document';

COMMENT ON CONSTRAINT "__adaptive_pool_item_nfc_item_apggqhx4tj" ON "qti"."adaptive_pool_item" IS 'NFC check of AdaptivePoolItem.item';

COMMENT ON CONSTRAINT "__adaptive_pool_item_nfc_item_package_oi4xol7z25" ON "qti"."adaptive_pool_item" IS 'NFC check of AdaptivePoolItem.itemPackage';

COMMENT ON CONSTRAINT "__adaptive_pool_item_nfc_package_73c6dqq5ty" ON "qti"."adaptive_pool_item" IS 'NFC check of AdaptivePoolItem.package';

COMMENT ON CONSTRAINT "__adaptive_pool_item_nfc_path_hfbn7et7ee" ON "qti"."adaptive_pool_item" IS 'NFC check of AdaptivePoolItem.path';

COMMENT ON CONSTRAINT "__adaptive_ref_pk_7e4epumuex" ON "qti"."adaptive_ref" IS 'primary key of AdaptiveRef';

COMMENT ON CONSTRAINT "__adaptive_ref_nfc_href_apteifvfw7" ON "qti"."adaptive_ref" IS 'NFC check of AdaptiveRef.href';

COMMENT ON CONSTRAINT "__adaptive_ref_nfc_package_spwbigeym7" ON "qti"."adaptive_ref" IS 'NFC check of AdaptiveRef.package';

COMMENT ON CONSTRAINT "__adaptive_ref_nfc_path_z3h3nembtx" ON "qti"."adaptive_ref" IS 'NFC check of AdaptiveRef.path';

COMMENT ON CONSTRAINT "__adaptive_ref_target_pk_l7joiwo4pk" ON "qti"."adaptive_ref_target" IS 'primary key of AdaptiveRefTarget';

COMMENT ON CONSTRAINT "__adaptive_ref_target_nfc_package_geffpldnst" ON "qti"."adaptive_ref_target" IS 'NFC check of AdaptiveRefTarget.package';

COMMENT ON CONSTRAINT "__adaptive_ref_target_nfc_path_gd264surhf" ON "qti"."adaptive_ref_target" IS 'NFC check of AdaptiveRefTarget.path';

COMMENT ON CONSTRAINT "__adaptive_ref_target_nfc_target_xdx7g5crpc" ON "qti"."adaptive_ref_target" IS 'NFC check of AdaptiveRefTarget.target';

COMMENT ON CONSTRAINT "__adaptive_section_pk_3pcfhmjled" ON "qti"."adaptive_section" IS 'primary key of AdaptiveSection';

COMMENT ON CONSTRAINT "__adaptive_section_nfc_engine_nrsueqc47o" ON "qti"."adaptive_section" IS 'NFC check of AdaptiveSection.engine';

COMMENT ON CONSTRAINT "__adaptive_section_nfc_identifier_pqwhj5aqwr" ON "qti"."adaptive_section" IS 'NFC check of AdaptiveSection.identifier';

COMMENT ON CONSTRAINT "__adaptive_section_nfc_package_5zllsknscq" ON "qti"."adaptive_section" IS 'NFC check of AdaptiveSection.package';

COMMENT ON CONSTRAINT "__adaptive_section_nfc_path_pbzveot4rk" ON "qti"."adaptive_section" IS 'NFC check of AdaptiveSection.path';

COMMENT ON CONSTRAINT "__choice_pk_lpz37hc34u" ON "qti"."choice" IS 'primary key of Choice';

COMMENT ON CONSTRAINT "__choice_nfc_identifier_hocn3lje46" ON "qti"."choice" IS 'NFC check of Choice.identifier';

COMMENT ON CONSTRAINT "__choice_nfc_package_jej6wlehvy" ON "qti"."choice" IS 'NFC check of Choice.package';

COMMENT ON CONSTRAINT "__choice_nfc_path_xbaitjjsiu" ON "qti"."choice" IS 'NFC check of Choice.path';

COMMENT ON CONSTRAINT "__choice_nfc_response_identifier_vxnvdck4lt" ON "qti"."choice" IS 'NFC check of Choice.responseIdentifier';

COMMENT ON CONSTRAINT "__content_pk_adlxdbxsih" ON "qti"."content" IS 'primary key of Content';

COMMENT ON CONSTRAINT "__content_check_content_pk_digest_kmemxx44om" ON "qti"."content" IS 'check of Content for law primary key Content(digest)';

COMMENT ON CONSTRAINT "__content_key_digest_octets_2qfl2h2j5a" ON "qti"."content" IS 'key Content(digest, octets)';

COMMENT ON CONSTRAINT "__content_nfc_text_raauh4wg3v" ON "qti"."content" IS 'NFC check of Content.text';

COMMENT ON CONSTRAINT "__custom_operator_call_pk_irg4nv7a3b" ON "qti"."custom_operator_call" IS 'primary key of CustomOperatorCall';

COMMENT ON CONSTRAINT "__custom_operator_call_nfc_class_name_2w7zeif5ik" ON "qti"."custom_operator_call" IS 'NFC check of CustomOperatorCall.className';

COMMENT ON CONSTRAINT "__custom_operator_call_nfc_package_3yuwwufhli" ON "qti"."custom_operator_call" IS 'NFC check of CustomOperatorCall.package';

COMMENT ON CONSTRAINT "__custom_operator_call_nfc_path_7fohdtyx4u" ON "qti"."custom_operator_call" IS 'NFC check of CustomOperatorCall.path';

COMMENT ON CONSTRAINT "__custom_operator_definition_pk_kgofkkpsq2" ON "qti"."custom_operator_definition" IS 'primary key of CustomOperatorDefinition';

COMMENT ON CONSTRAINT "__custom_operator_definition_nfc_definition_xzbu56o6qi" ON "qti"."custom_operator_definition" IS 'NFC check of CustomOperatorDefinition.definition';

COMMENT ON CONSTRAINT "__custom_operator_definition_nfc_package_kjada54weq" ON "qti"."custom_operator_definition" IS 'NFC check of CustomOperatorDefinition.package';

COMMENT ON CONSTRAINT "__custom_operator_definition_nfc_path_xgmj4hl2br" ON "qti"."custom_operator_definition" IS 'NFC check of CustomOperatorDefinition.path';

COMMENT ON CONSTRAINT "__custom_operator_operand_pk_u7clxtqcs3" ON "qti"."custom_operator_operand" IS 'primary key of CustomOperatorOperand';

COMMENT ON CONSTRAINT "__custom_operator_operand_key_package_path_operator_x5j6lpfc3f" ON "qti"."custom_operator_operand" IS 'key CustomOperatorOperand(package, path, operator, rank, kind)';

COMMENT ON CONSTRAINT "__custom_operator_operand_nfc_package_g6nwu3ocwu" ON "qti"."custom_operator_operand" IS 'NFC check of CustomOperatorOperand.package';

COMMENT ON CONSTRAINT "__custom_operator_operand_nfc_path_coahss7m7y" ON "qti"."custom_operator_operand" IS 'NFC check of CustomOperatorOperand.path';

COMMENT ON CONSTRAINT "__declaration_name_pk_dn7lm6didd" ON "qti"."declaration_name" IS 'primary key of DeclarationName';

COMMENT ON CONSTRAINT "__declaration_name_key_package_path_identifier_chs6u4yn2z" ON "qti"."declaration_name" IS 'key DeclarationName(package, path, identifier)';

COMMENT ON CONSTRAINT "__declaration_name_key_package_path_identifier_flr2shtfhf" ON "qti"."declaration_name" IS 'key DeclarationName(package, path, identifier, declarationKind)';

COMMENT ON CONSTRAINT "__declaration_name_key_package_path_start_66hxnruycy" ON "qti"."declaration_name" IS 'key DeclarationName(package, path, start, identifier, declarationKind, cardinality)';

COMMENT ON CONSTRAINT "__declaration_name_key_package_path_start_x36kb2rq6a" ON "qti"."declaration_name" IS 'key DeclarationName(package, path, start, declarationKind)';

COMMENT ON CONSTRAINT "__declaration_name_nfc_identifier_a5zr3fpziu" ON "qti"."declaration_name" IS 'NFC check of DeclarationName.identifier';

COMMENT ON CONSTRAINT "__declaration_name_nfc_package_nredrx7sgg" ON "qti"."declaration_name" IS 'NFC check of DeclarationName.package';

COMMENT ON CONSTRAINT "__declaration_name_nfc_path_etf7flivwc" ON "qti"."declaration_name" IS 'NFC check of DeclarationName.path';

COMMENT ON CONSTRAINT "__digital_material_pk_gkvnsmfxzr" ON "qti"."digital_material" IS 'primary key of DigitalMaterial';

COMMENT ON CONSTRAINT "__digital_material_nfc_href_yo2woggme5" ON "qti"."digital_material" IS 'NFC check of DigitalMaterial.href';

COMMENT ON CONSTRAINT "__digital_material_nfc_mime_type_er6eypqzvi" ON "qti"."digital_material" IS 'NFC check of DigitalMaterial.mimeType';

COMMENT ON CONSTRAINT "__digital_material_nfc_package_riussy3liv" ON "qti"."digital_material" IS 'NFC check of DigitalMaterial.package';

COMMENT ON CONSTRAINT "__digital_material_nfc_path_dho5erlkev" ON "qti"."digital_material" IS 'NFC check of DigitalMaterial.path';

COMMENT ON CONSTRAINT "__digital_material_nfc_target_uunhzpbwwm" ON "qti"."digital_material" IS 'NFC check of DigitalMaterial.target';

COMMENT ON CONSTRAINT "__document_pk_4kx3ps5ktb" ON "qti"."document" IS 'primary key of Document';

COMMENT ON CONSTRAINT "__document_key_package_path_root_33gr5e42ms" ON "qti"."document" IS 'key Document(package, path, root)';

COMMENT ON CONSTRAINT "__document_key_package_path_identifier_root_rl46gyxmyf" ON "qti"."document" IS 'key Document(package, path, identifier, root)';

COMMENT ON CONSTRAINT "__document_key_package_path_root_identifier_digest_d42v4wmf23" ON "qti"."document" IS 'key Document(package, path, root, identifier, digest, extractor)';

COMMENT ON CONSTRAINT "__document_nfc_identifier_46m7qk6z3b" ON "qti"."document" IS 'NFC check of Document.identifier';

COMMENT ON CONSTRAINT "__document_nfc_package_2dxq3g4ezh" ON "qti"."document" IS 'NFC check of Document.package';

COMMENT ON CONSTRAINT "__document_nfc_path_4buwadz2vj" ON "qti"."document" IS 'NFC check of Document.path';

COMMENT ON CONSTRAINT "__document_reference_pk_mgr56kxigz" ON "qti"."document_reference" IS 'primary key of DocumentReference';

COMMENT ON CONSTRAINT "__document_reference_key_package_path_start_name_ebl73s6b7u" ON "qti"."document_reference" IS 'key DocumentReference(package, path, start, name, kind)';

COMMENT ON CONSTRAINT "__document_reference_key_package_path_start_name_djm4gwcfps" ON "qti"."document_reference" IS 'key DocumentReference(package, path, start, name, kind, scope)';

COMMENT ON CONSTRAINT "__document_reference_nfc_package_z5l4xd42p3" ON "qti"."document_reference" IS 'NFC check of DocumentReference.package';

COMMENT ON CONSTRAINT "__document_reference_nfc_path_y2vahb3ba2" ON "qti"."document_reference" IS 'NFC check of DocumentReference.path';

COMMENT ON CONSTRAINT "__foreign_prefixed_read_pk_nhv5fayhu2" ON "qti"."foreign_prefixed_read" IS 'primary key of ForeignPrefixedRead';

COMMENT ON CONSTRAINT "__foreign_prefixed_read_nfc_document_nn6idik6hb" ON "qti"."foreign_prefixed_read" IS 'NFC check of ForeignPrefixedRead.document';

COMMENT ON CONSTRAINT "__foreign_prefixed_read_nfc_identifier_utummfnm4d" ON "qti"."foreign_prefixed_read" IS 'NFC check of ForeignPrefixedRead.identifier';

COMMENT ON CONSTRAINT "__foreign_prefixed_read_nfc_item_package_lcxddv5ee3" ON "qti"."foreign_prefixed_read" IS 'NFC check of ForeignPrefixedRead.itemPackage';

COMMENT ON CONSTRAINT "__foreign_prefixed_read_nfc_package_ylvjvgz26t" ON "qti"."foreign_prefixed_read" IS 'NFC check of ForeignPrefixedRead.package';

COMMENT ON CONSTRAINT "__foreign_prefixed_read_nfc_path_hc53gqg4s6" ON "qti"."foreign_prefixed_read" IS 'NFC check of ForeignPrefixedRead.path';

COMMENT ON CONSTRAINT "__interaction_pk_6gsxu3brgo" ON "qti"."interaction" IS 'primary key of Interaction';

COMMENT ON CONSTRAINT "__interaction_key_package_path_response_identifier_zr26m6jciu" ON "qti"."interaction" IS 'key Interaction(package, path, responseIdentifier)';

COMMENT ON CONSTRAINT "__interaction_key_package_path_start_response_m3572qc3rh" ON "qti"."interaction" IS 'key Interaction(package, path, start, responseIdentifier)';

COMMENT ON CONSTRAINT "__interaction_key_package_path_start_kind_ceelp3hzmb" ON "qti"."interaction" IS 'key Interaction(package, path, start, kind)';

COMMENT ON CONSTRAINT "__interaction_subset_declaration_kind_63xhyyv4ac" ON "qti"."interaction" IS 'closed id subset check of Interaction.declarationKind';

COMMENT ON CONSTRAINT "__interaction_nfc_package_5vu5sbvw3g" ON "qti"."interaction" IS 'NFC check of Interaction.package';

COMMENT ON CONSTRAINT "__interaction_nfc_path_p3h5cwaxoq" ON "qti"."interaction" IS 'NFC check of Interaction.path';

COMMENT ON CONSTRAINT "__interaction_nfc_response_identifier_3sx7dnmkoj" ON "qti"."interaction" IS 'NFC check of Interaction.responseIdentifier';

COMMENT ON CONSTRAINT "__interaction_expected_length_pk_zb4ue434tm" ON "qti"."interaction_expected_length" IS 'primary key of InteractionExpectedLength';

COMMENT ON CONSTRAINT "__interaction_expected_length_nfc_package_4niuguqarp" ON "qti"."interaction_expected_length" IS 'NFC check of InteractionExpectedLength.package';

COMMENT ON CONSTRAINT "__interaction_expected_length_nfc_path_jfx27p3fov" ON "qti"."interaction_expected_length" IS 'NFC check of InteractionExpectedLength.path';

COMMENT ON CONSTRAINT "__interaction_expected_lines_pk_tlbotxxtyg" ON "qti"."interaction_expected_lines" IS 'primary key of InteractionExpectedLines';

COMMENT ON CONSTRAINT "__interaction_expected_lines_nfc_package_kmrj7anmmp" ON "qti"."interaction_expected_lines" IS 'NFC check of InteractionExpectedLines.package';

COMMENT ON CONSTRAINT "__interaction_expected_lines_nfc_path_7lfrqvq4x5" ON "qti"."interaction_expected_lines" IS 'NFC check of InteractionExpectedLines.path';

COMMENT ON CONSTRAINT "__item_mode_pk_rmbrjefggb" ON "qti"."item_mode" IS 'primary key of ItemMode';

COMMENT ON CONSTRAINT "__item_mode_subset_root_u7xxkwfhs3" ON "qti"."item_mode" IS 'closed id subset check of ItemMode.root';

COMMENT ON CONSTRAINT "__item_mode_nfc_package_kamluowozl" ON "qti"."item_mode" IS 'NFC check of ItemMode.package';

COMMENT ON CONSTRAINT "__item_mode_nfc_path_bwrqxsbpt4" ON "qti"."item_mode" IS 'NFC check of ItemMode.path';

COMMENT ON CONSTRAINT "__item_ref_section_pk_hvikzxwy35" ON "qti"."item_ref_section" IS 'primary key of ItemRefSection';

COMMENT ON CONSTRAINT "__item_ref_section_nfc_identifier_jgqsmw7wnh" ON "qti"."item_ref_section" IS 'NFC check of ItemRefSection.identifier';

COMMENT ON CONSTRAINT "__item_ref_section_nfc_package_i2hzluvu3b" ON "qti"."item_ref_section" IS 'NFC check of ItemRefSection.package';

COMMENT ON CONSTRAINT "__item_ref_section_nfc_path_ycaiz5635p" ON "qti"."item_ref_section" IS 'NFC check of ItemRefSection.path';

COMMENT ON CONSTRAINT "__item_ref_trait_pk_cxyxdyjh2o" ON "qti"."item_ref_trait" IS 'primary key of ItemRefTrait';

COMMENT ON CONSTRAINT "__item_ref_trait_nfc_package_su62tw6aia" ON "qti"."item_ref_trait" IS 'NFC check of ItemRefTrait.package';

COMMENT ON CONSTRAINT "__item_ref_trait_nfc_path_hhcabcrp25" ON "qti"."item_ref_trait" IS 'NFC check of ItemRefTrait.path';

COMMENT ON CONSTRAINT "__late_submission_pk_titaod5ytj" ON "qti"."late_submission" IS 'primary key of LateSubmission';

COMMENT ON CONSTRAINT "__late_submission_nfc_package_gw4ph47ftt" ON "qti"."late_submission" IS 'NFC check of LateSubmission.package';

COMMENT ON CONSTRAINT "__late_submission_nfc_path_i262qleesw" ON "qti"."late_submission" IS 'NFC check of LateSubmission.path';

COMMENT ON CONSTRAINT "__max_attempts_pk_knevuon7o4" ON "qti"."max_attempts" IS 'primary key of MaxAttempts';

COMMENT ON CONSTRAINT "__max_attempts_nfc_package_e6wytc3xhu" ON "qti"."max_attempts" IS 'NFC check of MaxAttempts.package';

COMMENT ON CONSTRAINT "__max_attempts_nfc_path_2bhyzo6r2d" ON "qti"."max_attempts" IS 'NFC check of MaxAttempts.path';

COMMENT ON CONSTRAINT "__max_time_pk_mp4yxnznsv" ON "qti"."max_time" IS 'primary key of MaxTime';

COMMENT ON CONSTRAINT "__max_time_nfc_package_fhprkm2f2c" ON "qti"."max_time" IS 'NFC check of MaxTime.package';

COMMENT ON CONSTRAINT "__max_time_nfc_path_mfhwiwopck" ON "qti"."max_time" IS 'NFC check of MaxTime.path';

COMMENT ON CONSTRAINT "__media_pk_scp4yymok4" ON "qti"."media" IS 'primary key of Media';

COMMENT ON CONSTRAINT "__media_nfc_package_mxw7ymnva4" ON "qti"."media" IS 'NFC check of Media.package';

COMMENT ON CONSTRAINT "__media_nfc_path_icmughdchf" ON "qti"."media" IS 'NFC check of Media.path';

COMMENT ON CONSTRAINT "__media_reference_pk_xncuwxx7be" ON "qti"."media_reference" IS 'primary key of MediaReference';

COMMENT ON CONSTRAINT "__media_reference_nfc_package_i5lqcrbwav" ON "qti"."media_reference" IS 'NFC check of MediaReference.package';

COMMENT ON CONSTRAINT "__media_reference_nfc_path_hzj7wulwub" ON "qti"."media_reference" IS 'NFC check of MediaReference.path';

COMMENT ON CONSTRAINT "__media_reference_nfc_target_2lngmjiork" ON "qti"."media_reference" IS 'NFC check of MediaReference.target';

COMMENT ON CONSTRAINT "__min_time_pk_u6lo4nrhad" ON "qti"."min_time" IS 'primary key of MinTime';

COMMENT ON CONSTRAINT "__min_time_nfc_package_yrcnwv6yrf" ON "qti"."min_time" IS 'NFC check of MinTime.package';

COMMENT ON CONSTRAINT "__min_time_nfc_path_cusqb7f5tq" ON "qti"."min_time" IS 'NFC check of MinTime.path';

COMMENT ON CONSTRAINT "__normal_maximum_pk_zlhcz2bseu" ON "qti"."normal_maximum" IS 'primary key of NormalMaximum';

COMMENT ON CONSTRAINT "__normal_maximum_subset_declaration_kind_xahjiiwpol" ON "qti"."normal_maximum" IS 'closed id subset check of NormalMaximum.declarationKind';

COMMENT ON CONSTRAINT "__normal_maximum_nfc_package_bacs5tc63p" ON "qti"."normal_maximum" IS 'NFC check of NormalMaximum.package';

COMMENT ON CONSTRAINT "__normal_maximum_nfc_path_jrobidadqx" ON "qti"."normal_maximum" IS 'NFC check of NormalMaximum.path';

COMMENT ON CONSTRAINT "__operand_literal_pk_qf756jubty" ON "qti"."operand_literal" IS 'primary key of OperandLiteral';

COMMENT ON CONSTRAINT "__operand_literal_subset_kind_km2xcemvfn" ON "qti"."operand_literal" IS 'closed id subset check of OperandLiteral.kind';

COMMENT ON CONSTRAINT "__operand_literal_nfc_package_afds7ybwhj" ON "qti"."operand_literal" IS 'NFC check of OperandLiteral.package';

COMMENT ON CONSTRAINT "__operand_literal_nfc_path_4o2dukee57" ON "qti"."operand_literal" IS 'NFC check of OperandLiteral.path';

COMMENT ON CONSTRAINT "__operand_literal_nfc_text_rzwnyi5lp6" ON "qti"."operand_literal" IS 'NFC check of OperandLiteral.text';

COMMENT ON CONSTRAINT "__operand_variable_pk_vovdjiw7vz" ON "qti"."operand_variable" IS 'primary key of OperandVariable';

COMMENT ON CONSTRAINT "__operand_variable_subset_kind_7pn6cckvuu" ON "qti"."operand_variable" IS 'closed id subset check of OperandVariable.kind';

COMMENT ON CONSTRAINT "__operand_variable_nfc_identifier_kabwl5nlgu" ON "qti"."operand_variable" IS 'NFC check of OperandVariable.identifier';

COMMENT ON CONSTRAINT "__operand_variable_nfc_package_z7kricotok" ON "qti"."operand_variable" IS 'NFC check of OperandVariable.package';

COMMENT ON CONSTRAINT "__operand_variable_nfc_path_jjagpl6dg3" ON "qti"."operand_variable" IS 'NFC check of OperandVariable.path';

COMMENT ON CONSTRAINT "__outcome_external_scored_pk_fw7be37yav" ON "qti"."outcome_external_scored" IS 'primary key of OutcomeExternalScored';

COMMENT ON CONSTRAINT "__outcome_external_scored_subset_declaration_kind_wpd4tde4lc" ON "qti"."outcome_external_scored" IS 'closed id subset check of OutcomeExternalScored.declarationKind';

COMMENT ON CONSTRAINT "__outcome_external_scored_nfc_package_dx4sognaen" ON "qti"."outcome_external_scored" IS 'NFC check of OutcomeExternalScored.package';

COMMENT ON CONSTRAINT "__outcome_external_scored_nfc_path_jft3fhu3j2" ON "qti"."outcome_external_scored" IS 'NFC check of OutcomeExternalScored.path';

COMMENT ON CONSTRAINT "__outcome_hidden_from_candidate_pk_2ws2lbibvl" ON "qti"."outcome_hidden_from_candidate" IS 'primary key of OutcomeHiddenFromCandidate';

COMMENT ON CONSTRAINT "__outcome_hidden_from_candidate_subset_declaration_zhwqzx6f2j" ON "qti"."outcome_hidden_from_candidate" IS 'closed id subset check of OutcomeHiddenFromCandidate.declarationKind';

COMMENT ON CONSTRAINT "__outcome_hidden_from_candidate_nfc_package_bvd7i6xxw4" ON "qti"."outcome_hidden_from_candidate" IS 'NFC check of OutcomeHiddenFromCandidate.package';

COMMENT ON CONSTRAINT "__outcome_hidden_from_candidate_nfc_path_7opoiwxst7" ON "qti"."outcome_hidden_from_candidate" IS 'NFC check of OutcomeHiddenFromCandidate.path';

COMMENT ON CONSTRAINT "__package_pk_sg2cyzxgtm" ON "qti"."package" IS 'primary key of Package';

COMMENT ON CONSTRAINT "__package_nfc_package_7qxunnhtwp" ON "qti"."package" IS 'NFC check of Package.package';

COMMENT ON CONSTRAINT "__package_manifest_pk_afbn6uatbh" ON "qti"."package_manifest" IS 'primary key of PackageManifest';

COMMENT ON CONSTRAINT "__package_manifest_nfc_package_cnjsljwsui" ON "qti"."package_manifest" IS 'NFC check of PackageManifest.package';

COMMENT ON CONSTRAINT "__packaged_reference_pk_djx6s5s3en" ON "qti"."packaged_reference" IS 'primary key of PackagedReference';

COMMENT ON CONSTRAINT "__packaged_reference_check_packaged_reference_in_n2stl7g556" ON "qti"."packaged_reference" IS 'check of PackagedReference for law PackagedReference(kind, targetRoot) in RefKindRoot(kind, root)';

COMMENT ON CONSTRAINT "__packaged_reference_subset_scope_lh366aljkc" ON "qti"."packaged_reference" IS 'closed id subset check of PackagedReference.scope';

COMMENT ON CONSTRAINT "__packaged_reference_nfc_package_w7sanm6ctq" ON "qti"."packaged_reference" IS 'NFC check of PackagedReference.package';

COMMENT ON CONSTRAINT "__packaged_reference_nfc_path_b6nqshymjj" ON "qti"."packaged_reference" IS 'NFC check of PackagedReference.path';

COMMENT ON CONSTRAINT "__packaged_reference_nfc_target_44gjwjctcz" ON "qti"."packaged_reference" IS 'NFC check of PackagedReference.target';

COMMENT ON CONSTRAINT "__rubric_block_view_pk_x6fcqoam6a" ON "qti"."rubric_block_view" IS 'primary key of RubricBlockView';

COMMENT ON CONSTRAINT "__rubric_block_view_nfc_package_fwszhipavx" ON "qti"."rubric_block_view" IS 'NFC check of RubricBlockView.package';

COMMENT ON CONSTRAINT "__rubric_block_view_nfc_path_uwfdvx4iwc" ON "qti"."rubric_block_view" IS 'NFC check of RubricBlockView.path';

COMMENT ON CONSTRAINT "__scope_pk_w7pzyk6tic" ON "qti"."scope" IS 'primary key of Scope';

COMMENT ON CONSTRAINT "__scope_key_package_path_start_scope_kind_erimpcssfj" ON "qti"."scope" IS 'key Scope(package, path, start, scopeKind)';

COMMENT ON CONSTRAINT "__scope_nfc_package_4a7okfc2j5" ON "qti"."scope" IS 'NFC check of Scope.package';

COMMENT ON CONSTRAINT "__scope_nfc_path_ddm4oln3lv" ON "qti"."scope" IS 'NFC check of Scope.path';

COMMENT ON CONSTRAINT "__scorer_rubric_pk_lf2p6qpdlq" ON "qti"."scorer_rubric" IS 'primary key of ScorerRubric';

COMMENT ON CONSTRAINT "__scorer_rubric_key_package_path_id_ipftwpdeu3" ON "qti"."scorer_rubric" IS 'key ScorerRubric(package, path, id)';

COMMENT ON CONSTRAINT "__scorer_rubric_subset_view_ilkbyipdut" ON "qti"."scorer_rubric" IS 'closed id subset check of ScorerRubric.view';

COMMENT ON CONSTRAINT "__scorer_rubric_nfc_id_d3sxjladwg" ON "qti"."scorer_rubric" IS 'NFC check of ScorerRubric.id';

COMMENT ON CONSTRAINT "__scorer_rubric_nfc_package_mqvmw3jmet" ON "qti"."scorer_rubric" IS 'NFC check of ScorerRubric.package';

COMMENT ON CONSTRAINT "__scorer_rubric_nfc_path_7f3fzrnsfv" ON "qti"."scorer_rubric" IS 'NFC check of ScorerRubric.path';

COMMENT ON CONSTRAINT "__scorer_rubric_nfc_use_kld5ehh5uw" ON "qti"."scorer_rubric" IS 'NFC check of ScorerRubric.use';

COMMENT ON CONSTRAINT "__section_pk_z4zr6k2j4z" ON "qti"."section" IS 'primary key of Section';

COMMENT ON CONSTRAINT "__section_key_package_path_identifier_yp5labf3dm" ON "qti"."section" IS 'key Section(package, path, identifier)';

COMMENT ON CONSTRAINT "__section_key_package_path_start_part_ugjfrqdtmq" ON "qti"."section" IS 'key Section(package, path, start, part)';

COMMENT ON CONSTRAINT "__section_key_package_path_start_identifier_part_dn65bco4kl" ON "qti"."section" IS 'key Section(package, path, start, identifier, part)';

COMMENT ON CONSTRAINT "__section_key_package_path_start_identifier_noztdixwas" ON "qti"."section" IS 'key Section(package, path, start, identifier)';

COMMENT ON CONSTRAINT "__section_subset_scope_kind_4pmk3ftdc7" ON "qti"."section" IS 'closed id subset check of Section.scopeKind';

COMMENT ON CONSTRAINT "__section_nfc_identifier_s6lqqhhevx" ON "qti"."section" IS 'NFC check of Section.identifier';

COMMENT ON CONSTRAINT "__section_nfc_package_takle5f6do" ON "qti"."section" IS 'NFC check of Section.package';

COMMENT ON CONSTRAINT "__section_nfc_path_7sfnt3jplf" ON "qti"."section" IS 'NFC check of Section.path';

COMMENT ON CONSTRAINT "__section_shuffle_pk_alnhymmsy7" ON "qti"."section_shuffle" IS 'primary key of SectionShuffle';

COMMENT ON CONSTRAINT "__section_shuffle_nfc_package_jblmyvimqa" ON "qti"."section_shuffle" IS 'NFC check of SectionShuffle.package';

COMMENT ON CONSTRAINT "__section_shuffle_nfc_path_a6jvzsckj2" ON "qti"."section_shuffle" IS 'NFC check of SectionShuffle.path';

COMMENT ON CONSTRAINT "__session_control_pk_xfoqwkk2gp" ON "qti"."session_control" IS 'primary key of SessionControl';

COMMENT ON CONSTRAINT "__session_control_nfc_package_6cjw5sddd7" ON "qti"."session_control" IS 'NFC check of SessionControl.package';

COMMENT ON CONSTRAINT "__session_control_nfc_path_fu7dviirlg" ON "qti"."session_control" IS 'NFC check of SessionControl.path';

COMMENT ON CONSTRAINT "__subsection_pk_tnmoghuj7s" ON "qti"."subsection" IS 'primary key of Subsection';

COMMENT ON CONSTRAINT "__subsection_nfc_package_7zysi2b7wr" ON "qti"."subsection" IS 'NFC check of Subsection.package';

COMMENT ON CONSTRAINT "__subsection_nfc_path_msseivwpxw" ON "qti"."subsection" IS 'NFC check of Subsection.path';

COMMENT ON CONSTRAINT "__test_identifier_pk_jdeul322bd" ON "qti"."test_identifier" IS 'primary key of TestIdentifier';

COMMENT ON CONSTRAINT "__test_identifier_key_package_path_identifier_scope_hccixwk4qn" ON "qti"."test_identifier" IS 'key TestIdentifier(package, path, identifier, scopeKind, start)';

COMMENT ON CONSTRAINT "__test_identifier_subset_scope_kind_bypb22gkup" ON "qti"."test_identifier" IS 'closed id subset check of TestIdentifier.scopeKind';

COMMENT ON CONSTRAINT "__test_identifier_nfc_identifier_vk3ke3fanv" ON "qti"."test_identifier" IS 'NFC check of TestIdentifier.identifier';

COMMENT ON CONSTRAINT "__test_identifier_nfc_package_ypoomuaqro" ON "qti"."test_identifier" IS 'NFC check of TestIdentifier.package';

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

COMMENT ON CONSTRAINT "__test_member_nfc_item_package_clbaiwzqh2" ON "qti"."test_member" IS 'NFC check of TestMember.itemPackage';

COMMENT ON CONSTRAINT "__test_member_nfc_package_r6jutryjsz" ON "qti"."test_member" IS 'NFC check of TestMember.package';

COMMENT ON CONSTRAINT "__test_member_nfc_path_ibhnqbrxmv" ON "qti"."test_member" IS 'NFC check of TestMember.path';

COMMENT ON CONSTRAINT "__test_part_pk_i7s6pcqhin" ON "qti"."test_part" IS 'primary key of TestPart';

COMMENT ON CONSTRAINT "__test_part_key_package_path_ordinal_mnnchhgp5w" ON "qti"."test_part" IS 'key TestPart(package, path, ordinal)';

COMMENT ON CONSTRAINT "__test_part_key_package_path_part_lpmcohsi22" ON "qti"."test_part" IS 'key TestPart(package, path, part)';

COMMENT ON CONSTRAINT "__test_part_subset_scope_kind_2u7xmb77ap" ON "qti"."test_part" IS 'closed id subset check of TestPart.scopeKind';

COMMENT ON CONSTRAINT "__test_part_nfc_package_3bnnwrgeds" ON "qti"."test_part" IS 'NFC check of TestPart.package';

COMMENT ON CONSTRAINT "__test_part_nfc_part_77cjxfvgta" ON "qti"."test_part" IS 'NFC check of TestPart.part';

COMMENT ON CONSTRAINT "__test_part_nfc_path_t6azhcn2ty" ON "qti"."test_part" IS 'NFC check of TestPart.path';

COMMENT ON CONSTRAINT "__test_part_title_pk_ke3qn3yv23" ON "qti"."test_part_title" IS 'primary key of TestPartTitle';

COMMENT ON CONSTRAINT "__test_part_title_nfc_package_widry2rnv4" ON "qti"."test_part_title" IS 'NFC check of TestPartTitle.package';

COMMENT ON CONSTRAINT "__test_part_title_nfc_path_fgumfqc5fc" ON "qti"."test_part_title" IS 'NFC check of TestPartTitle.path';

COMMENT ON CONSTRAINT "__test_part_title_nfc_title_u4oyouraxr" ON "qti"."test_part_title" IS 'NFC check of TestPartTitle.title';

COMMENT ON CONSTRAINT "__test_root_pk_vsvtyf23xf" ON "qti"."test_root" IS 'primary key of TestRoot';

COMMENT ON CONSTRAINT "__test_root_key_package_path_parts_rvjcus2oj6" ON "qti"."test_root" IS 'key TestRoot(package, path, parts)';

COMMENT ON CONSTRAINT "__test_root_subset_root_hv3kqzexvb" ON "qti"."test_root" IS 'closed id subset check of TestRoot.root';

COMMENT ON CONSTRAINT "__test_root_nfc_package_wnlqsadw6e" ON "qti"."test_root" IS 'NFC check of TestRoot.package';

COMMENT ON CONSTRAINT "__test_root_nfc_path_nsyycgbdxb" ON "qti"."test_root" IS 'NFC check of TestRoot.path';

COMMENT ON CONSTRAINT "__test_root_nfc_test_6yx3oqtbjc" ON "qti"."test_root" IS 'NFC check of TestRoot.test';

COMMENT ON CONSTRAINT "__typed_declaration_name_pk_eu2ynlgh72" ON "qti"."typed_declaration_name" IS 'primary key of TypedDeclarationName';

COMMENT ON CONSTRAINT "__typed_declaration_name_subset_cardinality_37rnqw52ip" ON "qti"."typed_declaration_name" IS 'closed id subset check of TypedDeclarationName.cardinality';

COMMENT ON CONSTRAINT "__typed_declaration_name_nfc_identifier_3saeqyljtv" ON "qti"."typed_declaration_name" IS 'NFC check of TypedDeclarationName.identifier';

COMMENT ON CONSTRAINT "__typed_declaration_name_nfc_package_sxve2vuhmb" ON "qti"."typed_declaration_name" IS 'NFC check of TypedDeclarationName.package';

COMMENT ON CONSTRAINT "__typed_declaration_name_nfc_path_qhtbwlhs3x" ON "qti"."typed_declaration_name" IS 'NFC check of TypedDeclarationName.path';

COMMENT ON CONSTRAINT "__uncounting_end_attempt_pk_a37vnfqwyb" ON "qti"."uncounting_end_attempt" IS 'primary key of UncountingEndAttempt';

COMMENT ON CONSTRAINT "__uncounting_end_attempt_subset_kind_qe64mi6lh2" ON "qti"."uncounting_end_attempt" IS 'closed id subset check of UncountingEndAttempt.kind';

COMMENT ON CONSTRAINT "__uncounting_end_attempt_nfc_package_unujl2piw7" ON "qti"."uncounting_end_attempt" IS 'NFC check of UncountingEndAttempt.package';

COMMENT ON CONSTRAINT "__uncounting_end_attempt_nfc_path_njdnz6mxoz" ON "qti"."uncounting_end_attempt" IS 'NFC check of UncountingEndAttempt.path';

COMMENT ON CONSTRAINT "__undeliverable_test_pk_cg73fhalx4" ON "qti"."undeliverable_test" IS 'primary key of UndeliverableTest';

COMMENT ON CONSTRAINT "__undeliverable_test_nfc_package_mbygo3a5c7" ON "qti"."undeliverable_test" IS 'NFC check of UndeliverableTest.package';

COMMENT ON CONSTRAINT "__undeliverable_test_nfc_path_2n35er45gi" ON "qti"."undeliverable_test" IS 'NFC check of UndeliverableTest.path';

COMMENT ON CONSTRAINT "__unlimited_attempts_pk_ritd6kw565" ON "qti"."unlimited_attempts" IS 'primary key of UnlimitedAttempts';

COMMENT ON CONSTRAINT "__unlimited_attempts_nfc_package_l6pk6kflgs" ON "qti"."unlimited_attempts" IS 'NFC check of UnlimitedAttempts.package';

COMMENT ON CONSTRAINT "__unlimited_attempts_nfc_path_r3ubmltt65" ON "qti"."unlimited_attempts" IS 'NFC check of UnlimitedAttempts.path';

COMMENT ON CONSTRAINT "__body_content_pk_dkkt2un6nz" ON "timeback_stored"."body_content" IS 'primary key of BodyContent';

COMMENT ON CONSTRAINT "__body_content_check_body_content_pk_body_digest_cbzzrij4pf" ON "timeback_stored"."body_content" IS 'check of BodyContent for law primary key BodyContent(bodyDigest)';

COMMENT ON CONSTRAINT "__body_content_key_body_digest_octets_slots_xo2j4sdq4e" ON "timeback_stored"."body_content" IS 'key BodyContent(bodyDigest, octets, slots)';

COMMENT ON CONSTRAINT "__body_content_nfc_body_u7q4zbmwds" ON "timeback_stored"."body_content" IS 'NFC check of BodyContent.body';

COMMENT ON CONSTRAINT "__body_slot_pk_udzgtjjsly" ON "timeback_stored"."body_slot" IS 'primary key of BodySlot';

COMMENT ON CONSTRAINT "__body_slot_key_body_digest_place_to_6vxezeamwk" ON "timeback_stored"."body_slot" IS 'key BodySlot(bodyDigest, place, to)';

COMMENT ON CONSTRAINT "__body_slot_nfc_target_qdoe7nn4v7" ON "timeback_stored"."body_slot" IS 'NFC check of BodySlot.target';

COMMENT ON CONSTRAINT "__choice_rename_pk_psondekmmx" ON "timeback_stored"."choice_rename" IS 'primary key of ChoiceRename';

COMMENT ON CONSTRAINT "__choice_rename_nfc_identifier_omnoeigsrt" ON "timeback_stored"."choice_rename" IS 'NFC check of ChoiceRename.identifier';

COMMENT ON CONSTRAINT "__choice_rename_nfc_fresh_xbc6as4dol" ON "timeback_stored"."choice_rename" IS 'NFC check of ChoiceRename.fresh';

COMMENT ON CONSTRAINT "__choice_rename_nfc_old_2ncyihh6pi" ON "timeback_stored"."choice_rename" IS 'NFC check of ChoiceRename.old';

COMMENT ON CONSTRAINT "__choice_rename_nfc_response_lnchigejn4" ON "timeback_stored"."choice_rename" IS 'NFC check of ChoiceRename.response';

COMMENT ON CONSTRAINT "__content_json_pk_igyixd5cac" ON "timeback_stored"."content_json" IS 'primary key of ContentJson';

COMMENT ON CONSTRAINT "__content_json_key_xml_extractor_octets_slots_wp4iuc2vs2" ON "timeback_stored"."content_json" IS 'key ContentJson(xml, extractor, octets, slots)';

COMMENT ON CONSTRAINT "__content_json_key_xml_extractor_xml_slots_qe5ayv5czi" ON "timeback_stored"."content_json" IS 'key ContentJson(xml, extractor, xmlSlots)';

COMMENT ON CONSTRAINT "__content_json_nfc_text_nst3wud5iz" ON "timeback_stored"."content_json" IS 'NFC check of ContentJson.text';

COMMENT ON CONSTRAINT "__document_change_pk_iu7gnnkdmo" ON "timeback_stored"."document_change" IS 'primary key of DocumentChange';

COMMENT ON CONSTRAINT "__document_change_key_kind_identifier_seq_l64gqlbrv6" ON "timeback_stored"."document_change" IS 'key DocumentChange(kind, identifier, seq)';

COMMENT ON CONSTRAINT "__document_change_nfc_identifier_6lftqpumsh" ON "timeback_stored"."document_change" IS 'NFC check of DocumentChange.identifier';

COMMENT ON CONSTRAINT "__document_key_pk_jbvi6qx53q" ON "timeback_stored"."document_key" IS 'primary key of DocumentKey';

COMMENT ON CONSTRAINT "__document_key_key_kind_name_wbrzqoyfkd" ON "timeback_stored"."document_key" IS 'key DocumentKey(kind, name)';

COMMENT ON CONSTRAINT "__document_key_key_kind_identifier_name_ea34kxx734" ON "timeback_stored"."document_key" IS 'key DocumentKey(kind, identifier, name)';

COMMENT ON CONSTRAINT "__document_key_nfc_identifier_ealpkkxx35" ON "timeback_stored"."document_key" IS 'NFC check of DocumentKey.identifier';

COMMENT ON CONSTRAINT "__document_key_nfc_name_65crtdf2yt" ON "timeback_stored"."document_key" IS 'NFC check of DocumentKey.name';

COMMENT ON CONSTRAINT "__document_metadata_pk_e4n5xzsmzw" ON "timeback_stored"."document_metadata" IS 'primary key of DocumentMetadata';

COMMENT ON CONSTRAINT "__document_metadata_nfc_identifier_hdwubznm3v" ON "timeback_stored"."document_metadata" IS 'NFC check of DocumentMetadata.identifier';

COMMENT ON CONSTRAINT "__document_metadata_nfc_value_g3jrb277ns" ON "timeback_stored"."document_metadata" IS 'NFC check of DocumentMetadata.value';

COMMENT ON CONSTRAINT "__document_owner_pk_z7vugvv2qr" ON "timeback_stored"."document_owner" IS 'primary key of DocumentOwner';

COMMENT ON CONSTRAINT "__document_owner_nfc_identifier_7xzwuaoav2" ON "timeback_stored"."document_owner" IS 'NFC check of DocumentOwner.identifier';

COMMENT ON CONSTRAINT "__document_version_pk_7rubs2chdj" ON "timeback_stored"."document_version" IS 'primary key of DocumentVersion';

COMMENT ON CONSTRAINT "__document_version_nfc_identifier_kxzllnecel" ON "timeback_stored"."document_version" IS 'NFC check of DocumentVersion.identifier';

COMMENT ON CONSTRAINT "__json_slot_pk_cu56iznqpk" ON "timeback_stored"."json_slot" IS 'primary key of JsonSlot';

COMMENT ON CONSTRAINT "__json_slot_key_xml_extractor_place_to_ewjfbj5udz" ON "timeback_stored"."json_slot" IS 'key JsonSlot(xml, extractor, place, to)';

COMMENT ON CONSTRAINT "__json_slot_key_xml_extractor_place_fill_qot4ldaetk" ON "timeback_stored"."json_slot" IS 'key JsonSlot(xml, extractor, place, fill)';

COMMENT ON CONSTRAINT "__json_slot_media_pk_yntfp5n6a2" ON "timeback_stored"."json_slot_media" IS 'primary key of JsonSlotMedia';

COMMENT ON CONSTRAINT "__json_slot_media_subset_fill_clybmbsnpg" ON "timeback_stored"."json_slot_media" IS 'closed id subset check of JsonSlotMedia.fill';

COMMENT ON CONSTRAINT "__json_slot_media_nfc_target_n6lcdbtpsv" ON "timeback_stored"."json_slot_media" IS 'NFC check of JsonSlotMedia.target';

COMMENT ON CONSTRAINT "__json_slot_reference_pk_4vu73lucz4" ON "timeback_stored"."json_slot_reference" IS 'primary key of JsonSlotReference';

COMMENT ON CONSTRAINT "__json_slot_reference_key_xml_extractor_start_name_crq6kc6tpp" ON "timeback_stored"."json_slot_reference" IS 'key JsonSlotReference(xml, extractor, start, name)';

COMMENT ON CONSTRAINT "__json_slot_reference_subset_fill_bpv7ifec3c" ON "timeback_stored"."json_slot_reference" IS 'closed id subset check of JsonSlotReference.fill';

COMMENT ON CONSTRAINT "__metadata_string_pk_asauju4aeo" ON "timeback_stored"."metadata_string" IS 'primary key of MetadataString';

COMMENT ON CONSTRAINT "__metadata_string_check_metadata_string_pk_atdwb2binn" ON "timeback_stored"."metadata_string" IS 'check of MetadataString for law primary key MetadataString(identifier, kind, seq, depth, path, valueDigest)';

COMMENT ON CONSTRAINT "__metadata_string_nfc_identifier_n5y4vrlwvw" ON "timeback_stored"."metadata_string" IS 'NFC check of MetadataString.identifier';

COMMENT ON CONSTRAINT "__metadata_string_nfc_path_3y7uxbyy3m" ON "timeback_stored"."metadata_string" IS 'NFC check of MetadataString.path';

COMMENT ON CONSTRAINT "__metadata_string_nfc_value_mfdzl2hklu" ON "timeback_stored"."metadata_string" IS 'NFC check of MetadataString.value';

COMMENT ON CONSTRAINT "__package_bundle_pk_75re54g7o6" ON "timeback_stored"."package_bundle" IS 'primary key of PackageBundle';

COMMENT ON CONSTRAINT "__package_bundle_key_bundle_iquotfmdn4" ON "timeback_stored"."package_bundle" IS 'key PackageBundle(bundle)';

COMMENT ON CONSTRAINT "__reference_target_pk_4y26a62n73" ON "timeback_stored"."reference_target" IS 'primary key of ReferenceTarget';

COMMENT ON CONSTRAINT "__reference_target_check_reference_target_in_ref_sql25xaewj" ON "timeback_stored"."reference_target" IS 'check of ReferenceTarget for law ReferenceTarget(refKind, kind) in RefKindRoot(kind, root)';

COMMENT ON CONSTRAINT "__reference_target_subset_scope_c3rokzko67" ON "timeback_stored"."reference_target" IS 'closed id subset check of ReferenceTarget.scope';

COMMENT ON CONSTRAINT "__reference_target_nfc_identifier_s452ojbqjf" ON "timeback_stored"."reference_target" IS 'NFC check of ReferenceTarget.identifier';

COMMENT ON CONSTRAINT "__reference_target_nfc_path_x2jyr7s6a7" ON "timeback_stored"."reference_target" IS 'NFC check of ReferenceTarget.path';

COMMENT ON CONSTRAINT "__reference_target_nfc_served_f6a3ssizfj" ON "timeback_stored"."reference_target" IS 'NFC check of ReferenceTarget.served';

COMMENT ON CONSTRAINT "__revision_floor_pk_zgacb7glwb" ON "timeback_stored"."revision_floor" IS 'primary key of RevisionFloor';

COMMENT ON CONSTRAINT "__revision_floor_key_source_floor_qczudiz54b" ON "timeback_stored"."revision_floor" IS 'key RevisionFloor(source, floor)';

COMMENT ON CONSTRAINT "__source_bytes_pk_fsmchb7qkt" ON "timeback_stored"."source_bytes" IS 'primary key of SourceBytes';

COMMENT ON CONSTRAINT "__source_bytes_check_source_bytes_pk_digest_63u42darpg" ON "timeback_stored"."source_bytes" IS 'check of SourceBytes for law primary key SourceBytes(digest)';

COMMENT ON CONSTRAINT "__test_tool_pk_i676jd6jya" ON "timeback_stored"."test_tool" IS 'primary key of TestTool';

COMMENT ON CONSTRAINT "__test_tool_nfc_identifier_oz6fpnstzq" ON "timeback_stored"."test_tool" IS 'NFC check of TestTool.identifier';

COMMENT ON CONSTRAINT "__test_tool_nfc_tool_rhfbgqf5g2" ON "timeback_stored"."test_tool" IS 'NFC check of TestTool.tool';

COMMENT ON CONSTRAINT "__test_tools_pk_wc6y7766u7" ON "timeback_stored"."test_tools" IS 'primary key of TestTools';

COMMENT ON CONSTRAINT "__test_tools_nfc_identifier_rl4fqml7n5" ON "timeback_stored"."test_tools" IS 'NFC check of TestTools.identifier';

COMMENT ON CONSTRAINT "__version_document_pk_4uybhwznhe" ON "timeback_stored"."version_document" IS 'primary key of VersionDocument';

COMMENT ON CONSTRAINT "__version_document_nfc_identifier_hcp3o2wl5d" ON "timeback_stored"."version_document" IS 'NFC check of VersionDocument.identifier';

COMMENT ON CONSTRAINT "__version_document_nfc_name_ihdhapff5m" ON "timeback_stored"."version_document" IS 'NFC check of VersionDocument.name';

COMMENT ON CONSTRAINT "__version_document_nfc_path_h7ps365vh7" ON "timeback_stored"."version_document" IS 'NFC check of VersionDocument.path';

COMMENT ON CONSTRAINT "__version_repair_pk_kw4lz7t7jy" ON "timeback_stored"."version_repair" IS 'primary key of VersionRepair';

COMMENT ON CONSTRAINT "__version_repair_nfc_identifier_uypkcxkvqz" ON "timeback_stored"."version_repair" IS 'NFC check of VersionRepair.identifier';

COMMENT ON CONSTRAINT "__xml_slot_pk_mdat3gfz4h" ON "timeback_stored"."xml_slot" IS 'primary key of XmlSlot';

COMMENT ON CONSTRAINT "__xml_slot_key_xml_extractor_place_to_km67vrsyb6" ON "timeback_stored"."xml_slot" IS 'key XmlSlot(xml, extractor, place, to)';

COMMENT ON CONSTRAINT "__xml_slot_key_xml_extractor_place_fill_xo7gmhaiga" ON "timeback_stored"."xml_slot" IS 'key XmlSlot(xml, extractor, place, fill)';

COMMENT ON CONSTRAINT "__xml_slot_media_pk_hcoyai6fej" ON "timeback_stored"."xml_slot_media" IS 'primary key of XmlSlotMedia';

COMMENT ON CONSTRAINT "__xml_slot_media_subset_fill_rghx4lxqjc" ON "timeback_stored"."xml_slot_media" IS 'closed id subset check of XmlSlotMedia.fill';

COMMENT ON CONSTRAINT "__xml_slot_media_nfc_target_nyckwl3lj3" ON "timeback_stored"."xml_slot_media" IS 'NFC check of XmlSlotMedia.target';

COMMENT ON CONSTRAINT "__xml_slot_reference_pk_vnzb244x45" ON "timeback_stored"."xml_slot_reference" IS 'primary key of XmlSlotReference';

COMMENT ON CONSTRAINT "__xml_slot_reference_key_xml_extractor_start_name_vvvisd5ais" ON "timeback_stored"."xml_slot_reference" IS 'key XmlSlotReference(xml, extractor, start, name)';

COMMENT ON CONSTRAINT "__xml_slot_reference_subset_fill_4ggjn7stnp" ON "timeback_stored"."xml_slot_reference" IS 'closed id subset check of XmlSlotReference.fill';

COMMENT ON COLUMN "qti"."custom_operator_operand"."__package_mfjfdqwktg" IS 'package where Logic.gt(rank, 1n)';

COMMENT ON COLUMN "qti"."custom_operator_operand"."__pred_rank_4vfdvfjxwp" IS 'pred(rank)';

COMMENT ON COLUMN "qti"."test_member"."__pred_k_og7hj4mata" IS 'pred(k)';

COMMENT ON COLUMN "qti"."test_part"."__pred_ordinal_e545zctcav" IS 'pred(ordinal)';

COMMENT ON COLUMN "qti"."test_root"."__pred_parts_32uebfen7t" IS 'pred(parts)';

COMMENT ON COLUMN "timeback_stored"."body_content"."__pred_slots_hbejr7dmuf" IS 'pred(slots)';

COMMENT ON COLUMN "timeback_stored"."body_slot"."__pred_place_py3ks2odc7" IS 'pred(place)';

COMMENT ON COLUMN "timeback_stored"."choice_rename"."__index_renames_xw2dlislji" IS 'the index of the family VersionDocument.renames';

COMMENT ON COLUMN "timeback_stored"."choice_rename"."__next_renames_fqfga6izt2" IS 'the successor of the family VersionDocument.renames';

COMMENT ON COLUMN "timeback_stored"."choice_rename"."__predecessor_renames_qgzfzfpdbd" IS 'the predecessor of the index of the family VersionDocument.renames';

COMMENT ON COLUMN "timeback_stored"."choice_rename"."__identifier_ikhoxo7ckw" IS 'identifier where forward';

COMMENT ON COLUMN "timeback_stored"."content_json"."__pred_slots_hbejr7dmuf" IS 'pred(slots)';

COMMENT ON COLUMN "timeback_stored"."content_json"."__pred_xml_slots_gfxzgcev5s" IS 'pred(xmlSlots)';

COMMENT ON COLUMN "timeback_stored"."document_change"."__floor_7r5lu6i4m5" IS 'floor where Logic.eq(source, "store")';

COMMENT ON COLUMN "timeback_stored"."document_change"."__pred_seq_jrs27cqvku" IS 'pred(seq)';

COMMENT ON COLUMN "timeback_stored"."document_metadata"."__identifier_ebc53g5epm" IS 'identifier where Logic.gt(strings, 0n)';

COMMENT ON COLUMN "timeback_stored"."document_metadata"."__pred_strings_joaa4tqfod" IS 'pred(strings)';

COMMENT ON COLUMN "timeback_stored"."document_version"."__pred_number_paviinjjsj" IS 'pred(number)';

COMMENT ON COLUMN "timeback_stored"."json_slot"."__pred_place_py3ks2odc7" IS 'pred(place)';

COMMENT ON COLUMN "timeback_stored"."metadata_string"."__index_strings_axgcr22lz4" IS 'the index of the family DocumentMetadata.strings';

COMMENT ON COLUMN "timeback_stored"."metadata_string"."__next_strings_c7mjxfxouh" IS 'the successor of the family DocumentMetadata.strings';

COMMENT ON COLUMN "timeback_stored"."metadata_string"."__predecessor_strings_dvd7mt5n24" IS 'the predecessor of the index of the family DocumentMetadata.strings';

COMMENT ON COLUMN "timeback_stored"."test_tool"."__index_tools_bteol4cbju" IS 'the index of the family TestTools.tools';

COMMENT ON COLUMN "timeback_stored"."test_tool"."__next_tools_iwl72nvoj2" IS 'the successor of the family TestTools.tools';

COMMENT ON COLUMN "timeback_stored"."test_tool"."__predecessor_tools_eaox2qezsm" IS 'the predecessor of the index of the family TestTools.tools';

COMMENT ON COLUMN "timeback_stored"."test_tools"."__identifier_viqbpd6b4b" IS 'identifier where Logic.gt(tools, 0n)';

COMMENT ON COLUMN "timeback_stored"."test_tools"."__pred_tools_c2n5zr3pzc" IS 'pred(tools)';

COMMENT ON COLUMN "timeback_stored"."version_document"."__identifier_kqi4bee4u6" IS 'identifier where Logic.gt(renames, 0n)';

COMMENT ON COLUMN "timeback_stored"."version_document"."__identifier_fljrklssik" IS 'identifier where Logic.gt(repairs, 0n)';

COMMENT ON COLUMN "timeback_stored"."version_document"."__pred_renames_bzecpjujl3" IS 'pred(renames)';

COMMENT ON COLUMN "timeback_stored"."version_document"."__pred_repairs_sr6vxc25vs" IS 'pred(repairs)';

COMMENT ON COLUMN "timeback_stored"."version_repair"."__index_repairs_kwcqvnhtps" IS 'the index of the family VersionDocument.repairs';

COMMENT ON COLUMN "timeback_stored"."version_repair"."__next_repairs_kwozk3tupx" IS 'the successor of the family VersionDocument.repairs';

COMMENT ON COLUMN "timeback_stored"."version_repair"."__predecessor_repairs_is7bqjwlzb" IS 'the predecessor of the index of the family VersionDocument.repairs';

COMMENT ON COLUMN "timeback_stored"."xml_slot"."__pred_place_py3ks2odc7" IS 'pred(place)';

COMMENT ON CONSTRAINT "__choice_rename_key_identifier_kind_number_index_qkqqcnvfjm" ON "timeback_stored"."choice_rename" IS 'key ChoiceRename(identifier, kind, number, the index of the family VersionDocument.renames)';

COMMENT ON CONSTRAINT "__choice_rename_key_identifier_kind_number_index_unpbunj5wt" ON "timeback_stored"."choice_rename" IS 'key ChoiceRename(identifier, kind, number, the index of the family VersionDocument.renames, the successor of the family VersionDocument.renames)';

COMMENT ON CONSTRAINT "__document_metadata_key_identifier_kind_seq_43i3clz6nj" ON "timeback_stored"."document_metadata" IS 'key DocumentMetadata(identifier where Logic.gt(strings, 0n), kind, seq)';

COMMENT ON CONSTRAINT "__metadata_string_key_identifier_kind_seq_index_fj3b23dhsq" ON "timeback_stored"."metadata_string" IS 'key MetadataString(identifier, kind, seq, the index of the family DocumentMetadata.strings)';

COMMENT ON CONSTRAINT "__metadata_string_key_identifier_kind_seq_index_sxigbh7yha" ON "timeback_stored"."metadata_string" IS 'key MetadataString(identifier, kind, seq, the index of the family DocumentMetadata.strings, the successor of the family DocumentMetadata.strings)';

COMMENT ON CONSTRAINT "__test_tool_key_identifier_kind_seq_index_tools_ehxx4khnjt" ON "timeback_stored"."test_tool" IS 'key TestTool(identifier, kind, seq, the index of the family TestTools.tools)';

COMMENT ON CONSTRAINT "__test_tool_key_identifier_kind_seq_index_tools_44lyihj4jk" ON "timeback_stored"."test_tool" IS 'key TestTool(identifier, kind, seq, the index of the family TestTools.tools, the successor of the family TestTools.tools)';

COMMENT ON CONSTRAINT "__test_tools_key_identifier_kind_seq_p2mudce6fo" ON "timeback_stored"."test_tools" IS 'key TestTools(identifier where Logic.gt(tools, 0n), kind, seq)';

COMMENT ON CONSTRAINT "__version_document_key_identifier_kind_number_kyssp2xbod" ON "timeback_stored"."version_document" IS 'key VersionDocument(identifier where Logic.gt(renames, 0n), kind, number)';

COMMENT ON CONSTRAINT "__version_document_key_identifier_kind_number_jrvlxpn7hj" ON "timeback_stored"."version_document" IS 'key VersionDocument(identifier where Logic.gt(repairs, 0n), kind, number)';

COMMENT ON CONSTRAINT "__version_repair_key_identifier_kind_number_index_gysjlkor6q" ON "timeback_stored"."version_repair" IS 'key VersionRepair(identifier, kind, number, the index of the family VersionDocument.repairs)';

COMMENT ON CONSTRAINT "__version_repair_key_identifier_kind_number_index_tooxmahc6n" ON "timeback_stored"."version_repair" IS 'key VersionRepair(identifier, kind, number, the index of the family VersionDocument.repairs, the successor of the family VersionDocument.repairs)';

COMMENT ON CONSTRAINT "__choice_rename_check_choice_rename_counted_version_v6uuyisb5a" ON "timeback_stored"."choice_rename" IS 'check of ChoiceRename for law counted ChoiceRename(identifier, kind, number) in fin(VersionDocument, renames)';

COMMENT ON CONSTRAINT "__metadata_string_check_metadata_string_counted_j2y2n37xvy" ON "timeback_stored"."metadata_string" IS 'check of MetadataString for law counted MetadataString(identifier, kind, seq) in fin(DocumentMetadata, strings)';

COMMENT ON CONSTRAINT "__test_tool_check_test_tool_counted_test_tools_ivebjbxefp" ON "timeback_stored"."test_tool" IS 'check of TestTool for law counted TestTool(identifier, kind, seq) in fin(TestTools, tools)';

COMMENT ON CONSTRAINT "__version_repair_check_version_repair_counted_2igixu26vq" ON "timeback_stored"."version_repair" IS 'check of VersionRepair for law counted VersionRepair(identifier, kind, number) in fin(VersionDocument, repairs)';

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

COMMENT ON CONSTRAINT "__choice_rename_fk_identifier_kind_number_xlnaucsrkx" ON "timeback_stored"."choice_rename" IS 'foreign key ChoiceRename(identifier, kind, number) to VersionDocument(identifier where Logic.gt(renames, 0n), kind, number)';

COMMENT ON CONSTRAINT "__choice_rename_fk_identifier_kind_number_vyezt6wgqq" ON "timeback_stored"."choice_rename" IS 'foreign key ChoiceRename(identifier, kind, number, the predecessor of the index of the family VersionDocument.renames, the index of the family VersionDocument.renames) to ChoiceRename(identifier, kind, number, the index of the family VersionDocument.renames, the successor of the family VersionDocument.renames)';

COMMENT ON CONSTRAINT "__content_json_fk_xml_dhyzby6q55" ON "timeback_stored"."content_json" IS 'foreign key ContentJson(xml) to Content(digest)';

COMMENT ON CONSTRAINT "__content_json_fk_xml_extractor_pred_slots_qp6fc5olno" ON "timeback_stored"."content_json" IS 'foreign key ContentJson(xml, extractor, pred(slots)) to JsonSlot(xml, extractor, place)';

COMMENT ON CONSTRAINT "__content_json_fk_xml_extractor_pred_xml_slots_yn4zn7r6nx" ON "timeback_stored"."content_json" IS 'foreign key ContentJson(xml, extractor, pred(xmlSlots)) to XmlSlot(xml, extractor, place)';

COMMENT ON CONSTRAINT "__document_change_fk_kind_identifier_b3d5gap3mx" ON "timeback_stored"."document_change" IS 'foreign key DocumentChange(kind, identifier) to DocumentKey(kind, identifier)';

COMMENT ON CONSTRAINT "__document_change_fk_kind_identifier_version_42oauvyfj4" ON "timeback_stored"."document_change" IS 'foreign key DocumentChange(kind, identifier, version) to VersionDocument(kind, identifier, number)';

COMMENT ON CONSTRAINT "__document_change_fk_kind_identifier_pred_seq_psp6wpipj2" ON "timeback_stored"."document_change" IS 'foreign key DocumentChange(kind, identifier, pred(seq)) to DocumentChange(kind, identifier, seq)';

COMMENT ON CONSTRAINT "__document_change_fk_source_floor_55odnkko23" ON "timeback_stored"."document_change" IS 'foreign key DocumentChange(source, floor where Logic.eq(source, "store")) to RevisionFloor(source, floor)';

COMMENT ON CONSTRAINT "__document_metadata_fk_identifier_kind_seq_pred_ib2wofinnu" ON "timeback_stored"."document_metadata" IS 'foreign key DocumentMetadata(identifier, kind, seq, pred(strings), pred(strings)) to MetadataString(identifier, kind, seq, the index of the family DocumentMetadata.strings, the successor of the family DocumentMetadata.strings)';

COMMENT ON CONSTRAINT "__document_version_fk_kind_identifier_swzgqbjztu" ON "timeback_stored"."document_version" IS 'foreign key DocumentVersion(kind, identifier) to DocumentKey(kind, identifier)';

COMMENT ON CONSTRAINT "__document_version_fk_kind_identifier_seq_hbzelt6w7r" ON "timeback_stored"."document_version" IS 'foreign key DocumentVersion(kind, identifier, seq) to DocumentChange(kind, identifier, seq)';

COMMENT ON CONSTRAINT "__document_version_fk_kind_identifier_pred_number_ls73sbk7es" ON "timeback_stored"."document_version" IS 'foreign key DocumentVersion(kind, identifier, pred(number)) to DocumentVersion(kind, identifier, number)';

COMMENT ON CONSTRAINT "__json_slot_fk_xml_extractor_octets_slots_5x7mr7gxkx" ON "timeback_stored"."json_slot" IS 'foreign key JsonSlot(xml, extractor, octets, slots) to ContentJson(xml, extractor, octets, slots)';

COMMENT ON CONSTRAINT "__json_slot_fk_xml_extractor_pred_place_after_o4rsxhtd6x" ON "timeback_stored"."json_slot" IS 'foreign key JsonSlot(xml, extractor, pred(place), after) to JsonSlot(xml, extractor, place, to)';

COMMENT ON CONSTRAINT "__json_slot_media_fk_xml_extractor_place_fill_exd5bakmvy" ON "timeback_stored"."json_slot_media" IS 'foreign key JsonSlotMedia(xml, extractor, place, fill) to JsonSlot(xml, extractor, place, fill)';

COMMENT ON CONSTRAINT "__json_slot_reference_fk_xml_extractor_place_fill_gj7whve5mw" ON "timeback_stored"."json_slot_reference" IS 'foreign key JsonSlotReference(xml, extractor, place, fill) to JsonSlot(xml, extractor, place, fill)';

COMMENT ON CONSTRAINT "__metadata_string_fk_identifier_kind_seq_2xko2ymzy4" ON "timeback_stored"."metadata_string" IS 'foreign key MetadataString(identifier, kind, seq) to DocumentMetadata(identifier where Logic.gt(strings, 0n), kind, seq)';

COMMENT ON CONSTRAINT "__metadata_string_fk_identifier_kind_seq_cypejlivk5" ON "timeback_stored"."metadata_string" IS 'foreign key MetadataString(identifier, kind, seq, the predecessor of the index of the family DocumentMetadata.strings, the index of the family DocumentMetadata.strings) to MetadataString(identifier, kind, seq, the index of the family DocumentMetadata.strings, the successor of the family DocumentMetadata.strings)';

COMMENT ON CONSTRAINT "__package_bundle_fk_package_ufdwieh7e7" ON "timeback_stored"."package_bundle" IS 'foreign key PackageBundle(package) to Package(package)';

COMMENT ON CONSTRAINT "__reference_target_fk_package_dtqgmnbhvw" ON "timeback_stored"."reference_target" IS 'foreign key ReferenceTarget(package) to PackageBundle(package)';

COMMENT ON CONSTRAINT "__reference_target_fk_package_path_start_name_ref_apwtx3c6tz" ON "timeback_stored"."reference_target" IS 'foreign key ReferenceTarget(package, path, start, name, refKind, scope) to DocumentReference(package, path, start, name, kind, scope)';

COMMENT ON CONSTRAINT "__test_tool_fk_identifier_kind_seq_jue3dierma" ON "timeback_stored"."test_tool" IS 'foreign key TestTool(identifier, kind, seq) to TestTools(identifier where Logic.gt(tools, 0n), kind, seq)';

COMMENT ON CONSTRAINT "__test_tool_fk_identifier_kind_seq_predecessor_lawlgyumzr" ON "timeback_stored"."test_tool" IS 'foreign key TestTool(identifier, kind, seq, the predecessor of the index of the family TestTools.tools, the index of the family TestTools.tools) to TestTool(identifier, kind, seq, the index of the family TestTools.tools, the successor of the family TestTools.tools)';

COMMENT ON CONSTRAINT "__test_tools_fk_identifier_kind_seq_pred_tools_pred_ciwzaudtiw" ON "timeback_stored"."test_tools" IS 'foreign key TestTools(identifier, kind, seq, pred(tools), pred(tools)) to TestTool(identifier, kind, seq, the index of the family TestTools.tools, the successor of the family TestTools.tools)';

COMMENT ON CONSTRAINT "__version_document_fk_body_digest_grtdmjpl4x" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(bodyDigest) to BodyContent(bodyDigest)';

COMMENT ON CONSTRAINT "__version_document_fk_digest_extractor_ktd25bpbxg" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(digest, extractor) to ContentJson(xml, extractor)';

COMMENT ON CONSTRAINT "__version_document_fk_identifier_kind_number_pred_mnbklli5cx" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(identifier, kind, number, pred(renames), pred(renames)) to ChoiceRename(identifier, kind, number, the index of the family VersionDocument.renames, the successor of the family VersionDocument.renames)';

COMMENT ON CONSTRAINT "__version_document_fk_identifier_kind_number_pred_mmh3ypu7qc" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(identifier, kind, number, pred(repairs), pred(repairs)) to VersionRepair(identifier, kind, number, the index of the family VersionDocument.repairs, the successor of the family VersionDocument.repairs)';

COMMENT ON CONSTRAINT "__version_document_fk_kind_identifier_name_guyudwagzf" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(kind, identifier, name) to DocumentKey(kind, identifier, name)';

COMMENT ON CONSTRAINT "__version_document_fk_package_nrxbps7ixo" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(package) to PackageBundle(package)';

COMMENT ON CONSTRAINT "__version_document_fk_package_path_kind_name_digest_hklt4qyzaf" ON "timeback_stored"."version_document" IS 'foreign key VersionDocument(package, path, kind, name, digest, extractor) to Document(package, path, root, identifier, digest, extractor)';

COMMENT ON CONSTRAINT "__version_repair_fk_identifier_kind_number_yt63ep2zju" ON "timeback_stored"."version_repair" IS 'foreign key VersionRepair(identifier, kind, number) to VersionDocument(identifier where Logic.gt(repairs, 0n), kind, number)';

COMMENT ON CONSTRAINT "__version_repair_fk_identifier_kind_number_tvqyqx2alt" ON "timeback_stored"."version_repair" IS 'foreign key VersionRepair(identifier, kind, number, the predecessor of the index of the family VersionDocument.repairs, the index of the family VersionDocument.repairs) to VersionRepair(identifier, kind, number, the index of the family VersionDocument.repairs, the successor of the family VersionDocument.repairs)';

COMMENT ON CONSTRAINT "__xml_slot_fk_xml_extractor_slots_7l3i66d2v3" ON "timeback_stored"."xml_slot" IS 'foreign key XmlSlot(xml, extractor, slots) to ContentJson(xml, extractor, xmlSlots)';

COMMENT ON CONSTRAINT "__xml_slot_fk_xml_extractor_pred_place_after_v6ginw6bvc" ON "timeback_stored"."xml_slot" IS 'foreign key XmlSlot(xml, extractor, pred(place), after) to XmlSlot(xml, extractor, place, to)';

COMMENT ON CONSTRAINT "__xml_slot_fk_xml_octets_2jkqbzr4ww" ON "timeback_stored"."xml_slot" IS 'foreign key XmlSlot(xml, octets) to Content(digest, octets)';

COMMENT ON CONSTRAINT "__xml_slot_media_fk_xml_extractor_place_fill_i7k7qow3fv" ON "timeback_stored"."xml_slot_media" IS 'foreign key XmlSlotMedia(xml, extractor, place, fill) to XmlSlot(xml, extractor, place, fill)';

COMMENT ON CONSTRAINT "__xml_slot_reference_fk_xml_extractor_place_fill_n5pqlqltwo" ON "timeback_stored"."xml_slot_reference" IS 'foreign key XmlSlotReference(xml, extractor, place, fill) to XmlSlot(xml, extractor, place, fill)';

COMMENT ON TABLE "qti"."__timeback_key_head_2rcllqvhhn" IS 'head table of unit TimebackKey';

COMMENT ON CONSTRAINT "__timeback_key_head_pk_w6r3fghaad" ON "qti"."__timeback_key_head_2rcllqvhhn" IS 'primary key of the head table of unit TimebackKey';

COMMENT ON FUNCTION "qti"."__stamp_timeback_key_ukjpa3ov2v"("qti"."__text_lnwt7qfxxr"[], "qti"."document_root"[]) IS 'stamp function of unit TimebackKey';

COMMENT ON TABLE "qti"."__stored_wyciv4xk6w" IS 'stored canonical relation 232fa50baa3182ee8c6cd6c5d4230e871595edcfac6e02b97a8ffb85bd39e295';

COMMENT ON CONSTRAINT "__canonical_232_fa_50_baa_3182_ee_key_package_path_g5nsr2c26n" ON "qti"."__stored_wyciv4xk6w" IS 'key __canonical_232fa50baa3182ee(package, path)';

COMMENT ON TABLE "qti_traits"."__stored_o6yobz577k" IS 'stored canonical relation 1531ce0f1eeb54a158eff48e8ea3761536981588bbf9526a298a0f4b3d6aeebb';

COMMENT ON CONSTRAINT "__item_trait_key_package_path_trait_vqxgvwcvsy" ON "qti_traits"."__stored_o6yobz577k" IS 'key ItemTrait(package, path, trait)';

COMMENT ON TABLE "qti_traits"."__stored_4nlw2ykxps" IS 'stored canonical relation a823e83a028617ef0fcc005e42688ce8b996861217a6b1783e76c06c259b4e36';

COMMENT ON CONSTRAINT "__item_ref_trait_item_key_package_path_start_trait_3ri6w4hvdy" ON "qti_traits"."__stored_4nlw2ykxps" IS 'key ItemRefTraitItem(package, path, start, trait)';

COMMENT ON TABLE "timeback"."__stored_2t5q6mixyv" IS 'stored canonical relation d7d83f82eb2ee106eec308c921e7ec6fbe73d5a8dddeb7a6eb1367017e9bdb73';

COMMENT ON CONSTRAINT "__current_change_key_at_identifier_kind_esrtzlczn5" ON "timeback"."__stored_2t5q6mixyv" IS 'key CurrentChange(at, identifier, kind)';

COMMENT ON INDEX "timeback"."__current_change_key_identifier_kind_seq_edbcghiuow" IS 'key CurrentChange(identifier, kind, seq)';

COMMENT ON INDEX "timeback"."__current_change_key_identifier_kind_ngkn5h4ldl" IS 'key CurrentChange(identifier, kind)';

COMMENT ON INDEX "timeback_stored"."__choice_rename_key_kind_identifier_number_response_7vozjzl6nu" IS 'key ChoiceRename(kind, identifier where forward, number, response, set, old)';

COMMENT ON TABLE "qti"."__package_founding_uhrajutine" IS 'founding of unit Package';

COMMENT ON CONSTRAINT "__package_founding_pk_bsmr6ynr7m" ON "qti"."__package_founding_uhrajutine" IS 'key of the founding of unit Package';

COMMENT ON TABLE "qti"."__timeback_body_founding_amwskuitir" IS 'founding of unit TimebackBody';

COMMENT ON CONSTRAINT "__timeback_body_founding_pk_nfcbvydl7u" ON "qti"."__timeback_body_founding_amwskuitir" IS 'key of the founding of unit TimebackBody';

COMMENT ON TABLE "qti"."__timeback_text_founding_ohruka7y2k" IS 'founding of unit TimebackText';

COMMENT ON CONSTRAINT "__timeback_text_founding_pk_q3rfmg3gjg" ON "qti"."__timeback_text_founding_ohruka7y2k" IS 'key of the founding of unit TimebackText';
