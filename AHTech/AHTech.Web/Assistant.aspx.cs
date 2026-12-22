namespace AHTech.Web
{
    /// <summary>Trợ lý ở trang riêng. Ai cũng mở được, câu hỏi vẫn đi qua Api/Chat.ashx như khung chat nhỏ.</summary>
    public partial class AssistantPage : System.Web.UI.Page
    {
        private CurrentUser _user;

        // Session chỉ đọc được từ lúc trang bắt đầu chạy, nên không gán ngay ở khai báo
        protected void Page_Load(object sender, System.EventArgs e) { _user = CurrentUser.Get(); }

        protected string UserKind { get { return _user == null ? "guest" : _user.IsAdmin ? "admin" : "customer"; } }
        protected string UserId { get { return _user == null ? "" : _user.Id.ToString(); } }
    }
}
