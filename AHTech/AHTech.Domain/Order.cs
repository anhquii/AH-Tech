using System;
using System.Collections.Generic;
using System.Linq;

namespace AHTech.Domain
{
    public class OrderItem
    {
        public int ProductId { get; private set; }
        public string ProductName { get; private set; }
        public string Sku { get; private set; }
        public decimal UnitPrice { get; private set; }
        public int Quantity { get; private set; }
        public decimal Amount { get { return UnitPrice * Quantity; } }

        public OrderItem(int productId, string productName, string sku, decimal unitPrice, int quantity)
        {
            ProductId = productId; ProductName = productName; Sku = sku;
            UnitPrice = unitPrice; Quantity = Guard.Quantity(quantity);
        }
    }

    public class StatusChange
    {
        public OrderStatus Status { get; private set; }
        public DateTime ChangedAt { get; private set; }
        public int ChangedById { get; private set; }

        public StatusChange(OrderStatus status, DateTime changedAt, int changedById)
        {
            Status = status; ChangedAt = changedAt; ChangedById = changedById;
        }
    }

    public class ReceiverInfo
    {
        public string Name { get; private set; }
        public string Phone { get; private set; }
        public string Address { get; private set; }

        public ReceiverInfo(string name, string phone, string address)
        {
            Name = Guard.Text(name, "Họ tên người nhận", 100);
            Phone = Guard.Phone(phone);
            Address = Guard.Text(address, "Địa chỉ nhận hàng", 300);
        }
    }

    public class Order
    {
        private readonly List<StatusChange> _newChanges = new List<StatusChange>();

        public int Id { get; private set; }
        public int UserId { get; private set; }
        public Guid RequestId { get; private set; }
        public ReceiverInfo Receiver { get; private set; }
        public PaymentMethod PaymentMethod { get; private set; }
        public bool IsPaid { get; private set; }
        public DateTime? PaidAt { get; private set; }
        /// <summary>Mã gửi cho payOS. Chưa bấm trả tiền thì là null.</summary>
        public long? PaymentCode { get; private set; }
        public string PaymentUrl { get; private set; }
        public OrderStatus Status { get; private set; }
        public DateTime CreatedAt { get; private set; }
        public List<OrderItem> Items { get; private set; }
        public decimal Total { get { return Items.Sum(i => i.Amount); } }

        /// <summary>Những lần đổi trạng thái chưa lưu xuống CSDL.</summary>
        public IEnumerable<StatusChange> NewChanges { get { return _newChanges; } }

        public Order(int id, int userId, Guid requestId, ReceiverInfo receiver, PaymentMethod method,
            bool isPaid, OrderStatus status, DateTime createdAt, List<OrderItem> items,
            long? paymentCode = null, string paymentUrl = null, DateTime? paidAt = null)
        {
            Id = id; UserId = userId; RequestId = requestId; Receiver = receiver; PaymentMethod = method;
            IsPaid = isPaid; Status = status; CreatedAt = createdAt; Items = items;
            PaymentCode = paymentCode; PaymentUrl = paymentUrl; PaidAt = paidAt;
        }

        public static Order Create(int userId, Guid requestId, ReceiverInfo receiver, PaymentMethod method,
            List<OrderItem> items)
        {
            if (items == null || items.Count == 0) throw new DomainException("Đơn hàng chưa có sản phẩm nào.");
            if (!Enum.IsDefined(typeof(PaymentMethod), method))
                throw new DomainException("Phương thức thanh toán không hợp lệ.");
            var now = Clock.Now;
            var order = new Order(0, userId, requestId, receiver, method, false, OrderStatus.Pending, now, items);
            order._newChanges.Add(new StatusChange(OrderStatus.Pending, now, userId));
            return order;
        }

        /// <summary>Đơn chuyển khoản, còn chờ xác nhận và chưa trả thì mới được mở trang trả tiền.</summary>
        public void CheckCanPay()
        {
            if (PaymentMethod != PaymentMethod.BankTransfer)
                throw new DomainException("Đơn này không dùng chuyển khoản.");
            if (Status != OrderStatus.Pending) throw new DomainException("Đơn không còn chờ xác nhận.");
            if (IsPaid) throw new DomainException("Đơn đã thanh toán.");
        }

        public void SetPaymentLink(long code, string url)
        {
            CheckCanPay();
            PaymentCode = code; PaymentUrl = url;
        }

        /// <summary>Chỉ gọi sau khi server đã hỏi payOS và thấy đủ tiền.</summary>
        public void MarkPaid()
        {
            if (IsPaid) return;
            IsPaid = true; PaidAt = Clock.Now;
        }

        /// <summary>Khách chỉ được hủy khi đơn còn Chờ xác nhận.</summary>
        public void Cancel(int userId)
        {
            if (Status != OrderStatus.Pending)
                throw new DomainException("Chỉ hủy được đơn đang chờ xác nhận.");
            if (IsPaid) throw new DomainException("Đơn đã nhận tiền nên không tự hủy được. Hãy liên hệ cửa hàng.");
            ChangeStatus(OrderStatus.Cancelled, userId);
        }

        /// <summary>
        /// Admin chuyển đơn sang bước kế tiếp. Phải gửi kèm trạng thái đang thấy,
        /// nhờ vậy bấm hai lần không làm đơn nhảy hai bước.
        /// </summary>
        public void MoveNext(OrderStatus seenStatus, int adminId)
        {
            if (Status != seenStatus)
                throw new DomainException("Đơn đã được cập nhật trước đó. Hãy tải lại.");
            if (Status == OrderStatus.Delivered || Status == OrderStatus.Cancelled)
                throw new DomainException("Đơn đã kết thúc.");
            if (Status == OrderStatus.Pending && PaymentMethod == PaymentMethod.BankTransfer && !IsPaid)
                throw new DomainException("Chưa nhận đủ tiền chuyển khoản.");

            ChangeStatus(Status + 1, adminId);
            if (Status == OrderStatus.Delivered) MarkPaid(); // COD thu tiền khi giao
        }

        private void ChangeStatus(OrderStatus status, int userId)
        {
            Status = status;
            _newChanges.Add(new StatusChange(status, Clock.Now, userId));
        }
    }
}
