using System.Collections.Generic;
using AHTech.Domain;

namespace AHTech.Application
{
    /// <summary>Xem, tìm và lọc sản phẩm phía khách.</summary>
    public class CatalogService
    {
        private readonly ICatalogQueries _catalog;
        public CatalogService(ICatalogQueries catalog) { _catalog = catalog; }

        public List<ProductCardDto> Search(ProductFilter filter)
        {
            if (filter.MinPrice > filter.MaxPrice) throw new DomainException("Khoảng giá không hợp lệ.");
            return _catalog.Search(filter, false);
        }

        public ProductDetailDto GetDetail(int id)
        {
            var p = _catalog.GetDetail(id);
            if (p == null || !p.IsActive) throw new NotFoundException("Không tìm thấy sản phẩm.");
            return p;
        }

        public List<OptionDto> GetBrands() { return _catalog.GetBrands(); }
        public List<OptionDto> GetCategories() { return _catalog.GetCategories(); }
    }
}
