using System.Collections.Generic;
using System.Linq;
using AHTech.Application;
using AHTech.Infrastructure.Data;

namespace AHTech.Infrastructure
{
    public class OrderQueries : IOrderQueries
    {
        private readonly AHTechDataContext _db;
        public OrderQueries(AHTechDataContext db) { _db = db; }

        public List<OrderSummaryDto> GetList(int? userId, int? status)
        {
            IQueryable<Order> q = _db.Orders;
            if (userId != null) q = q.Where(o => o.UserId == userId);
            if (status != null) q = q.Where(o => o.Status == status);
            return q.OrderByDescending(o => o.CreatedAt).ThenByDescending(o => o.Id).Select(o => new OrderSummaryDto
            {
                Id = o.Id, Customer = o.User.FullName, CreatedAt = o.CreatedAt, Status = o.Status,
                PaymentMethod = o.PaymentMethod, IsPaid = o.IsPaid, Total = o.Total,
                ItemCount = o.OrderItems.Sum(i => (int?)i.Quantity) ?? 0
            }).ToList();
        }

        public OrderDetailDto GetDetail(int id)
        {
            var o = _db.Orders.SingleOrDefault(x => x.Id == id);
            if (o == null) return null;
            return new OrderDetailDto
            {
                Id = o.Id, UserId = o.UserId, Customer = o.User.FullName, CreatedAt = o.CreatedAt,
                Status = o.Status, PaymentMethod = o.PaymentMethod, IsPaid = o.IsPaid, Total = o.Total,
                ItemCount = o.OrderItems.Sum(i => i.Quantity),
                PaidAt = o.PaidAt, PaymentStarted = o.PaymentCode != null,
                Receiver = new ReceiverDto
                {
                    Name = o.ReceiverName, Phone = o.ReceiverPhone, Address = o.ReceiverAddress
                },
                Items = o.OrderItems.Select(i => new OrderLineDto
                {
                    ProductId = i.ProductId, ProductName = i.ProductName, Sku = i.Sku,
                    UnitPrice = i.UnitPrice, Quantity = i.Quantity,
                    Image = i.Product.ProductImages.OrderBy(x => x.SortOrder).Select(x => x.Url).FirstOrDefault()
                }).ToList(),
                History = o.OrderStatusHistories.OrderBy(h => h.Id).Select(h => new HistoryDto
                {
                    Status = h.Status, ChangedAt = h.ChangedAt, ChangedBy = h.User.FullName
                }).ToList()
            };
        }
    }
}
