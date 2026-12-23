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
            Response.Cache.SetNoStore(); // Trang mang sẵn giá và tồn kho, bấm Quay lại phải lấy bản mới
            // Đọc bộ lọc trên địa chỉ giống hệt React, để hai bên ra cùng một danh sách
            var keyword = First("q");
            int category, brand;
            int.TryParse(First("category"), out category);
            var hasBrand = int.TryParse(First("brand"), out brand);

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

        // Trùng tham số thì lấy cái đầu, như React. Unvalidated: có dấu < thì trang vẫn mở, vì chữ này không được in ra trang.
        private string First(string name)
        {
            return (Request.Unvalidated.QueryString.GetValues(name) ?? new string[0]).FirstOrDefault();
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
            var shown = Products.Where(p => p.Sku != ProductPage.TrialSku).ToList();
            if (string.IsNullOrWhiteSpace(keyword) && shown.Count > 0)
            {
                var filters = new List<string>();
                if (category > 0) filters.Add("category=" + category);
                if (brand > 0) filters.Add("brand=" + brand);
                seo.Path = "/Shop.aspx" + (filters.Count > 0 ? "?" + string.Join("&", filters) : "");
                seo.Description = Seo.Describe(name + ": " + shown.Count + " sản phẩm, giá từ " + Seo.Money(shown.Min(p => p.Price)) + ".");
                seo.Image = shown[0].Image;
            }
            ((SiteMaster)Master).Seo = seo;
        }
    }
}
