-- No visitor identifiers or message text are stored in the usage table.
CREATE TABLE IF NOT EXISTS usage_daily (
  day TEXT NOT NULL,
  model TEXT NOT NULL,
  requests INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, model)
);
CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  created INTEGER NOT NULL,
  expires INTEGER NOT NULL,
  model TEXT NOT NULL,
  rating INTEGER NOT NULL,
  note TEXT NOT NULL,
  messages TEXT NOT NULL,
  token_hash TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS reviews_expiry ON reviews(expires);
CREATE INDEX IF NOT EXISTS reviews_recent ON reviews(created DESC);

