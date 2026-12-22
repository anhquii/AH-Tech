using System;
using AHTech.Domain;

namespace AHTech.Web
{
    public partial class RegisterPage : System.Web.UI.Page
    {
        protected void btnRegister_Click(object sender, EventArgs e)
        {
            if (!Page.IsValid) return;
            try
            {
                using (var services = new AppServices())
                    services.Auth.Register(txtName.Text, txtEmail.Text, txtPhone.Text, txtPassword.Text, txtConfirm.Text);
                Response.Redirect("~/Login.aspx?registered=1", false);
                Context.ApplicationInstance.CompleteRequest();
            }
            catch (DomainException ex)
            {
                lblError.Text = Server.HtmlEncode(ex.Message);
                lblError.Visible = true;
            }
        }
    }
}
