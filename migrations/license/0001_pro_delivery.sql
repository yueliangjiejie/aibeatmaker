CREATE TABLE IF NOT EXISTS pro_license_orders (
  order_id TEXT PRIMARY KEY,
  key_id TEXT NOT NULL,
  issued_at TEXT NOT NULL,
  store_id TEXT NOT NULL,
  product_name TEXT,
  buyer_email TEXT,
  currency TEXT,
  subtotal_cents INTEGER,
  charged_cents INTEGER,
  state TEXT NOT NULL CHECK (state IN ('active', 'refunded')),
  activated_at TEXT,
  delivered_at TEXT,
  delivery_token TEXT,
  delivery_started_at INTEGER
);
CREATE TABLE IF NOT EXISTS pro_license_keys (
  key_hash TEXT PRIMARY KEY,
  order_id TEXT,
  activated_at TEXT NOT NULL,
  revoked_at TEXT
);
CREATE INDEX IF NOT EXISTS pro_license_keys_order ON pro_license_keys(order_id);
CREATE TABLE IF NOT EXISTS pro_license_events (
  event_key TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  received_at TEXT NOT NULL
);
