
USE buildcompare_db;

-- Sample construction materials

INSERT INTO materials (id, name, category, unit, description)
VALUES
(1, 'OPC Cement', 'Cement', 'bag', 'Ordinary Portland Cement'),
(2, 'TMT Steel Fe 500', 'Steel', 'ton', 'High strength reinforcement steel'),
(3, 'Red Clay Bricks', 'Bricks', 'piece', 'Standard construction bricks'),
(4, 'River Sand', 'Sand', 'ton', 'Sand for construction purposes'),
(5, '20mm Aggregate', 'Aggregate', 'ton', 'Crushed stone aggregate'),
(6, 'PVC Water Pipe', 'Pipes', 'piece', 'PVC water supply pipe'),
(7, 'AAC Blocks', 'Blocks', 'piece', 'Lightweight construction blocks'),
(8, 'Binding Wire', 'Steel', 'kg', 'Steel reinforcement binding wire');

-- Demo suppliers
-- Login intentionally disabled for these sample accounts

INSERT INTO users (id, name, email, password, role)
VALUES
(101, 'Sharma Building Materials', 'sharma@example.com', 'DISABLED', 'Supplier'),
(102, 'Kumar Construction Supplies', 'kumar@example.com', 'DISABLED', 'Supplier'),
(103, 'Delhi Build Mart', 'delhibuildmart@example.com', 'DISABLED', 'Supplier'),
(104, 'Shree Ram Traders', 'shreeram@example.com', 'DISABLED', 'Supplier'),
(105, 'National Building Store', 'nationalbuilding@example.com', 'DISABLED', 'Supplier'),
(106, 'Metro Construction Hub', 'metrohub@example.com', 'DISABLED', 'Supplier');

-- Supplier material listings

INSERT INTO supplier_listings
(supplier_id, material_id, price, stock_status)
VALUES
(101, 1, 405, 'In Stock'),
(101, 2, 61800, 'In Stock'),
(101, 3, 8, 'In Stock'),
(102, 1, 420, 'In Stock'),
(102, 2, 62500, 'Limited Stock'),
(102, 5, 1420, 'In Stock'),
(103, 1, 415, 'In Stock'),
(103, 2, 62200, 'In Stock'),
(103, 6, 180, 'In Stock'),
(103, 8, 76, 'In Stock'),
(104, 4, 2750, 'In Stock'),
(104, 5, 1450, 'In Stock'),
(104, 7, 63, 'In Stock'),
(105, 1, 425, 'In Stock'),
(105, 3, 7.50, 'In Stock'),
(105, 8, 78, 'Limited Stock'),
(106, 2, 62900, 'In Stock'),
(106, 4, 2800, 'In Stock'),
(106, 7, 65, 'In Stock');

-- Supplier verification

INSERT INTO supplier_verification (supplier_id, verified)
VALUES
(101, TRUE),
(102, TRUE),
(103, TRUE),
(104, TRUE),
(105, FALSE),
(106, TRUE);
