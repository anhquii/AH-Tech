using System;
using System.IO;
using System.Web;
using System.Web.UI;

namespace AHTech.Web
{
    // Kế thừa: trang nào cần đăng nhập thì kế thừa lớp bên dưới, không phải chép lại đoạn kiểm tra.

    public abstract class ProtectedPage : Page
    {
        protected abstract bool IsAllowed(CurrentUser user);

        protected override void OnInit(EventArgs e)
        {
            base.OnInit(e);
            var user = CurrentUser.Get();
            if (user == null)
                Response.Redirect("~/Login.aspx?returnUrl=" + HttpUtility.UrlEncode(Request.RawUrl), true);
            if (!IsAllowed(user))
                Response.Redirect(user.IsAdmin ? "~/Admin/Default.aspx" : "~/Forbidden.aspx", true);
        }
    }

    public abstract class CustomerPage : ProtectedPage
    {
        protected override bool IsAllowed(CurrentUser user) { return !user.IsAdmin; }
    }

    public abstract class AdminPage : ProtectedPage
    {
        protected override bool IsAllowed(CurrentUser user) { return user.IsAdmin; }
    }

    public static class Asset
    {
        /// <summary>Thêm số phiên bản để trình duyệt không dùng file cũ.</summary>
        public static string Url(string path)
        {
            var file = HttpContext.Current.Server.MapPath(path);
            return path + "?v=" + File.GetLastWriteTimeUtc(file).Ticks;
        }
    }
}
