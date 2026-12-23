using System;
using System.Collections.Generic;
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

        /// <summary>Link đã đóng và chưa nhận đồng nào: hủy đơn được.</summary>
        public bool IsClosedEmpty { get { return IsClosed && Received == 0; } }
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

            // Hết giờ thì chỉ mở lại được mã cũ của đơn đã nhận một phần tiền
            var oldCode = order.PaymentCode;
            if (oldCode != null)
            {
                var state = Ask(order);
                if (state.Covers(order.Total)) return new PaymentDto { IsPaid = true, Received = state.Received };
                if (state.Received == 0) order.CheckInTime();
                if (!state.IsClosed) return new PaymentDto { Received = state.Received, Url = order.PaymentUrl };
                if (state.Received > 0)
                    throw new DomainException("Đơn đã nhận một phần tiền. Hãy liên hệ cửa hàng để xử lý.");
            }

            order.CheckInTime();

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
            if (order.IsOverdue)
            {
                ExpireIfOverdue(orderId);
                order = _orders.Find(orderId);
            }
            if (order.Status == OrderStatus.Cancelled) return new PaymentDto { IsCancelled = true };
            return ReadMoney(order);
        }

        /// <summary>
        /// Admin mở đơn chuyển khoản: xem payOS đã nhận bao nhiêu. Hỏi cả đơn đã hủy,
        /// vì tiền có thể về sau khi hủy và cửa hàng phải hoàn.
        /// </summary>
        public PaymentDto CheckMoney(int orderId)
        {
            var order = _orders.Find(orderId);
            if (order == null) throw new NotFoundException("Không tìm thấy đơn hàng.");
            var money = ReadMoney(order);
            money.IsCancelled = order.Status == OrderStatus.Cancelled;
            return money;
        }

        /// <summary>Admin sắp xác nhận đơn: hỏi lại, phòng khi khách trả xong rồi đóng trang ngay.</summary>
        public void CheckForAdmin(int orderId)
        {
            var order = _orders.Find(orderId);
            if (order == null || order.IsPaid || order.PaymentCode == null) return;
            if (order.Status == OrderStatus.Pending) Ask(order);
        }

        /// <summary>Các đơn chuyển khoản quá hạn trả tiền, để web quét.</summary>
        public List<int> GetOverdueIds()
        {
            return _orders.FindUnpaidTransferIds(Clock.Now.AddMinutes(-Order.PayMinutes));
        }

        /// <summary>
        /// Hủy đơn quá hạn. Chỉ hủy khi chắc chắn chưa có đồng nào và mã QR đã đóng.
        /// payOS lỗi hoặc đơn đã nhận tiền thì để nguyên, lượt quét sau hỏi lại.
        /// </summary>
        public void ExpireIfOverdue(int orderId)
        {
            var order = _orders.Find(orderId);
            if (order == null || !order.IsOverdue) return;
            var code = order.PaymentCode;
            if (code != null && !CloseIfUnpaid(order).IsClosedEmpty) return;

            _uow.RunExclusive(() =>
            {
                var now = _orders.Find(orderId);
                // Trong lúc hỏi payOS, đơn có thể vừa được trả, vừa bị hủy hoặc vừa có mã mới
                if (!now.IsOverdue || now.PaymentCode != code) return;
                now.AutoCancel();
                _orders.Update(now);
            });
        }

        /// <summary>Khách hủy đơn. Có link trả tiền thì phải chắc chưa có đồng nào và đóng được link đã.</summary>
        public void CancelOrder(int userId, int orderId)
        {
            var order = FindMine(userId, orderId);
            var code = order.PaymentCode;
            if (code != null && !order.IsPaid && order.Status == OrderStatus.Pending)
            {
                var state = CloseIfUnpaid(order);
                if (state.Received > 0)
                    throw new DomainException("Đơn đã nhận tiền nên không tự hủy được. Hãy liên hệ cửa hàng.");
                if (!state.IsClosed)
                    throw new DomainException("Ngân hàng đang xử lý khoản tiền của đơn này. Hãy thử lại sau ít phút.");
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

        /// <summary>
        /// Chưa có đồng nào và còn chờ trả thì đóng mã QR. Đóng xong hỏi lại lần nữa,
        /// vì tiền có thể về đúng giữa lúc hỏi và lúc đóng.
        /// </summary>
        private PaymentState CloseIfUnpaid(Order order)
        {
            var state = Ask(order);
            if (state.Received > 0 || state.Status != "PENDING") return state;
            _gateway.Cancel(order.PaymentCode.Value);
            return Ask(order);
        }

        private PaymentDto ReadMoney(Order order)
        {
            if (order.IsPaid) return new PaymentDto { IsPaid = true, Received = order.Total };
            if (order.PaymentCode == null) return new PaymentDto();
            var state = Ask(order);
            return new PaymentDto
            {
                // Đơn đã hủy thì tiền về muộn không làm đơn thành đã trả
                IsPaid = order.Status == OrderStatus.Pending && state.Covers(order.Total),
                Received = state.Received,
                IsClosed = state.IsClosed
            };
        }

        /// <summary>Hỏi payOS. Đủ tiền mà đơn còn chờ thì ghi đã trả luôn.</summary>
        private PaymentState Ask(Order order)
        {
            var state = _gateway.Get(order.PaymentCode.Value);
            if (state.Covers(order.Total))
                _uow.RunExclusive(() =>
                {
                    var now = _orders.Find(order.Id);
                    if (now.IsPaid || now.Status != OrderStatus.Pending) return;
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
