-- Chuyển khoản tiền thật qua payOS. Chạy sau 04_san_pham_moi.sql.
-- Chỉ thêm, không xóa gì, nên chạy được trên host đang có dữ liệu. Chạy lần hai thì bỏ qua.
USE AHTech;
GO
SET QUOTED_IDENTIFIER ON;   -- Chỉ mục có điều kiện WHERE bên dưới cần dòng này
SET XACT_ABORT ON;
SET NOCOUNT ON;
GO
-- PaymentCode: mã gửi cho payOS. Không dùng Id đơn vì máy mình và host đều đánh số từ 1001
IF COL_LENGTH('Orders', 'PaymentCode') IS NULL
    ALTER TABLE Orders ADD
        PaymentCode BIGINT        NULL,
        PaymentUrl  NVARCHAR(500) NULL,   -- Trang có mã QR của payOS
        PaidAt      DATETIME      NULL;   -- Lúc web ghi nhận tiền đã về
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'UQ_Orders_PaymentCode')
    CREATE UNIQUE INDEX UQ_Orders_PaymentCode ON Orders(PaymentCode) WHERE PaymentCode IS NOT NULL;
GO
IF EXISTS (SELECT 1 FROM Products WHERE Sku = 'BP-THU-01')
    PRINT N'Đã có món thử thanh toán, bỏ qua.';
ELSE
BEGIN
    BEGIN TRANSACTION;
    IF NOT EXISTS (SELECT 1 FROM Brands WHERE Name = N'AH! Tech') INSERT Brands (Name) VALUES (N'AH! Tech');

    INSERT Products (Sku, Name, CategoryId, BrandId, Price, Description, IsActive, Stock)
    SELECT 'BP-THU-01', N'Phím thử thanh toán', 3, Id, 10000,
        N'Món này chỉ để thử chuyển khoản. Tiền là thật, hàng và giao hàng là giả lập.', 1, 50
    FROM Brands WHERE Name = N'AH! Tech';
    DECLARE @mon INT = SCOPE_IDENTITY();

    INSERT ProductImages (ProductId, Url, SortOrder) VALUES (@mon, '/Content/img/thu-thanh-toan.svg', 0);
    INSERT ProductSpecs (ProductId, Name, Value, SortOrder) VALUES (@mon, N'Dùng để', N'Thử thanh toán 10.000₫', 0);

    -- Hàng vào kho phải có phiếu nhập đã xác nhận, khớp với cột Stock
    INSERT ImportReceipts (ImportDate, Status, CreatedById)
    SELECT TOP 1 '20261222', 1, Id FROM Users WHERE Role = 1 ORDER BY Id;
    DECLARE @phieu INT = SCOPE_IDENTITY();
    INSERT ImportReceiptItems (ReceiptId, ProductId, ProductName, Sku, Quantity)
    VALUES (@phieu, @mon, N'Phím thử thanh toán', 'BP-THU-01', 50);
    COMMIT;
    PRINT N'Đã thêm món thử thanh toán.';
END
GO
