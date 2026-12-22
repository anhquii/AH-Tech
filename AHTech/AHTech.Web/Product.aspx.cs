using System;
using AHTech.Domain;

namespace AHTech.Web
{
    public partial class ProductPage : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            // Sản phẩm không có hoặc đã ngừng bán thì hiện trang 404. Có thì React lo phần còn lại.
            int id;
            int.TryParse(Request.QueryString["id"], out id);
            try
            {
                using (var services = new AppServices())
                    // Báo cho Site.Master biết để làm sáng đúng mục menu
                    Context.Items["MenuUrl"] = "/Shop.aspx?category=" + services.Catalog.GetDetail(id).CategoryId;
            }
            catch (NotFoundException)
            {
                Server.Transfer("~/NotFound.aspx");
            }
        }
    }
}
