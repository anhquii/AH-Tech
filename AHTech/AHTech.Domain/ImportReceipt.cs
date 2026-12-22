using System;
using System.Collections.Generic;
using System.Linq;

namespace AHTech.Domain
{
    public class ReceiptItem
    {
        public int ProductId { get; private set; }
        public string ProductName { get; private set; }
        public string Sku { get; private set; }
        public int Quantity { get; private set; }

        public ReceiptItem(int productId, string productName, string sku, int quantity)
        {
            ProductId = productId; ProductName = productName; Sku = sku;
            Quantity = Guard.Quantity(quantity);
        }
    }

    /// <summary>Phiếu nhập hàng. Lưu rồi thì không sửa, chỉ có thể xác nhận hoặc hoàn tác.</summary>
    public class ImportReceipt
    {
        public int Id { get; private set; }
        public DateTime ImportDate { get; private set; }
        public ReceiptStatus Status { get; private set; }
        public int CreatedById { get; private set; }
        public List<ReceiptItem> Items { get; private set; }

        public ImportReceipt(int id, DateTime importDate, ReceiptStatus status, int createdById, List<ReceiptItem> items)
        {
            Id = id; ImportDate = importDate; Status = status; CreatedById = createdById; Items = items;
        }

        public static ImportReceipt Create(DateTime importDate, int adminId, List<ReceiptItem> items)
        {
            if (items == null || items.Count == 0) throw new DomainException("Phiếu cần ít nhất một sản phẩm.");
            if (items.GroupBy(i => i.ProductId).Any(g => g.Count() > 1))
                throw new DomainException("Một sản phẩm chỉ được có một dòng trong phiếu.");
            if (importDate.Year < 2000 || importDate.Date > Clock.Now.Date)
                throw new DomainException("Ngày nhập không hợp lệ hoặc nằm ở tương lai.");
            return new ImportReceipt(0, importDate, ReceiptStatus.Pending, adminId, items);
        }

        public void Confirm()
        {
            MustBePending();
            Status = ReceiptStatus.Confirmed;
        }

        public void Undo()
        {
            MustBePending();
            Status = ReceiptStatus.Undone;
        }

        private void MustBePending()
        {
            if (Status != ReceiptStatus.Pending)
                throw new DomainException("Phiếu này đã được xác nhận hoặc hoàn tác.");
        }
    }
}
