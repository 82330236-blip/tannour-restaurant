-- Tannour restaurant ordering system: PostgreSQL schema
-- Run with: npm run db:init   (drops and recreates every table)

DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS menu_items CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS contact_messages CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- People who can log in. role drives role-based access control (RBAC).
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone         VARCHAR(30),
  role          VARCHAR(20)  NOT NULL DEFAULT 'customer'
                CHECK (role IN ('customer', 'admin')),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Menu sections: Manakish, Mezza, Grills ...
CREATE TABLE categories (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(60) NOT NULL UNIQUE,
  sort_order INTEGER     NOT NULL DEFAULT 0
);

-- Dishes. One category has many menu items.
CREATE TABLE menu_items (
  id            SERIAL PRIMARY KEY,
  category_id   INTEGER       NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  name          VARCHAR(100)  NOT NULL,
  description   TEXT          NOT NULL,
  price         NUMERIC(8, 2) NOT NULL CHECK (price > 0),
  image_url     TEXT,                    -- file path or data URL uploaded by the admin
  photo_author  VARCHAR(120),            -- credit for free-licence photos
  photo_licence VARCHAR(40),
  photo_source  TEXT,
  is_available  BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_menu_items_category ON menu_items(category_id);

-- An order placed by one user. One user has many orders.
CREATE TABLE orders (
  id           SERIAL PRIMARY KEY,
  user_id      INTEGER       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status       VARCHAR(20)   NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending', 'preparing', 'ready', 'completed', 'cancelled')),
  order_type   VARCHAR(20)   NOT NULL DEFAULT 'pickup'
               CHECK (order_type IN ('pickup', 'delivery')),
  address      TEXT,
  phone        VARCHAR(30)   NOT NULL,
  notes        TEXT,
  total        NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
  created_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  -- a delivery order must have an address
  CHECK (order_type = 'pickup' OR address IS NOT NULL)
);

CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);

-- Lines of an order: which dish, how many, and the price at the time of ordering.
-- orders <-> menu_items is many-to-many through this table.
CREATE TABLE order_items (
  id           SERIAL PRIMARY KEY,
  order_id     INTEGER       NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id INTEGER       REFERENCES menu_items(id) ON DELETE SET NULL,
  item_name    VARCHAR(100)  NOT NULL,   -- copied so history survives if a dish is deleted
  unit_price   NUMERIC(8, 2) NOT NULL CHECK (unit_price > 0),
  quantity     INTEGER       NOT NULL CHECK (quantity BETWEEN 1 AND 50)
);

CREATE INDEX idx_order_items_order ON order_items(order_id);

-- Messages sent from the Contact page.
CREATE TABLE contact_messages (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(255) NOT NULL,
  message    TEXT         NOT NULL,
  is_read    BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
