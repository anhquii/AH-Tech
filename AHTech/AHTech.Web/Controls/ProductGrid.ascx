<%@ Control Language="C#" AutoEventWireup="true" CodeBehind="ProductGrid.ascx.cs" Inherits="AHTech.Web.ProductGrid" EnableViewState="false" %>
<%-- Lưới thẻ sản phẩm do server in sẵn. Class phải giống ProductCard.jsx vì React vẽ đè lên. Icon để trống, chỉ giữ chỗ. --%>
<div class="grid">
    <% foreach (var p in Products) { var soldOut = p.Available <= 0; %>
    <article class="card<%= soldOut ? " sold-out" : "" %>">
        <a href="/Product.aspx?id=<%: p.Id %>" class="thumb"><img src="<%: p.Image %>" alt="<%: p.Name %>" loading="lazy" /><% if (soldOut) { %><span class="badge">Hết hàng</span><% } %></a>
        <span class="brand"><%: p.Brand %></span>
        <h3><a href="/Product.aspx?id=<%: p.Id %>"><%: p.Name %></a></h3>
        <div class="row">
            <span class="price"><%: AHTech.Web.Seo.Money(p.Price) %></span>
            <span class="stock<%= soldOut ? " out" : "" %>"><%= soldOut ? "Hết hàng" : "Còn hàng" %></span>
        </div>
        <button type="button" class="btn small"<%= soldOut ? " disabled" : "" %>><% if (soldOut) { %>Hết hàng<% } else { %><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"></svg>Thêm vào giỏ<% } %></button>
    </article>
    <% } %>
</div>
