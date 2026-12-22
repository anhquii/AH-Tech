using System;
using System.Data.Linq;
using System.Diagnostics;
using System.IO;
using System.Web;
using System.Web.SessionState;
using AHTech.Application;
using AHTech.Domain;

namespace AHTech.Web
{
    public class ApiException : Exception
    {
        public int StatusCode { get; private set; }
        public ApiException(int statusCode, string message) : base(message) { StatusCode = statusCode; }
    }

    /// <summary>
    /// Lớp cha của mọi API. Lo phần chung: kiểm tra quyền, bắt lỗi, trả JSON.
    /// Lớp con chỉ cần viết Handle, tức là việc riêng của nó.
    /// </summary>
    public abstract class ApiHandler : IHttpHandler, IRequiresSessionState
    {
        protected HttpContext Http { get; private set; }
        protected AppServices Services { get; private set; }
        protected CurrentUser CurrentUser { get; private set; }

        public bool IsReusable { get { return false; } }

        /// <summary>Null là ai cũng gọi được.</summary>
        protected virtual UserRole? RequiredRole { get { return null; } }

        protected abstract object Handle(string action);

        public void ProcessRequest(HttpContext context)
        {
            Http = context;
            CurrentUser = Web.CurrentUser.Get();
            context.Response.ContentType = "application/json; charset=utf-8";
            context.Response.TrySkipIisCustomErrors = true;
            context.Response.Cache.SetNoStore();

            try
            {
                if (RequiredRole != null)
                {
                    if (CurrentUser == null) throw new ApiException(401, "Bạn cần đăng nhập.");
                    if (CurrentUser.Role != RequiredRole) throw new ApiException(403, "Bạn không có quyền.");
                }
                using (Services = new AppServices())
                    context.Response.Write(Json.Write(Handle(context.Request.QueryString["action"] ?? "")));
            }
            catch (ApiException ex) { Fail(ex.StatusCode, ex.Message); }
            catch (NotFoundException ex) { Fail(404, ex.Message); }
            catch (DomainException ex) { Fail(400, ex.Message); }
            catch (PaymentUnavailableException ex)
            {
                Trace.TraceError(ex.ToString());
                Fail(503, "Chưa kết nối được cổng thanh toán. Hãy thử lại sau.");
            }
            catch (ChangeConflictException) { Fail(409, "Dữ liệu vừa được người khác thay đổi. Hãy thử lại."); }
            catch (Exception ex)
            {
                // Chi tiết lỗi chỉ ghi lại trên máy chủ, không đưa cho người dùng
                Trace.TraceError(ex.ToString());
                Fail(500, "Có lỗi xảy ra. Hãy thử lại.");
            }
        }

        private void Fail(int status, string message)
        {
            Http.Response.Clear();
            Http.Response.StatusCode = status;
            Http.Response.Write(Json.Write(new { message }));
        }

        /// <summary>Đọc JSON gửi lên. Chỉ nhận POST dạng JSON nên trang web lạ không gửi thay được.</summary>
        protected T Body<T>() where T : class
        {
            RequirePost();
            if (!(Http.Request.ContentType ?? "").StartsWith("application/json"))
                throw new ApiException(415, "Cần gửi dữ liệu JSON.");
            try
            {
                using (var reader = new StreamReader(Http.Request.InputStream))
                {
                    var value = Json.Read<T>(reader.ReadToEnd());
                    if (value == null) throw new ApiException(400, "Thiếu dữ liệu.");
                    return value;
                }
            }
            catch (ApiException) { throw; }
            catch (Exception) { throw new ApiException(400, "Dữ liệu gửi lên không đúng."); }
        }

        protected void RequirePost()
        {
            if (Http.Request.HttpMethod != "POST") throw new ApiException(405, "Cần dùng POST.");
        }

        protected int QueryInt(string name)
        {
            int value;
            return int.TryParse(Http.Request.QueryString[name], out value) ? value : 0;
        }

        protected decimal? QueryDecimal(string name)
        {
            decimal value;
            return decimal.TryParse(Http.Request.QueryString[name], out value) ? value : (decimal?)null;
        }

        protected ApiException UnknownAction() { return new ApiException(404, "Không có thao tác này."); }
    }

    /// <summary>Gói dữ liệu nhỏ dùng cho các nút bấm.</summary>
    public class ActionRequest
    {
        public int Id { get; set; }
        public int Quantity { get; set; }
        public bool Selected { get; set; }
        public bool Active { get; set; }
        public int Status { get; set; }
    }
}
