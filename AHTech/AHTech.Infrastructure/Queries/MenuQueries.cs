using System.Collections.Generic;
using System.Linq;
using AHTech.Application;
using AHTech.Infrastructure.Data;

namespace AHTech.Infrastructure
{
    public class MenuQueries : IMenuQueries
    {
        private readonly AHTechDataContext _db;
        public MenuQueries(AHTechDataContext db) { _db = db; }

        public List<MenuDto> GetVisible(MenuPosition position, int roleId)
        {
            // Nối với bảng quyền: chỉ giữ mục mà vai trò này được phép thấy
            return (from m in _db.Menus
                    join p in _db.MenuPermissions on m.Id equals p.MenuId
                    where m.Position == (int)position && !m.IsHidden && p.RoleId == roleId && p.IsAllowed
                    select m)
                .Select(m => new MenuDto
                {
                    Id = m.Id, ParentId = m.ParentId, Label = m.Label, Url = m.Url, OrderKey = m.OrderKey
                }).ToList();
        }

        public List<RoleDto> GetRoles()
        {
            return _db.Roles.OrderBy(r => r.OrderKey)
                .Select(r => new RoleDto { Id = r.Id, Name = r.Name }).ToList();
        }

        public List<PermissionRowDto> GetRows()
        {
            var roles = _db.Roles.OrderBy(r => r.OrderKey).Select(r => r.Id).ToList();
            var cells = _db.MenuPermissions.Select(p => new PermissionCellDto
            {
                MenuId = p.MenuId, RoleId = p.RoleId, IsAllowed = p.IsAllowed, IsFixed = p.IsFixed, Note = p.Note
            }).ToList();
            return _db.Menus.Where(m => !m.IsHidden).ToList().Select(m => new PermissionRowDto
            {
                MenuId = m.Id, ParentId = m.ParentId, Position = (MenuPosition)m.Position,
                Label = m.Label, Url = m.Url, OrderKey = m.OrderKey,
                Cells = roles.Select(r => cells.FirstOrDefault(c => c.MenuId == m.Id && c.RoleId == r))
                    .Where(c => c != null).ToList()
            }).ToList();
        }
    }
}
