using AHTech.Domain;

namespace AHTech.Application
{
    public class AuthService
    {
        private readonly IUserRepository _users;
        private readonly IPasswordHasher _hasher;

        public AuthService(IUserRepository users, IPasswordHasher hasher)
        {
            _users = users;
            _hasher = hasher;
        }

        public User Login(string email, string password)
        {
            email = (email ?? "").Trim().ToLowerInvariant();
            var user = _users.FindByEmail(email);
            // SQL Server coi chữ thường và chữ rộng (ａ) là một. Phải khớp từng ký tự, để không đổi kiểu chữ mà lách số lần thử
            if (user == null || user.Email != email || !_hasher.Verify(password ?? "", user.PasswordHash))
                throw new DomainException("Email hoặc mật khẩu không đúng.");
            return user;
        }

        public void Register(string fullName, string email, string phone, string password, string confirm)
        {
            if ((password ?? "").Length < 8) throw new DomainException("Mật khẩu cần ít nhất 8 ký tự.");
            if (password != confirm) throw new DomainException("Hai mật khẩu không giống nhau.");

            var user = User.CreateCustomer(fullName, email, phone, _hasher.Hash(password));
            if (_users.EmailExists(user.Email)) throw new DomainException("Email đã được sử dụng.");
            if (_users.PhoneExists(user.Phone)) throw new DomainException("Số điện thoại đã được sử dụng.");
            _users.Add(user);
        }
    }
}
