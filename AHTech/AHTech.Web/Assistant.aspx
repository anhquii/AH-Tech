<%@ Page Title="Trợ lý" Language="C#" AutoEventWireup="true" CodeBehind="Assistant.aspx.cs" Inherits="AHTech.Web.AssistantPage" EnableViewState="false" %>
<!DOCTYPE html>
<html lang="vi">
<head runat="server">
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>Trợ lý | AH! Tech</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <asp:PlaceHolder runat="server">
        <link href="<%= AHTech.Web.Asset.Url("/Content/site.css") %>" rel="stylesheet" />
        <link href="<%= AHTech.Web.Asset.Url("/Content/favicon.svg") %>" rel="icon" type="image/svg+xml" />
    </asp:PlaceHolder>
</head>
<%-- Trang trợ lý nền tối, không có thanh trên và chân trang nên không dùng MasterPage. React vẽ toàn bộ. --%>
<body class="ask" data-user="<%= UserKind %>" data-uid="<%= UserId %>">
    <template id="logo"><!--#include virtual="/Content/logo.html" --></template>
    <div data-react="assistant"></div>
    <script type="module" src="<%= AHTech.Web.Asset.Url("/Scripts/app/app.js") %>"></script>
</body>
</html>
