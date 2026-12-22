<%@ Page Title="Không tìm thấy trang" Language="C#" MasterPageFile="~/Site.Master" AutoEventWireup="true" CodeBehind="NotFound.aspx.cs" Inherits="AHTech.Web.NotFoundPage" %>
<asp:Content ContentPlaceHolderID="MainContent" runat="server">
    <section class="wrap oops">
        <span class="oops-code" aria-hidden="true">404</span>
        <span class="kicker">LỖI 404</span>
        <h1>Không tìm thấy trang này</h1>
        <p>Đường dẫn có thể bị gõ sai, hoặc sản phẩm đã ngừng bán. Thử một trong các lối dưới đây.</p>
        <div class="oops-actions">
            <a class="btn" href="/Default.aspx">Về trang chủ</a>
            <a class="btn ghost" href="/Shop.aspx">Xem cửa hàng</a>
        </div>
        <div class="chips">
            <a href="/Shop.aspx?category=1">Điện thoại</a>
            <a href="/Shop.aspx?category=2">Laptop</a>
            <a href="/Shop.aspx?category=3">Bàn phím</a>
            <a href="/Orders.aspx">Đơn hàng của tôi</a>
        </div>
    </section>
</asp:Content>
