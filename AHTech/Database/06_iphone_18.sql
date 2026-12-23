-- Đổi iPhone 16 Pro thành iPhone 18 Pro Max 2TB (mã DT-APL-01), dùng cho CSDL đã có dữ liệu.
-- Chạy lại được. Đơn hàng và phiếu nhập cũ giữ tên cũ, vì đó là lịch sử.
USE AHTech;
GO
SET NOCOUNT ON;
SET XACT_ABORT ON;
-- Ảnh mới mang tên mới, để trình duyệt không lấy ảnh cũ trong bộ nhớ đệm
UPDATE ProductImages SET Url = '/Content/img/dt-apl-01-2.webp' WHERE Url LIKE '/Content/img/dt-apl-01-1.%';
IF NOT EXISTS (SELECT 1 FROM Products WHERE Sku = 'DT-APL-01' AND Name = N'iPhone 16 Pro 256GB')
BEGIN
    PRINT N'Không còn iPhone 16 Pro 256GB, bỏ qua.';
    RETURN;
END

BEGIN TRANSACTION;
DECLARE @id INT = (SELECT Id FROM Products WHERE Sku = 'DT-APL-01');
UPDATE Products SET Name = N'iPhone 18 Pro Max 2TB', Price = 80990000, Description = N'Bản bộ nhớ cao nhất, màu đỏ Burgundy, ba camera 48MP, khung nhôm nguyên khối.' WHERE Id = @id;
DELETE ProductSpecs WHERE ProductId = @id;
INSERT ProductSpecs (ProductId, Name, Value, SortOrder) VALUES
(@id, N'Màn hình', N'6.9 inch OLED 120Hz', 0), (@id, N'Chip', N'A20 Pro', 1), (@id, N'Bộ nhớ', N'2TB', 2), (@id, N'Màu', N'Đỏ Burgundy', 3);
COMMIT;
PRINT N'Đã đổi thành iPhone 18 Pro Max 2TB.';
GO
