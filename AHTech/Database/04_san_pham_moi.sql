-- Thêm 16 sản phẩm mới. Chạy sau 02_du_lieu_mau.sql.
-- Chỉ thêm, không xóa gì, nên chạy được trên host đang có dữ liệu. Chạy lần hai thì bỏ qua.
USE AHTech;
GO
SET NOCOUNT ON;
SET XACT_ABORT ON;   -- Một câu lỗi thì hủy hết, không để sản phẩm thiếu ảnh hay thiếu phiếu nhập
-- Ảnh đã nén sang WebP. CSDL tạo trước đó còn ghi đuôi .png thì đổi lại
UPDATE ProductImages SET Url = REPLACE(Url, '-1.png', '-1.webp') WHERE Url LIKE '/Content/img/%-1.png';

IF EXISTS (SELECT 1 FROM Products WHERE Sku = 'DT-APL-03')
BEGIN
    PRINT N'Đã có 16 sản phẩm mới, bỏ qua.';
    RETURN;
END

DECLARE @moi TABLE (Stt INT, Sku VARCHAR(30), Name NVARCHAR(150), CategoryId INT, Brand NVARCHAR(50), Price DECIMAL(18,0), Stock INT, Description NVARCHAR(2000));
INSERT @moi VALUES
(1,'DT-APL-03',N'iPhone 17 256GB',1,N'Apple',24990000,15,N'Màn hình 120Hz mượt hơn, chip mới, dùng tốt nhiều năm.'),
(2,'DT-SAM-03',N'Galaxy Z Flip7 256GB',1,N'Samsung',28990000,6,N'Điện thoại gập gọn trong túi, có màn hình ngoài lớn.'),
(3,'DT-SAM-04',N'Galaxy A36 5G',1,N'Samsung',8290000,18,N'Điện thoại tầm trung, màn hình đẹp, pin 5000mAh.'),
(4,'DT-XIA-02',N'Xiaomi 15T',1,N'Xiaomi',13990000,11,N'Màn hình lớn, camera Leica, sạc nhanh 67W.'),
(5,'DT-XIA-03',N'Redmi Note 14 Pro 5G',1,N'Xiaomi',7290000,20,N'Camera 200MP, chống nước IP68, giá dễ mua.'),
(6,'LT-APL-02',N'MacBook Pro 14 inch M6',2,N'Apple',54990000,4,N'Laptop cho lập trình, dựng phim, pin tới 24 giờ.'),
(7,'LT-DEL-02',N'Dell 14 Plus',2,N'Dell',29990000,8,N'Laptop văn phòng gọn nhẹ, màn hình 2.5K.'),
(8,'LT-DEL-03',N'Alienware 16 Aurora',2,N'Dell',41990000,5,N'Laptop gaming của Dell, thiết kế gọn, máy mạnh.'),
(9,'LT-LEN-02',N'Lenovo LOQ 15IRX10',2,N'Lenovo',29990000,9,N'Laptop gaming dễ mua cho sinh viên.'),
(10,'LT-LEN-03',N'Lenovo Yoga Slim 7 14AKP10',2,N'Lenovo',34990000,6,N'Laptop mỏng nhẹ, màn hình OLED màu đẹp.'),
(11,'BP-LOG-02',N'Logitech MX Mechanical',3,N'Logitech',3990000,12,N'Bàn phím cơ phím thấp cho văn phòng, gõ êm.'),
(12,'BP-LOG-03',N'Logitech G515 Lightspeed TKL',3,N'Logitech',3490000,10,N'Bàn phím gaming mỏng, không dây độ trễ thấp.'),
(13,'BP-KEY-02',N'Keychron K2 HE',3,N'Keychron',3690000,9,N'Viền gỗ, switch từ, Rapid Trigger.'),
(14,'BP-KEY-03',N'Keychron V1 Max',3,N'Keychron',2790000,14,N'Bàn phím cơ có núm xoay, đổi phím bằng QMK/VIA.'),
(15,'BP-AKK-02',N'Akko 3098B Plus Black & Gold',3,N'Akko',2090000,15,N'Bàn phím gọn mà vẫn có hàng phím số.'),
(16,'BP-ASU-02',N'ASUS ROG Falchion RX Low Profile',3,N'ASUS',4490000,7,N'Bàn phím gaming nhỏ gọn, có nắp che mang theo.');

