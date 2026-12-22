<%@ Page Title="Khách hàng" Language="C#" MasterPageFile="~/Admin/Admin.Master" AutoEventWireup="true" CodeBehind="Customers.aspx.cs" Inherits="AHTech.Web.Admin.CustomersPage" %>
<asp:Content ContentPlaceHolderID="MainContent" runat="server">
    <%-- Trang này cố ý làm theo kiểu Web Forms cũ: GridView, PostBack, ViewState --%>
    <form id="form1" runat="server">
        <div class="head">
            <div>
                <h1>Khách hàng</h1>
                <p>Chỉ tính các đơn đã giao.</p>
            </div>
            <label>Sắp xếp giảm dần
                <asp:DropDownList ID="ddlSort" runat="server" AutoPostBack="true" OnSelectedIndexChanged="ddlSort_Changed">
                    <asp:ListItem Value="orders" Text="Số đơn hàng" />
                    <asp:ListItem Value="money" Text="Tổng tiền đã chi" />
                </asp:DropDownList>
            </label>
        </div>
        <div class="table-wrap">
            <asp:GridView ID="gvCustomers" runat="server" CssClass="table" AutoGenerateColumns="false" GridLines="None" EmptyDataText="Chưa có khách hàng.">
                <Columns>
                    <asp:HyperLinkField HeaderText="Khách hàng" DataTextField="FullName" DataNavigateUrlFields="Id" DataNavigateUrlFormatString="CustomerDetail.aspx?id={0}" />
                    <asp:BoundField HeaderText="Số điện thoại" DataField="Phone" />
                    <asp:BoundField HeaderText="Đơn hàng" DataField="OrderCount" ItemStyle-CssClass="num" HeaderStyle-CssClass="num" />
                    <asp:BoundField HeaderText="Tổng tiền đã chi" DataField="TotalSpent" DataFormatString="{0:#,##0}₫" ItemStyle-CssClass="num" HeaderStyle-CssClass="num" />
                </Columns>
            </asp:GridView>
        </div>
    </form>
</asp:Content>
