using System;
using System.Collections.Generic;
using AHTech.Domain;

namespace AHTech.Application
{
    // DTO là gói dữ liệu gửi ra giao diện hoặc nhận từ giao diện. DTO không chứa luật bán hàng.

    /// <summary>Câu trả lời của trợ lý, kèm các sản phẩm được nhắc tên để hiện thẻ.</summary>
    public class ChatAnswer
    {
        public string Answer { get; set; }
        public List<ProductCardDto> Products { get; set; }
    }

    public class ProductFilter
    {
        public string Keyword { get; set; }
        public int? CategoryId { get; set; }
        public List<int> BrandIds { get; set; }
        public decimal? MinPrice { get; set; }
        public decimal? MaxPrice { get; set; }
    }

    public class ProductCardDto
    {
        public int Id { get; set; }
        public string Sku { get; set; }
        public string Name { get; set; }
        public decimal Price { get; set; }
        public int CategoryId { get; set; }
        public string Category { get; set; }
        public int BrandId { get; set; }
        public string Brand { get; set; }
        public string Image { get; set; }
        public bool IsActive { get; set; }
        /// <summary>Số được đặt = kho trừ đi số nằm trong đơn chờ xác nhận.</summary>
        public int Available { get; set; }
    }

    public class ProductDetailDto : ProductCardDto
    {
        public string Description { get; set; }
        public List<string> Images { get; set; }
        public List<ProductSpec> Specs { get; set; }
    }

    public class OptionDto
    {
        public int Id { get; set; }
        public string Name { get; set; }
    }

    public class SaveProductRequest
    {
        public int Id { get; set; }
        public string Sku { get; set; }
        public string Name { get; set; }
        public int CategoryId { get; set; }
        public int BrandId { get; set; }
        public decimal Price { get; set; }
        public string Description { get; set; }
        public List<string> Images { get; set; }
        public List<ProductSpec> Specs { get; set; }
    }

