using System;
using System.Configuration;
using System.Diagnostics;
using System.Web;
using System.Web.Configuration;

namespace AHTech.Web
{
    public class Global : HttpApplication
    {
        // Chỉ bật trong bản đóng gói (Web.Release.config). Ở máy chạy http nên tắt.
        private static readonly bool HttpsOnly =
            ((HttpCookiesSection)ConfigurationManager.GetSection("system.web/httpCookies")).RequireSSL;

        protected void Application_Start(object sender, EventArgs e) { PaymentSweeper.Start(); }
        protected void Application_End(object sender, EventArgs e) { PaymentSweeper.Stop(); }

        /// <summary>
        /// Ai vào bằng http thì chuyển sang https, giữ nguyên trang đang mở.
        /// Tên miền lấy từ SiteUrl, không lấy từ yêu cầu gửi lên, vì người gửi sửa được.
        /// </summary>
        protected void Application_BeginRequest(object sender, EventArgs e)
        {
            if (!HttpsOnly || Request.IsSecureConnection) return;
            Response.RedirectPermanent(ConfigurationManager.AppSettings["SiteUrl"] + Request.RawUrl, false);
            CompleteRequest();
        }

        /// <summary>Có Session rồi, chặn trang mà menu đã bị tắt quyền cho người này.</summary>
        protected void Application_PostAcquireRequestState(object sender, EventArgs e)
        {
            MenuGuard.Check(Context);
        }

        /// <summary>Mọi lỗi mà trang không tự bắt đều chạy qua đây.</summary>
        protected void Application_Error(object sender, EventArgs e)
        {
            var error = Server.GetLastError();
            var http = error as HttpException;
            var missing = http != null && http.GetHttpCode() == 404;

            // Chi tiết lỗi chỉ ghi lại trên máy chủ, không đưa cho người dùng
            if (!missing) Trace.TraceError(error.ToString());
            Server.ClearError();
            Response.Clear();
            Response.StatusCode = missing ? 404 : 500;
            if (missing) return; // IIS sẽ chạy NotFound.aspx, khai trong Web.config

            Response.TrySkipIisCustomErrors = true;
            Response.ContentType = "text/html; charset=utf-8";
            Response.WriteFile("~/Error.html");
        }
    }
}
