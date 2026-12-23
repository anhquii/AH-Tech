using System;
using System.Collections.Generic;
using System.Linq;
using AHTech.Application;

namespace AHTech.Web
{
    public partial class ShopPage : System.Web.UI.Page
    {
        protected ProductGrid grid;
        protected List<ProductCardDto> Products { get; private set; }
        protected List<OptionDto> Brands { get; private set; }
        protected List<OptionDto> Categories { get; private set; }
        protected string Heading { get; private set; }

        protected void Page_Load(object sender, EventArgs e)
        {
            // Đọc bộ lọc trên địa chỉ giống hệt React, để hai bên ra cùng một danh sách
            // Unvalidated: từ khóa có dấu < thì vẫn tìm bình thường, không báo lỗi. Chữ này không được in ra trang.
            var keyword = Request.Unvalidated.QueryString["q"];
            int category, brand;
            int.TryParse(Request.QueryString["category"], out category);
            var hasBrand = int.TryParse(Request.QueryString["brand"], out brand);

            using (var services = new AppServices())
            {
                Products = services.Catalog.Search(new ProductFilter
                {
                    Keyword = keyword,
                    CategoryId = category > 0 ? category : (int?)null,
                    BrandIds = hasBrand ? new List<int> { brand } : new List<int>()
                });
                Categories = services.Catalog.GetCategories();
                Brands = services.Catalog.GetBrands();
            }

            grid.Products = Products;
            var categoryName = NameOf(Categories, category);
            Heading = categoryName ?? "Sản phẩm";
            Introduce(keyword, category, brand, (categoryName + " " + NameOf(Brands, brand)).Trim());
        }

        private static string NameOf(List<OptionDto> options, int id)
        {
            return options.Where(o => o.Id == id).Select(o => o.Name).FirstOrDefault();
        }

        // Trang tìm theo từ khóa và trang không có món nào thì không cho Google đưa lên
        private void Introduce(string keyword, int category, int brand, string name)
        {
            if (name == "") name = "Sản phẩm";
            var seo = new Seo { Title = name + " | AH! Tech" };
            if (string.IsNullOrWhiteSpace(keyword) && Products.Count > 0)
            {
                var filters = new List<string>();
                if (category > 0) filters.Add("category=" + category);
                if (brand > 0) filters.Add("brand=" + brand);
                seo.Path = "/Shop.aspx" + (filters.Count > 0 ? "?" + string.Join("&", filters) : "");
                seo.Description = Seo.Describe(name + ": " + Products.Count + " sản phẩm, giá từ " + Seo.Money(Products.Min(p => p.Price)) + ".");
                seo.Image = Products[0].Image;
            }
            ((SiteMaster)Master).Seo = seo;
        }
    }
}