    public class CartRow
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; }
        public bool IsSelected { get; set; }
    }

    public class CartLineDto
    {
        public ProductCardDto Product { get; set; }
        public int Quantity { get; set; }
        public bool IsSelected { get; set; }
        /// <summary>Rỗng nghĩa là mua được.</summary>
        public string Problem { get; set; }
        public decimal Amount { get; set; }
    }

    public class CartDto
    {
        public List<CartLineDto> Lines { get; set; }
        public decimal SelectedTotal { get; set; }
    }

    public class ReceiverDto
    {
        public string Name { get; set; }
        public string Phone { get; set; }
        public string Address { get; set; }
    }

    public class CheckoutDto
    {
        public List<CartLineDto> Lines { get; set; }
        public decimal Total { get; set; }
        public ReceiverDto Receiver { get; set; }
    }

    public class PlaceOrderRequest
    {
        public Guid RequestId { get; set; }
        /// <summary>Lớn hơn 0 là Mua ngay, bằng 0 là đặt từ giỏ.</summary>
        public int BuyNowProductId { get; set; }
        public int BuyNowQuantity { get; set; }
        public ReceiverDto Receiver { get; set; }
        public int PaymentMethod { get; set; }
        /// <summary>Tổng tiền khách đang thấy, dùng để phát hiện giá vừa đổi.</summary>
        public decimal ExpectedTotal { get; set; }
    }

    public class OrderSummaryDto
    {
        public int Id { get; set; }
        public string Code { get { return "DH" + Id; } }
        public string Customer { get; set; }
        public DateTime CreatedAt { get; set; }
        public int Status { get; set; }
        public int PaymentMethod { get; set; }
        public bool IsPaid { get; set; }
        public decimal Total { get; set; }
        public int ItemCount { get; set; }
    }

    public class OrderLineDto
    {
        public int ProductId { get; set; }
        public string ProductName { get; set; }
        public string Sku { get; set; }
        public decimal UnitPrice { get; set; }
        public int Quantity { get; set; }
        public string Image { get; set; }
    }

    public class HistoryDto
    {
        public int Status { get; set; }
        public DateTime ChangedAt { get; set; }
        public string ChangedBy { get; set; }
    }

    public class OrderDetailDto : OrderSummaryDto
    {
        public int UserId { get; set; }
        public ReceiverDto Receiver { get; set; }
        public List<OrderLineDto> Items { get; set; }
        public List<HistoryDto> History { get; set; }
        public DateTime? PaidAt { get; set; }
        /// <summary>Khách đã mở trang trả tiền ít nhất một lần.</summary>
        public bool PaymentStarted { get; set; }
        /// <summary>Số giây còn lại để trả tiền. Null nếu đơn không còn chờ chuyển khoản.</summary>
        public int? PaySecondsLeft { get; set; }
        /// <summary>Đơn bị web tự hủy vì quá hạn trả tiền.</summary>
        public bool AutoCancelled { get; set; }
    }

    /// <summary>Kết quả hỏi cổng thanh toán, trả về cho trình duyệt.</summary>
    public class PaymentDto
    {
        public bool IsPaid { get; set; }
        public decimal Received { get; set; }
        /// <summary>Mã QR đã đóng, muốn trả tiếp phải tạo mã mới.</summary>
        public bool IsClosed { get; set; }
        /// <summary>Đơn đã hủy, trang đơn cần tải lại.</summary>
        public bool IsCancelled { get; set; }
        /// <summary>Trang có mã QR. Null nếu đơn đã trả.</summary>
        public string Url { get; set; }
    }

    public class StockDashboardDto
    {
        public int TotalProducts { get; set; }
        public int InactiveProducts { get; set; }
        public int Sold { get; set; }
        public int Processing { get; set; }
        public int Shipping { get; set; }
        public int Remaining { get; set; }
    }

    public class StockRowDto
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Sku { get; set; }
        public int Sold { get; set; }
        public int Processing { get; set; }
        public int Shipping { get; set; }
        public int Remaining { get; set; }
        /// <summary>Số khách còn đặt được = Còn lại trừ số nằm trong đơn chờ xác nhận.</summary>
        public int Available { get; set; }
    }

    public class ReceiptLineRequest
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; }
    }

    public class CreateReceiptRequest
    {
        public string ImportDate { get; set; }
        public List<ReceiptLineRequest> Items { get; set; }
    }

    public class ReceiptLineDto
    {
        public string ProductName { get; set; }
        public string Sku { get; set; }
        public int Quantity { get; set; }
    }

    public class ReceiptDto
    {
        public int Id { get; set; }
        public string Code { get { return "PN" + Id.ToString("0000"); } }
        public DateTime ImportDate { get; set; }
        public int Status { get; set; }
        public List<ReceiptLineDto> Items { get; set; }
    }

    public class CustomerRowDto
    {
        public int Id { get; set; }
        public string FullName { get; set; }
        public string Phone { get; set; }
        public int OrderCount { get; set; }
        public decimal TotalSpent { get; set; }
    }

    public class BoughtDto
    {
        public string Category { get; set; }
        public string ProductName { get; set; }
        public int Quantity { get; set; }
    }

    public class CustomerDetailDto : CustomerRowDto
    {
        public string Email { get; set; }
        public ReceiverDto Receiver { get; set; }
        public List<OrderSummaryDto> Orders { get; set; }
        public List<BoughtDto> Bought { get; set; }
    }

    /// <summary>Số này khớp với cột Position trong bảng Menus.</summary>
    public enum MenuPosition { Shop = 0, Admin = 1, Account = 2 }

    public class MenuDto
    {
        public int Id { get; set; }
        public int ParentId { get; set; }
        public string Label { get; set; }
        public string Url { get; set; }
        public int OrderKey { get; set; }
        public List<MenuDto> Children { get; set; }
    }

    public class RoleDto
    {
        public int Id { get; set; }
        public string Name { get; set; }
    }

    /// <summary>Một ô của ma trận phân quyền: một menu, một vai trò.</summary>
    public class PermissionCellDto
    {
        public int MenuId { get; set; }
        public int RoleId { get; set; }
        public bool IsAllowed { get; set; }
        public bool IsFixed { get; set; }
        public string Note { get; set; }
        /// <summary>Mục cha của cột này đang tắt, nên mục con bị ẩn theo.</summary>
        public bool ParentOff { get; set; }
    }

    public class PermissionRowDto
    {
        public int MenuId { get; set; }
        public int ParentId { get; set; }
        public MenuPosition Position { get; set; }
        public string Label { get; set; }
        public string Url { get; set; }
        public int OrderKey { get; set; }
        public int Depth { get; set; }
        public List<PermissionCellDto> Cells { get; set; }
    }

    public class PermissionGroupDto
    {
        public MenuPosition Position { get; set; }
        public List<PermissionRowDto> Rows { get; set; }
    }

    public class PermissionMatrixDto
    {
        public List<RoleDto> Roles { get; set; }
        public List<PermissionGroupDto> Groups { get; set; }
    }

    /// <summary>Một tin trong khung chat. Role là "user" khi khách hỏi, "bot" khi trợ lý trả lời.</summary>
    public class ChatMessage
    {
        public string Role { get; set; }
        public string Text { get; set; }
    }
}
