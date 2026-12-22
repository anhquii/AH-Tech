using System.Web;
using System.Web.UI;
using AHTech.Application;

namespace AHTech.Web
{
    /// <summary>Trang con khai địa chỉ menu cha, để bị chặn theo cha (ví dụ Thanh toán theo Giỏ hàng).</summary>
    public interface IMenuPage
    {
        string MenuUrl { get; }
    }

    /// <summary>Chuyển người đang đăng nhập thành mã vai trò, và chặn trang bị tắt quyền.</summary>
    public static class MenuGuard
    {
        // Chưa đăng nhập thì là khách lạ. Đã đăng nhập thì mã vai trò trùng Users.Role (0 khách hàng, 1 Admin).
        public static int RoleOf(CurrentUser user)
        {
            return user == null ? MenuService.GuestRoleId : (int)user.Role;
        }

        /// <summary>Chỉ xét trang .aspx. Menu của vai trò này bị tắt thì chuyển sang Forbidden.aspx.</summary>
        public static void Check(HttpContext context)
        {
            if (!(context.Handler is Page)) return;
            var menuPage = context.Handler as IMenuPage;
            // FilePath là đường dẫn thật của file .aspx (đã giải mã, bỏ phần thêm sau .aspx)
            var url = menuPage != null ? menuPage.MenuUrl : context.Request.FilePath + context.Request.Url.Query;
            bool blocked;
            using (var services = new AppServices())
            {
                blocked = services.Menus.IsBlocked(url, RoleOf(CurrentUser.Get()));
            }
            if (!blocked) return;
            context.Response.Redirect("~/Forbidden.aspx", false);
            context.ApplicationInstance.CompleteRequest();
        }
    }
}
