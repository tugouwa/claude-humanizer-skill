-- Metered cloud rewrites: one row per account per calendar month.
CREATE TABLE IF NOT EXISTS usage_counts (
  account_id TEXT NOT NULL,
  month TEXT NOT NULL,
  rewrite_count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT,
  PRIMARY KEY (account_id, month)
);
