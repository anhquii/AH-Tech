using System;
using System.Linq;
using AHTech.Application;
using AHTech.Domain;
using AHTech.Infrastructure.Data;
using Db = AHTech.Infrastructure.Data;
using User = AHTech.Domain.User;

namespace AHTech.Infrastructure
{
    public class UserRepository : IUserRepository
    {
        private readonly AHTechDataContext _db;
        public UserRepository(AHTechDataContext db) { _db = db; }

        public User FindByEmail(string email)
        {
            var u = _db.Users.SingleOrDefault(x => x.Email == email);
            return u == null ? null
                : new User(u.Id, u.FullName, u.Email, u.Phone, u.PasswordHash, (UserRole)u.Role);
        }

        public bool EmailExists(string email) { return _db.Users.Any(u => u.Email == email); }
        public bool PhoneExists(string phone) { return _db.Users.Any(u => u.Phone == phone); }

        public int Add(User user)
        {
            var row = new Db.User
            {
                FullName = user.FullName, Email = user.Email, Phone = user.Phone,
                PasswordHash = user.PasswordHash, Role = (int)user.Role, CreatedAt = Clock.Now
            };
            _db.Users.InsertOnSubmit(row);
            _db.SubmitChanges();
            return row.Id;
        }

        /// <summary>Thông tin của lần đặt trước. Chưa đặt lần nào thì lấy họ tên và số điện thoại lúc đăng ký.</summary>
        public ReceiverDto GetReceiver(int userId)
        {
            return _db.Users.Where(u => u.Id == userId).Select(u => new ReceiverDto
            {
                Name = u.ReceiverName ?? u.FullName, Phone = u.ReceiverPhone ?? u.Phone, Address = u.ReceiverAddress ?? ""
            }).Single();
        }

        public void SaveReceiver(int userId, ReceiverInfo receiver)
        {
            var row = _db.Users.Single(u => u.Id == userId);
            row.ReceiverName = receiver.Name;
            row.ReceiverPhone = receiver.Phone;
            row.ReceiverAddress = receiver.Address;
            _db.SubmitChanges();
        }
    }
}
