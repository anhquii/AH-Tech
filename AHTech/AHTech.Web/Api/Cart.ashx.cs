using System.Linq;
using AHTech.Application;
using AHTech.Domain;

namespace AHTech.Web.Api
{
    public class CartHandler : ApiHandler
    {
        protected override UserRole? RequiredRole { get { return UserRole.Customer; } }

        protected override object Handle(string action)
        {
            var cart = Services.Cart;
            var userId = CurrentUser.Id;
            if (action == "get") return cart.Get(userId);

            var r = Body<ActionRequest>();
            switch (action)
            {
                case "add": cart.Add(userId, r.Id, r.Quantity); break;
                case "quantity": cart.ChangeQuantity(userId, r.Id, r.Quantity); break;
                case "select": cart.Select(userId, r.Id, r.Selected); break;
                case "remove": cart.Remove(userId, r.Id); break;
                default: throw UnknownAction();
            }
            // Trả về giỏ mới để React cập nhật màn hình
            return cart.Get(userId);
        }
    }
}
