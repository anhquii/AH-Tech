using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using AHTech.Domain;

namespace AHTech.Application
{
    public class InventoryService
    {
        private readonly IReceiptRepository _receipts;
        private readonly IProductRepository _products;
        private readonly IInventoryQueries _queries;
        private readonly IUnitOfWork _uow;

        public InventoryService(IReceiptRepository receipts, IProductRepository products,
            IInventoryQueries queries, IUnitOfWork uow)
        {
            _receipts = receipts; _products = products; _queries = queries; _uow = uow;
        }

        public StockDashboardDto GetDashboard()
        {
            var rows = _queries.GetStock(null);
            return new StockDashboardDto
            {
                TotalProducts = rows.Count,
                InactiveProducts = _queries.CountInactive(),
                Sold = rows.Sum(r => r.Sold),
                Processing = rows.Sum(r => r.Processing),
                Shipping = rows.Sum(r => r.Shipping),
                Remaining = rows.Sum(r => r.Remaining)
            };
        }

        // 0 là mọi danh mục
        public List<StockRowDto> GetStock(int categoryId) { return _queries.GetStock(categoryId > 0 ? categoryId : (int?)null); }
        public List<ReceiptDto> GetReceipts() { return _queries.GetReceipts(); }

        public int CreateReceipt(int adminId, CreateReceiptRequest request)
        {
            DateTime date;
            if (!DateTime.TryParseExact(request.ImportDate, "yyyy-MM-dd", CultureInfo.InvariantCulture,
                DateTimeStyles.None, out date))
                throw new DomainException("Ngày nhập không hợp lệ.");

            var items = (request.Items ?? new List<ReceiptLineRequest>()).Select(i =>
            {
                var p = _products.Find(i.ProductId);
                if (p == null) throw new NotFoundException("Không tìm thấy sản phẩm.");
                return new ReceiptItem(p.Id, p.Name, p.Sku, i.Quantity);
            }).ToList();

            return _receipts.Add(ImportReceipt.Create(date, adminId, items));
        }

        /// <summary>Xác nhận phiếu rồi mới cộng kho, trong cùng một giao dịch.</summary>
        public void Confirm(int receiptId)
        {
            _uow.RunExclusive(() =>
            {
                var receipt = FindReceipt(receiptId);
                receipt.Confirm();
                foreach (var item in receipt.Items)
                {
                    var product = _products.Find(item.ProductId);
                    product.AddStock(item.Quantity);
                    _products.UpdateStock(product);
                }
                _receipts.UpdateStatus(receipt);
            });
        }

        public void Undo(int receiptId)
        {
            _uow.RunExclusive(() =>
            {
                var receipt = FindReceipt(receiptId);
                receipt.Undo();
                _receipts.UpdateStatus(receipt);
            });
        }

        private ImportReceipt FindReceipt(int id)
        {
            var r = _receipts.Find(id);
            if (r == null) throw new NotFoundException("Không tìm thấy phiếu nhập.");
            return r;
        }
    }
}
