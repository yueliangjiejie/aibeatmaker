-- Initial schema for the site's own backend routes (owner-accounts.md).
-- Apply with: wrangler d1 migrations apply DB --remote  (--local for dev).
-- Every statement is idempotent, so re-applying is safe; the worker's
-- bootstrap in backend/lib/db.mjs runs the same shape with IF NOT EXISTS,
-- so a deployment answers even while its migration is still in flight.

-- Analytics intake for POST /api/_site/events:
-- one row per accepted event, props stored as JSON text.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,          -- evt_ + 16 lowercase hex
  name TEXT NOT NULL,           -- ^[a-z][a-z0-9_]{1,39}$
  path TEXT NOT NULL,           -- page path the event happened on
  props TEXT NOT NULL,          -- JSON object as sent
  occurred_at TEXT NOT NULL     -- ISO 8601 timestamp
);
CREATE INDEX IF NOT EXISTS shipsite_events_name_occurred_at_idx ON shipsite_events (name, occurred_at);

-- Contact intake for POST /api/_site/contact:
-- one row per accepted message, payload stored as JSON text with
-- name/email/message and any other field the form sent. visitor_hash is a
-- salted SHA-256 of the connecting IP + user agent (never the raw values —
-- the product is privacy-first) and only feeds the per-visitor rate limit.
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,          -- msg_ + 16 lowercase hex
  path TEXT NOT NULL,           -- page path the form was submitted from
  payload TEXT NOT NULL,        -- JSON object as sent
  visitor_hash TEXT,            -- salted hash, rate limiting only
  created_at TEXT NOT NULL      -- ISO 8601 timestamp
);
CREATE INDEX IF NOT EXISTS shipsite_contact_messages_visitor_created_at_idx ON shipsite_contact_messages (visitor_hash, created_at);
