using System;
using System.Collections.Generic;
using System.IO;
using System.Web.UI;
using AHTech.Application;

namespace AHTech.Web.Admin
{
    public partial class AdminMaster : MasterPage
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            using (var services = new AppServices())
            {
                rptMenu.DataSource = services.Menus.GetTree(MenuPosition.Admin, MenuGuard.RoleOf(CurrentUser.Get()));
                rptMenu.DataBind();
            }
        }

        // Icon của từng mục menu, chọn theo tên trang
        private static readonly Dictionary<string, string> Icons = new Dictionary<string, string>
        {
            { "Default", "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" },
            { "Orders", "M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1zM16 8H8M16 12H8M13 16H8" },
            { "Products", "M16.5 9.4 7.5 4.2M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM3.3 7 12 12l8.7-5M12 22V12" },
            { "Inventory", "M22 8.5V20a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8.5M1 3h22v5H1zM10 12h4" },
            { "Customers", "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" },
            { "Permissions", "M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5zM9 12l2 2 4-4" },
        };

        protected string Icon(string url)
        {
            string path;
            return Icons.TryGetValue(Path.GetFileNameWithoutExtension(url), out path) ? path : "";
        }

        // Bỏ chữ s cuối để trang CustomerDetail cũng làm sáng mục Customers
        protected string Active(string url)
        {
            var name = Path.GetFileNameWithoutExtension(url).TrimEnd('s');
            return Path.GetFileName(Request.Path).StartsWith(name, StringComparison.OrdinalIgnoreCase) ? "on" : "";
        }
    }
}
