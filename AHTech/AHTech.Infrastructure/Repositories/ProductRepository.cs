using System.Linq;
using AHTech.Application;
using AHTech.Infrastructure.Data;
using Db = AHTech.Infrastructure.Data;
using Product = AHTech.Domain.Product;
using ProductSpec = AHTech.Domain.ProductSpec;

namespace AHTech.Infrastructure
{
    public class ProductRepository : IProductRepository
    {
        private readonly AHTechDataContext _db;
        public ProductRepository(AHTechDataContext db) { _db = db; }

        public Product Find(int id)
        {
            var p = _db.Products.SingleOrDefault(x => x.Id == id);
            if (p == null) return null;
            return new Product(p.Id, p.Sku, p.Name, p.CategoryId, p.BrandId, p.Price, p.Description,
                p.IsActive, p.Stock,
                p.ProductImages.OrderBy(i => i.SortOrder).Select(i => i.Url).ToList(),
                p.ProductSpecs.OrderBy(s => s.SortOrder)
                    .Select(s => new ProductSpec { Name = s.Name, Value = s.Value }).ToList());
        }

        public bool SkuExists(string sku) { return _db.Products.Any(p => p.Sku == sku); }
        public bool BrandExists(int brandId) { return _db.Brands.Any(b => b.Id == brandId); }

        public int Add(Product product)
        {
            var row = new Db.Product { Sku = product.Sku, Stock = product.Stock };
            CopyInfo(product, row);
            _db.Products.InsertOnSubmit(row);
            _db.SubmitChanges();
            return row.Id;
        }

        public void Update(Product product)
        {
            var row = _db.Products.Single(p => p.Id == product.Id);
            _db.ProductImages.DeleteAllOnSubmit(row.ProductImages);
            _db.ProductSpecs.DeleteAllOnSubmit(row.ProductSpecs);
            CopyInfo(product, row);
            _db.SubmitChanges();
        }

        public void UpdateStock(Product product)
        {
            _db.Products.Single(p => p.Id == product.Id).Stock = product.Stock;
            _db.SubmitChanges();
        }

        private static void CopyInfo(Product product, Db.Product row)
        {
            row.Name = product.Name;
            row.CategoryId = product.CategoryId;
            row.BrandId = product.BrandId;
            row.Price = product.Price;
            row.Description = product.Description;
            row.IsActive = product.IsActive;

            var order = 0;
            foreach (var url in product.Images)
                row.ProductImages.Add(new ProductImage { Url = url, SortOrder = order++ });
            order = 0;
            foreach (var s in product.Specs)
                row.ProductSpecs.Add(new Db.ProductSpec { Name = s.Name, Value = s.Value, SortOrder = order++ });
        }
    }
}
