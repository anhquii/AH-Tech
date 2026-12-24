using System;
using AHTech.Application;
using AHTech.Domain;

namespace AHTech.Web
{
    public partial class LoginPage : System.Web.UI.Page
    {
        private const int MaxTries = 10;
        private static readonly TimeSpan TryWindow = TimeSpan.FromMinutes(15);

        /// <summary>Khách lạ còn thấy mục Đăng ký thì mới in thẻ Đăng ký.</summary>
        protected bool CanRegister { get; private set; }

        protected void Page_Load(object sender, EventArgs e)
        {
            using (var services = new AppServices())
            {
                CanRegister = !services.Menus.IsBlocked("/Register.aspx", MenuService.GuestRoleId);
            }
            lblExpired.Visible = !IsPostBack && CurrentUser.TakeExpired();
            lblDone.Visible = !IsPostBack && Request.QueryString["registered"] == "1";
        }

        protected void btnLogin_Click(object sender, EventArgs e)
        {
            if (!Page.IsValid) return;
            // Đếm theo cặp IP và email, để người cùng mạng gõ sai không làm khóa lẫn nhau
            var key = "login:" + Request.UserHostAddress + ":" + txtEmail.Text.Trim().ToLowerInvariant();
            try
            {
                // Đếm trước khi thử, vì gửi nhiều lần cùng lúc thì đếm sau sẽ lọt. Đăng nhập đúng thì xóa bộ đếm
                if (RateLimit.Hit(key, TryWindow) > MaxTries)
                    throw new DomainException("Bạn đã nhập sai quá " + MaxTries + " lần. Hãy thử lại sau "
                        + TryWindow.TotalMinutes + " phút.");
                using (var services = new AppServices())
                {
                    var user = services.Auth.Login(txtEmail.Text, txtPassword.Text);
                    RateLimit.Clear(key);
                    CurrentUser.SignIn(user);
                    Response.Redirect(user.Role == UserRole.Admin ? "~/Admin/Default.aspx" : SafeReturnUrl(), false);
                    Context.ApplicationInstance.CompleteRequest();
                }
            }
            catch (DomainException ex)
            {
                lblError.Text = Server.HtmlEncode(ex.Message);
                lblError.Visible = true;
            }
        }

        /// <summary>Chỉ quay lại trang trong web này, tránh bị dẫn sang trang lạ.</summary>
        private string SafeReturnUrl()
        {
            var url = Request.QueryString["returnUrl"] ?? "";
            var isLocal = url.StartsWith("/") && !url.StartsWith("//") && !url.StartsWith("/\\");
            return isLocal ? url : "~/Default.aspx";
        }
    }
}
