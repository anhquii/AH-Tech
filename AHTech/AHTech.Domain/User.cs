using System.Text.RegularExpressions;

namespace AHTech.Domain
{
    public class User
    {
        public int Id { get; private set; }
        public string FullName { get; private set; }
        public string Email { get; private set; }
        public string Phone { get; private set; }
        public string PasswordHash { get; private set; }
        public UserRole Role { get; private set; }

        public User(int id, string fullName, string email, string phone, string passwordHash, UserRole role)
        {
            Id = id; FullName = fullName; Email = email; Phone = phone; PasswordHash = passwordHash; Role = role;
        }

        public static User CreateCustomer(string fullName, string email, string phone, string passwordHash)
        {
            email = Guard.Text(email, "Email", 150).ToLowerInvariant();
            if (!Regex.IsMatch(email, @"^[^@\s]+@[^@\s]+\.[^@\s]+$"))
                throw new DomainException("Email không đúng định dạng.");
            return new User(0, Guard.Text(fullName, "Họ tên", 100), email, Guard.Phone(phone),
                passwordHash, UserRole.Customer);
        }
    }
}
