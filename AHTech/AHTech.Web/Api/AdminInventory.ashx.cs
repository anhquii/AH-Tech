using System.Linq;
using AHTech.Application;
using AHTech.Domain;

namespace AHTech.Web.Api
{
    public class AdminInventoryHandler : ApiHandler
    {
        protected override UserRole? RequiredRole { get { return UserRole.Admin; } }

        protected override object Handle(string action)
        {
            var inventory = Services.Inventory;
            switch (action)
            {
                case "dashboard": return inventory.GetDashboard();
                case "stock": return inventory.GetStock(QueryInt("category"));
                case "receipts": return inventory.GetReceipts();
                case "create":
                    return new { Id = inventory.CreateReceipt(CurrentUser.Id, Body<CreateReceiptRequest>()) };
                case "confirm": inventory.Confirm(Body<ActionRequest>().Id); return inventory.GetReceipts();
                case "undo": inventory.Undo(Body<ActionRequest>().Id); return inventory.GetReceipts();
                default: throw UnknownAction();
            }
        }
    }
}
