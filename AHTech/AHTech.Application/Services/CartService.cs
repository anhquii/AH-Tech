using System.Collections.Generic;
using System.Linq;
using AHTech.Domain;

namespace AHTech.Application
{
    public class CartService
    {
        private readonly ICartRepository _cart;
        private readonly ICatalogQueries _catalog;

        public CartService(ICartRepository cart, ICatalogQueries catalog)
        {
            _cart = cart;
            _catalog = catalog;
        }

        public CartDto Get(int userId)
        {
            var lines = BuildLines(_cart.GetAll(userId));
            return new CartDto { Lines = lines, SelectedTotal = lines.Where(l => l.IsSelected).Sum(l => l.Amount) };
        }

        public int Count(int userId) { return _cart.Count(userId); }

        public void Add(int userId, int productId, int quantity)
        {
            Guard.Quantity(quantity);
            var row = _cart.GetAll(userId).FirstOrDefault(r => r.ProductId == productId);
            var newQuantity = quantity + (row == null ? 0 : row.Quantity);
            CheckCanBuy(productId, newQuantity);
            _cart.Save(userId, new CartRow { ProductId = productId, Quantity = newQuantity, IsSelected = true });
        }

        public void ChangeQuantity(int userId, int productId, int quantity)
        {
            var row = FindRow(userId, productId);
            Guard.Quantity(quantity);
            // Luôn cho giảm số lượng, kể cả khi kho vừa thay đổi
            if (quantity > row.Quantity) CheckCanBuy(productId, quantity);
            row.Quantity = quantity;
            _cart.Save(userId, row);
        }

        public void Select(int userId, int productId, bool selected)
        {
            var row = FindRow(userId, productId);
            if (selected) CheckCanBuy(productId, row.Quantity);
            row.IsSelected = selected;
            _cart.Save(userId, row);
        }

        public void Remove(int userId, int productId)
        {
            _cart.Remove(userId, new List<int> { productId });
        }

        /// <summary>Ghép dòng giỏ với giá và tồn kho mới nhất.</summary>
        public List<CartLineDto> BuildLines(List<CartRow> rows)
        {
            var products = _catalog.GetByIds(rows.Select(r => r.ProductId).ToList()).ToDictionary(p => p.Id);
            return rows.Where(r => products.ContainsKey(r.ProductId)).Select(r =>
            {
                var p = products[r.ProductId];
                var problem = FindProblem(p, r.Quantity);
                return new CartLineDto
                {
                    Product = p,
                    Quantity = r.Quantity,
                    Problem = problem,
                    IsSelected = r.IsSelected && problem == null,
                    Amount = p.Price * r.Quantity
                };
            }).ToList();
        }

        private void CheckCanBuy(int productId, int quantity)
        {
            var p = _catalog.GetByIds(new List<int> { productId }).FirstOrDefault();
            if (p == null) throw new NotFoundException("Không tìm thấy sản phẩm.");
            var problem = FindProblem(p, quantity);
            if (problem != null) throw new DomainException("\"" + p.Name + "\": " + problem);
        }

        private static string FindProblem(ProductCardDto p, int quantity)
        {
            if (!p.IsActive) return "Ngừng bán";
            if (p.Available <= 0) return "Hết hàng";
            if (quantity > p.Available) return "Chỉ còn " + p.Available + " chiếc";
            return null;
        }

        private CartRow FindRow(int userId, int productId)
        {
            var row = _cart.GetAll(userId).FirstOrDefault(r => r.ProductId == productId);
            if (row == null) throw new NotFoundException("Sản phẩm không có trong giỏ.");
            return row;
        }
    }
}
