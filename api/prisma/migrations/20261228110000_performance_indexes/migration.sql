-- Enable trigram search support
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Index for filtering events by category
CREATE INDEX IF NOT EXISTS "Event_category_idx"
ON "Event"("category");

-- Index for sorting events by title
CREATE INDEX IF NOT EXISTS "Event_title_id_idx"
ON "Event"("title", "id");

-- Index for filtering events by organiser
CREATE INDEX IF NOT EXISTS "Event_organiserId_idx"
ON "Event"("organiserId");

-- Trigram index for partial title searches
CREATE INDEX IF NOT EXISTS "Event_title_trgm_idx"
ON "Event"
USING GIN ("title" gin_trgm_ops);