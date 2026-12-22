namespace AHTech.Web
{
    public partial class CheckoutPage : CustomerPage, IMenuPage
    {
        /// <summary>Thanh toán đi theo menu Giỏ hàng.</summary>
        public string MenuUrl { get { return "/Cart.aspx"; } }
    }
}
