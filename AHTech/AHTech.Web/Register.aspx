<%@ Page Title="Đăng ký" Language="C#" AutoEventWireup="true" CodeBehind="Register.aspx.cs" Inherits="AHTech.Web.RegisterPage" EnableViewState="false" %>
<!DOCTYPE html>
<html lang="vi">
<head runat="server">
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>Đăng ký | AH! Tech</title>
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
        <nav class="auth-tabs" aria-label="Chọn đăng nhập hoặc đăng ký"><a href="/Login.aspx">Đăng nhập</a><a href="/Register.aspx" class="on" aria-current="page">Đăng ký</a></nav>
        <div class="reveal"><div>
            <h1>Tạo tài khoản</h1>
        </div></div>
        <div class="reveal"><div>
            <p class="lead">Chỉ mất một phút, để đặt hàng và theo dõi đơn.</p>
            <asp:Label ID="lblError" runat="server" CssClass="alert" Visible="false" role="alert" />
        </div></div>
        <div class="reveal"><div>
            <div class="field">
                <label for="txtName">Họ tên <b>*</b></label>
                <div class="glow">
                    <asp:TextBox ID="txtName" runat="server" ClientIDMode="Static" MaxLength="150" autocomplete="name" placeholder="Nguyễn Văn A" />
                </div>
                <asp:RequiredFieldValidator runat="server" ControlToValidate="txtName" CssClass="error" Display="Dynamic" ErrorMessage="Vui lòng nhập họ tên." />
            </div>
        </div></div>
        <div class="reveal"><div>
            <div class="two">
            <div class="field">
                <label for="txtEmail">Email <b>*</b></label>
                <div class="glow">
                    <asp:TextBox ID="txtEmail" runat="server" ClientIDMode="Static" TextMode="Email" MaxLength="150" autocomplete="email" placeholder="ban@email.com" />
                </div>
                <asp:RequiredFieldValidator runat="server" ControlToValidate="txtEmail" CssClass="error" Display="Dynamic" ErrorMessage="Vui lòng nhập email." />
            </div>
            <div class="field">
                <label for="txtPhone">Số điện thoại <b>*</b></label>
                <div class="glow">
                    <asp:TextBox ID="txtPhone" runat="server" ClientIDMode="Static" TextMode="Phone" MaxLength="150" autocomplete="tel" placeholder="0912345678" />
                </div>
                <asp:RequiredFieldValidator runat="server" ControlToValidate="txtPhone" CssClass="error" Display="Dynamic" ErrorMessage="Vui lòng nhập số điện thoại." />
                <asp:RegularExpressionValidator runat="server" ControlToValidate="txtPhone" CssClass="error" Display="Dynamic" ValidationExpression="0[0-9]{9}" ErrorMessage="Cần 10 số, bắt đầu bằng 0." />
            </div>
            </div>
        </div></div>
        <div class="reveal"><div>
            <div class="field">
                <label for="txtPassword">Mật khẩu <b>*</b></label>
                <div class="glow">
                    <asp:TextBox ID="txtPassword" runat="server" ClientIDMode="Static" TextMode="Password" MaxLength="150" autocomplete="new-password" placeholder="Ít nhất 8 ký tự" />
                    <button type="button" class="eye" aria-label="Hiện mật khẩu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"></path><circle cx="12" cy="12" r="3"></circle></svg></button>
                </div>
                <span class="hint">Ít nhất 8 ký tự.</span>
                <asp:RequiredFieldValidator runat="server" ControlToValidate="txtPassword" CssClass="error" Display="Dynamic" ErrorMessage="Vui lòng nhập mật khẩu." />
                <asp:RegularExpressionValidator runat="server" ControlToValidate="txtPassword" CssClass="error" Display="Dynamic" ValidationExpression=".{8,}" ErrorMessage="Mật khẩu cần ít nhất 8 ký tự." />
            </div>
        </div></div>
        <div class="reveal"><div>
            <div class="field">
                <label for="txtConfirm">Nhập lại mật khẩu <b>*</b></label>
                <div class="glow">
                    <asp:TextBox ID="txtConfirm" runat="server" ClientIDMode="Static" TextMode="Password" MaxLength="150" autocomplete="new-password" />
                </div>
                <asp:RequiredFieldValidator runat="server" ControlToValidate="txtConfirm" CssClass="error" Display="Dynamic" ErrorMessage="Vui lòng nhập lại mật khẩu." />
                <asp:CompareValidator runat="server" ControlToValidate="txtConfirm" CssClass="error" Display="Dynamic" ControlToCompare="txtPassword" ErrorMessage="Hai mật khẩu không giống nhau." />
            </div>
        </div></div>
        <div class="reveal"><div>
            <div class="cta"><asp:Button ID="btnRegister" runat="server" CssClass="btn primary wide" Text="Tạo tài khoản →" OnClick="btnRegister_Click" /></div>
        </div></div>
    </form>
    <script src="/Content/auth.js"></script>
</body>
</html>
