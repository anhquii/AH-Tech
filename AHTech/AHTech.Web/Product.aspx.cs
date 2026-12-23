using System;
using AHTech.Application;
using AHTech.Domain;

namespace AHTech.Web
{
    public partial class ProductPage : System.Web.UI.Page
    {
        public const string TrialSku = "BP-THU-01";
        protected ProductDetailDto Product { get; private set; }
        protected bool SoldOut { get { return Product.Available <= 0; } }

        protected void Page_Load(object sender, EventArgs e)
        {
            Response.Cache.SetNoStore(); // Trang mang sẵn giá và tồn kho, bấm Quay lại phải lấy bản mới
            // Sản phẩm không có hoặc đã ngừng bán thì hiện trang 404. Có thì React lo phần còn lại.
            int id;
            int.TryParse(Request.QueryString["id"], out id);
            try
            {
                using (var services = new AppServices()) Product = services.Catalog.GetDetail(id);
            }
            catch (NotFoundException)
            {
                Server.Transfer("~/NotFound.aspx");
            }

            // Báo cho Site.Master biết để làm sáng đúng mục menu
            Context.Items["MenuUrl"] = "/Shop.aspx?category=" + Product.CategoryId;
            ((SiteMaster)Master).Seo = new Seo
            {
                Title = Product.Name + " | AH! Tech",
                Description = Seo.Describe("Giá " + Seo.Money(Product.Price) + ". " + Product.Description),
                Image = Product.Image,
                // Món thử chuyển khoản là tiền thật nên không để người lạ tìm ra
                Path = Product.Sku == TrialSku ? null : "/Product.aspx?id=" + Product.Id
            };
        }
    }
}
