using System;
using System.Configuration;
using AHTech.Application;
using AHTech.Infrastructure;
using AHTech.Infrastructure.Data;

namespace AHTech.Web
{
    /// <summary>
    /// Nơi duy nhất ráp các phần lại với nhau: service nhận đúng repository nó cần.
    /// Mỗi yêu cầu dùng một AppServices, tức một kết nối CSDL riêng.
    /// </summary>
    public sealed class AppServices : IDisposable
    {
        private readonly AHTechDataContext _db;

        public AuthService Auth { get; private set; }
        public CatalogService Catalog { get; private set; }
        public CartService Cart { get; private set; }
        public OrderService Orders { get; private set; }
        public PaymentService Payments { get; private set; }
        public ProductAdminService Products { get; private set; }
        public InventoryService Inventory { get; private set; }
        public CustomerService Customers { get; private set; }
        public MenuService Menus { get; private set; }
        public ChatService Chat { get; private set; }

        public AppServices()
        {
            _db = new AHTechDataContext(ConfigurationManager.ConnectionStrings["AHTech"].ConnectionString);

            var users = new UserRepository(_db);
            var products = new ProductRepository(_db);
            var cart = new CartRepository(_db);
            var catalog = new CatalogQueries(_db);
            var unitOfWork = new UnitOfWork(_db);

            Auth = new AuthService(users, new PasswordHasher());
            Catalog = new CatalogService(catalog);
            Cart = new CartService(cart, catalog);
            Orders = new OrderService(new OrderRepository(_db), new OrderQueries(_db), products, cart, Cart,
                users, unitOfWork);
            Products = new ProductAdminService(products, catalog);
            Inventory = new InventoryService(new ReceiptRepository(_db), products, new InventoryQueries(_db),
                unitOfWork);
            Customers = new CustomerService(new CustomerQueries(_db));
            Menus = new MenuService(new MenuQueries(_db), new PermissionRepository(_db), unitOfWork);
            var payOs = new PayOsGateway(Secret("AHTECH_PAYOS_URL", "PayOsUrl"),
                Secret("AHTECH_PAYOS_CLIENT_ID", "PayOsClientId"), Secret("AHTECH_PAYOS_API_KEY", "PayOsApiKey"),
                Secret("AHTECH_PAYOS_CHECKSUM_KEY", "PayOsChecksumKey"));
            Payments = new PaymentService(new OrderRepository(_db), payOs, unitOfWork);
            var gemini = new GeminiChatModel(Secret("AHTECH_LLM_KEY", "GeminiApiKey"), ConfigurationManager.AppSettings["GeminiModel"]);
            Chat = new ChatService(gemini, catalog, new OrderQueries(_db));
        }

        /// <summary>
        /// Key không bao giờ nằm trong mã nguồn. Máy mình dùng biến môi trường;
        /// host thuê không đặt được biến nên đọc từ secrets.config chỉ có trên host.
        /// </summary>
        private static string Secret(string variable, string setting)
        {
            var value = Environment.GetEnvironmentVariable(variable);
            return string.IsNullOrEmpty(value) ? ConfigurationManager.AppSettings[setting] : value;
        }

        public void Dispose() { _db.Dispose(); }
    }
}
