using System;

namespace AHTech.Web.Admin
{
    public partial class CustomersPage : AdminPage
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            if (!IsPostBack) LoadCustomers();
        }

        protected void ddlSort_Changed(object sender, EventArgs e) { LoadCustomers(); }

        private void LoadCustomers()
        {
            using (var services = new AppServices())
            {
                gvCustomers.DataSource = services.Customers.GetList(ddlSort.SelectedValue == "money");
                gvCustomers.DataBind();
            }
        }
    }
}
