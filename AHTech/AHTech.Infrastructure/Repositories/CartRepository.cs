using System.Collections.Generic;
using System.Linq;
using AHTech.Application;
using AHTech.Infrastructure.Data;

namespace AHTech.Infrastructure
{
    public class CartRepository : ICartRepository
    {
        private readonly AHTechDataContext _db;
        public CartRepository(AHTechDataContext db) { _db = db; }

        public List<CartRow> GetAll(int userId)
        {
            return _db.CartItems.Where(c => c.UserId == userId).OrderBy(c => c.ProductId)
                .Select(c => new CartRow
                {
                    ProductId = c.ProductId, Quantity = c.Quantity, IsSelected = c.IsSelected
                }).ToList();
        }

        public void Save(int userId, CartRow row)
        {
            var item = _db.CartItems.SingleOrDefault(c => c.UserId == userId && c.ProductId == row.ProductId);
            if (item == null)
            {
                item = new CartItem { UserId = userId, ProductId = row.ProductId };
                _db.CartItems.InsertOnSubmit(item);
            }
            item.Quantity = row.Quantity;
            item.IsSelected = row.IsSelected;
            _db.SubmitChanges();
        }

        public void Remove(int userId, List<int> productIds)
        {
            _db.CartItems.DeleteAllOnSubmit(
                _db.CartItems.Where(c => c.UserId == userId && productIds.Contains(c.ProductId)));
            _db.SubmitChanges();
        }

        public int Count(int userId) { return _db.CartItems.Count(c => c.UserId == userId); }
    }
}
