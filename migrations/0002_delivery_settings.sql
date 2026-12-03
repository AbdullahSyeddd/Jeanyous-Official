
CREATE TABLE IF NOT EXISTS delivery_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  store_city TEXT NOT NULL DEFAULT '',
  within_city_fee INTEGER NOT NULL DEFAULT 0
    CHECK (within_city_fee >= 0),
  outside_city_fee INTEGER NOT NULL DEFAULT 0
    CHECK (outside_city_fee >= 0),
  free_delivery_above INTEGER
    CHECK (free_delivery_above IS NULL OR free_delivery_above >= 0),
  is_enabled INTEGER NOT NULL DEFAULT 0
    CHECK (is_enabled IN (0, 1)),
  is_configured INTEGER NOT NULL DEFAULT 0
    CHECK (is_configured IN (0, 1)),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO delivery_settings (
  id, store_city, within_city_fee,
  outside_city_fee, is_enabled, is_configured
) VALUES (1, '', 0, 0, 0, 0);
