using System;

namespace AHTech.Web
{
    public partial class LogoutPage : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            // Chỉ đăng xuất khi bấm nút, không đăng xuất vì mở nhầm đường dẫn
            if (Request.HttpMethod == "POST") CurrentUser.SignOut();
            Response.Redirect("~/Default.aspx", true);
        }
    }
}
