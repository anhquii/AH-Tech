-- Đơn mẫu cho biểu đồ doanh thu ở trang Tổng quan. Chạy sau 06_iphone_18.sql.
-- DỮ LIỆU GIẢ: 8 khách mẫu (mau01 đến mau08@ahtech.test), 53 đơn COD đã giao, rải trong 30 ngày tính tới hôm chạy.
-- Không đụng đơn, khách và số tồn kho đang có. Chạy lại thì chỉ dời ngày của đơn mẫu tới hôm nay, không thêm đơn.
USE AHTech;
GO
SET QUOTED_IDENTIFIER ON;   -- Bảng Orders có chỉ mục kèm WHERE nên cần dòng này
GO
SET NOCOUNT ON;
SET XACT_ABORT ON;   -- Một câu lỗi thì hủy hết, không để đơn thiếu món hay kho lệch
DECLARE @now DATETIME = DATEADD(HOUR, 7, GETUTCDATE());   -- Giờ Việt Nam, vì server của host chạy giờ Mỹ
DECLARE @today DATETIME = CAST(@now AS DATE);
DECLARE @admin INT = (SELECT TOP 1 Id FROM Users WHERE Role = 1 ORDER BY Id);

DECLARE @khach TABLE (Stt INT, FullName NVARCHAR(100), Email NVARCHAR(150), Phone VARCHAR(10), Address NVARCHAR(300));
INSERT @khach VALUES
(1,N'Khách Hoa','mau01@ahtech.test','0900000101',N'15 Đường Mẫu, TP. HCM'),
(2,N'Khách Nam','mau02@ahtech.test','0900000102',N'25 Đường Mẫu, TP. HCM'),
(3,N'Khách Tuấn','mau03@ahtech.test','0900000103',N'35 Đường Mẫu, TP. HCM'),
(4,N'Khách Hương','mau04@ahtech.test','0900000104',N'45 Đường Mẫu, TP. HCM'),
(5,N'Khách Dũng','mau05@ahtech.test','0900000105',N'55 Đường Mẫu, TP. HCM'),
(6,N'Khách Mai','mau06@ahtech.test','0900000106',N'65 Đường Mẫu, TP. HCM'),
(7,N'Khách Phúc','mau07@ahtech.test','0900000107',N'75 Đường Mẫu, TP. HCM'),
(8,N'Khách Thảo','mau08@ahtech.test','0900000108',N'85 Đường Mẫu, TP. HCM');

BEGIN TRANSACTION;
IF EXISTS (SELECT 1 FROM Users WHERE Email = 'mau01@ahtech.test')
BEGIN
    DECLARE @ngay INT = (SELECT DATEDIFF(DAY, MAX(o.CreatedAt), @today) FROM Orders o
        JOIN Users u ON u.Id = o.UserId JOIN @khach k ON k.Email = u.Email);
    IF @ngay > 0
    BEGIN
        UPDATE h SET ChangedAt = DATEADD(DAY, @ngay, h.ChangedAt) FROM OrderStatusHistories h
            JOIN Orders o ON o.Id = h.OrderId JOIN Users u ON u.Id = o.UserId JOIN @khach k ON k.Email = u.Email;
        UPDATE o SET CreatedAt = DATEADD(DAY, @ngay, o.CreatedAt), PaidAt = DATEADD(DAY, @ngay, o.PaidAt) FROM Orders o
            JOIN Users u ON u.Id = o.UserId JOIN @khach k ON k.Email = u.Email;
    END
    PRINT N'Đã có đơn mẫu, dời ngày tới hôm nay.';
