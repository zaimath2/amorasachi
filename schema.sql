CREATE TABLE IF NOT EXISTS app_profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT NOT NULL,
  birthdate TEXT NOT NULL,
  note TEXT DEFAULT '',
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS allergens (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  note TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS curriculum_notes (
  id TEXT PRIMARY KEY,
  tag TEXT NOT NULL,
  text TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS daily_activities (
  id TEXT PRIMARY KEY,
  age_group TEXT NOT NULL,
  time TEXT NOT NULL,
  approach TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS daily_checks (
  check_date TEXT NOT NULL,
  activity_id TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (check_date, activity_id)
);

CREATE TABLE IF NOT EXISTS weekly_activities (
  id TEXT PRIMARY KEY,
  age_group TEXT NOT NULL,
  day TEXT NOT NULL,
  approach TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  done INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS milestones (
  id TEXT PRIMARY KEY,
  age_group TEXT NOT NULL,
  domain TEXT NOT NULL,
  age_label TEXT NOT NULL,
  text TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS milestone_checks (
  milestone_id TEXT PRIMARY KEY,
  done INTEGER NOT NULL DEFAULT 0,
  achieved_date TEXT DEFAULT '',
  note TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS food_logs (
  id TEXT PRIMARY KEY,
  log_date TEXT NOT NULL,
  meal_time TEXT NOT NULL,
  category TEXT NOT NULL,
  menu TEXT NOT NULL,
  appetite TEXT NOT NULL,
  status TEXT NOT NULL,
  notes TEXT DEFAULT '',
  is_new INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS journal_entries (
  id TEXT PRIMARY KEY,
  entry_date TEXT NOT NULL,
  tag TEXT NOT NULL,
  title TEXT NOT NULL,
  story TEXT NOT NULL,
  quote TEXT DEFAULT '',
  photo TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_food_date ON food_logs (log_date DESC);
CREATE INDEX IF NOT EXISTS idx_journal_date ON journal_entries (entry_date DESC);