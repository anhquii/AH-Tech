<%@ Page Title="Chi tiết khách hàng" Language="C#" MasterPageFile="~/Admin/Admin.Master" AutoEventWireup="true" CodeBehind="CustomerDetail.aspx.cs" Inherits="AHTech.Web.Admin.CustomerDetailPage" EnableViewState="false" %>
<asp:Content ContentPlaceHolderID="MainContent" runat="server">
    <a href="Customers.aspx" class="back"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>Danh sách khách hàng</a>
    <div class="who">
        <span class="avatar"><%: Initials %></span>
        <div>
            <h1><%: Customer.FullName %></h1>
            <p class="muted">Khách hàng · <%: Customer.Email %></p>
        </div>
    </div>
    <div class="cards">
        <div class="stat"><span>Đơn đã giao</span><strong><%: Customer.OrderCount %></strong><small>trên tổng <%: Customer.Orders.Count %> đơn</small></div>
        <div class="stat"><span>Tổng tiền đã chi</span><strong><%: Customer.TotalSpent.ToString("#,##0") %>₫</strong><small>chỉ tính đơn đã giao</small></div>
        <div class="stat"><span>Đang xử lý</span><strong><%: OpenCount %></strong><small>đơn chưa giao xong</small></div>
    </div>
    <div class="two">
        <section class="panel">
            <h2>Thông tin</h2>
            <dl class="lines">
                <dt>Email</dt><dd><%: Customer.Email %></dd>
                <dt>Số điện thoại</dt><dd><%: Customer.Phone %></dd>
                <dt>Nhận hàng</dt><dd><%: Customer.Receiver.Address == "" ? "Chưa có" : Customer.Receiver.Name + " · " + Customer.Receiver.Phone %><br /><%: Customer.Receiver.Address %></dd>
            </dl>
        </section>
        <section class="panel">
            <div class="row"><h2>Đã mua</h2><span class="note">Chỉ tính đơn đã giao</span></div>
            <asp:Repeater ID="rptGroups" runat="server"><ItemTemplate><div class="bought"><span><%#: Eval("Category") %></span><span class="track"><i style="width: <%# Share((int)Eval("Quantity")) %>%"></i></span><b><%#: Eval("Quantity") %> chiếc</b></div></ItemTemplate></asp:Repeater>
            <hr />
            <asp:Repeater ID="rptBought" runat="server"><ItemTemplate><div class="row"><span><%#: Eval("ProductName") %></span><b><%#: Eval("Quantity") %> chiếc</b></div></ItemTemplate></asp:Repeater>
        </section>
    </div>
    <div class="table-wrap">
        <div class="row table-title"><h2>Lịch sử đơn hàng</h2><span class="note"><%: Customer.Orders.Count %> đơn, mới nhất ở trên</span></div>
        <table class="table">
            <thead><tr><th>Mã đơn</th><th>Ngày đặt</th><th>Trạng thái</th><th class="num">Tổng tiền</th></tr></thead>
            <tbody>
                <asp:Repeater ID="rptOrders" runat="server">
                    <ItemTemplate><tr><td class="code"><b><%#: Eval("Code") %></b></td><td><%#: Eval("CreatedAt", "{0:dd/MM/yyyy HH:mm}") %></td><td><span class="tag s<%#: Eval("Status") %>"><%#: StatusName((int)Eval("Status")) %></span></td><td class="num"><%#: Eval("Total", "{0:#,##0}") %>₫</td></tr></ItemTemplate>
                </asp:Repeater>
            </tbody>
        </table>
    </div>
</asp:Content>
