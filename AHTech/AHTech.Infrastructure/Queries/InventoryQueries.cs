using System.Collections.Generic;
using System.Linq;
using AHTech.Application;
using AHTech.Domain;
using AHTech.Infrastructure.Data;

namespace AHTech.Infrastructure
{
    public class InventoryQueries : IInventoryQueries
    {
        private readonly AHTechDataContext _db;
        public InventoryQueries(AHTechDataContext db) { _db = db; }

        public List<StockRowDto> GetStock(int? categoryId)
        {
            const int pending = (int)OrderStatus.Pending;
            const int confirmed = (int)OrderStatus.Confirmed;
            const int preparing = (int)OrderStatus.Preparing;
            const int shipping = (int)OrderStatus.Shipping;
            const int delivered = (int)OrderStatus.Delivered;

            // Ba cột số lượng được tính từ trạng thái đơn, không lưu riêng nên không thể lệch nhau
            return _db.Products.Where(p => categoryId == null || p.CategoryId == categoryId)
                .OrderBy(p => p.Id).Select(p => new StockRowDto
                {
                    Id = p.Id, Name = p.Name, Sku = p.Sku, Remaining = p.Stock,
                    Available = p.Stock - (p.OrderItems.Where(i => i.Order.Status == pending)
                        .Sum(i => (int?)i.Quantity) ?? 0),
                    Sold = p.OrderItems.Where(i => i.Order.Status == delivered).Sum(i => (int?)i.Quantity) ?? 0,
                    Processing = p.OrderItems.Where(i => i.Order.Status == confirmed || i.Order.Status == preparing)
                        .Sum(i => (int?)i.Quantity) ?? 0,
                    Shipping = p.OrderItems.Where(i => i.Order.Status == shipping).Sum(i => (int?)i.Quantity) ?? 0
                }).ToList();
        }

        public int CountInactive() { return _db.Products.Count(p => !p.IsActive); }

        public List<ReceiptDto> GetReceipts()
        {
            return _db.ImportReceipts.OrderByDescending(r => r.Id).ToList().Select(r => new ReceiptDto
            {
                Id = r.Id, ImportDate = r.ImportDate, Status = r.Status,
                Items = r.ImportReceiptItems.Select(i => new ReceiptLineDto
                {
                    ProductName = i.ProductName, Sku = i.Sku, Quantity = i.Quantity
                }).ToList()
            }).ToList();
        }
    }
}
