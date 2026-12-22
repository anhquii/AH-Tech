using System;
using System.Security.Cryptography;
using AHTech.Application;

namespace AHTech.Infrastructure
{
    /// <summary>Băm mật khẩu bằng PBKDF2. Trong CSDL không bao giờ có mật khẩu gốc.</summary>
    public class PasswordHasher : IPasswordHasher
    {
        private const int Iterations = 100000;

        public string Hash(string password)
        {
            var salt = new byte[16];
            using (var rng = RandomNumberGenerator.Create()) rng.GetBytes(salt);
            return Iterations + "." + Convert.ToBase64String(salt) + "." +
                   Convert.ToBase64String(Derive(password, salt, Iterations));
        }

        public bool Verify(string password, string hash)
        {
            var parts = hash.Split('.');
            var expected = Convert.FromBase64String(parts[2]);
            var actual = Derive(password, Convert.FromBase64String(parts[1]), int.Parse(parts[0]));

            // So sánh hết chuỗi để thời gian chạy không lộ thông tin
            var diff = 0;
            for (var i = 0; i < expected.Length; i++) diff |= expected[i] ^ actual[i];
            return diff == 0;
        }

        private static byte[] Derive(string password, byte[] salt, int iterations)
        {
            using (var kdf = new Rfc2898DeriveBytes(password, salt, iterations, HashAlgorithmName.SHA256))
                return kdf.GetBytes(32);
        }
    }
}
