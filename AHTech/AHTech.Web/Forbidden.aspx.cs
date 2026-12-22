using System;

namespace AHTech.Web
{
    /// <summary>Người dùng mở trang không đủ quyền: khách hàng vào trang quản trị, hoặc menu đã bị tắt.</summary>
    public partial class ForbiddenPage : System.Web.UI.Page
    {
        /// <summary>Chưa đăng nhập thì thêm nút Đăng nhập.</summary>
        protected bool IsGuest { get { return CurrentUser.Get() == null; } }

        protected void Page_Load(object sender, EventArgs e)
        {
            // Giữ đúng mã lỗi, và bảo IIS đừng thay trang này bằng trang của nó
            Response.StatusCode = 403;
            Response.TrySkipIisCustomErrors = true;
        }
    }
}
