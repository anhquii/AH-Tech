<%@ Page Title="Sản phẩm" Language="C#" MasterPageFile="~/Site.Master" AutoEventWireup="true" CodeBehind="Shop.aspx.cs" Inherits="AHTech.Web.ShopPage" EnableViewState="false" %>
<%@ Register Src="~/Controls/ProductGrid.ascx" TagPrefix="ah" TagName="ProductGrid" %>
<asp:Content ContentPlaceHolderID="MainContent" runat="server">
    <%-- Server in sẵn danh sách để Google đọc được. React đọc khối JSON rồi vẽ đè lên, khung phải giống ShopPage.jsx --%>
    <script type="application/json" id="page-data"><%= AHTech.Web.Json.Write(new { Products, Options = new { Brands, Categories } }) %></script>
    <div data-react="shop">
        <div class="wrap block">
            <div class="head">
                <div>
                    <h1><%: Heading %></h1>
                    <p>Máy chính hãng, giá và số lượng lấy từ kho của cửa hàng.</p>
                </div>
                <p class="num"><b><%: Products.Count %></b> sản phẩm</p>
            </div>
            <div class="shop">
                <%-- Bộ lọc chỉ chạy được bằng JavaScript nên để khung trống giữ chỗ --%>
                <aside class="panel filter" style="min-height: 1000px" aria-hidden="true"></aside>
                <div><ah:ProductGrid ID="grid" runat="server" /></div>
            </div>
        </div>
    </div>
</asp:Content>
