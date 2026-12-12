-- grizzle: no-transaction

DROP INDEX CONCURRENTLY IF EXISTS "timeback"."__live_entry_ix_identifier_folded_bmkiyw24aq";

CREATE INDEX CONCURRENTLY "__live_entry_ix_identifier_folded_bmkiyw24aq" ON "timeback"."__stored_kdx3oittoi" USING gin ("identifier_folded" "public"."gin_trgm_ops") WITH (fastupdate = off);

DROP INDEX CONCURRENTLY IF EXISTS "timeback"."__live_entry_ix_title_folded_52nujq4uem";

CREATE INDEX CONCURRENTLY "__live_entry_ix_title_folded_52nujq4uem" ON "timeback"."__stored_kdx3oittoi" USING gin ("title_folded" "public"."gin_trgm_ops") WITH (fastupdate = off);

COMMENT ON INDEX "timeback"."__live_entry_ix_identifier_folded_bmkiyw24aq" IS 'gin index LiveEntry(identifierFolded)';

COMMENT ON INDEX "timeback"."__live_entry_ix_title_folded_52nujq4uem" IS 'gin index LiveEntry(titleFolded)';
