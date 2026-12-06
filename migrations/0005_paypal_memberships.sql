CREATE TABLE IF NOT EXISTS arcade_memberships (
  token_hash TEXT PRIMARY KEY,
  subscription_id TEXT NOT NULL UNIQUE,
  plan_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING',
  verified_at INTEGER NOT NULL DEFAULT 0,
  next_billing_time TEXT,
  payer_email TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_arcade_memberships_subscription
  ON arcade_memberships(subscription_id);
