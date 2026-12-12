-- grizzle: no-transaction

DROP INDEX CONCURRENTLY IF EXISTS "timeback"."__live_entry_ix_kind_title_order_created_at_ordinal_tuj6mcs6nc";

CREATE INDEX CONCURRENTLY "__live_entry_ix_kind_title_order_created_at_ordinal_tuj6mcs6nc" ON "timeback"."__stored_kdx3oittoi" USING btree ("kind", "title_order", "created_at", "ordinal" DESC, "identifier" DESC);

DROP INDEX CONCURRENTLY IF EXISTS "timeback"."__live_entry_ix_kind_title_order_identifier_jrrfvigebq";

CREATE INDEX CONCURRENTLY "__live_entry_ix_kind_title_order_identifier_jrrfvigebq" ON "timeback"."__stored_kdx3oittoi" USING btree ("kind", "title_order", "identifier");

DROP INDEX CONCURRENTLY IF EXISTS "timeback"."__live_entry_ix_kind_title_order_updated_at_ordinal_5wxomgwuts";

CREATE INDEX CONCURRENTLY "__live_entry_ix_kind_title_order_updated_at_ordinal_5wxomgwuts" ON "timeback"."__stored_kdx3oittoi" USING btree ("kind", "title_order", "updated_at", "ordinal" DESC, "identifier" DESC);

DROP INDEX CONCURRENTLY IF EXISTS "timeback"."__live_entry_ix_identifier_folded_bmkiyw24aq";

CREATE INDEX CONCURRENTLY "__live_entry_ix_identifier_folded_bmkiyw24aq" ON "timeback"."__stored_kdx3oittoi" USING gin ("identifier_folded" "public"."gin_trgm_ops") WITH (fastupdate = off);

DROP INDEX CONCURRENTLY IF EXISTS "timeback"."__live_entry_ix_title_folded_52nujq4uem";

CREATE INDEX CONCURRENTLY "__live_entry_ix_title_folded_52nujq4uem" ON "timeback"."__stored_kdx3oittoi" USING gin ("title_folded" "public"."gin_trgm_ops") WITH (fastupdate = off);

DROP INDEX CONCURRENTLY IF EXISTS "timeback_stored"."__metadata_facet_ix_identifier_kind_facet_fyvdrxz6ps";

CREATE INDEX CONCURRENTLY "__metadata_facet_ix_identifier_kind_facet_fyvdrxz6ps" ON "timeback_stored"."metadata_facet" USING btree ("identifier", "kind", "facet");

DROP INDEX CONCURRENTLY IF EXISTS "timeback_stored"."__metadata_string_ix_identifier_kind_depth_path_v6kkkv44gc";

CREATE INDEX CONCURRENTLY "__metadata_string_ix_identifier_kind_depth_path_v6kkkv44gc" ON "timeback_stored"."metadata_string" USING btree ("identifier", "kind", "depth", "path");

DROP INDEX CONCURRENTLY IF EXISTS "timeback_stored"."__version_prompt_ix_kind_identifier_f7m6b2ecub";

CREATE INDEX CONCURRENTLY "__version_prompt_ix_kind_identifier_f7m6b2ecub" ON "timeback_stored"."version_prompt" USING btree ("kind", "identifier");

COMMENT ON INDEX "timeback"."__live_entry_ix_kind_title_order_created_at_ordinal_tuj6mcs6nc" IS 'btree index LiveEntry(kind, titleOrder, createdAt, ordinal desc, identifier desc)';

COMMENT ON INDEX "timeback"."__live_entry_ix_kind_title_order_identifier_jrrfvigebq" IS 'btree index LiveEntry(kind, titleOrder, identifier)';

COMMENT ON INDEX "timeback"."__live_entry_ix_kind_title_order_updated_at_ordinal_5wxomgwuts" IS 'btree index LiveEntry(kind, titleOrder, updatedAt, ordinal desc, identifier desc)';

COMMENT ON INDEX "timeback"."__live_entry_ix_identifier_folded_bmkiyw24aq" IS 'gin index LiveEntry(identifierFolded)';

COMMENT ON INDEX "timeback"."__live_entry_ix_title_folded_52nujq4uem" IS 'gin index LiveEntry(titleFolded)';

COMMENT ON INDEX "timeback_stored"."__metadata_facet_ix_identifier_kind_facet_fyvdrxz6ps" IS 'btree index MetadataFacet(identifier, kind, facet)';

COMMENT ON INDEX "timeback_stored"."__metadata_string_ix_identifier_kind_depth_path_v6kkkv44gc" IS 'btree index MetadataString(identifier, kind, depth, path)';

COMMENT ON INDEX "timeback_stored"."__version_prompt_ix_kind_identifier_f7m6b2ecub" IS 'btree index VersionPrompt(kind, identifier)';
