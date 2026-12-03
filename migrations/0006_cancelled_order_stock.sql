CREATE TRIGGER IF NOT EXISTS restore_cancelled_order_stock
AFTER UPDATE OF status ON orders
FOR EACH ROW
WHEN NEW.status = 'cancelled'
AND OLD.status IN ('pending', 'confirmed', 'processing')
BEGIN

  SELECT RAISE(ABORT, 'Order product missing')
  WHERE EXISTS (
    SELECT 1
    FROM order_items AS oi
    LEFT JOIN products AS p ON p.id = oi.product_id
    WHERE oi.order_id = NEW.id
      AND (
        oi.product_id IS NULL
        OR p.id IS NULL
      )
  );

  UPDATE products
  SET
    stock = stock + (
      SELECT SUM(oi.quantity)
      FROM order_items AS oi
      WHERE oi.order_id = NEW.id
        AND oi.product_id = products.id
    ),
    updated_at = CURRENT_TIMESTAMP
  WHERE id IN (
    SELECT product_id
    FROM order_items
    WHERE order_id = NEW.id
  );

END;