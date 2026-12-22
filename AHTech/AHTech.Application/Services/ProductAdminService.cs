using System.Collections.Generic;
using System.Linq;
using AHTech.Domain;

namespace AHTech.Application
{
    public class ProductAdminService
    {
        private readonly IProductRepository _products;
        private readonly ICatalogQueries _catalog;

        public ProductAdminService(IProductRepository products, ICatalogQueries catalog)
        {
            _products = products;
            _catalog = catalog;
        }

        public List<ProductCardDto> GetAll() { return _catalog.Search(new ProductFilter(), true); }

        public ProductDetailDto GetDetail(int id)
        {
            var p = _catalog.GetDetail(id);
            if (p == null) throw new NotFoundException("Không tìm thấy sản phẩm.");
            return p;
        }

        public int Save(SaveProductRequest r)
        {
            if (!_products.BrandExists(r.BrandId)) throw new DomainException("Hãng không tồn tại.");
            // Ảnh chỉ được lấy từ thư mục của web
            if (r.Images != null && r.Images.Any(i => i == null ||
                !(i.StartsWith("/Uploads/") || i.StartsWith("/Content/img/"))))
                throw new DomainException("Đường dẫn ảnh không hợp lệ.");

            if (r.Id == 0)
            {
                var created = Product.Create(r.Sku, r.Name, r.CategoryId, r.BrandId, r.Price,
                    r.Description, r.Images, r.Specs);
                if (_products.SkuExists(created.Sku)) throw new DomainException("Mã SKU đã tồn tại.");
                return _products.Add(created);
            }

            var product = FindProduct(r.Id);
            product.ChangeInfo(r.Name, r.CategoryId, r.BrandId, r.Price, r.Description, r.Images, r.Specs);
            _products.Update(product);
            return product.Id;
        }

        public void SetActive(int id, bool active)
        {
            var product = FindProduct(id);
            if (active) product.OpenSelling(); else product.StopSelling();
            _products.Update(product);
        }

        private Product FindProduct(int id)
        {
            var p = _products.Find(id);
            if (p == null) throw new NotFoundException("Không tìm thấy sản phẩm.");
            return p;
        }
    }
}
