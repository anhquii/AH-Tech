using System;
using System.Web.SessionState;
using AHTech.Domain;

namespace AHTech.Web.Api
{
    /// <summary>
    /// Trả tiền chuyển khoản. IReadOnlySessionState: chỉ đọc Session, nên lúc chờ payOS
    /// các yêu cầu khác của cùng khách không phải xếp hàng chờ.
    /// </summary>
    public class PaymentHandler : ApiHandler, IReadOnlySessionState
    {
        protected override UserRole? RequiredRole { get { return UserRole.Customer; } }

        protected override object Handle(string action)
        {
            var id = Body<ActionRequest>().Id;
            switch (action)
            {
                case "start":
                    // Tham số tên là "order", vì payOS tự gắn thêm "id" của nó vào địa chỉ này
                    var back = Http.Request.Url.GetLeftPart(UriPartial.Authority) + "/Orders.aspx?order=" + id;
                    return Services.Payments.Start(CurrentUser.Id, id, back);
                case "check": return Services.Payments.Check(CurrentUser.Id, id);
                default: throw UnknownAction();
            }
        }
    }
}
