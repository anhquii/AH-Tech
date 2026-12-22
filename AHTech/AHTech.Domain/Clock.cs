using System;

namespace AHTech.Domain
{
    /// <summary>Giờ Việt Nam. Máy chủ của host đặt ở nước ngoài nên không dùng DateTime.Now.</summary>
    public static class Clock
    {
        private static readonly TimeZoneInfo Vietnam = TimeZoneInfo.FindSystemTimeZoneById("SE Asia Standard Time");

        public static DateTime Now { get { return TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, Vietnam); } }
    }
}
