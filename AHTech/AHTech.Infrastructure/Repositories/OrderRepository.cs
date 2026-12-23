using System;
using System.Collections.Generic;
using System.Data.Linq;
using System.Linq;
using AHTech.Application;
using AHTech.Domain;
using AHTech.Infrastructure.Data;
using Db = AHTech.Infrastructure.Data;
using Order = AHTech.Domain.Order;
using OrderItem = AHTech.Domain.OrderItem;

namespace AHTech.Infrastructure
{
    public class OrderRepository : IOrderRepository
    {
        private readonly AHTechDataContext _db;
        public OrderRepository(AHTechDataContext db) { _db = db; }

        public Order Find(int id)
        {
            var o = _db.Orders.SingleOrDefault(x => x.Id == id);
            if (o == null) return null;
            // DataContext giữ bản đã đọc lần trước. Đọc lại, vì trong lúc chờ payOS đơn có thể đã đổi
            _db.Refresh(RefreshMode.OverwriteCurrentValues, o);
            return new Order(o.Id, o.UserId, o.RequestId,
                new ReceiverInfo(o.ReceiverName, o.ReceiverPhone, o.ReceiverAddress),
                (PaymentMethod)o.PaymentMethod, o.IsPaid, (OrderStatus)o.Status, o.CreatedAt,
                o.OrderItems.Select(i => new OrderItem(i.ProductId, i.ProductName, i.Sku, i.UnitPrice, i.Quantity))
                    .ToList(),
                o.PaymentCode, o.PaymentUrl, o.PaidAt);
        }

        public int? FindIdByRequest(Guid requestId, int userId)
        {
            return _db.Orders.Where(o => o.RequestId == requestId && o.UserId == userId)
                .Select(o => (int?)o.Id).SingleOrDefault();
        }

        public List<int> FindUnpaidTransferIds(DateTime createdBefore)
        {
            return _db.Orders.Where(o => o.PaymentMethod == (int)PaymentMethod.BankTransfer
                    && o.Status == (int)OrderStatus.Pending && !o.IsPaid && o.CreatedAt <= createdBefore)
                .OrderBy(o => o.Id).Select(o => o.Id).ToList();
        }

        public int Add(Order order)
        {
            var row = new Db.Order
            {
                UserId = order.UserId, RequestId = order.RequestId,
                ReceiverName = order.Receiver.Name, ReceiverPhone = order.Receiver.Phone,
                ReceiverAddress = order.Receiver.Address, PaymentMethod = (int)order.PaymentMethod,
                IsPaid = order.IsPaid, Status = (int)order.Status, Total = order.Total, CreatedAt = order.CreatedAt
            };
            foreach (var i in order.Items)
                row.OrderItems.Add(new Db.OrderItem
                {
                    ProductId = i.ProductId, ProductName = i.ProductName, Sku = i.Sku,
                    UnitPrice = i.UnitPrice, Quantity = i.Quantity
                });
            AddHistory(order, row);
            _db.Orders.InsertOnSubmit(row);
            _db.SubmitChanges();
            return row.Id;
        }

        public void Update(Order order)
        {
            var row = _db.Orders.Single(o => o.Id == order.Id);
            row.Status = (int)order.Status;
            row.IsPaid = order.IsPaid;
            row.PaidAt = order.PaidAt;
            row.PaymentCode = order.PaymentCode;
            row.PaymentUrl = order.PaymentUrl;
            AddHistory(order, row);
            _db.SubmitChanges();
        }

        private static void AddHistory(Order order, Db.Order row)
        {
            foreach (var c in order.NewChanges)
                row.OrderStatusHistories.Add(new OrderStatusHistory
                {
                    Status = (int)c.Status, ChangedAt = c.ChangedAt, ChangedById = c.ChangedById
                });
        }
    }
}
