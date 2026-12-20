-- Independent series. Legacy totals cannot be reliably filtered retroactively.
CREATE TABLE IF NOT EXISTS filtered_pages (
  day TEXT NOT NULL, path TEXT NOT NULL, locale TEXT NOT NULL, country TEXT NOT NULL, referrer TEXT NOT NULL,
  views INTEGER NOT NULL, PRIMARY KEY (day, path, locale, country, referrer)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS filtered_visitors (
  day TEXT NOT NULL, visitor TEXT NOT NULL, PRIMARY KEY (day, visitor)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS traffic_recent (
  day TEXT NOT NULL, receipt TEXT NOT NULL, seen INTEGER NOT NULL, PRIMARY KEY (day, receipt)) WITHOUT ROWID;
