-- 0002_subscriptions.sql: additive tables for the Creator monthly
-- subscription. Apply with the same procedure as 0001 (verify old tables
-- remain intact). Safe to apply before or after the subscription product
-- is configured in Waffo; nothing here changes one-time license behavior.
CREATE TABLE IF NOT EXISTS pro_subscriptions (
  subscription_id TEXT PRIMARY KEY,
  customer_email TEXT,
  status TEXT NOT NULL CHECK (status IN ('active', 'past_due', 'canceled')),
  plan TEXT NOT NULL DEFAULT 'creator-monthly',
  current_period_end TEXT NOT NULL,
  cancel_at_period_end INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS pro_subscription_events (
  event_key TEXT PRIMARY KEY,
  subscription_id TEXT NOT NULL,
  received_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sub_events_sub ON pro_subscription_events(subscription_id);
-- ShipSite spec: commercial license certificates, 30 per subscription month,
-- issued server-side with an order reference; certificates survive
-- cancellation (no FK cascade, subscription_id is informational).
CREATE TABLE IF NOT EXISTS pro_license_certificates (
  certificate_id TEXT PRIMARY KEY,
  subscription_id TEXT NOT NULL,
  order_ref TEXT NOT NULL,
  period TEXT NOT NULL,
  issued_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_certificates_sub_period ON pro_license_certificates(subscription_id, period);
