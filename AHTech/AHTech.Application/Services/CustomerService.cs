using System.Collections.Generic;
using System.Linq;
using AHTech.Domain;

namespace AHTech.Application
{
    public class CustomerService
    {
        private readonly ICustomerQueries _queries;
        public CustomerService(ICustomerQueries queries) { _queries = queries; }

        public List<CustomerRowDto> GetList(bool sortByMoney)
        {
            var rows = _queries.GetList();
            return (sortByMoney
                ? rows.OrderByDescending(r => r.TotalSpent)
                : rows.OrderByDescending(r => r.OrderCount)).ThenBy(r => r.FullName).ToList();
        }

        public CustomerDetailDto GetDetail(int id)
        {
            var c = _queries.GetDetail(id);
            if (c == null) throw new NotFoundException("Không tìm thấy khách hàng.");
            return c;
        }
    }
}
