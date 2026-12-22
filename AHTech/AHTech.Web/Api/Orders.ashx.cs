using System.Linq;
using AHTech.Application;
using AHTech.Domain;

namespace AHTech.Web.Api
{
    public class OrdersHandler : ApiHandler
    {
        protected override UserRole? RequiredRole { get { return UserRole.Customer; } }

        protected override object Handle(string action)
        {
            var orders = Services.Orders;
            var userId = CurrentUser.Id;
            switch (action)
            {
                case "checkout": return orders.PrepareCheckout(userId, QueryInt("id"), QueryInt("quantity"));
                case "list": return orders.GetMine(userId);
                case "detail": return orders.GetMineDetail(userId, QueryInt("id"));
                case "place": return new { Id = orders.Place(userId, Body<PlaceOrderRequest>()) };
            }

            var r = Body<ActionRequest>();
            switch (action)
            {
                case "cancel": Services.Payments.CancelOrder(userId, r.Id); break;
                default: throw UnknownAction();
            }
            return orders.GetMineDetail(userId, r.Id);
        }
    }
}
