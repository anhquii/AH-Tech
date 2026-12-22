using System.Collections.Generic;
using System.Linq;
using AHTech.Application;
using AHTech.Domain;
using AHTech.Infrastructure.Data;

namespace AHTech.Infrastructure
{
    public class CustomerQueries : ICustomerQueries
    {
        private const int Customer = (int)UserRole.Customer;
        private const int Delivered = (int)OrderStatus.Delivered;

        private readonly AHTechDataContext _db;
        public CustomerQueries(AHTechDataContext db) { _db = db; }

        public List<CustomerRowDto> GetList()
        {
            // Chỉ tính đơn Đã giao
            return _db.Users.Where(u => u.Role == Customer).Select(u => new CustomerRowDto
            {
                Id = u.Id, FullName = u.FullName, Phone = u.Phone,
                OrderCount = u.Orders.Count(o => o.Status == Delivered),
                TotalSpent = u.Orders.Where(o => o.Status == Delivered).Sum(o => (decimal?)o.Total) ?? 0
            }).ToList();
        }

        public CustomerDetailDto GetDetail(int id)
        {
            var u = _db.Users.SingleOrDefault(x => x.Id == id && x.Role == Customer);
            if (u == null) return null;
            var row = GetList().Single(r => r.Id == id);
            return new CustomerDetailDto
            {
                Id = u.Id, FullName = u.FullName, Phone = u.Phone, Email = u.Email,
                OrderCount = row.OrderCount, TotalSpent = row.TotalSpent,
                Receiver = new ReceiverDto
                {
                    Name = u.ReceiverName ?? "", Phone = u.ReceiverPhone ?? "", Address = u.ReceiverAddress ?? ""
                },
                Orders = new OrderQueries(_db).GetList(id, null),
                Bought = _db.OrderItems.Where(i => i.Order.UserId == id && i.Order.Status == Delivered)
                    .GroupBy(i => new { Category = i.Product.Category.Name, i.Product.Name })
                    .Select(g => new BoughtDto
                    {
                        Category = g.Key.Category, ProductName = g.Key.Name, Quantity = g.Sum(i => i.Quantity)
                    }).ToList()
            };
        }
    }
}
