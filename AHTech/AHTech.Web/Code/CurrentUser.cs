using System;
using System.Web;
using System.Web.SessionState;
using AHTech.Domain;

namespace AHTech.Web
{
    /// <summary>Thông tin người đang đăng nhập, được giữ trong Session.</summary>
    [Serializable]
    public class CurrentUser
    {
        private const string Key = "CurrentUser";
        // Cookie đánh dấu "đã đăng nhập". Còn cookie mà Session mất nghĩa là phiên đã hết hạn.
        private const string Mark = "AHSignedIn";

        public int Id { get; private set; }
        public string FullName { get; private set; }
        public string Email { get; private set; }
        public UserRole Role { get; private set; }
        /// <summary>Chữ cái đầu của tên gọi, hiện trong hình tròn cạnh tên.</summary>
        public string Initial
        {
            get { return FullName.Trim().Substring(FullName.Trim().LastIndexOf(' ') + 1, 1).ToUpper(); }
        }
        public bool IsAdmin { get { return Role == UserRole.Admin; } }

        /// <summary>Người đang đăng nhập, hoặc null nếu chưa đăng nhập.</summary>
        public static CurrentUser Get()
        {
            return HttpContext.Current.Session[Key] as CurrentUser;
        }

        public static void SignIn(User user)
        {
            HttpSessionState session = HttpContext.Current.Session;
            session.Clear();
            session[Key] = new CurrentUser { Id = user.Id, FullName = user.FullName, Email = user.Email, Role = user.Role };
            SetMark("1", DateTime.MinValue);
        }

        public static void SignOut()
        {
            HttpContext.Current.Session.Clear();
            HttpContext.Current.Session.Abandon();
            SetMark("", DateTime.Now.AddDays(-1));
        }

        /// <summary>Phiên trước hết hạn không. Hỏi xong thì xóa dấu, để chỉ báo một lần.</summary>
        public static bool TakeExpired()
        {
            if (Get() != null || HttpContext.Current.Request.Cookies[Mark] == null) return false;
            SetMark("", DateTime.Now.AddDays(-1));
            return true;
        }

        private static void SetMark(string value, DateTime expires)
        {
            HttpContext.Current.Response.Cookies.Add(new HttpCookie(Mark, value) { Expires = expires, HttpOnly = true, SameSite = SameSiteMode.Lax });
        }
    }
}
