-- The site's own event record (owner-accounts.md "Events"): one row per
-- accepted POST /api/_site/events. id is evt_ + 16 hex, props is the JSON
-- object the page sent, occurred_at the ISO timestamp the Worker wrote.
-- Aggregate counts only: no visitor id, cookie or IP is stored here.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  props TEXT NOT NULL,
  occurred_at TEXT NOT NULL,
  sid TEXT
);
CREATE INDEX IF NOT EXISTS shipsite_events_name_occurred_at_idx ON shipsite_events (name, occurred_at);
CREATE INDEX IF NOT EXISTS shipsite_events_occurred_at_idx ON shipsite_events (occurred_at);
