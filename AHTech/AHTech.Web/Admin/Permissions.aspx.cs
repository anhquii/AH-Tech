using System;
using System.Linq;
using System.Web;
using System.Web.UI.WebControls;
using AHTech.Application;
using AHTech.Domain;

namespace AHTech.Web.Admin
{
    public partial class PermissionsPage : AdminPage
    {
        // Số cột của bảng: cột tên menu cộng mỗi vai trò một cột
        protected int ColSpan { get; private set; }

        // Bảng vừa lấy từ CSDL, dùng để đặt tên cho các ô
        private PermissionMatrixDto _matrix;

        // Khi gửi về, các Repeater tự dựng lại từ ViewState trước khi sự kiện chạy,
        // để CheckBox so được giá trị mới với giá trị cũ. Gắn dữ liệu ở PreRender
        // để bảng luôn lấy mới từ CSDL, kể cả khi bấm hai lần nhanh.
        protected void Page_PreRender(object sender, EventArgs e)
        {
            BindMatrix();
        }

        protected string GroupTitle(MenuPosition position)
        {
            if (position == MenuPosition.Shop) return "Menu cửa hàng";
            if (position == MenuPosition.Account) return "Menu tài khoản";
            return "Menu quản trị";
        }

        // Ô sửa được mới có CheckBox. Gắn data-cell lên thẻ input để dễ tìm ô.
        protected void rptCells_ItemDataBound(object sender, RepeaterItemEventArgs e)
        {
            var cell = e.Item.DataItem as PermissionCellDto;
            if (cell == null || cell.IsFixed) return;
            var chk = (CheckBox)e.Item.FindControl("chkCell");
            chk.InputAttributes["data-cell"] = cell.MenuId + "-" + cell.RoleId;
            // Tên cho trình đọc màn hình: "Menu – Vai trò"
            var row = ((RepeaterItem)e.Item.NamingContainer.NamingContainer).DataItem as PermissionRowDto;
            var role = _matrix.Roles.FirstOrDefault(r => r.Id == cell.RoleId);
            if (row != null && role != null) chk.InputAttributes["aria-label"] = row.Label + " – " + role.Name;
        }

        protected void Cell_Changed(object sender, EventArgs e)
        {
            var chk = (CheckBox)sender;
            var item = (RepeaterItem)chk.NamingContainer;
            var menuId = int.Parse(((HiddenField)item.FindControl("hfMenu")).Value);
            var roleId = int.Parse(((HiddenField)item.FindControl("hfRole")).Value);
            try
            {
                PermissionMatrixDto matrix;
                using (var services = new AppServices())
                {
                    services.Menus.SetPermission(menuId, roleId, chk.Checked);
                    matrix = services.Menus.GetMatrix();
                }
                var role = matrix.Roles.First(r => r.Id == roleId).Name;
                var menu = matrix.Groups.SelectMany(g => g.Rows).First(r => r.MenuId == menuId).Label;
                var text = chk.Checked
                    ? "Đã lưu. " + role + " thấy lại “" + menu + "”."
                    : "Đã lưu. " + role + " không còn thấy “" + menu + "”.";
                litToast.Text = "<div class=\"toast auto\" role=\"status\">" + HttpUtility.HtmlEncode(text) + "</div>";
            }
            catch (DomainException ex)
            {
                litToast.Text = "<div class=\"toast bad auto\" role=\"status\">" + HttpUtility.HtmlEncode(ex.Message) + "</div>";
            }
        }

        private void BindMatrix()
        {
            using (var services = new AppServices())
            {
                _matrix = services.Menus.GetMatrix();
            }
            ColSpan = _matrix.Roles.Count + 1;
            rptRoles.DataSource = _matrix.Roles;
            rptRoles.DataBind();
            rptGroups.DataSource = _matrix.Groups;
            rptGroups.DataBind();
        }
    }
}
