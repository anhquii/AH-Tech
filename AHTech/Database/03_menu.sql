-- Chỉ đụng các bảng Menus, Roles, MenuPermissions.
USE AHTech;
GO
DROP TABLE IF EXISTS MenuPermissions, Roles, Menus;
GO
CREATE TABLE Menus (
    Id        INT IDENTITY PRIMARY KEY,
    ParentId  INT NOT NULL DEFAULT 0,       -- 0 là mục gốc. Số khác là Id của mục cha
    Position  INT NOT NULL DEFAULT 0,       -- 0 là menu cửa hàng, 1 là menu quản trị, 2 là menu tài khoản
    Label     NVARCHAR(100) NOT NULL,       -- Chữ hiện trên web
    Url       NVARCHAR(200) NOT NULL,       -- Bấm vào thì tới đâu
    OrderKey  INT NOT NULL DEFAULT 0,       -- Số nhỏ đứng trước
    IsHidden  BIT NOT NULL DEFAULT 0,       -- 1 là ẩn
    CHECK (ParentId <> Id),                 -- Không được tự làm cha của mình
    CHECK (Position IN (0, 1, 2))
);
GO
SET IDENTITY_INSERT Menus ON;
INSERT INTO Menus (Id, ParentId, Position, Label, Url, OrderKey) VALUES
    (1,  0, 0, N'Điện thoại',          '/Shop.aspx?category=1', 1),
    (2,  0, 0, N'Laptop',              '/Shop.aspx?category=2', 2),
    (3,  0, 0, N'Bàn phím',            '/Shop.aspx?category=3', 3),
    (4,  1, 0, N'Điện thoại Apple',    '/Shop.aspx?category=1&brand=1', 1),
    (5,  1, 0, N'Điện thoại Samsung',  '/Shop.aspx?category=1&brand=2', 2),
    (6,  1, 0, N'Điện thoại Xiaomi',   '/Shop.aspx?category=1&brand=3', 3),
    (7,  2, 0, N'Laptop Apple',        '/Shop.aspx?category=2&brand=1', 1),
    (8,  2, 0, N'Laptop ASUS',         '/Shop.aspx?category=2&brand=4', 2),
    (9,  2, 0, N'Laptop Dell',         '/Shop.aspx?category=2&brand=5', 3),
    (10, 2, 0, N'Laptop Lenovo',       '/Shop.aspx?category=2&brand=6', 4),
    (11, 3, 0, N'Bàn phím ASUS',       '/Shop.aspx?category=3&brand=4', 1),
    (12, 3, 0, N'Bàn phím Logitech',   '/Shop.aspx?category=3&brand=7', 2),
    (13, 3, 0, N'Bàn phím Keychron',   '/Shop.aspx?category=3&brand=8', 3),
    (14, 3, 0, N'Bàn phím Akko',       '/Shop.aspx?category=3&brand=9', 4),
    (19, 0, 1, N'Tổng quan',           '/Admin/Default.aspx', 0),
    (15, 0, 1, N'Đơn hàng',            '/Admin/Orders.aspx', 1),
    (16, 0, 1, N'Sản phẩm',            '/Admin/Products.aspx', 2),
    (17, 0, 1, N'Kho hàng',            '/Admin/Inventory.aspx', 3),
    (18, 0, 1, N'Khách hàng',          '/Admin/Customers.aspx', 4),
    (20, 0, 1, N'Phân quyền',          '/Admin/Permissions.aspx', 5),
    (21, 0, 2, N'Đơn hàng của tôi',    '/Orders.aspx', 1),
    (22, 0, 2, N'Giỏ hàng',            '/Cart.aspx', 2),
    (23, 0, 2, N'Đăng ký',             '/Register.aspx', 3),
    (24, 0, 2, N'Đăng nhập',           '/Login.aspx', 4);
SET IDENTITY_INSERT Menus OFF;
GO

CREATE TABLE Roles (
    Id        INT PRIMARY KEY,              -- 0 là Khách hàng, 1 là Admin (hai số này trùng Users.Role). 2 là Khách chưa đăng nhập, không có trong Users
    Name      NVARCHAR(50) NOT NULL,        -- Tên cột trên trang Phân quyền
    OrderKey  INT NOT NULL                  -- Số nhỏ đứng trước
);
GO
CREATE TABLE MenuPermissions (
    MenuId     INT NOT NULL FOREIGN KEY REFERENCES Menus(Id),
    RoleId     INT NOT NULL FOREIGN KEY REFERENCES Roles(Id),
    IsAllowed  BIT NOT NULL,                -- 1 là thấy được menu và vào được trang
    IsFixed    BIT NOT NULL DEFAULT 0,      -- 1 là ô này không đổi được trên web
    Note       NVARCHAR(100) NULL,          -- Lý do hiện khi rê chuột vào ô cố định (Luôn bật hoặc Không áp dụng)
    PRIMARY KEY (MenuId, RoleId)
);
GO

INSERT INTO Roles (Id, Name, OrderKey) VALUES
    (2, N'Khách chưa đăng nhập', 1), (0, N'Khách hàng', 2), (1, N'Admin', 3);

-- Thêm một mục vào Menus thì phải thêm luôn 3 dòng ở đây (mỗi vai trò một dòng), không thì mục bị ẩn với mọi người.
-- Ví dụ với mục có Id 25: INSERT INTO MenuPermissions (MenuId, RoleId, IsAllowed) SELECT 25, Id, 1 FROM Roles;

-- Menu cửa hàng: cả ba cột đều bật và sửa được
INSERT INTO MenuPermissions (MenuId, RoleId, IsAllowed, IsFixed)
SELECT m.Id, r.Id, 1, 0 FROM Menus m CROSS JOIN Roles r WHERE m.Position = 0;

-- Menu quản trị: hai cột khách không áp dụng
INSERT INTO MenuPermissions (MenuId, RoleId, IsAllowed, IsFixed, Note)
SELECT m.Id, r.Id, 0, 1, N'Không vào được khu quản trị'
FROM Menus m CROSS JOIN Roles r WHERE m.Position = 1 AND r.Id IN (0, 2);

INSERT INTO MenuPermissions (MenuId, RoleId, IsAllowed, IsFixed, Note) VALUES
    (15, 1, 1, 0, NULL), (16, 1, 1, 0, NULL), (17, 1, 1, 0, NULL), (18, 1, 1, 0, NULL),
    (19, 1, 1, 1, N'Trang mở ra sau khi Admin đăng nhập'),
    (20, 1, 1, 1, N'Để Admin không tự khóa mình'),
    (21, 2, 0, 1, N'Phải đăng nhập mới dùng được'), (21, 0, 1, 0, NULL), (21, 1, 0, 1, N'Admin không mua hàng'),
    (22, 2, 0, 1, N'Phải đăng nhập mới dùng được'), (22, 0, 1, 0, NULL), (22, 1, 0, 1, N'Admin không mua hàng'),
    (23, 2, 1, 0, NULL), (23, 0, 0, 1, N'Đã đăng nhập rồi'), (23, 1, 0, 1, N'Đã đăng nhập rồi'),
    (24, 2, 1, 1, N'Để khách luôn đăng nhập được'), (24, 0, 0, 1, N'Đã đăng nhập rồi'), (24, 1, 0, 1, N'Đã đăng nhập rồi');
GO
