<%@ Page Title="Chi tiết sản phẩm" Language="C#" MasterPageFile="~/Site.Master" AutoEventWireup="true" CodeBehind="Product.aspx.cs" Inherits="AHTech.Web.ProductPage" EnableViewState="false" %>
<asp:Content ContentPlaceHolderID="MainContent" runat="server">
    <%-- Server in sẵn nội dung để Google đọc được mà không cần chạy JavaScript.
         React đọc khối JSON bên dưới rồi vẽ đè lên, nên khung và class phải giống ProductPage.jsx. Icon để trống, chỉ giữ chỗ. --%>
    <script type="application/json" id="page-data"><%= AHTech.Web.Json.Write(new { Product }) %></script>
    <div data-react="product">
        <div class="wrap block">
            <nav class="crumb" aria-label="Vị trí trang">
                <a href="/Shop.aspx?category=<%: Product.CategoryId %>" class="back"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"></svg><%: Product.Category %></a>
                <span aria-hidden="true">/</span><%: Product.Name %>
            </nav>
            <div class="detail">
                <div>
                    <div class="big-image"><img src="<%: Product.Image %>" alt="<%: Product.Name %>" /></div>
                    <% if (Product.Images.Count > 1) { %>
                    <div class="thumbs"><% foreach (var url in Product.Images) { %><button type="button"><img src="<%: url %>" alt="" /></button><% } %></div>
                    <% } %>
                </div>
                <div>
                    <span class="brand"><%: Product.Category %> · <%: Product.Brand %></span>
                    <h1><%: Product.Name %></h1>
                    <p class="lead"><%: Product.Description %></p>
                    <p class="price-line">
                        <span class="price"><%: AHTech.Web.Seo.Money(Product.Price) %></span>
                        <span class="stock<%= SoldOut ? " out" : "" %>"><%: SoldOut ? "Hết hàng" : "Còn hàng, có thể đặt " + Product.Available + " chiếc" %></span>
                    </p>
                    <div class="buy">
                        <div class="qty"><button type="button" aria-label="Giảm"></button><span>1</span><button type="button" aria-label="Tăng"></button></div>
                        <button type="button" class="btn ghost"<%= SoldOut ? " disabled" : "" %>><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"></svg>Thêm vào giỏ</button>
                        <button type="button" class="btn primary"<%= SoldOut ? " disabled" : "" %>>Mua ngay</button>
                    </div>
                    <ul class="perks">
                        <li><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"></svg>Miễn phí vận chuyển</li>
                        <li><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"></svg>Thanh toán khi nhận hàng hoặc chuyển khoản bằng mã QR</li>
                        <li><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"></svg>Chỉ hủy được khi đơn còn Chờ xác nhận và chưa trả tiền</li>
                    </ul>
                    <h2>Thông số kỹ thuật</h2>
                    <table class="specs">
                        <tbody>
                            <% foreach (var s in Product.Specs) { %><tr><th scope="row"><%: s.Name %></th><td><%: s.Value %></td></tr><% } %>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</asp:Content>
