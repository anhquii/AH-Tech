using System;
using System.Linq;
using AHTech.Application;
using AHTech.Domain;

namespace AHTech.Web.Admin
{
    public partial class CustomerDetailPage : AdminPage, IMenuPage
    {
        /// <summary>Chi tiết khách đi theo menu Khách hàng.</summary>
        public string MenuUrl { get { return "/Admin/Customers.aspx"; } }

        private static readonly string[] StatusNames =
            { "Chờ xác nhận", "Đã xác nhận", "Đang chuẩn bị", "Đang giao", "Đã giao", "Đã hủy" };

        protected CustomerDetailDto Customer { get; private set; }

        /// <summary>Độ dài thanh của một danh mục, so với tổng số chiếc đã mua.</summary>
        protected int Share(int quantity)
        {
            var total = Customer.Bought.Sum(b => b.Quantity);
            return total == 0 ? 0 : quantity * 100 / total;
        }

        /// <summary>Đơn chưa giao xong và chưa hủy.</summary>
        protected int OpenCount { get { return Customer.Orders.Count(o => o.Status < (int)OrderStatus.Delivered); } }

        /// <summary>Hai chữ cái đầu của hai từ cuối trong tên.</summary>
        protected string Initials
        {
            get
            {
                var words = Customer.FullName.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries);
                return string.Concat(words.Skip(Math.Max(words.Length - 2, 0)).Select(w => w.Substring(0, 1))).ToUpper();
            }
        }

        protected void Page_Load(object sender, EventArgs e)
        {
            int id;
            int.TryParse(Request.QueryString["id"], out id);
            try
            {
                using (var services = new AppServices()) Customer = services.Customers.GetDetail(id);
            }
            catch (NotFoundException)
            {
                Response.Redirect("Customers.aspx", true);
            }

            rptOrders.DataSource = Customer.Orders;
            rptOrders.DataBind();
            rptBought.DataSource = Customer.Bought;
            rptBought.DataBind();
            // Luôn hiện đủ ba nhóm, kể cả nhóm chưa mua
            rptGroups.DataSource = new[] { "Điện thoại", "Laptop", "Bàn phím" }
                .Select(c => new BoughtDto { Category = c, Quantity = Customer.Bought.Where(b => b.Category == c).Sum(b => b.Quantity) }).ToList();
            rptGroups.DataBind();
        }

        protected static string StatusName(int status) { return StatusNames[status]; }
    }
}
