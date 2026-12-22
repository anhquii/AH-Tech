using System.Linq;
using AHTech.Application;
using AHTech.Domain;
using System;
using System.IO;

namespace AHTech.Web.Api
{
    public class AdminProductsHandler : ApiHandler
    {
        protected override UserRole? RequiredRole { get { return UserRole.Admin; } }

        private static readonly string[] AllowedImages = { ".jpg", ".jpeg", ".png", ".webp" };

        protected override object Handle(string action)
        {
            switch (action)
            {
                case "list": return Services.Products.GetAll();
                case "detail": return Services.Products.GetDetail(QueryInt("id"));
                case "save": return new { Id = Services.Products.Save(Body<SaveProductRequest>()) };
                case "active":
                    var r = Body<ActionRequest>();
                    Services.Products.SetActive(r.Id, r.Active);
                    return new { Ok = true };
                case "upload": return new { Url = Upload() };
                default: throw UnknownAction();
            }
        }

        private string Upload()
        {
            RequirePost();
            // Trang web lạ không tự thêm được dòng này vào yêu cầu
            if (Http.Request.Headers["X-Requested-With"] != "AHTech") throw new ApiException(403, "Yêu cầu không hợp lệ.");
            if (Http.Request.Files.Count != 1) throw new ApiException(400, "Hãy chọn một ảnh.");

            var file = Http.Request.Files[0];
            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!AllowedImages.Contains(extension)) throw new ApiException(400, "Chỉ nhận ảnh JPG, PNG hoặc WEBP.");
            if (file.ContentLength == 0 || file.ContentLength > 3 * 1024 * 1024)
                throw new ApiException(400, "Ảnh tối đa 3 MB.");
            if (!LooksLikeImage(file.InputStream)) throw new ApiException(400, "File này không phải ảnh.");

            var folder = Http.Server.MapPath("~/Uploads");
            Directory.CreateDirectory(folder);
            // Tự đặt tên mới, không dùng tên người dùng gửi lên
            var name = Guid.NewGuid().ToString("N") + extension;
            file.SaveAs(Path.Combine(folder, name));
            return "/Uploads/" + name;
        }

        private static bool LooksLikeImage(Stream stream)
        {
            var b = new byte[12];
            var read = stream.Read(b, 0, b.Length);
            stream.Position = 0;
            if (read < 12) return false;
            var jpg = b[0] == 0xFF && b[1] == 0xD8;
            var png = b[0] == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G';
            var webp = b[0] == 'R' && b[1] == 'I' && b[8] == 'W' && b[9] == 'E';
            return jpg || png || webp;
        }
    }
}
