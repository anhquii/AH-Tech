using System;
using System.Threading;
using System.Web;
using System.Web.Caching;

namespace AHTech.Web
{
    /// <summary>Đếm số lần làm một việc trong một khoảng thời gian. Giữ trong bộ nhớ, web khởi động lại thì đếm lại.</summary>
    public static class RateLimit
    {
        /// <summary>Tính thêm một lần, trả về tổng số lần kể từ lần đầu trong khoảng đó.</summary>
        public static int Hit(string key, TimeSpan window)
        {
            var fresh = new int[1];
            // Add trả về bộ đếm cũ nếu đã có, trả về null nếu vừa thêm bộ đếm mới
            var counter = (int[])HttpRuntime.Cache.Add(key, fresh, null, DateTime.UtcNow.Add(window),
                Cache.NoSlidingExpiration, CacheItemPriority.Normal, null) ?? fresh;
            return Interlocked.Increment(ref counter[0]);
        }

        public static void Clear(string key) { HttpRuntime.Cache.Remove(key); }
    }
}
