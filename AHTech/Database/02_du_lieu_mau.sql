-- Dữ liệu mẫu. Chạy sau 01_tao_bang.sql.
USE AHTech;
SET NOCOUNT ON;
GO
INSERT Categories VALUES (1,N'Điện thoại'),(2,N'Laptop'),(3,N'Bàn phím');
INSERT Brands(Name) VALUES (N'Apple'),(N'Samsung'),(N'Xiaomi'),(N'ASUS'),(N'Dell'),(N'Lenovo'),(N'Logitech'),(N'Keychron'),(N'Akko');
INSERT Users(FullName,Email,Phone,PasswordHash,Role,ReceiverName,ReceiverPhone,ReceiverAddress) VALUES
(N'Quản trị AH! Tech','admin@ahtech.test','0900000001','100000.QFq4bnaJt2UG/TsD2hG93g==.WZlsE0RZaj5OKcy3JV+eQ/dpquvvSxl0dxHBI/iBmPY=',1,NULL,NULL,NULL),
(N'Khách Minh','minh@ahtech.test','0900000002','100000.uXkLlRWycxNavcRiwSo66w==.nlfo/J7jKS5MlUGw0HIXpyTjMVM90VyU3FevTzh3/oE=',0,N'Khách Minh','0900000002',N'12 Đường Mẫu, Quận 1, TP. HCM'),
(N'Khách Lan','lan@ahtech.test','0900000003','100000.z7EHhYc69cYwYcn+1zJ5og==.Ns3blfh18my57QNBA731ib6DkiuaBv2lhzdhaY3hzoI=',0,N'Khách Lan','0900000003',N'34 Đường Mẫu, Quận 3, TP. HCM');
INSERT Products(Sku,Name,CategoryId,BrandId,Price,Description,IsActive,Stock) VALUES ('DT-APL-01',N'iPhone 18 Pro Max 2TB',1,(SELECT Id FROM Brands WHERE Name=N'Apple'),80990000,N'Bản bộ nhớ cao nhất, màu đỏ Burgundy, ba camera 48MP, khung nhôm nguyên khối.',1,12);
INSERT ProductImages(ProductId,Url,SortOrder) VALUES (1,'/Content/img/dt-apl-01-1.webp',0);
INSERT ProductSpecs(ProductId,Name,Value,SortOrder) VALUES (1,N'Màn hình',N'6.9 inch OLED 120Hz',0),(1,N'Chip',N'A20 Pro',1),(1,N'Bộ nhớ',N'2TB',2),(1,N'Màu',N'Đỏ Burgundy',3);
INSERT Products(Sku,Name,CategoryId,BrandId,Price,Description,IsActive,Stock) VALUES ('DT-APL-02',N'iPhone 15 128GB',1,(SELECT Id FROM Brands WHERE Name=N'Apple'),18490000,N'Điện thoại gọn nhẹ, cổng USB-C.',1,14);
INSERT ProductImages(ProductId,Url,SortOrder) VALUES (2,'/Content/img/dt-apl-02-1.webp',0);
INSERT ProductSpecs(ProductId,Name,Value,SortOrder) VALUES (2,N'Màn hình',N'6.1 inch OLED 60Hz',0),(2,N'Chip',N'A16 Bionic',1),(2,N'Bộ nhớ',N'128GB',2);
INSERT Products(Sku,Name,CategoryId,BrandId,Price,Description,IsActive,Stock) VALUES ('DT-SAM-01',N'Galaxy S25 Ultra 256GB',1,(SELECT Id FROM Brands WHERE Name=N'Samsung'),30990000,N'Flagship có bút S Pen và khung titan.',1,8);
INSERT ProductImages(ProductId,Url,SortOrder) VALUES (3,'/Content/img/dt-sam-01-1.webp',0);
INSERT ProductSpecs(ProductId,Name,Value,SortOrder) VALUES (3,N'Màn hình',N'6.9 inch AMOLED 120Hz',0),(3,N'Chip',N'Snapdragon 8 Elite',1),(3,N'RAM',N'12GB',2);
INSERT Products(Sku,Name,CategoryId,BrandId,Price,Description,IsActive,Stock) VALUES ('DT-SAM-02',N'Galaxy A56 5G',1,(SELECT Id FROM Brands WHERE Name=N'Samsung'),9990000,N'Điện thoại tầm trung bền và đẹp.',1,20);
INSERT ProductImages(ProductId,Url,SortOrder) VALUES (4,'/Content/img/dt-sam-02-1.webp',0);
INSERT ProductSpecs(ProductId,Name,Value,SortOrder) VALUES (4,N'Màn hình',N'6.7 inch AMOLED 120Hz',0),(4,N'RAM',N'8GB',1),(4,N'Bộ nhớ',N'128GB',2);
INSERT Products(Sku,Name,CategoryId,BrandId,Price,Description,IsActive,Stock) VALUES ('DT-XIA-01',N'Xiaomi 15 256GB',1,(SELECT Id FROM Brands WHERE Name=N'Xiaomi'),21990000,N'Flagship nhỏ gọn, sạc nhanh.',1,0);
INSERT ProductImages(ProductId,Url,SortOrder) VALUES (5,'/Content/img/dt-xia-01-1.webp',0);
INSERT ProductSpecs(ProductId,Name,Value,SortOrder) VALUES (5,N'Màn hình',N'6.36 inch AMOLED 120Hz',0),(5,N'Chip',N'Snapdragon 8 Elite',1),(5,N'RAM',N'12GB',2);
INSERT Products(Sku,Name,CategoryId,BrandId,Price,Description,IsActive,Stock) VALUES ('LT-ASU-01',N'ASUS ROG Strix G16',2,(SELECT Id FROM Brands WHERE Name=N'ASUS'),42990000,N'Laptop gaming hiệu năng cao.',1,5);
INSERT ProductImages(ProductId,Url,SortOrder) VALUES (6,'/Content/img/lt-asu-01-1.webp',0);
INSERT ProductSpecs(ProductId,Name,Value,SortOrder) VALUES (6,N'CPU',N'Intel Core i9',0),(6,N'RAM',N'16GB',1),(6,N'Ổ cứng',N'SSD 1TB',2),(6,N'Màn hình',N'16 inch 240Hz',3);
INSERT Products(Sku,Name,CategoryId,BrandId,Price,Description,IsActive,Stock) VALUES ('LT-ASU-02',N'ASUS Vivobook 15',2,(SELECT Id FROM Brands WHERE Name=N'ASUS'),14990000,N'Laptop học tập và văn phòng.',1,9);
INSERT ProductImages(ProductId,Url,SortOrder) VALUES (7,'/Content/img/lt-asu-02-1.webp',0);
INSERT ProductSpecs(ProductId,Name,Value,SortOrder) VALUES (7,N'CPU',N'Intel Core i5',0),(7,N'RAM',N'16GB',1),(7,N'Ổ cứng',N'SSD 512GB',2),(7,N'Màn hình',N'15.6 inch',3);
INSERT Products(Sku,Name,CategoryId,BrandId,Price,Description,IsActive,Stock) VALUES ('LT-DEL-01',N'Dell XPS 13',2,(SELECT Id FROM Brands WHERE Name=N'Dell'),38990000,N'Laptop mỏng nhẹ cao cấp.',1,5);
INSERT ProductImages(ProductId,Url,SortOrder) VALUES (8,'/Content/img/lt-del-01-1.webp',0);
INSERT ProductSpecs(ProductId,Name,Value,SortOrder) VALUES (8,N'CPU',N'Intel Core Ultra 7',0),(8,N'RAM',N'16GB',1),(8,N'Ổ cứng',N'SSD 512GB',2),(8,N'Màn hình',N'13.4 inch',3);
INSERT Products(Sku,Name,CategoryId,BrandId,Price,Description,IsActive,Stock) VALUES ('LT-LEN-01',N'Lenovo Legion 5',2,(SELECT Id FROM Brands WHERE Name=N'Lenovo'),32990000,N'Laptop gaming cân bằng giá và hiệu năng.',1,7);
INSERT ProductImages(ProductId,Url,SortOrder) VALUES (9,'/Content/img/lt-len-01-1.webp',0);
INSERT ProductSpecs(ProductId,Name,Value,SortOrder) VALUES (9,N'CPU',N'AMD Ryzen 7',0),(9,N'RAM',N'16GB',1),(9,N'Ổ cứng',N'SSD 512GB',2),(9,N'Màn hình',N'15.6 inch 165Hz',3);
INSERT Products(Sku,Name,CategoryId,BrandId,Price,Description,IsActive,Stock) VALUES ('LT-APL-01',N'MacBook Air M4 13 inch',2,(SELECT Id FROM Brands WHERE Name=N'Apple'),26990000,N'Laptop không quạt, pin lâu.',1,9);
INSERT ProductImages(ProductId,Url,SortOrder) VALUES (10,'/Content/img/lt-apl-01-1.webp',0);
INSERT ProductSpecs(ProductId,Name,Value,SortOrder) VALUES (10,N'Chip',N'Apple M4',0),(10,N'RAM',N'16GB',1),(10,N'Ổ cứng',N'SSD 256GB',2),(10,N'Màn hình',N'13.6 inch',3);
INSERT Products(Sku,Name,CategoryId,BrandId,Price,Description,IsActive,Stock) VALUES ('BP-LOG-01',N'Logitech G Pro X TKL',3,(SELECT Id FROM Brands WHERE Name=N'Logitech'),4490000,N'Bàn phím cơ không dây cho game.',1,13);
INSERT ProductImages(ProductId,Url,SortOrder) VALUES (11,'/Content/img/bp-log-01-1.webp',0);
INSERT ProductSpecs(ProductId,Name,Value,SortOrder) VALUES (11,N'Kiểu',N'TKL',0),(11,N'Kết nối',N'Không dây, Bluetooth, USB',1),(11,N'Đèn',N'RGB',2);
INSERT Products(Sku,Name,CategoryId,BrandId,Price,Description,IsActive,Stock) VALUES ('BP-KEY-01',N'Keychron Q1 HE',3,(SELECT Id FROM Brands WHERE Name=N'Keychron'),4990000,N'Vỏ nhôm, switch từ, Rapid Trigger.',1,10);
INSERT ProductImages(ProductId,Url,SortOrder) VALUES (12,'/Content/img/bp-key-01-1.webp',0);
INSERT ProductSpecs(ProductId,Name,Value,SortOrder) VALUES (12,N'Kiểu',N'75%',0),(12,N'Switch',N'Từ tính',1),(12,N'Vỏ',N'Nhôm CNC',2);
INSERT Products(Sku,Name,CategoryId,BrandId,Price,Description,IsActive,Stock) VALUES ('BP-AKK-01',N'Akko 5075B Plus',3,(SELECT Id FROM Brands WHERE Name=N'Akko'),1890000,N'Bàn phím cơ custom dễ tiếp cận.',1,16);
INSERT ProductImages(ProductId,Url,SortOrder) VALUES (13,'/Content/img/bp-akk-01-1.webp',0);
INSERT ProductSpecs(ProductId,Name,Value,SortOrder) VALUES (13,N'Kiểu',N'75%',0),(13,N'Switch',N'Hot swap',1),(13,N'Đèn',N'RGB',2);
INSERT Products(Sku,Name,CategoryId,BrandId,Price,Description,IsActive,Stock) VALUES ('BP-ASU-01',N'ASUS ROG Azoth',3,(SELECT Id FROM Brands WHERE Name=N'ASUS'),5990000,N'Bàn phím cơ cao cấp có màn hình OLED.',1,1);
INSERT ProductImages(ProductId,Url,SortOrder) VALUES (14,'/Content/img/bp-asu-01-1.webp',0);
INSERT ProductSpecs(ProductId,Name,Value,SortOrder) VALUES (14,N'Kiểu',N'75%',0),(14,N'Kết nối',N'3 chế độ',1),(14,N'Switch',N'Hot swap',2);
INSERT ImportReceipts(ImportDate,Status,CreatedById) VALUES ('20261120',1,1),('20261203',0,1);
INSERT ImportReceiptItems(ReceiptId,ProductId,ProductName,Sku,Quantity) VALUES (1,1,N'iPhone 18 Pro Max 2TB','DT-APL-01',12),
(1,2,N'iPhone 15 128GB','DT-APL-02',15),
(1,3,N'Galaxy S25 Ultra 256GB','DT-SAM-01',8),
(1,4,N'Galaxy A56 5G','DT-SAM-02',20),
(1,6,N'ASUS ROG Strix G16','LT-ASU-01',6),
(1,7,N'ASUS Vivobook 15','LT-ASU-02',10),
(1,8,N'Dell XPS 13','LT-DEL-01',5),
(1,9,N'Lenovo Legion 5','LT-LEN-01',7),
(1,10,N'MacBook Air M4 13 inch','LT-APL-01',9),
(1,11,N'Logitech G Pro X TKL','BP-LOG-01',14),
(1,12,N'Keychron Q1 HE','BP-KEY-01',10),
(1,13,N'Akko 5075B Plus','BP-AKK-01',18),
(1,14,N'ASUS ROG Azoth','BP-ASU-01',1),
(2,5,N'Xiaomi 15 256GB','DT-XIA-01',5);
INSERT Orders(UserId,RequestId,ReceiverName,ReceiverPhone,ReceiverAddress,PaymentMethod,IsPaid,Status,Total,CreatedAt) VALUES (2,NEWID(),N'Khách Minh','0900000002',N'12 Đường Mẫu, Quận 1, TP. HCM',0,1,4,22270000,DATEADD(HOUR,0,'20261122 08:00'));
INSERT OrderItems(OrderId,ProductId,ProductName,Sku,UnitPrice,Quantity) VALUES (1001,2,N'iPhone 15 128GB','DT-APL-02',18490000,1);
INSERT OrderItems(OrderId,ProductId,ProductName,Sku,UnitPrice,Quantity) VALUES (1001,13,N'Akko 5075B Plus','BP-AKK-01',1890000,2);
INSERT OrderStatusHistories(OrderId,Status,ChangedAt,ChangedById) VALUES (1001,0,DATEADD(HOUR,0,'20261122 08:00'),2);
INSERT OrderStatusHistories(OrderId,Status,ChangedAt,ChangedById) VALUES (1001,1,DATEADD(HOUR,6,'20261122 08:00'),1);
INSERT OrderStatusHistories(OrderId,Status,ChangedAt,ChangedById) VALUES (1001,2,DATEADD(HOUR,12,'20261122 08:00'),1);
INSERT OrderStatusHistories(OrderId,Status,ChangedAt,ChangedById) VALUES (1001,3,DATEADD(HOUR,18,'20261122 08:00'),1);
INSERT OrderStatusHistories(OrderId,Status,ChangedAt,ChangedById) VALUES (1001,4,DATEADD(HOUR,24,'20261122 08:00'),1);
INSERT Orders(UserId,RequestId,ReceiverName,ReceiverPhone,ReceiverAddress,PaymentMethod,IsPaid,Status,Total,CreatedAt) VALUES (2,NEWID(),N'Khách Minh','0900000002',N'12 Đường Mẫu, Quận 1, TP. HCM',1,1,3,14990000,DATEADD(HOUR,0,'20261123 08:00'));
INSERT OrderItems(OrderId,ProductId,ProductName,Sku,UnitPrice,Quantity) VALUES (1002,7,N'ASUS Vivobook 15','LT-ASU-02',14990000,1);
INSERT OrderStatusHistories(OrderId,Status,ChangedAt,ChangedById) VALUES (1002,0,DATEADD(HOUR,0,'20261123 08:00'),2);
INSERT OrderStatusHistories(OrderId,Status,ChangedAt,ChangedById) VALUES (1002,1,DATEADD(HOUR,6,'20261123 08:00'),1);
INSERT OrderStatusHistories(OrderId,Status,ChangedAt,ChangedById) VALUES (1002,2,DATEADD(HOUR,12,'20261123 08:00'),1);
INSERT OrderStatusHistories(OrderId,Status,ChangedAt,ChangedById) VALUES (1002,3,DATEADD(HOUR,18,'20261123 08:00'),1);
INSERT Orders(UserId,RequestId,ReceiverName,ReceiverPhone,ReceiverAddress,PaymentMethod,IsPaid,Status,Total,CreatedAt) VALUES (2,NEWID(),N'Khách Minh','0900000002',N'12 Đường Mẫu, Quận 1, TP. HCM',0,0,2,4490000,DATEADD(HOUR,0,'20261124 08:00'));
INSERT OrderItems(OrderId,ProductId,ProductName,Sku,UnitPrice,Quantity) VALUES (1003,11,N'Logitech G Pro X TKL','BP-LOG-01',4490000,1);
INSERT OrderStatusHistories(OrderId,Status,ChangedAt,ChangedById) VALUES (1003,0,DATEADD(HOUR,0,'20261124 08:00'),2);
INSERT OrderStatusHistories(OrderId,Status,ChangedAt,ChangedById) VALUES (1003,1,DATEADD(HOUR,6,'20261124 08:00'),1);
INSERT OrderStatusHistories(OrderId,Status,ChangedAt,ChangedById) VALUES (1003,2,DATEADD(HOUR,12,'20261124 08:00'),1);
INSERT Orders(UserId,RequestId,ReceiverName,ReceiverPhone,ReceiverAddress,PaymentMethod,IsPaid,Status,Total,CreatedAt) VALUES (3,NEWID(),N'Khách Lan','0900000003',N'34 Đường Mẫu, Quận 3, TP. HCM',1,1,4,42990000,DATEADD(HOUR,0,'20261125 08:00'));
INSERT OrderItems(OrderId,ProductId,ProductName,Sku,UnitPrice,Quantity) VALUES (1004,6,N'ASUS ROG Strix G16','LT-ASU-01',42990000,1);
INSERT OrderStatusHistories(OrderId,Status,ChangedAt,ChangedById) VALUES (1004,0,DATEADD(HOUR,0,'20261125 08:00'),3);
INSERT OrderStatusHistories(OrderId,Status,ChangedAt,ChangedById) VALUES (1004,1,DATEADD(HOUR,6,'20261125 08:00'),1);
INSERT OrderStatusHistories(OrderId,Status,ChangedAt,ChangedById) VALUES (1004,2,DATEADD(HOUR,12,'20261125 08:00'),1);
INSERT OrderStatusHistories(OrderId,Status,ChangedAt,ChangedById) VALUES (1004,3,DATEADD(HOUR,18,'20261125 08:00'),1);
INSERT OrderStatusHistories(OrderId,Status,ChangedAt,ChangedById) VALUES (1004,4,DATEADD(HOUR,24,'20261125 08:00'),1);
INSERT Orders(UserId,RequestId,ReceiverName,ReceiverPhone,ReceiverAddress,PaymentMethod,IsPaid,Status,Total,CreatedAt) VALUES (3,NEWID(),N'Khách Lan','0900000003',N'34 Đường Mẫu, Quận 3, TP. HCM',0,0,0,19980000,DATEADD(HOUR,0,'20261126 08:00'));
INSERT OrderItems(OrderId,ProductId,ProductName,Sku,UnitPrice,Quantity) VALUES (1005,4,N'Galaxy A56 5G','DT-SAM-02',9990000,2);
INSERT OrderStatusHistories(OrderId,Status,ChangedAt,ChangedById) VALUES (1005,0,DATEADD(HOUR,0,'20261126 08:00'),3);
GO
