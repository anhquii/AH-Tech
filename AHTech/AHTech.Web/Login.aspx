<%@ Page Title="Đăng nhập" Language="C#" AutoEventWireup="true" CodeBehind="Login.aspx.cs" Inherits="AHTech.Web.LoginPage" EnableViewState="false" %>
<!DOCTYPE html>
<html lang="vi">
<head runat="server">
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>Đăng nhập | AH! Tech</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <asp:PlaceHolder runat="server">
        <link href="<%= AHTech.Web.Asset.Url("/Content/site.css") %>" rel="stylesheet" />
        <link href="<%= AHTech.Web.Asset.Url("/Content/favicon.svg") %>" rel="icon" type="image/svg+xml" />
    </asp:PlaceHolder>
</head>
<body class="auth">
    <!--#include virtual="/Content/auth-side.html" -->
    <form id="form1" runat="server" class="auth-main">
        <nav class="auth-tabs" aria-label="Chọn đăng nhập hoặc đăng ký"><a href="/Login.aspx" class="on" aria-current="page">Đăng nhập</a><% if (CanRegister) { %><a href="/Register.aspx">Đăng ký</a><% } %></nav>
        <div class="reveal"><div>
            <h1>Chào mừng trở lại</h1>
        </div></div>
        <div class="reveal"><div>
            <p class="lead">Đăng nhập để xem giỏ hàng và đơn của bạn.</p>
            <asp:Label ID="lblExpired" runat="server" CssClass="alert info" Visible="false" role="status" Text="Phiên đăng nhập đã hết. Bạn không thao tác trong 60 phút nên đã được đăng xuất. Giỏ hàng vẫn còn nguyên." />
            <asp:Label ID="lblDone" runat="server" CssClass="alert ok" Visible="false" role="status" Text="Đăng ký thành công. Hãy đăng nhập." />
            <asp:Label ID="lblError" runat="server" CssClass="alert" Visible="false" role="alert" />
        </div></div>
        <div class="reveal"><div>
            <div class="field">
                <label for="txtEmail">Email <b>*</b></label>
                <div class="glow">
                    <asp:TextBox ID="txtEmail" runat="server" ClientIDMode="Static" TextMode="Email" MaxLength="150" autocomplete="username" placeholder="ban@email.com" />
                </div>
                <asp:RequiredFieldValidator runat="server" ControlToValidate="txtEmail" CssClass="error" Display="Dynamic" ErrorMessage="Vui lòng nhập email." />
            </div>
        </div></div>
        <div class="reveal"><div>
            <div class="field">
                <label for="txtPassword">Mật khẩu <b>*</b></label>
                <div class="glow">
                    <asp:TextBox ID="txtPassword" runat="server" ClientIDMode="Static" TextMode="Password" MaxLength="150" autocomplete="current-password" placeholder="Ít nhất 8 ký tự" />
                    <button type="button" class="eye" aria-label="Hiện mật khẩu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"></path><circle cx="12" cy="12" r="3"></circle></svg></button>
                </div>
                <asp:RequiredFieldValidator runat="server" ControlToValidate="txtPassword" CssClass="error" Display="Dynamic" ErrorMessage="Vui lòng nhập mật khẩu." />
            </div>
        </div></div>
        <div class="reveal"><div>
            <div class="cta"><asp:Button ID="btnLogin" runat="server" CssClass="btn primary wide" Text="Đăng nhập →" OnClick="btnLogin_Click" /></div>
        </div></div>
    </form>
    <script src="/Content/auth.js"></script>
</body>
</html>
