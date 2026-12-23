using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Xml.Linq;
using AHTech.Application;

namespace AHTech.Web
{
    // Hai địa chỉ /robots.txt và /sitemap.xml khai trong Web.config, mục handlers. Không có file thật trên đĩa.

    /// <summary>Chỉ dẫn cho máy tìm kiếm. Không chặn /Api vì Google cần nó khi chạy JavaScript.</summary>
    public class RobotsHandler : IHttpHandler
    {
        public bool IsReusable { get { return true; } }

        public void ProcessRequest(HttpContext context)
        {
            context.Response.ContentType = "text/plain; charset=utf-8";
            context.Response.Write("User-agent: *\nDisallow: /Admin/\nSitemap: " + Seo.Absolute("/sitemap.xml") + "\n");
        }
    }

    /// <summary>Danh sách trang cho Google, lấy từ CSDL nên luôn khớp menu và hàng đang bán.</summary>
    public class SitemapHandler : IHttpHandler
    {
        private static readonly XNamespace Ns = "http://www.sitemaps.org/schemas/sitemap/0.9";

        public bool IsReusable { get { return true; } }

        public void ProcessRequest(HttpContext context)
        {
            var paths = new List<string> { "/", "/Shop.aspx" };
            using (var services = new AppServices())
            {
                // Google xem web như khách lạ, nên chỉ đưa mục menu khách lạ được xem
                foreach (var menu in services.Menus.GetTree(MenuPosition.Shop, MenuService.GuestRoleId))
                {
                    paths.Add(menu.Url);
                    paths.AddRange(menu.Children.Select(m => m.Url));
                }
                paths.AddRange(services.Catalog.Search(new ProductFilter())
                    .Where(p => p.Sku != ProductPage.TrialSku).Select(p => "/Product.aspx?id=" + p.Id));
            }

            var urls = paths.Distinct().Select(p => new XElement(Ns + "url", new XElement(Ns + "loc", Seo.Absolute(p))));
            context.Response.ContentType = "application/xml; charset=utf-8";
            new XDocument(new XElement(Ns + "urlset", urls)).Save(context.Response.OutputStream);
        }
    }
}
