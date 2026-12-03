
-- JEANYOUS Official
-- Migration 0005: Add processing order status
-- Preserve existing orders, items and request records.

ALTER TABLE order_items RENAME TO order_items_old;
ALTER TABLE order_requests RENAME TO order_requests_old;
ALTER TABLE orders RENAME TO orders_old;

DROP INDEX idx_orders_customer;
DROP INDEX idx_orders_email;
DROP INDEX idx_order_items_order;

CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  customer_id TEXT,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  postal_code TEXT,
  instructions TEXT,
  subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
  delivery_fee INTEGER NOT NULL CHECK (delivery_fee >= 0),
  total INTEGER NOT NULL CHECK (total >= 0),
  payment_method TEXT NOT NULL DEFAULT 'cod'
    CHECK (payment_method = 'cod'),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN (
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled'
    )),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
    ON DELETE SET NULL
);

CREATE TABLE order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  product_id TEXT,
  product_name TEXT NOT NULL,
  size TEXT NOT NULL,
  color TEXT NOT NULL,
  print_id TEXT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price INTEGER NOT NULL CHECK (unit_price >= 0),
  line_total INTEGER NOT NULL CHECK (line_total >= 0),
  FOREIGN KEY (order_id) REFERENCES orders(id)
    ON DELETE CASCADE
);

CREATE TABLE order_requests (
  request_id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id)
);

INSERT INTO orders
SELECT * FROM orders_old;

INSERT INTO order_items
SELECT * FROM order_items_old;

INSERT INTO order_requests
SELECT * FROM order_requests_old;

DROP TABLE order_items_old;
DROP TABLE order_requests_old;
DROP TABLE orders_old;

CREATE INDEX idx_orders_customer
ON orders(customer_id);

CREATE INDEX idx_orders_email
ON orders(email);

CREATE INDEX idx_order_items_order
ON order_items(order_id);
