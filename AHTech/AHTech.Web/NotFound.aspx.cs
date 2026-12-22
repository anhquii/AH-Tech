using System;

namespace AHTech.Web
{
    /// <summary>Lỗi 404: gõ sai địa chỉ, hoặc mở sản phẩm không còn bán.</summary>
    public partial class NotFoundPage : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            // Giữ đúng mã lỗi, và bảo IIS đừng thay trang này bằng trang của nó
            Response.StatusCode = 404;
            Response.TrySkipIisCustomErrors = true;
        }
    }
}
