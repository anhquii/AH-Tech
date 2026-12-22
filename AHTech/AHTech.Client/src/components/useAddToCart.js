import { goToLogin, notifyCart, post, userKind } from '../lib';

/** Hook dùng chung cho mọi nút "Thêm vào giỏ". */
export default function useAddToCart(toast) {
  return async (product, quantity = 1) => {
    if (userKind() === 'guest') return goToLogin();
    if (userKind() === 'admin') return toast.fail(new Error('Tài khoản Admin không mua hàng.'));
    try {
      notifyCart(await post('Cart', 'add', { id: product.id, quantity }));
      toast.ok('Đã thêm vào giỏ: ' + product.name);
    } catch (e) {
      toast.fail(e);
    }
  };
}
