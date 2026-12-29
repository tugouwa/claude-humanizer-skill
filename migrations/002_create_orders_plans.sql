-- Payment orders and the plan entitlements granted from verified provider
-- webhooks. Rows are written only by the webhook handler after signature
-- verification, or by the checkout route binding a provider checkout id.
CREATE TABLE IF NOT EXISTS orders_plans (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL DEFAULT 'order',
  account_id TEXT,
  provider TEXT NOT NULL,
  provider_order_id TEXT,
  mode TEXT NOT NULL,
  plan_id TEXT,
  period TEXT,
  amount_usd REAL,
  currency TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  payload TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_orders_plans_account ON orders_plans(account_id, status);
CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_plans_provider_order
  ON orders_plans(provider, provider_order_id)
  WHERE provider_order_id IS NOT NULL;

-- Entitlements granted to signed-in accounts from verified payments. The auth
-- kit (lib/shipsite-auth.mjs accountTier) reads tier, status and
-- current_period_end by client_ref; the webhook grant writes the rows.
CREATE TABLE IF NOT EXISTS shipsite_plans (
  id TEXT PRIMARY KEY,
  client_ref TEXT NOT NULL,
  account_id TEXT,
  tier TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  current_period_end TEXT,
  provider TEXT,
  provider_order_id TEXT,
  subscription_id TEXT,
  mode TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_shipsite_plans_client_ref
  ON shipsite_plans(client_ref, status);
