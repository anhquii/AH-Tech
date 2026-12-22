using System.Collections.Generic;
using System.Linq;
using AHTech.Domain;

namespace AHTech.Application
{
    public class MenuService
    {
        private const int Root = 0;

        /// <summary>Mã vai trò của khách chưa đăng nhập (0 và 1 trùng Users.Role).</summary>
        public const int GuestRoleId = 2;

        private readonly IMenuQueries _queries;
        private readonly IPermissionRepository _permissions;
        private readonly IUnitOfWork _unitOfWork;

        public MenuService(IMenuQueries queries, IPermissionRepository permissions, IUnitOfWork unitOfWork)
        {
            _queries = queries;
            _permissions = permissions;
            _unitOfWork = unitOfWork;
        }

        /// <summary>Lấy menu dạng cây: mục gốc chứa các mục con.</summary>
        public List<MenuDto> GetTree(MenuPosition position, int roleId)
        {
            var all = _queries.GetVisible(position, roleId); // Chỉ hỏi CSDL một lần
            return GetChildren(all, Root);
        }

        /// <summary>Dựng ma trận phân quyền: nhóm Shop, Account, Admin; trong nhóm xếp theo cây.</summary>
        public PermissionMatrixDto GetMatrix()
        {
            var rows = _queries.GetRows();
            var groups = new List<PermissionGroupDto>();
            foreach (var position in new[] { MenuPosition.Shop, MenuPosition.Account, MenuPosition.Admin })
            {
                var inGroup = rows.Where(r => r.Position == position).ToList();
                var ordered = new List<PermissionRowDto>();
                foreach (var parent in inGroup.Where(r => r.ParentId == Root).OrderBy(r => r.OrderKey))
                {
                    ordered.Add(parent);
                    foreach (var kid in inGroup.Where(r => r.ParentId == parent.MenuId).OrderBy(r => r.OrderKey))
                    {
                        kid.Depth = 1;
                        // Mục cha tắt ở cột nào thì mục con ẩn theo ở cột đó
                        foreach (var cell in kid.Cells)
                        {
                            cell.ParentOff = parent.Cells.Any(c => c.RoleId == cell.RoleId && !c.IsAllowed);
                        }
                        ordered.Add(kid);
                    }
                }
                groups.Add(new PermissionGroupDto { Position = position, Rows = ordered });
            }
            return new PermissionMatrixDto { Roles = _queries.GetRoles(), Groups = groups };
        }

        /// <summary>Đổi một ô quyền. Ô cố định hoặc không có thì từ chối, kể cả khi dữ liệu gửi lên bị sửa tay.</summary>
        public void SetPermission(int menuId, int roleId, bool allowed)
        {
            _unitOfWork.RunExclusive(() =>
            {
                var cell = _permissions.Find(menuId, roleId);
                if (cell == null || cell.IsFixed) throw new DomainException("Ô này không đổi được.");
                _permissions.SetAllowed(menuId, roleId, allowed);
            });
        }

        /// <summary>Địa chỉ này có bị tắt cho vai trò không? Xét cả mục cha. Ô cố định không bao giờ chặn.</summary>
        public bool IsBlocked(string url, int roleId)
        {
            var rows = _queries.GetRows();
            // Mọi mục khớp địa chỉ đều xét, mỗi mục xét luôn các mục cha
            foreach (var match in rows.Where(r => UrlMatches(r.Url, url)))
            {
                var row = match;
                while (row != null)
                {
                    var cell = row.Cells.FirstOrDefault(c => c.RoleId == roleId);
                    if (cell != null && !cell.IsAllowed && !cell.IsFixed) return true;
                    var parentId = row.ParentId;
                    row = parentId == Root ? null : rows.FirstOrDefault(r => r.MenuId == parentId);
                }
            }
            return false;
        }

        // Khớp khi cùng đường dẫn (không phân biệt hoa thường) và địa chỉ yêu cầu có đủ mọi tham số của mục menu.
        // Thừa tham số hay đổi thứ tự không sao. Mục menu không có tham số thì khớp mọi tham số.
        private static bool UrlMatches(string menuUrl, string requestUrl)
        {
            if (string.IsNullOrEmpty(menuUrl) || string.IsNullOrEmpty(requestUrl)) return false;
            string menuPath, menuQuery, requestPath, requestQuery;
            SplitUrl(menuUrl, out menuPath, out menuQuery);
            SplitUrl(requestUrl, out requestPath, out requestQuery);
            if (!string.Equals(menuPath, requestPath, System.StringComparison.OrdinalIgnoreCase)) return false;
            var have = ParseQuery(requestQuery);
            return ParseQuery(menuQuery).All(p => have.Any(h =>
                string.Equals(h.Key, p.Key, System.StringComparison.OrdinalIgnoreCase) && h.Value == p.Value));
        }

        private static void SplitUrl(string url, out string path, out string query)
        {
            var mark = url.IndexOf('?');
            path = mark < 0 ? url : url.Substring(0, mark);
            query = mark < 0 ? "" : url.Substring(mark + 1);
        }

        private static List<KeyValuePair<string, string>> ParseQuery(string query)
        {
            var pairs = new List<KeyValuePair<string, string>>();
            foreach (var part in query.Split(new[] { '&' }, System.StringSplitOptions.RemoveEmptyEntries))
            {
                var eq = part.IndexOf('=');
                var name = eq < 0 ? part : part.Substring(0, eq);
                var value = eq < 0 ? "" : part.Substring(eq + 1);
                pairs.Add(new KeyValuePair<string, string>(
                    System.Uri.UnescapeDataString(name), System.Uri.UnescapeDataString(value.Replace('+', ' '))));
            }
            return pairs;
        }

        // Tìm các mục nhận parentId làm cha. Mỗi mục lại tự tìm con của nó (đệ quy).
        // Hết con thì danh sách rỗng và dừng.
        private static List<MenuDto> GetChildren(List<MenuDto> all, int parentId)
        {
            var items = all.Where(m => m.ParentId == parentId).OrderBy(m => m.OrderKey).ToList();
            foreach (var item in items) item.Children = GetChildren(all, item.Id);
            return items;
        }
    }
}