END
ELSE
BEGIN
    -- Mật khẩu là chuỗi băm ngẫu nhiên, không ai đăng nhập được bằng các tài khoản này
    INSERT Users (FullName, Email, Phone, PasswordHash, Role, ReceiverName, ReceiverPhone, ReceiverAddress, CreatedAt)
    SELECT FullName, Email, Phone, '100000.IPGOgX0X2YOcN03iBityoA==.owAsP4kWwnGtzGtdHInAaYztYsjH9Yq+eBfS+Iu5MIY=', 0, FullName, Phone, Address, DATEADD(DAY, -31, @today)
    FROM @khach ORDER BY Stt;

    -- Mỗi dòng: số thứ tự, cách hôm nay mấy ngày, giờ đặt, khách thứ mấy
    DECLARE @don TABLE (Stt INT, DaysAgo INT, Gio VARCHAR(5), Khach INT, RequestId UNIQUEIDENTIFIER DEFAULT NEWID());
    INSERT @don (Stt, DaysAgo, Gio, Khach) VALUES
(1,29,'10:15',1), (2,28,'09:20',2), (3,28,'15:40',3), (4,27,'14:05',4), (5,26,'09:30',5), (6,26,'16:10',6),
(7,25,'10:45',7), (8,25,'17:20',8), (9,24,'11:10',2), (10,23,'09:50',1), (11,23,'14:35',4), (12,22,'10:25',3),
(13,22,'16:45',5), (14,21,'13:30',6), (15,20,'15:15',8), (16,19,'09:05',7), (17,19,'14:50',1), (18,18,'10:30',2),
(19,18,'16:25',4), (20,17,'09:40',3), (21,17,'15:55',6), (22,16,'11:35',5), (23,15,'10:05',8), (24,15,'14:20',7),
(25,14,'09:25',1), (26,14,'16:00',2), (27,13,'10:50',4), (28,13,'15:30',3), (29,12,'09:15',6), (30,12,'14:40',5),
(31,11,'09:55',8), (32,11,'13:45',7), (33,11,'17:05',1), (34,10,'14:15',2), (35,9,'10:20',3), (36,8,'09:35',4),
(37,8,'15:10',5), (38,7,'11:20',6), (39,7,'16:35',8), (40,6,'10:10',7), (41,6,'15:45',2), (42,5,'09:45',1),
(43,5,'14:25',3), (44,4,'10:35',4), (45,4,'13:50',6), (46,4,'16:55',5), (47,3,'09:10',8), (48,3,'15:20',7),
(49,2,'11:05',2), (50,1,'10:00',1), (51,1,'14:55',3), (52,0,'08:10',5), (53,0,'09:00',6);

    -- Món trong từng đơn, mỗi món một chiếc
    DECLARE @mon TABLE (Stt INT, Sku VARCHAR(30));
    INSERT @mon VALUES
