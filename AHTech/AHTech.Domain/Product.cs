using System.Collections.Generic;
using System.Text.RegularExpressions;

namespace AHTech.Domain
{
    public class ProductSpec
    {
        public string Name { get; set; }
        public string Value { get; set; }
    }

    public class Product
    {
        public int Id { get; private set; }
        public string Sku { get; private set; }
        public string Name { get; private set; }
        public int CategoryId { get; private set; }
        public int BrandId { get; private set; }
        public decimal Price { get; private set; }
        public string Description { get; private set; }
        public bool IsActive { get; private set; }
        public int Stock { get; private set; }
        public List<string> Images { get; private set; }
        public List<ProductSpec> Specs { get; private set; }

        /// <summary>Dựng lại sản phẩm đã có trong CSDL.</summary>
        public Product(int id, string sku, string name, int categoryId, int brandId, decimal price,
            string description, bool isActive, int stock, List<string> images, List<ProductSpec> specs)
        {
            Id = id; Sku = sku; Name = name; CategoryId = categoryId; BrandId = brandId; Price = price;
            Description = description; IsActive = isActive; Stock = stock;
            Images = images; Specs = specs;
        }

        /// <summary>Tạo sản phẩm mới. Kho luôn bắt đầu từ 0.</summary>
        public static Product Create(string sku, string name, int categoryId, int brandId, decimal price,
            string description, List<string> images, List<ProductSpec> specs)
        {
            sku = Guard.Text(sku, "Mã SKU", 30).ToUpperInvariant();
            if (!Regex.IsMatch(sku, "^[A-Z0-9-]+$"))
                throw new DomainException("Mã SKU chỉ gồm chữ không dấu, số và dấu gạch ngang.");
            var p = new Product(0, sku, "", 0, 0, 0, "", true, 0, null, null);
            p.ChangeInfo(name, categoryId, brandId, price, description, images, specs);
            return p;
        }

        /// <summary>Sửa thông tin. SKU và tồn kho không sửa ở đây.</summary>
        public void ChangeInfo(string name, int categoryId, int brandId, decimal price,
            string description, List<string> images, List<ProductSpec> specs)
        {
            name = Guard.Text(name, "Tên sản phẩm", 150);
            if (price <= 0 || price > 1000000000m || price != decimal.Truncate(price))
                throw new DomainException("Giá bán phải là số nguyên lớn hơn 0 và không quá 1 tỷ.");
            if (categoryId < 1 || categoryId > 3) throw new DomainException("Danh mục không hợp lệ.");
            if (brandId < 1) throw new DomainException("Hãng không hợp lệ.");
            if (images == null || images.Count == 0) throw new DomainException("Sản phẩm cần ít nhất một ảnh.");

            var cleanSpecs = new List<ProductSpec>();
            foreach (var s in specs ?? new List<ProductSpec>())
                cleanSpecs.Add(new ProductSpec
                {
                    Name = Guard.Text(s.Name, "Tên thông số", 100),
                    Value = Guard.Text(s.Value, "Giá trị thông số", 300)
                });

            description = (description ?? "").Trim();
            if (description.Length > 2000) throw new DomainException("Mô tả tối đa 2000 ký tự.");

            Name = name; CategoryId = categoryId; BrandId = brandId; Price = price;
            Description = description; Images = images; Specs = cleanSpecs;
        }

        public void StopSelling() { IsActive = false; }
        public void OpenSelling() { IsActive = true; }

        /// <summary>Cộng kho khi xác nhận phiếu nhập.</summary>
        public void AddStock(int quantity)
        {
            Stock += Guard.Quantity(quantity);
        }

        /// <summary>Trừ kho khi Admin xác nhận đơn. Không cho kho xuống dưới 0.</summary>
        public void TakeStock(int quantity)
        {
            Guard.Quantity(quantity);
            if (quantity > Stock)
                throw new DomainException("\"" + Name + "\" chỉ còn " + Stock + " chiếc, không đủ để xác nhận.");
            Stock -= quantity;
        }
    }
}
