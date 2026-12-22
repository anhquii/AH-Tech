using System;
using AHTech.Domain;

namespace AHTech.Application
{
    /// <summary>Không hỏi được cổng thanh toán. API trả lỗi 503.</summary>
    public class PaymentUnavailableException : Exception
    {
        public PaymentUnavailableException(string detail, Exception inner = null) : base(detail, inner) { }
    }

    /// <summary>Tình trạng một lần trả tiền, do cổng thanh toán trả lời.</summary>
    public class PaymentState
    {
        public string Status { get; set; }
        public decimal Received { get; set; }

        /// <summary>Phải đủ cả hai: payOS báo đã trả và số tiền nhận được đủ tổng đơn.</summary>
        public bool Covers(decimal total) { return Status == "PAID" && Received >= total; }

        /// <summary>Link đã đóng, khách không trả tiếp bằng link này được.</summary>
        public bool IsClosed { get { return Status == "CANCELLED" || Status == "EXPIRED" || Status == "FAILED"; } }
    }

    /// <summary>
    /// Luật chuyển khoản. Web chỉ tin câu trả lời server tự hỏi payOS, không tin trình duyệt.
    /// Gọi payOS luôn nằm ngoài RunExclusive, vì chờ mạng trong đó sẽ khóa kho của mọi người.
    /// </summary>
    public class PaymentService
    {
        private readonly IOrderRepository _orders;
        private readonly IPaymentGateway _gateway;
        private readonly IUnitOfWork _uow;

        public PaymentService(IOrderRepository orders, IPaymentGateway gateway, IUnitOfWork uow)
        {
            _orders = orders; _gateway = gateway; _uow = uow;
        }

        /// <summary>Khách bấm trả tiền. Link cũ còn dùng được thì trả lại link cũ.</summary>
        public PaymentDto Start(int userId, int orderId, string returnUrl)
        {
            var order = FindMine(userId, orderId);
            if (order.IsPaid) return new PaymentDto { IsPaid = true, Received = order.Total };
            order.CheckCanPay();

            var oldCode = order.PaymentCode;
            if (oldCode != null)
            {
                var state = Ask(order);
                if (state.Covers(order.Total)) return new PaymentDto { IsPaid = true, Received = state.Received };
                if (!state.IsClosed) return new PaymentDto { Received = state.Received, Url = order.PaymentUrl };
                if (state.Received > 0)
                    throw new DomainException("Đơn đã nhận một phần tiền. Hãy liên hệ cửa hàng để xử lý.");
            }

            // Không dùng Id đơn làm mã: máy mình và host đều đánh số từ 1001 nên sẽ trùng nhau
            // Thêm phần ngẫu nhiên, vì hai lần bấm có thể rơi vào cùng một mili giây
            var code = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds() * 1000 + Guid.NewGuid().ToByteArray()[0];
            var url = _gateway.CreateLink(code, order.Total, "DH" + order.Id, returnUrl);

            string saved = null;
            try
            {
                _uow.RunExclusive(() =>
                {
                    var now = _orders.Find(orderId);
                    now.CheckCanPay();
                    // Bấm hai lần cùng lúc: lần kia đã lưu link trước thì dùng link đó
                    if (now.PaymentCode != oldCode) { saved = now.PaymentUrl; return; }
                    now.SetPaymentLink(code, url);
                    _orders.Update(now);
                    saved = url;
                });
            }
            finally
            {
                // Link vừa tạo mà không được lưu thì phải đóng, kẻo khách trả vào đó web không biết
                if (saved != url) _gateway.Cancel(code);
            }
            return new PaymentDto { Url = saved };
        }

        /// <summary>Trang đơn hàng gọi vài giây một lần để biết tiền về chưa.</summary>
        public PaymentDto Check(int userId, int orderId)
        {
            var order = FindMine(userId, orderId);
            if (order.IsPaid) return new PaymentDto { IsPaid = true, Received = order.Total };
            if (order.PaymentCode == null) return new PaymentDto();
            var state = Ask(order);
            return new PaymentDto { IsPaid = state.Covers(order.Total), Received = state.Received };
        }

        /// <summary>Admin sắp xác nhận đơn: hỏi lại, phòng khi khách trả xong rồi đóng trang ngay.</summary>
        public void CheckForAdmin(int orderId)
        {
            var order = _orders.Find(orderId);
            if (order == null || order.IsPaid || order.PaymentCode == null) return;
            if (order.Status == OrderStatus.Pending) Ask(order);
        }

        /// <summary>Khách hủy đơn. Có link trả tiền thì phải chắc chưa có đồng nào và đóng được link đã.</summary>
        public void CancelOrder(int userId, int orderId)
        {
            var order = FindMine(userId, orderId);
            var code = order.PaymentCode;
            if (code != null && !order.IsPaid && order.Status == OrderStatus.Pending)
            {
                var state = Ask(order);
                if (state.Received > 0)
                    throw new DomainException("Đơn đã nhận tiền nên không tự hủy được. Hãy liên hệ cửa hàng.");
                if (!state.IsClosed) _gateway.Cancel(code.Value);
            }

            _uow.RunExclusive(() =>
            {
                var now = _orders.Find(orderId);
                if (now.PaymentCode != code)
                    throw new DomainException("Đơn vừa được mở trang trả tiền. Hãy tải lại rồi thử lại.");
                now.Cancel(userId);
                _orders.Update(now);
            });
        }

        /// <summary>Hỏi payOS. Đủ tiền thì ghi đã trả luôn.</summary>
        private PaymentState Ask(Order order)
        {
            var state = _gateway.Get(order.PaymentCode.Value);
            if (state.Covers(order.Total))
                _uow.RunExclusive(() =>
                {
                    var now = _orders.Find(order.Id);
                    if (now.IsPaid) return;
                    now.MarkPaid();
                    _orders.Update(now);
                });
            return state;
        }

        private Order FindMine(int userId, int orderId)
        {
            var order = _orders.Find(orderId);
            if (order == null || order.UserId != userId) throw new NotFoundException("Không tìm thấy đơn hàng.");
            return order;
        }
    }
}
