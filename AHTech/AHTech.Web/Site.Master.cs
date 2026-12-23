using System;
using System.Configuration;
using System.Linq;
using System.Web;
using System.Web.UI;
using AHTech.Application;

namespace AHTech.Web
{
    public partial class SiteMaster : MasterPage
    {
        protected CurrentUser User { get; private set; }
        protected int CartCount { get; private set; }
        protected string UserKind { get { return User == null ? "guest" : User.IsAdmin ? "admin" : "customer"; } }

        /// <summary>Trang con gán trong Page_Load của nó, chạy trước Page_Load ở đây.</summary>
        public Seo Seo { get; set; }
        protected string PageTitle { get { return Seo.Title ?? Page.Title + " | AH! Tech"; } }
        protected string GoogleVerify { get { return ConfigurationManager.AppSettings["GoogleVerify"] ?? ""; } }

        public SiteMaster() { Seo = new Seo(); }

        protected void Page_Load(object sender, EventArgs e)
        {
            User = CurrentUser.Get();
            using (var services = new AppServices())
            {
                // Số hàng trong giỏ phải có trước khi dựng menu tài khoản (mục Giỏ hàng cần số này)
                if (User != null && !User.IsAdmin)
                    CartCount = services.Cart.Count(User.Id);

                var roleId = MenuGuard.RoleOf(User);
                var shop = services.Menus.GetTree(MenuPosition.Shop, roleId);
                var account = services.Menus.GetTree(MenuPosition.Account, roleId);

                rptMenu.DataSource = shop;
                rptFootShop.DataSource = shop;
                rptAccount.DataSource = account;
                rptFootAccount.DataSource = account;
                phFootAccount.Visible = account.Count > 0;
                rptMenu.DataBind();
                rptFootShop.DataBind();
                rptAccount.DataBind();
                rptFootAccount.DataBind();
                // Menu xổ dưới tên: chỉ mục Đơn hàng, vì Giỏ hàng đã có nút riêng
                rptMyMenu.DataSource = User == null ? null : account.Where(m => m.Url == "/Orders.aspx");
                rptMyMenu.DataBind();
            }
        }

        /// <summary>Đánh dấu mục menu của trang đang xem. Trang Sản phẩm báo danh mục qua Context.Items.</summary>
        protected string Current(string url)
        {
            var here = Context.Items["MenuUrl"] as string ?? Request.Url.PathAndQuery;
            // Đang lọc theo hãng (category=1&brand=2) thì vẫn sáng mục Điện thoại
            var on = here.Equals(url, StringComparison.OrdinalIgnoreCase) || here == "/" && url == "/Default.aspx"
                || here.StartsWith(url + "&", StringComparison.OrdinalIgnoreCase);
            return on ? " aria-current=\"page\"" : "";
        }

        // Mỗi mục menu tài khoản ra một thẻ <a>. Khách lạ chỉ thấy nút Đăng nhập, Đăng ký nằm ở trang đó và ở chân trang.
        // Chữ và địa chỉ lấy từ CSDL nên phải mã hóa HTML.
        protected string AccountLink(MenuDto item)
        {
            var url = HttpUtility.HtmlEncode(item.Url);
            var label = HttpUtility.HtmlEncode(item.Label);
            if (item.Url == "/Login.aspx")
                return "<a class=\"btn small\" href=\"" + url + "\">" + label + "</a>";
            if (item.Url == "/Register.aspx") return "";
            if (item.Url == "/Cart.aspx")
                return "<a class=\"cart-link\" href=\"" + url + "\"><span class=\"cart-icon\">" + Icon("M6 7h12l1 14H5zM9 7V5a3 3 0 0 1 6 0v2") + "<span data-react=\"cart-badge\" data-count=\""
                    + CartCount + "\">" + (CartCount > 0 ? CartCount.ToString() : "") + "</span></span>" + label + "</a>";
            // Thanh trên chật nên ghi gọn "Đơn hàng", tên đầy đủ nằm trong menu xổ và chân trang
            return "<a href=\"" + url + "\">" + Icon("M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1zM16 8H8M16 12H8M13 16H8") + HttpUtility.HtmlEncode(item.Label.Replace(" của tôi", "")) + "</a>";
        }

        private static string Icon(string path)
        {
            return "<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"" + path + "\" /></svg>";
        }
    }
}
