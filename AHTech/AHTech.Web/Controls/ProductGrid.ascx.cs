using System.Collections.Generic;
using AHTech.Application;

namespace AHTech.Web
{
    /// <summary>Lưới thẻ sản phẩm in sẵn, dùng ở Cửa hàng và trang chủ.</summary>
    public partial class ProductGrid : System.Web.UI.UserControl
    {
        public List<ProductCardDto> Products { get; set; }
    }
}
