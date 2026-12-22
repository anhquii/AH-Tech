<%@ Page Title="Không đủ quyền" Language="C#" MasterPageFile="~/Site.Master" AutoEventWireup="true" CodeBehind="Forbidden.aspx.cs" Inherits="AHTech.Web.ForbiddenPage" %>
<asp:Content ContentPlaceHolderID="MainContent" runat="server">
    <section class="wrap oops">
        <span class="oops-icon" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2.5"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></svg></span>
        <span class="kicker">KHÔNG ĐỦ QUYỀN</span>
        <h1>Bạn chưa được cấp quyền vào trang này</h1>
        <p><%= IsGuest ? "Trang này không mở được khi chưa đăng nhập." : "Trang này không mở được với tài khoản hiện tại." %></p>
        <div class="oops-actions">
            <a class="btn" href="/Default.aspx">Về trang chủ</a>
            <% if (IsGuest) { %><a class="btn ghost" href="/Login.aspx">Đăng nhập</a><% } %>
        </div>
    </section>
</asp:Content>
