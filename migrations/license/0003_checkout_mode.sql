-- 0003_checkout_mode.sql: additive column so Waffo test-mode checkouts
-- fulfilled through /api/license/webhook are recorded as valid entitlements
-- while staying distinguishable from real revenue. Existing rows and every
-- 'prod' checkout read as 'prod'; the webhook writes this column only for
-- event.mode='test'. Apply with the same procedure as 0001/0002 (verify
-- old tables remain intact) BEFORE running a test checkout.
ALTER TABLE pro_license_orders ADD COLUMN checkout_mode TEXT NOT NULL DEFAULT 'prod';
