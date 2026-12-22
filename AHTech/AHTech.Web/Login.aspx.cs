using System;
using AHTech.Application;
using AHTech.Domain;

namespace AHTech.Web
{
    public partial class LoginPage : System.Web.UI.Page
    {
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
            try
            {
                using (var services = new AppServices())
                {
                    var user = services.Auth.Login(txtEmail.Text, txtPassword.Text);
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
