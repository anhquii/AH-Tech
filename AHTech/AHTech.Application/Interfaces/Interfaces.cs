using System;
using System.Collections.Generic;
using AHTech.Domain;

namespace AHTech.Application
{
    // Application chỉ biết các interface này. Infrastructure mới là nơi viết LINQ to SQL thật.
    // Đây là chữ D trong SOLID: phần quan trọng không phụ thuộc vào chi tiết.

    public interface IUnitOfWork
    {
        /// <summary>
        /// Chạy công việc trong một giao dịch và xếp hàng lần lượt.
        /// Lỗi ở bất kỳ bước nào thì mọi thay đổi bị bỏ.
        /// </summary>
        void RunExclusive(Action work);
    }

    public interface IPasswordHasher
    {
        string Hash(string password);
        bool Verify(string password, string hash);
    }

    public interface IUserRepository
    {
        User FindByEmail(string email);
        bool EmailExists(string email);
        bool PhoneExists(string phone);
        int Add(User user);
        ReceiverDto GetReceiver(int userId);
        void SaveReceiver(int userId, ReceiverInfo receiver);
    }

    public interface IProductRepository
    {
        Product Find(int id);
        bool SkuExists(string sku);
        bool BrandExists(int brandId);
        int Add(Product product);
        void Update(Product product);
        /// <summary>Chỉ lưu kho, dùng khi nhập hàng và xác nhận đơn.</summary>
        void UpdateStock(Product product);
    }

    public interface IMenuQueries
    {
        /// <summary>Menu đúng vị trí, không ẩn, và vai trò này được phép thấy.</summary>
        List<MenuDto> GetVisible(MenuPosition position, int roleId);
        /// <summary>Các vai trò, xếp theo OrderKey.</summary>
        List<RoleDto> GetRoles();
        /// <summary>Mọi menu không ẩn kèm ô quyền của từng vai trò. Depth và ParentOff để service tính.</summary>
        List<PermissionRowDto> GetRows();
    }

    public interface IPermissionRepository
    {
        /// <summary>Ô quyền của menu và vai trò này, hoặc null nếu không có.</summary>
        PermissionCellDto Find(int menuId, int roleId);
        void SetAllowed(int menuId, int roleId, bool allowed);
    }

    public interface ICatalogQueries
    {
        List<ProductCardDto> Search(ProductFilter filter, bool includeInactive);
        ProductDetailDto GetDetail(int id);
        List<ProductCardDto> GetByIds(List<int> ids);
        List<OptionDto> GetBrands();
        List<OptionDto> GetCategories();
    }

    public interface ICartRepository
    {
        List<CartRow> GetAll(int userId);
        void Save(int userId, CartRow row);
        void Remove(int userId, List<int> productIds);
        int Count(int userId);
    }

    public interface IOrderRepository
    {
        Order Find(int id);
        int? FindIdByRequest(Guid requestId, int userId);
        /// <summary>Đơn chuyển khoản còn chờ, chưa trả, đặt trước thời điểm này.</summary>
        List<int> FindUnpaidTransferIds(DateTime createdBefore);
        int Add(Order order);
        void Update(Order order);
    }

    public interface IOrderQueries
    {
        List<OrderSummaryDto> GetList(int? userId, int? status);
        OrderDetailDto GetDetail(int id);
    }

    public interface IReceiptRepository
    {
        ImportReceipt Find(int id);
        int Add(ImportReceipt receipt);
        void UpdateStatus(ImportReceipt receipt);
    }

    public interface IInventoryQueries
    {
        List<StockRowDto> GetStock(int? categoryId);
        int CountInactive();
        List<ReceiptDto> GetReceipts();
    }

    public interface ICustomerQueries
    {
        List<CustomerRowDto> GetList();
        CustomerDetailDto GetDetail(int id);
    }

    public interface IPaymentGateway
    {
        /// <summary>Tạo trang trả tiền có mã QR, trả về địa chỉ trang đó.</summary>
        string CreateLink(long code, decimal amount, string description, string returnUrl);
        PaymentState Get(long code);
        void Cancel(long code);
        // Cả ba ném PaymentUnavailableException khi thiếu key, mất mạng hoặc cổng thanh toán báo lỗi.
    }

    public interface IChatModel
    {
        /// <summary>
        /// Gửi lời dặn và cuộc trò chuyện cho mô hình AI, nhận câu trả lời.
        /// Trả về null khi chưa có key, mất mạng hoặc hết lượt miễn phí.
        /// </summary>
        string Ask(string instruction, List<ChatMessage> messages);
    }
}
