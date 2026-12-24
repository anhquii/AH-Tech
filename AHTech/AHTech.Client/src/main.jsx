import { createRoot } from 'react-dom/client';
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminOrdersPage from './pages/AdminOrdersPage';
import AdminProductsPage from './pages/AdminProductsPage';
import AdminInventoryPage from './pages/AdminInventoryPage';
import AssistantPage from './pages/AssistantPage';
import CartBadge from './components/CartBadge';
import ChatWidget from './components/ChatWidget';
import SearchBox from './components/SearchBox';

// Trang .aspx đặt <div data-react="home">, ở đây chọn component tương ứng để vẽ vào đó
const components = {
  home: HomePage,
  shop: ShopPage,
  product: ProductPage,
  cart: CartPage,
  checkout: CheckoutPage,
  orders: OrdersPage,
  'cart-badge': CartBadge,
  chat: ChatWidget,
  search: SearchBox,
  assistant: AssistantPage,
  'admin-dashboard': AdminDashboardPage,
  'admin-orders': AdminOrdersPage,
  'admin-products': AdminProductsPage,
  'admin-inventory': AdminInventoryPage,
};

document.querySelectorAll('[data-react]').forEach((element) => {
  const Component = components[element.dataset.react];
  if (Component) createRoot(element).render(<Component {...element.dataset} />);
});
