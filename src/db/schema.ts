// Exact 5-table SQLite Schema matching ERD Hình 3.2 (v5_Chot)
export const SQLITE_SCHEMA_DDL = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS exhibits (
  code TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  room TEXT NOT NULL,
  theme TEXT NOT NULL,
  description TEXT NOT NULL,
  image_key TEXT NOT NULL,
  audio_key TEXT NOT NULL,
  audio_duration_sec INTEGER NOT NULL CHECK (audio_duration_sec > 0),
  visit_minutes INTEGER NOT NULL CHECK (visit_minutes > 0),
  has_3d_model INTEGER NOT NULL DEFAULT 0 CHECK (has_3d_model IN (0, 1))
);

CREATE INDEX IF NOT EXISTS idx_exhibits_room ON exhibits(room);
CREATE INDEX IF NOT EXISTS idx_exhibits_theme ON exhibits(theme);

CREATE TABLE IF NOT EXISTS tours (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  theme TEXT NOT NULL,
  description TEXT NOT NULL,
  cover_image_key TEXT NOT NULL,
  estimated_minutes INTEGER NOT NULL CHECK (estimated_minutes > 0)
);

CREATE TABLE IF NOT EXISTS tour_stops (
  tour_id TEXT NOT NULL,
  exhibit_code TEXT NOT NULL,
  stop_order INTEGER NOT NULL CHECK (stop_order >= 1),
  PRIMARY KEY (tour_id, exhibit_code),
  UNIQUE (tour_id, stop_order),
  FOREIGN KEY (tour_id) REFERENCES tours(id) ON DELETE CASCADE,
  FOREIGN KEY (exhibit_code) REFERENCES exhibits(code) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_exhibit_state (
  exhibit_code TEXT PRIMARY KEY NOT NULL,
  is_visited INTEGER NOT NULL DEFAULT 0 CHECK (is_visited IN (0, 1)),
  visited_at TEXT NULL,
  is_bookmarked INTEGER NOT NULL DEFAULT 0 CHECK (is_bookmarked IN (0, 1)),
  bookmarked_at TEXT NULL,
  FOREIGN KEY (exhibit_code) REFERENCES exhibits(code) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS app_preferences (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NULL,
  updated_at TEXT NOT NULL
);
`;