DECLARE @thongSo TABLE (Sku VARCHAR(30), Name NVARCHAR(100), Value NVARCHAR(300), SortOrder INT);
INSERT @thongSo VALUES
('DT-APL-03',N'Màn hình',N'6.3 inch OLED 120Hz',0), ('DT-APL-03',N'Chip',N'A19',1), ('DT-APL-03',N'Bộ nhớ',N'256GB',2),
('DT-SAM-03',N'Màn hình',N'6.9 inch AMOLED 120Hz, gập',0), ('DT-SAM-03',N'Chip',N'Exynos 2500',1), ('DT-SAM-03',N'RAM',N'12GB',2), ('DT-SAM-03',N'Bộ nhớ',N'256GB',3),
('DT-SAM-04',N'Màn hình',N'6.7 inch AMOLED 120Hz',0), ('DT-SAM-04',N'Chip',N'Snapdragon 6 Gen 3',1), ('DT-SAM-04',N'RAM',N'8GB',2), ('DT-SAM-04',N'Bộ nhớ',N'128GB',3),
('DT-XIA-02',N'Màn hình',N'6.83 inch AMOLED 120Hz',0), ('DT-XIA-02',N'Chip',N'Dimensity 8400-Ultra',1), ('DT-XIA-02',N'RAM',N'12GB',2), ('DT-XIA-02',N'Bộ nhớ',N'256GB',3),
('DT-XIA-03',N'Màn hình',N'AMOLED 1.5K 120Hz',0), ('DT-XIA-03',N'Chip',N'Dimensity 7300-Ultra',1), ('DT-XIA-03',N'RAM',N'8GB',2), ('DT-XIA-03',N'Bộ nhớ',N'256GB',3),
('LT-APL-02',N'Chip',N'Apple M6',0), ('LT-APL-02',N'RAM',N'16GB',1), ('LT-APL-02',N'Ổ cứng',N'SSD 1TB',2), ('LT-APL-02',N'Màn hình',N'14.2 inch 120Hz',3),
('LT-DEL-02',N'CPU',N'Intel Core Ultra 7',0), ('LT-DEL-02',N'RAM',N'16GB',1), ('LT-DEL-02',N'Ổ cứng',N'SSD 1TB',2), ('LT-DEL-02',N'Màn hình',N'14 inch 2.5K',3),
('LT-DEL-03',N'CPU',N'Intel Core 7 240H',0), ('LT-DEL-03',N'Card đồ họa',N'RTX 5060 8GB',1), ('LT-DEL-03',N'RAM',N'16GB',2), ('LT-DEL-03',N'Ổ cứng',N'SSD 1TB',3), ('LT-DEL-03',N'Màn hình',N'16 inch 2.5K 120Hz',4),
('LT-LEN-02',N'CPU',N'Intel Core i7-13650HX',0), ('LT-LEN-02',N'Card đồ họa',N'RTX 5050 8GB',1), ('LT-LEN-02',N'RAM',N'16GB',2), ('LT-LEN-02',N'Ổ cứng',N'SSD 512GB',3), ('LT-LEN-02',N'Màn hình',N'15.6 inch 144Hz',4),
('LT-LEN-03',N'CPU',N'AMD Ryzen AI 7 350',0), ('LT-LEN-03',N'RAM',N'32GB',1), ('LT-LEN-03',N'Ổ cứng',N'SSD 1TB',2), ('LT-LEN-03',N'Màn hình',N'14 inch OLED',3),
('BP-LOG-02',N'Kiểu',N'Full size, phím thấp',0), ('BP-LOG-02',N'Kết nối',N'Bluetooth, đầu thu USB',1), ('BP-LOG-02',N'Đèn',N'Trắng',2),
('BP-LOG-03',N'Kiểu',N'TKL, phím thấp',0), ('BP-LOG-03',N'Kết nối',N'2.4GHz, Bluetooth, USB',1), ('BP-LOG-03',N'Đèn',N'RGB',2),
('BP-KEY-02',N'Kiểu',N'75%',0), ('BP-KEY-02',N'Switch',N'Từ tính',1), ('BP-KEY-02',N'Kết nối',N'2.4GHz, Bluetooth, USB',2),
('BP-KEY-03',N'Kiểu',N'75%, có núm xoay',0), ('BP-KEY-03',N'Switch',N'Hot swap',1), ('BP-KEY-03',N'Kết nối',N'2.4GHz, Bluetooth, USB',2),
('BP-AKK-02',N'Kiểu',N'96%, 98 phím',0), ('BP-AKK-02',N'Switch',N'Hot swap',1), ('BP-AKK-02',N'Kết nối',N'2.4GHz, Bluetooth, USB',2), ('BP-AKK-02',N'Đèn',N'RGB',3),
('BP-ASU-02',N'Kiểu',N'65%, phím thấp',0), ('BP-ASU-02',N'Switch',N'Quang học ROG RX',1), ('BP-ASU-02',N'Kết nối',N'2.4GHz, Bluetooth, USB',2);

BEGIN TRANSACTION;

INSERT Products (Sku, Name, CategoryId, BrandId, Price, Description, IsActive, Stock)
SELECT m.Sku, m.Name, m.CategoryId, b.Id, m.Price, m.Description, 1, m.Stock
FROM @moi m LEFT JOIN Brands b ON b.Name = m.Brand   -- LEFT JOIN: thiếu hãng thì báo lỗi, không âm thầm bỏ sót
ORDER BY m.Stt;

-- Tên ảnh đặt theo SKU, ví dụ DT-APL-03 là dt-apl-03-1.webp
INSERT ProductImages (ProductId, Url, SortOrder)
SELECT p.Id, '/Content/img/' + LOWER(m.Sku) + '-1.webp', 0
FROM @moi m JOIN Products p ON p.Sku = m.Sku;

INSERT ProductSpecs (ProductId, Name, Value, SortOrder)
SELECT p.Id, t.Name, t.Value, t.SortOrder
FROM @thongSo t JOIN Products p ON p.Sku = t.Sku;

-- Hàng vào kho phải có phiếu nhập. Phiếu này đã xác nhận (Status 1) nên khớp với cột Stock ở trên
INSERT ImportReceipts (ImportDate, Status, CreatedById)
SELECT TOP 1 '20261222', 1, Id FROM Users WHERE Role = 1 ORDER BY Id;
DECLARE @phieu INT = SCOPE_IDENTITY();
INSERT ImportReceiptItems (ReceiptId, ProductId, ProductName, Sku, Quantity)
SELECT @phieu, p.Id, p.Name, p.Sku, m.Stock
FROM @moi m JOIN Products p ON p.Sku = m.Sku;

COMMIT;
PRINT N'Đã thêm 16 sản phẩm.';
GO
