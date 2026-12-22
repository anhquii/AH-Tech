<%@ Page Title="Phân quyền" Language="C#" MasterPageFile="~/Admin/Admin.Master" AutoEventWireup="true" CodeBehind="Permissions.aspx.cs" Inherits="AHTech.Web.Admin.PermissionsPage" MaintainScrollPositionOnPostBack="true" %>
<asp:Content ContentPlaceHolderID="MainContent" runat="server">
    <%-- Mỗi ô là một CheckBox có AutoPostBack: bấm là gửi về máy chủ và lưu ngay. ViewState phải bật. --%>
    <form id="form1" runat="server">
        <div class="head"><div><h1>Phân quyền</h1><p>Bấm vào ô là lưu ngay. Dấu — là ô không áp dụng, rê chuột vào để xem lý do.</p></div></div>
        <div class="table-wrap">
            <table class="table perm">
                <thead>
                    <tr>
                        <th>Menu</th>
                        <asp:Repeater ID="rptRoles" runat="server">
                            <ItemTemplate><th class="c"><%# Server.HtmlEncode((string)Eval("Name")) %></th></ItemTemplate>
                        </asp:Repeater>
                    </tr>
                </thead>
                <tbody>
                    <asp:Repeater ID="rptGroups" runat="server">
                        <ItemTemplate>
                            <tr class="g"><td colspan="<%# ColSpan %>"><%# GroupTitle((AHTech.Application.MenuPosition)Eval("Position")) %></td></tr>
                            <asp:Repeater ID="rptRows" runat="server" DataSource='<%# Eval("Rows") %>'>
                                <ItemTemplate>
                                    <tr>
                                        <td class='<%# (int)Eval("Depth") > 0 ? "kid" : "" %>'><%# Server.HtmlEncode((string)Eval("Label")) %></td>
                                        <asp:Repeater ID="rptCells" runat="server" DataSource='<%# Eval("Cells") %>' OnItemDataBound="rptCells_ItemDataBound">
                                            <ItemTemplate>
                                                <td class="c">
                                                    <asp:PlaceHolder runat="server" Visible='<%# !(bool)Eval("IsFixed") %>'>
                                                        <asp:CheckBox ID="chkCell" runat="server" AutoPostBack="true" OnCheckedChanged="Cell_Changed"
                                                            Checked='<%# (bool)Eval("IsAllowed") %>'
                                                            CssClass='<%# (bool)Eval("ParentOff") ? "fd" : "" %>'
                                                            ToolTip='<%# (bool)Eval("ParentOff") ? "Đang ẩn theo mục cha" : "" %>' />
                                                        <asp:HiddenField ID="hfMenu" runat="server" Value='<%# Eval("MenuId") %>' />
                                                        <asp:HiddenField ID="hfRole" runat="server" Value='<%# Eval("RoleId") %>' />
                                                    </asp:PlaceHolder>
                                                    <asp:PlaceHolder runat="server" Visible='<%# (bool)Eval("IsFixed") && (bool)Eval("IsAllowed") %>'>
                                                        <span title="<%# Server.HtmlEncode((string)Eval("Note")) %>"><input type="checkbox" checked disabled /></span>
                                                    </asp:PlaceHolder>
                                                    <asp:PlaceHolder runat="server" Visible='<%# (bool)Eval("IsFixed") && !(bool)Eval("IsAllowed") %>'>
                                                        <span class="na" title="<%# Server.HtmlEncode((string)Eval("Note")) %>">—</span>
                                                    </asp:PlaceHolder>
                                                </td>
                                            </ItemTemplate>
                                        </asp:Repeater>
                                    </tr>
                                </ItemTemplate>
                            </asp:Repeater>
                        </ItemTemplate>
                    </asp:Repeater>
                </tbody>
            </table>
        </div>
        <asp:Literal ID="litToast" runat="server" EnableViewState="false" />
    </form>
</asp:Content>
