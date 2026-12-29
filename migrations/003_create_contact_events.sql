-- Contact form messages the site's Worker stores on POST /api/_site/contact.
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT,
  payload TEXT NOT NULL,
  visitor_key TEXT,
  created_at TEXT NOT NULL
);

-- First-party analytics events (POST /api/_site/events). Anonymous counts in
-- aggregate mode; sid is only ever set in session mode after consent.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT,
  path TEXT,
  props TEXT,
  occurred_at TEXT,
  sid TEXT
);
CREATE INDEX IF NOT EXISTS idx_shipsite_events_occurred ON shipsite_events(occurred_at);
