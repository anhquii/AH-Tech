<%@ Page Title="Trang chủ" Language="C#" MasterPageFile="~/Site.Master" AutoEventWireup="true" CodeBehind="Default.aspx.cs" Inherits="AHTech.Web.DefaultPage" EnableViewState="false" %>
<%@ Register Src="~/Controls/ProductGrid.ascx" TagPrefix="ah" TagName="ProductGrid" %>
<asp:Content ContentPlaceHolderID="MainContent" runat="server">
    <%-- Server in sẵn nội dung để Google đọc được. React đọc khối JSON rồi vẽ đè lên, khung phải giống HomePage.jsx.
         Hành lang thẻ và dải sản phẩm cong chỉ có khi JavaScript chạy, ở đây thay bằng lưới thẻ thường. --%>
    <script type="application/json" id="page-data"><%= AHTech.Web.Json.Write(new { Featured, Star }) %></script>
    <div data-react="home">
        <section class="hall">
            <div class="hall-shade"></div>
            <div class="hall-text">
                <h1>AH Tech<br /><em>Công nghệ dành cho bạn</em></h1>
                <div>
                    <a href="/Shop.aspx" class="btn primary">Xem cửa hàng</a>
                    <button type="button" class="btn glass">Hỏi trợ lý</button>
                </div>
            </div>
        </section>
        <section class="featured">
            <h2>Sản phẩm nổi bật.</h2>
            <a href="/Shop.aspx">Xem tất cả sản phẩm</a>
            <div class="wrap"><ah:ProductGrid ID="grid" runat="server" /></div>
        </section>
        <% if (Star != null) { %>
        <section class="spot">
            <div class="wrap">
                <div>
                    <p class="over"><%: Star.Category %></p>
                    <h2><%: Star.Name %></h2>
                    <p class="lead"><%: Star.Description %></p>
                    <p class="cost"><%: AHTech.Web.Seo.Money(Star.Price) %></p>
                    <div class="spot-specs">
                        <% foreach (var s in Star.Specs.GetRange(0, Math.Min(3, Star.Specs.Count))) { %><div><small><%: s.Name %></small><b><%: s.Value %></b></div><% } %>
                    </div>
                    <a href="/Product.aspx?id=<%: Star.Id %>">Xem chi tiết <%: Star.Name %></a>
                </div>
                <img class="spot-img" src="<%: Star.Image %>" alt="<%: Star.Name %>" loading="lazy" />
            </div>
        </section>
        <% } %>
    </div>
</asp:Content>
