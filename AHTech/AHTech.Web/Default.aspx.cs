using System;

namespace AHTech.Web
{
    public partial class DefaultPage : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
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
