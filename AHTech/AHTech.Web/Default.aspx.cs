using System;
using System.Collections.Generic;
using System.Linq;
using AHTech.Application;

namespace AHTech.Web
{
    public partial class DefaultPage : System.Web.UI.Page
    {
        // Sản phẩm giới thiệu ở trang chủ, chọn theo mã SKU. Món nào ngừng bán thì tự biến mất.
        private static readonly string[] FeaturedSkus =
            { "DT-APL-01", "LT-APL-01", "BP-KEY-01", "DT-SAM-01", "LT-ASU-01", "BP-AKK-01", "DT-SAM-03", "LT-APL-02" };
        private const string StarSku = "BP-KEY-01";

        protected ProductGrid grid;
        protected List<ProductCardDto> Featured { get; private set; }
        protected ProductDetailDto Star { get; private set; }

        protected void Page_Load(object sender, EventArgs e)
        {
            Response.Cache.SetNoStore(); // Trang mang sẵn giá và tồn kho, bấm Quay lại phải lấy bản mới
            using (var services = new AppServices())
            {
                var all = services.Catalog.Search(new ProductFilter());
                Featured = FeaturedSkus.Select(sku => all.FirstOrDefault(p => p.Sku == sku)).Where(p => p != null).ToList();
                var star = all.FirstOrDefault(p => p.Sku == StarSku);
                if (star != null) Star = services.Catalog.GetDetail(star.Id);
            }

            grid.Products = Featured;
            ((SiteMaster)Master).Seo = new Seo
            {
                Title = "AH Tech: điện thoại, laptop, bàn phím",
                Description = Seo.Describe("AH Tech bán điện thoại, laptop và bàn phím. Đặt trực tuyến, theo dõi đơn từng bước."),
                Image = "/Content/img/og-home.jpg",
                Path = "/"
            };
        }
    }
}
