using System.Linq;
using AHTech.Application;
using AHTech.Domain;
using AHTech.Infrastructure.Data;
using Db = AHTech.Infrastructure.Data;
using ImportReceipt = AHTech.Domain.ImportReceipt;

namespace AHTech.Infrastructure
{
    public class ReceiptRepository : IReceiptRepository
    {
        private readonly AHTechDataContext _db;
        public ReceiptRepository(AHTechDataContext db) { _db = db; }

        public ImportReceipt Find(int id)
        {
            var r = _db.ImportReceipts.SingleOrDefault(x => x.Id == id);
            if (r == null) return null;
            return new ImportReceipt(r.Id, r.ImportDate, (ReceiptStatus)r.Status, r.CreatedById,
                r.ImportReceiptItems.Select(i => new ReceiptItem(i.ProductId, i.ProductName, i.Sku, i.Quantity))
                    .ToList());
        }

        public int Add(ImportReceipt receipt)
        {
            var row = new Db.ImportReceipt
            {
                ImportDate = receipt.ImportDate, Status = (int)receipt.Status, CreatedById = receipt.CreatedById
            };
            foreach (var i in receipt.Items)
                row.ImportReceiptItems.Add(new ImportReceiptItem
                {
                    ProductId = i.ProductId, ProductName = i.ProductName, Sku = i.Sku, Quantity = i.Quantity
                });
            _db.ImportReceipts.InsertOnSubmit(row);
            _db.SubmitChanges();
            return row.Id;
        }

        public void UpdateStatus(ImportReceipt receipt)
        {
            _db.ImportReceipts.Single(r => r.Id == receipt.Id).Status = (int)receipt.Status;
            _db.SubmitChanges();
        }
    }
}
