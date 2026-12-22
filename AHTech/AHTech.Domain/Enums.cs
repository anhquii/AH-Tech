namespace AHTech.Domain
{
    public enum UserRole { Customer = 0, Admin = 1 }

    public enum OrderStatus
    {
        Pending = 0,     // Chờ xác nhận
        Confirmed = 1,   // Đã xác nhận
        Preparing = 2,   // Đang chuẩn bị
        Shipping = 3,    // Đang giao
        Delivered = 4,   // Đã giao
        Cancelled = 5    // Đã hủy
    }

    public enum PaymentMethod
    {
        Cod = 0,
        BankTransfer = 1 // Tiền thật, qua mã QR của payOS
    }

    public enum ReceiptStatus
    {
        Pending = 0,     // Chờ xác nhận
        Confirmed = 1,   // Đã xác nhận
        Undone = 2       // Đã hoàn tác
    }
}
