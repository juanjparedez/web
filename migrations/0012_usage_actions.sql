-- Widen the event allowlist while preserving daily counts and receipt retention.
DROP TRIGGER IF EXISTS usage_receipt_retention;
CREATE TABLE usage_daily_next (
  day TEXT NOT NULL,
  event_name TEXT NOT NULL CHECK (event_name IN ('page_view','tool_open','search_select','preset_open','workspace_open','handoff_complete','export_generated','tool_use','simulation_run')),
  path TEXT NOT NULL,
  locale TEXT NOT NULL,
  tool_id TEXT NOT NULL,
  version INTEGER NOT NULL CHECK (version IN (1,2)),
  count INTEGER NOT NULL CHECK (count > 0),
  PRIMARY KEY (day, event_name, path, locale, tool_id, version)
) WITHOUT ROWID;

INSERT INTO usage_daily_next SELECT day, event_name, path, locale, tool_id, version, count FROM usage_daily;
DROP TABLE usage_daily;
ALTER TABLE usage_daily_next RENAME TO usage_daily;
CREATE TRIGGER IF NOT EXISTS usage_receipt_retention AFTER INSERT ON usage_receipts
BEGIN
  DELETE FROM usage_receipts WHERE day < date('now', '-1 day');
  DELETE FROM usage_daily WHERE day < date('now', '-89 days');
END;
