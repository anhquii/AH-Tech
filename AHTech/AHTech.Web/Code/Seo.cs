using System.Configuration;
using System.Globalization;
using System.Text.RegularExpressions;

namespace AHTech.Web
{
    /// <summary>
    /// Phần giới thiệu một trang cho Google và khung xem trước link. Site.Master in ra thành thẻ trong head.
    /// Trang không khai Path thì Google không đưa lên (noindex).
    /// </summary>
    public class Seo
    {
        private const int MaxText = 120;
        private static readonly CultureInfo Vi = CultureInfo.GetCultureInfo("vi-VN");

        public string Title { get; set; }
        public string Description { get; set; }
        public string Image { get; set; }
        /// <summary>Địa chỉ chính của trang, không kèm tên miền và không có tham số thừa.</summary>
        public string Path { get; set; }

        /// <summary>Địa chỉ đầy đủ. Tên miền nằm ở khóa SiteUrl trong Web.config.</summary>
        public static string Absolute(string path)
        {
            return Regex.IsMatch(path, "^https?://") ? path : ConfigurationManager.AppSettings["SiteUrl"] + path;
        }

        /// <summary>Câu mô tả ngắn, luôn nói rõ đây là bài tập để người lạ không tưởng là cửa hàng thật.</summary>
        public static string Describe(string text)
        {
            text = Regex.Replace(text ?? "", @"\s+", " ").Trim();
            if (text.Length > MaxText)
            {
                var space = text.LastIndexOf(' ', MaxText - 1);
                text = text.Substring(0, space > 0 ? space : MaxText - 1) + "…";
            }
            return text + " Bài tập lớn, hàng giả lập.";
        }

        public static string Money(decimal value) { return value.ToString("N0", Vi) + "₫"; }
    }
}