(1,'BP-KEY-03'), (2,'DT-SAM-02'), (3,'BP-KEY-02'), (4,'DT-APL-03'), (5,'LT-APL-01'), (6,'DT-SAM-04'), (6,'BP-AKK-01'),
(7,'LT-DEL-02'), (8,'DT-XIA-02'), (9,'DT-APL-02'), (10,'DT-XIA-03'), (11,'BP-LOG-01'), (12,'LT-ASU-02'), (13,'BP-LOG-02'),
(14,'DT-APL-03'), (15,'DT-SAM-01'), (16,'LT-LEN-01'), (17,'DT-XIA-02'), (18,'DT-APL-03'), (19,'LT-APL-01'), (20,'DT-SAM-02'),
(21,'BP-AKK-02'), (22,'DT-SAM-03'), (23,'DT-XIA-03'), (24,'DT-SAM-04'), (25,'DT-APL-02'), (26,'BP-KEY-03'), (27,'LT-LEN-02'),
(28,'BP-LOG-03'), (29,'LT-DEL-01'), (30,'DT-APL-02'), (31,'DT-APL-03'), (32,'LT-ASU-02'), (33,'BP-KEY-01'), (34,'DT-XIA-02'),
(35,'LT-APL-01'), (36,'DT-SAM-02'), (37,'DT-XIA-03'), (38,'LT-DEL-02'), (39,'BP-AKK-01'), (40,'DT-APL-03'), (40,'BP-KEY-02'),
(41,'DT-SAM-04'), (42,'DT-SAM-01'), (43,'LT-APL-01'), (44,'DT-APL-03'), (45,'DT-APL-03'), (46,'BP-LOG-01'), (47,'DT-APL-02'),
(48,'BP-LOG-02'), (49,'LT-LEN-01'), (50,'DT-XIA-02'), (51,'DT-APL-02'), (52,'DT-APL-03'), (53,'BP-KEY-01');
    IF EXISTS (SELECT 1 FROM @mon m WHERE NOT EXISTS (SELECT 1 FROM Products p WHERE p.Sku = m.Sku))
        THROW 50001, N'Thiếu sản phẩm. Hãy chạy 04_san_pham_moi.sql trước.', 1;

    INSERT Orders (UserId, RequestId, ReceiverName, ReceiverPhone, ReceiverAddress, PaymentMethod, IsPaid, Status, Total, CreatedAt, PaidAt)
    SELECT u.Id, d.RequestId, k.FullName, k.Phone, k.Address, 0, 1, 4,
        (SELECT SUM(p.Price) FROM @mon m JOIN Products p ON p.Sku = m.Sku WHERE m.Stt = d.Stt),
        t.DatLuc, DATEADD(MINUTE, 210, t.DatLuc)
    FROM @don d JOIN @khach k ON k.Stt = d.Khach JOIN Users u ON u.Email = k.Email
    CROSS APPLY (SELECT DATEADD(DAY, -d.DaysAgo, @today) + CAST(d.Gio AS DATETIME) AS DatLuc) t
    ORDER BY d.Stt;

    INSERT OrderItems (OrderId, ProductId, ProductName, Sku, UnitPrice, Quantity)
    SELECT o.Id, p.Id, p.Name, p.Sku, p.Price, 1
    FROM @mon m JOIN @don d ON d.Stt = m.Stt JOIN Orders o ON o.RequestId = d.RequestId JOIN Products p ON p.Sku = m.Sku
    ORDER BY o.Id;

    -- Đủ năm bước: chờ xác nhận, đã xác nhận, đang chuẩn bị, đang giao, đã giao
    INSERT OrderStatusHistories (OrderId, Status, ChangedAt, ChangedById)
    SELECT o.Id, s.Status, DATEADD(MINUTE, s.Phut, o.CreatedAt), CASE WHEN s.Status = 0 THEN o.UserId ELSE @admin END
    FROM @don d JOIN Orders o ON o.RequestId = d.RequestId
    CROSS JOIN (VALUES (0, 0), (1, 20), (2, 50), (3, 90), (4, 210)) s (Status, Phut)
    ORDER BY o.Id, s.Status;

    -- Phiếu nhập bù đúng số đã bán, nhờ vậy cột Stock giữ nguyên mà kho vẫn khớp: còn lại = nhập - bán
    INSERT ImportReceipts (ImportDate, Status, CreatedById) VALUES (DATEADD(DAY, -31, @today), 1, @admin);
    DECLARE @phieu INT = SCOPE_IDENTITY();
    INSERT ImportReceiptItems (ReceiptId, ProductId, ProductName, Sku, Quantity)
    SELECT @phieu, p.Id, p.Name, p.Sku, COUNT(*) FROM @mon m JOIN Products p ON p.Sku = m.Sku GROUP BY p.Id, p.Name, p.Sku;
    PRINT N'Đã thêm 53 đơn mẫu.';
END

-- Chạy file lúc sáng sớm thì giờ của đơn hôm nay có thể nằm ở tương lai, kéo về lúc này
UPDATE h SET ChangedAt = @now FROM OrderStatusHistories h JOIN Orders o ON o.Id = h.OrderId
    JOIN Users u ON u.Id = o.UserId JOIN @khach k ON k.Email = u.Email WHERE h.ChangedAt > @now;
UPDATE o SET CreatedAt = IIF(o.CreatedAt > @now, @now, o.CreatedAt), PaidAt = IIF(o.PaidAt > @now, @now, o.PaidAt) FROM Orders o
    JOIN Users u ON u.Id = o.UserId JOIN @khach k ON k.Email = u.Email WHERE o.PaidAt > @now;
COMMIT;
GO
