using System.Linq;
using System.Web.SessionState;
using AHTech.Application;
using AHTech.Domain;

namespace AHTech.Web.Api
{
    /// <summary>IReadOnlySessionState: chỉ đọc Session, nên lúc chờ payOS Admin vẫn bấm được việc khác.</summary>
    public class AdminOrdersHandler : ApiHandler, IReadOnlySessionState
    {
        protected override UserRole? RequiredRole { get { return UserRole.Admin; } }

        protected override object Handle(string action)
        {
            switch (action)
            {
                case "list":
                    var status = Http.Request.QueryString["status"];
                    return Services.Orders.GetAll(string.IsNullOrEmpty(status) ? (int?)null : QueryInt("status"));
                case "detail": return Services.Orders.GetDetail(QueryInt("id"));
                case "money": return Services.Payments.CheckMoney(Body<ActionRequest>().Id);
                case "next":
                    var r = Body<ActionRequest>();
                    if ((OrderStatus)r.Status == OrderStatus.Pending) Services.Payments.CheckForAdmin(r.Id);
                    Services.Orders.MoveNext(CurrentUser.Id, r.Id, (OrderStatus)r.Status);
                    return Services.Orders.GetDetail(r.Id);
                default: throw UnknownAction();
            }
        }
    }
}
