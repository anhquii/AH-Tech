using System.Linq;
using AHTech.Application;
using AHTech.Domain;

namespace AHTech.Web.Api
{
    public class CatalogHandler : ApiHandler
    {
        protected override object Handle(string action)
        {
            switch (action)
            {
                case "search": return Services.Catalog.Search(ReadFilter());
                case "detail": return Services.Catalog.GetDetail(QueryInt("id"));
                case "options":
                    return new
                    {
                        Brands = Services.Catalog.GetBrands(),
                        Categories = Services.Catalog.GetCategories()
                    };
                default: throw UnknownAction();
            }
        }

        private ProductFilter ReadFilter()
        {
            var brands = (Http.Request.QueryString["brands"] ?? "").Split(',');
            int id;
            return new ProductFilter
            {
                Keyword = Http.Request.QueryString["q"],
                CategoryId = QueryInt("category") > 0 ? QueryInt("category") : (int?)null,
                BrandIds = brands.Where(b => int.TryParse(b, out id)).Select(int.Parse).ToList(),
                MinPrice = QueryDecimal("min"),
                MaxPrice = QueryDecimal("max")
            };
        }
    }
}
