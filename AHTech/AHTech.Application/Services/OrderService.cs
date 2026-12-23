using System;
using System.Collections.Generic;
using System.Linq;
using AHTech.Domain;

namespace AHTech.Application
{
    public class OrderService
    {
        private readonly IOrderRepository _orders;
        private readonly IOrderQueries _queries;
        private readonly IProductRepository _products;
        private readonly ICartRepository _cart;
        private readonly CartService _cartService;
        private readonly IUserRepository _users;
        private readonly IUnitOfWork _uow;

        public OrderService(IOrderRepository orders, IOrderQueries queries, IProductRepository products,
            ICartRepository cart, CartService cartService, IUserRepository users, IUnitOfWork uow)
        {
            _orders = orders; _queries = queries; _products = products;
            _cart = cart; _cartService = cartService; _users = users; _uow = uow;
        }

        // ---------- Khách hàng ----------

        public CheckoutDto PrepareCheckout(int userId, int buyNowProductId, int buyNowQuantity)
        {
            var lines = GetLinesToBuy(userId, buyNowProductId, buyNowQuantity);
            return new CheckoutDto
            {
                Lines = lines,
                Total = lines.Sum(l => l.Amount),
                Receiver = _users.GetReceiver(userId)
            };
        }

        public int Place(int userId, PlaceOrderRequest request)
        {
            if (request.RequestId == Guid.Empty) throw new DomainException("Yêu cầu không hợp lệ.");
            if (request.Receiver == null) throw new DomainException("Thiếu thông tin nhận hàng.");
            var receiver = new ReceiverInfo(request.Receiver.Name, request.Receiver.Phone, request.Receiver.Address);
            int orderId = 0;

            _uow.RunExclusive(() =>
            {
                // Bấm đặt hàng hai lần thì trả lại đúng đơn đã tạo
                var existing = _orders.FindIdByRequest(request.RequestId, userId);
                if (existing != null) { orderId = existing.Value; return; }

                var lines = GetLinesToBuy(userId, request.BuyNowProductId, request.BuyNowQuantity);
                var total = lines.Sum(l => l.Amount);
                if (total != request.ExpectedTotal)
                    throw new DomainException("Giá hoặc giỏ hàng vừa thay đổi. Hãy xem lại trước khi đặt.");

                var items = lines.Select(l => new OrderItem(l.Product.Id, l.Product.Name, l.Product.Sku,
                    l.Product.Price, l.Quantity)).ToList();
                var order = Order.Create(userId, request.RequestId, receiver,
                    (PaymentMethod)request.PaymentMethod, items);

                orderId = _orders.Add(order);
                _users.SaveReceiver(userId, receiver);
                if (request.BuyNowProductId <= 0)
                    _cart.Remove(userId, lines.Select(l => l.Product.Id).ToList());
            });
            return orderId;
        }

        public List<OrderSummaryDto> GetMine(int userId) { return _queries.GetList(userId, null); }

        public OrderDetailDto GetMineDetail(int userId, int orderId)
        {
            var order = _queries.GetDetail(orderId);
            if (order == null || order.UserId != userId) throw new NotFoundException("Không tìm thấy đơn hàng.");
            return AddPayTime(order);
        }

        // ---------- Admin ----------

        public List<OrderSummaryDto> GetAll(int? status) { return _queries.GetList(null, status); }

        public OrderDetailDto GetDetail(int orderId)
        {
            var order = _queries.GetDetail(orderId);
            if (order == null) throw new NotFoundException("Không tìm thấy đơn hàng.");
            return AddPayTime(order);
        }

        /// <summary>Chuyển đơn sang bước kế. Chỉ bước xác nhận mới trừ kho.</summary>
        public void MoveNext(int adminId, int orderId, OrderStatus seenStatus)
        {
            _uow.RunExclusive(() =>
            {
                var order = FindOrder(orderId);
                order.MoveNext(seenStatus, adminId);

                if (order.Status == OrderStatus.Confirmed)
                    foreach (var item in order.Items)
                    {
                        var product = _products.Find(item.ProductId);
                        product.TakeStock(item.Quantity);
                        _products.UpdateStock(product);
                    }

                _orders.Update(order);
            });
        }

        // ---------- Dùng chung ----------

        /// <summary>
        /// Tính số giây còn lại để trả tiền theo giờ server, và nhận ra đơn bị web tự hủy.
        /// CSDL không có cột lý do hủy: đơn chuyển khoản chưa trả mà hủy sau hạn thì coi là tự hủy.
        /// </summary>
        private static OrderDetailDto AddPayTime(OrderDetailDto order)
        {
            if (order.PaymentMethod != (int)PaymentMethod.BankTransfer || order.IsPaid) return order;
            var deadline = order.CreatedAt.AddMinutes(Order.PayMinutes);
            if (order.Status == (int)OrderStatus.Pending)
                order.PaySecondsLeft = (int)Math.Ceiling(Math.Max(0, (deadline - Clock.Now).TotalSeconds));
            if (order.Status == (int)OrderStatus.Cancelled)
                order.AutoCancelled = order.History.Any(h =>
                    h.Status == (int)OrderStatus.Cancelled && h.ChangedAt >= deadline);
            return order;
        }

        private Order FindOrder(int id)
        {
            var order = _orders.Find(id);
            if (order == null) throw new NotFoundException("Không tìm thấy đơn hàng.");
            return order;
        }

        private List<CartLineDto> GetLinesToBuy(int userId, int buyNowProductId, int buyNowQuantity)
        {
            List<CartLineDto> lines;
            if (buyNowProductId > 0)
            {
                var row = new CartRow
                {
                    ProductId = buyNowProductId,
                    Quantity = Guard.Quantity(buyNowQuantity),
                    IsSelected = true
                };
                lines = _cartService.BuildLines(new List<CartRow> { row });
            }
            else
            {
                lines = _cartService.BuildLines(_cart.GetAll(userId).Where(r => r.IsSelected).ToList())
                    .Where(l => l.Problem == null).ToList();
            }

            if (lines.Count == 0) throw new DomainException("Chưa chọn sản phẩm nào mua được.");
            var bad = lines.FirstOrDefault(l => l.Problem != null);
            if (bad != null) throw new DomainException("\"" + bad.Product.Name + "\": " + bad.Problem);
            return lines;
        }
    }
}
