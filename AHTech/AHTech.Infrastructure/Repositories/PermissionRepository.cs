using System.Linq;
using AHTech.Application;
using AHTech.Infrastructure.Data;

namespace AHTech.Infrastructure
{
    public class PermissionRepository : IPermissionRepository
    {
        private readonly AHTechDataContext _db;
        public PermissionRepository(AHTechDataContext db) { _db = db; }

        public PermissionCellDto Find(int menuId, int roleId)
        {
            var p = _db.MenuPermissions.SingleOrDefault(x => x.MenuId == menuId && x.RoleId == roleId);
            if (p == null) return null;
            return new PermissionCellDto
            {
                MenuId = p.MenuId, RoleId = p.RoleId, IsAllowed = p.IsAllowed, IsFixed = p.IsFixed, Note = p.Note
            };
        }

        public void SetAllowed(int menuId, int roleId, bool allowed)
        {
            var row = _db.MenuPermissions.Single(x => x.MenuId == menuId && x.RoleId == roleId);
            row.IsAllowed = allowed;
            _db.SubmitChanges();
        }
    }
}
