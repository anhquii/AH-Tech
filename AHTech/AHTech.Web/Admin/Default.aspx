<%@ Page Title="Tổng quan" Language="C#" MasterPageFile="~/Admin/Admin.Master" AutoEventWireup="true" CodeBehind="Default.aspx.cs" Inherits="AHTech.Web.Admin.DefaultPage" EnableViewState="false" %>
<asp:Content ContentPlaceHolderID="MainContent" runat="server">
    <div data-react="admin-dashboard" data-name="<%: AHTech.Web.CurrentUser.Get().FullName %>"><p class="loading">Đang tải...</p></div>
</asp:Content>
