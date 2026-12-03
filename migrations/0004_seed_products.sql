
WITH seed(id, name, category, price, stock, color, position) AS (
  VALUES
  ('TS-001','Essential Oversized Tee','T-Shirts',1890,20,'Black',1),
  ('TS-002','Classic Ivory Tee','T-Shirts',1690,16,'Ivory',2),
  ('TS-003','Burgundy Signature Tee','T-Shirts',2190,12,'Burgundy',3),
  ('TS-004','Relaxed Street Tee','T-Shirts',1990,18,'Charcoal',4),
  ('TS-005','Minimal Everyday Tee','T-Shirts',1590,25,'White',5),
  ('TS-006','Vintage Washed Tee','T-Shirts',2390,9,'Grey',6),
  ('TS-007','Urban Graphic Tee','T-Shirts',2490,14,'Black',7),
  ('TS-008','Premium Boxy Tee','T-Shirts',2290,11,'Olive',8),
  ('HD-001','Essential Pullover Hoodie','Hoodies',4290,14,'Black',1),
  ('HD-002','Burgundy Core Hoodie','Hoodies',4590,8,'Burgundy',2),
  ('HD-003','Oversized Street Hoodie','Hoodies',4890,10,'Grey',3),
  ('HD-004','Everyday Comfort Hoodie','Hoodies',3990,17,'Cream',4),
  ('HD-005','Minimal Zip Hoodie','Hoodies',4690,12,'Charcoal',5),
  ('HD-006','Heavyweight Urban Hoodie','Hoodies',5290,6,'Black',6),
  ('HD-007','Relaxed Fit Hoodie','Hoodies',4490,15,'Olive',7),
  ('HD-008','Signature Fleece Hoodie','Hoodies',4990,0,'Navy',8),
  ('TR-001','Relaxed Cargo Trousers','Trousers',3490,13,'Black',1),
  ('TR-002','Everyday Straight Pants','Trousers',2990,19,'Beige',2),
  ('TR-003','Wide Leg Street Trousers','Trousers',3790,8,'Charcoal',3),
  ('TR-004','Classic Cotton Trousers','Trousers',3290,16,'Cream',4),
  ('TR-005','Utility Cargo Pants','Trousers',4190,7,'Olive',5),
  ('TR-006','Relaxed Jogger Pants','Trousers',2890,21,'Grey',6),
  ('TR-007','Premium Tailored Trousers','Trousers',4490,5,'Black',7),
  ('TR-008','Minimal Everyday Pants','Trousers',3190,0,'Navy',8)
)
INSERT INTO products (
  id, name, category, description,
  price, original_price, image, second_image,
  sizes, colors, stock, is_new, is_active
)
SELECT
  id,
  name,
  category,
  name || ' is a contemporary unisex ' ||
  lower(category) ||
  ' piece designed for comfortable everyday styling.',
  price,
  CASE WHEN position IN (3,6)
    THEN CAST(round(price * 1.2 / 10) * 10 AS INTEGER)
    ELSE NULL
  END,
  'https://images.unsplash.com/' ||
  CASE category
    WHEN 'T-Shirts' THEN 'photo-1503342217505-b0a15ec3261c'
    WHEN 'Hoodies' THEN 'photo-1556821840-3a63f95609a7'
    ELSE 'photo-1473966968600-fa801b869a1a'
  END || '?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/' ||
  CASE category
    WHEN 'T-Shirts' THEN 'photo-1521572163474-6864f9cf17ab'
    WHEN 'Hoodies' THEN 'photo-1578681994506-b8f463449011'
    ELSE 'photo-1517438476312-10d79c077509'
  END || '?auto=format&fit=crop&w=800&q=80',
  CASE category
    WHEN 'Trousers' THEN '["28","30","32","34","36"]'
    ELSE '["S","M","L","XL"]'
  END,
  json_array(color),
  stock,
  CASE WHEN position <= 3 THEN 1 ELSE 0 END,
  1
FROM seed
WHERE 1 = 1
ON CONFLICT(id) DO NOTHING;
