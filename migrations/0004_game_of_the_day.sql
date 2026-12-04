-- Dedicated persistent setting for the homepage Game of the Day selection.
CREATE TABLE IF NOT EXISTS arcade_settings (
  setting_key TEXT PRIMARY KEY,
  setting_value TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
