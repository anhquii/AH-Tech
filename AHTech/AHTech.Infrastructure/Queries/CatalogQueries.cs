using System.Collections.Generic;
using System.Linq;
using AHTech.Application;
using AHTech.Domain;
using AHTech.Infrastructure.Data;
using Db = AHTech.Infrastructure.Data;

namespace AHTech.Infrastructure
{
    public class CatalogQueries : ICatalogQueries
    {
        private readonly AHTechDataContext _db;
        public CatalogQueries(AHTechDataContext db) { _db = db; }

        public List<ProductCardDto> Search(ProductFilter f, bool includeInactive)
        {
            IQueryable<Db.Product> q = _db.Products;
            if (!includeInactive) q = q.Where(p => p.IsActive);
            if (!string.IsNullOrWhiteSpace(f.Keyword))
            {
                var key = f.Keyword.Trim();
                q = q.Where(p => p.Name.Contains(key) || p.Brand.Name.Contains(key));
            }
            if (f.CategoryId != null) q = q.Where(p => p.CategoryId == f.CategoryId);
            if (f.BrandIds != null && f.BrandIds.Count > 0) q = q.Where(p => f.BrandIds.Contains(p.BrandId));
            if (f.MinPrice != null) q = q.Where(p => p.Price >= f.MinPrice);
            if (f.MaxPrice != null) q = q.Where(p => p.Price <= f.MaxPrice);
            return ToCards(q.OrderBy(p => p.CategoryId).ThenBy(p => p.Id)).ToList();
        }

        public List<ProductCardDto> GetByIds(List<int> ids)
        {
            if (ids.Count == 0) return new List<ProductCardDto>();
            return ToCards(_db.Products.Where(p => ids.Contains(p.Id))).ToList();
        }

        public ProductDetailDto GetDetail(int id)
        {
            var card = ToCards(_db.Products.Where(p => p.Id == id)).SingleOrDefault();
            if (card == null) return null;
            var row = _db.Products.Single(p => p.Id == id);
            return new ProductDetailDto
            {
                Id = card.Id, Sku = card.Sku, Name = card.Name, Price = card.Price,
                CategoryId = card.CategoryId, Category = card.Category, BrandId = card.BrandId, Brand = card.Brand,
                Image = card.Image, IsActive = card.IsActive, Available = card.Available,
                Description = row.Description,
                Images = row.ProductImages.OrderBy(i => i.SortOrder).Select(i => i.Url).ToList(),
                Specs = row.ProductSpecs.OrderBy(s => s.SortOrder)
                    .Select(s => new Domain.ProductSpec { Name = s.Name, Value = s.Value }).ToList()
            };
        }

        public List<OptionDto> GetBrands()
        {
            return _db.Brands.OrderBy(b => b.Name).Select(b => new OptionDto { Id = b.Id, Name = b.Name }).ToList();
        }

        public List<OptionDto> GetCategories()
        {
            return _db.Categories.OrderBy(c => c.Id).Select(c => new OptionDto { Id = c.Id, Name = c.Name }).ToList();
        }

        private static IQueryable<ProductCardDto> ToCards(IQueryable<Db.Product> q)
        {
            const int pending = (int)OrderStatus.Pending;
            return q.Select(p => new ProductCardDto
            {
                Id = p.Id, Sku = p.Sku, Name = p.Name, Price = p.Price,
                CategoryId = p.CategoryId, Category = p.Category.Name, BrandId = p.BrandId, Brand = p.Brand.Name,
                IsActive = p.IsActive,
                Image = p.ProductImages.OrderBy(i => i.SortOrder).Select(i => i.Url).FirstOrDefault(),
                // Số được đặt = kho - số đang nằm trong đơn chờ xác nhận
                Available = p.Stock - (p.OrderItems.Where(i => i.Order.Status == pending)
                    .Sum(i => (int?)i.Quantity) ?? 0)
            });
        }
    }
}
