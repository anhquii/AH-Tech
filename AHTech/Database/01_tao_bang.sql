-- Tạo lại toàn bộ bảng của AHTech. CẢNH BÁO: chạy file này sẽ xóa dữ liệu cũ trong AHTech.
USE AHTech;
GO
DROP TABLE IF EXISTS ImportReceiptItems, ImportReceipts, OrderStatusHistories, OrderItems, Orders,
                     CartItems, ProductSpecs, ProductImages, Products, Brands, Categories, Users;
GO
CREATE TABLE Categories (
    Id   INT NOT NULL PRIMARY KEY,
    Name NVARCHAR(50) NOT NULL UNIQUE
);
CREATE TABLE Brands (
    Id   INT IDENTITY PRIMARY KEY,
    Name NVARCHAR(50) NOT NULL UNIQUE
);
CREATE TABLE Users (
    Id              INT IDENTITY PRIMARY KEY,
    FullName        NVARCHAR(100) NOT NULL,
    Email           NVARCHAR(150) NOT NULL UNIQUE,
    Phone           VARCHAR(10)   NOT NULL UNIQUE,
    PasswordHash    VARCHAR(200)  NOT NULL,
    Role            INT NOT NULL CHECK (Role IN (0, 1)),   -- 0: Khách, 1: Admin
    -- Thông tin nhận hàng của lần mua gần nhất, dùng để tự điền
    ReceiverName    NVARCHAR(100) NULL,
    ReceiverPhone   VARCHAR(10)   NULL,
    ReceiverAddress NVARCHAR(300) NULL,
    CreatedAt       DATETIME NOT NULL DEFAULT GETDATE()
);
CREATE TABLE Products (
    Id          INT IDENTITY PRIMARY KEY,
    Sku         VARCHAR(30)   NOT NULL UNIQUE,
    Name        NVARCHAR(150) NOT NULL,
    CategoryId  INT NOT NULL REFERENCES Categories(Id),
    BrandId     INT NOT NULL REFERENCES Brands(Id),
    Price       DECIMAL(18,0) NOT NULL CHECK (Price > 0),
    Description NVARCHAR(2000) NOT NULL DEFAULT N'',
    IsActive    BIT NOT NULL DEFAULT 1,                    -- 1: Đang bán, 0: Ngừng bán
    Stock       INT NOT NULL DEFAULT 0 CHECK (Stock >= 0)  -- Cột "Còn lại"
);
CREATE TABLE ProductImages (
    Id        INT IDENTITY PRIMARY KEY,
    ProductId INT NOT NULL REFERENCES Products(Id),
    Url       NVARCHAR(300) NOT NULL,
    SortOrder INT NOT NULL
);
CREATE TABLE ProductSpecs (
    Id        INT IDENTITY PRIMARY KEY,
    ProductId INT NOT NULL REFERENCES Products(Id),
    Name      NVARCHAR(100) NOT NULL,
    Value     NVARCHAR(300) NOT NULL,
    SortOrder INT NOT NULL
);
CREATE TABLE CartItems (
    UserId     INT NOT NULL REFERENCES Users(Id),
    ProductId  INT NOT NULL REFERENCES Products(Id),
    Quantity   INT NOT NULL CHECK (Quantity > 0),
    IsSelected BIT NOT NULL DEFAULT 1,
    CONSTRAINT PK_CartItems PRIMARY KEY (UserId, ProductId)
);
CREATE TABLE Orders (
    Id              INT IDENTITY(1001, 1) PRIMARY KEY,
    UserId          INT NOT NULL REFERENCES Users(Id),
    RequestId       UNIQUEIDENTIFIER NOT NULL UNIQUE,      -- Chống tạo hai đơn khi bấm hai lần
    ReceiverName    NVARCHAR(100) NOT NULL,
    ReceiverPhone   VARCHAR(10)   NOT NULL,
    ReceiverAddress NVARCHAR(300) NOT NULL,
    PaymentMethod   INT NOT NULL CHECK (PaymentMethod IN (0, 1)),  -- 0: COD, 1: Chuyển khoản qua payOS
    IsPaid          BIT NOT NULL DEFAULT 0,
    Status          INT NOT NULL CHECK (Status BETWEEN 0 AND 5),
    Total           DECIMAL(18,0) NOT NULL,
    CreatedAt       DATETIME NOT NULL DEFAULT GETDATE()
);
CREATE INDEX IX_Orders_User ON Orders(UserId);
CREATE INDEX IX_Orders_Status ON Orders(Status);
-- Tên, SKU, giá được chép lại lúc đặt để đơn cũ không đổi theo sản phẩm
CREATE TABLE OrderItems (
    Id          INT IDENTITY PRIMARY KEY,
    OrderId     INT NOT NULL REFERENCES Orders(Id),
    ProductId   INT NOT NULL REFERENCES Products(Id),
    ProductName NVARCHAR(150) NOT NULL,
    Sku         VARCHAR(30)   NOT NULL,
    UnitPrice   DECIMAL(18,0) NOT NULL,
    Quantity    INT NOT NULL CHECK (Quantity > 0)
);
CREATE INDEX IX_OrderItems_Product ON OrderItems(ProductId);
CREATE TABLE OrderStatusHistories (
    Id          INT IDENTITY PRIMARY KEY,
    OrderId     INT NOT NULL REFERENCES Orders(Id),
    Status      INT NOT NULL,
    ChangedAt   DATETIME NOT NULL DEFAULT GETDATE(),
    ChangedById INT NOT NULL REFERENCES Users(Id)
);
CREATE TABLE ImportReceipts (
    Id          INT IDENTITY(1, 1) PRIMARY KEY,
    ImportDate  DATETIME NOT NULL,
    Status      INT NOT NULL CHECK (Status IN (0, 1, 2)),  -- 0: Chờ xác nhận, 1: Đã xác nhận, 2: Đã hoàn tác
    CreatedById INT NOT NULL REFERENCES Users(Id)
);
CREATE TABLE ImportReceiptItems (
    Id          INT IDENTITY PRIMARY KEY,
    ReceiptId   INT NOT NULL REFERENCES ImportReceipts(Id),
    ProductId   INT NOT NULL REFERENCES Products(Id),
    ProductName NVARCHAR(150) NOT NULL,
    Sku         VARCHAR(30)   NOT NULL,
    Quantity    INT NOT NULL CHECK (Quantity > 0),
    CONSTRAINT UQ_ReceiptItems UNIQUE (ReceiptId, ProductId)
);
GO
