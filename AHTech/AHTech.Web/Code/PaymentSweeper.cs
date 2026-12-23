using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Threading;

namespace AHTech.Web
{
    /// <summary>
    /// Đồng hồ của web: 15 giây tìm đơn chuyển khoản quá hạn một lần và hủy, kể cả khi khách đã tắt trang.
    /// Host cho web ngủ thì đồng hồ dừng, có người mở web thì chạy lại ngay.
    /// Luật hủy nằm ở PaymentService, lớp này chỉ lo gọi đúng giờ.
    /// </summary>
    public static class PaymentSweeper
    {
        private static Timer _timer;
        private static int _running; // 1 là đang quét

        public static void Start() { _timer = new Timer(Sweep, null, TimeSpan.Zero, TimeSpan.FromSeconds(15)); }

        public static void Stop() { if (_timer != null) _timer.Dispose(); }

        private static void Sweep(object state)
        {
            // Lượt trước chưa xong thì bỏ lượt này, để hai lượt không chồng nhau
            if (Interlocked.Exchange(ref _running, 1) == 1) return;
            try
            {
                List<int> ids;
                using (var services = new AppServices()) ids = services.Payments.GetOverdueIds();
                foreach (var id in ids) Expire(id);
            }
            // Lỗi thoát ra khỏi Timer sẽ làm sập cả web, nên phải bắt hết
            catch (Exception ex) { Trace.TraceError(ex.ToString()); }
            finally { Interlocked.Exchange(ref _running, 0); }
        }

        /// <summary>Mỗi đơn một AppServices riêng, nên một đơn lỗi không làm hỏng các đơn sau.</summary>
        private static void Expire(int id)
        {
            try
            {
                using (var services = new AppServices()) services.Payments.ExpireIfOverdue(id);
            }
            catch (Exception ex) { Trace.TraceError("Chưa hủy được đơn " + id + ": " + ex); }
        }
    }
}
