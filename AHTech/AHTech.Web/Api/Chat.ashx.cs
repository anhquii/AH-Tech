using System;
using System.Collections.Generic;
using System.Threading;
using System.Web;
using System.Web.Caching;
using System.Web.SessionState;
using AHTech.Application;
using AHTech.Domain;

namespace AHTech.Web.Api
{
    /// <summary>
    /// Trợ lý chat cho khách, khách chưa đăng nhập và Admin.
    /// IReadOnlySessionState: chỉ đọc Session, nên lúc chờ Gemini trả lời,
    /// các yêu cầu khác của cùng người dùng (như thêm vào giỏ) không phải xếp hàng chờ.
    /// </summary>
    public class ChatHandler : ApiHandler, IReadOnlySessionState
    {
        private const int MaxPerHour = 30;

        protected override object Handle(string action)
        {
            if (action != "ask") throw UnknownAction();
            var body = Body<ChatRequest>();
            CountRequest();

            var isAdmin = CurrentUser != null && CurrentUser.IsAdmin;
            int? customerId = CurrentUser != null && !isAdmin ? CurrentUser.Id : (int?)null;
            var answer = Services.Chat.Ask(body.Question, body.History, customerId, isAdmin);
            if (answer == null) throw new ApiException(503, "Trợ lý đang bận. Bạn thử lại sau nhé.");
            return answer;
        }

        /// <summary>
        /// Mỗi địa chỉ IP hỏi tối đa 30 lần một giờ, để không ai dùng hết lượt Gemini miễn phí.
        /// Đếm theo IP vì xóa cookie là có Session mới.
        /// </summary>
        private void CountRequest()
        {
            var key = "chat:" + Http.Request.UserHostAddress;
            var fresh = new int[1];
            // Add trả về bộ đếm cũ nếu đã có, trả về null nếu vừa thêm bộ đếm mới
            var counter = (int[])HttpRuntime.Cache.Add(key, fresh, null, DateTime.UtcNow.AddHours(1),
                Cache.NoSlidingExpiration, CacheItemPriority.Normal, null) ?? fresh;
            if (Interlocked.Increment(ref counter[0]) > MaxPerHour)
                throw new ApiException(429, "Bạn đã hỏi nhiều lần. Hãy thử lại sau.");
        }
    }

    public class ChatRequest
    {
        public string Question { get; set; }
        public List<ChatMessage> History { get; set; }
    }
}
