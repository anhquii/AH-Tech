using System;
using System.Text.RegularExpressions;

namespace AHTech.Domain
{
    /// <summary>Lỗi do vi phạm luật bán hàng. Nội dung lỗi được hiện cho người dùng.</summary>
    public class DomainException : Exception
    {
        public DomainException(string message) : base(message) { }
    }

    public class NotFoundException : DomainException
    {
        public NotFoundException(string message) : base(message) { }
    }

    /// <summary>Các hàm kiểm tra dữ liệu dùng chung.</summary>
    public static class Guard
    {
        public static string Text(string value, string field, int maxLength)
        {
            value = (value ?? "").Trim();
            if (value.Length == 0) throw new DomainException(field + " không được để trống.");
            if (value.Length > maxLength) throw new DomainException(field + " tối đa " + maxLength + " ký tự.");
            return value;
        }

        public static string Phone(string value)
        {
            value = (value ?? "").Trim();
            if (!Regex.IsMatch(value, "^0[0-9]{9}$"))
                throw new DomainException("Số điện thoại phải có 10 số và bắt đầu bằng 0.");
            return value;
        }

        public static int Quantity(int value)
        {
            if (value < 1 || value > 9999) throw new DomainException("Số lượng phải từ 1 đến 9999.");
            return value;
        }
    }
}
