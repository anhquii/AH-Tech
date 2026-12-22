import { useState } from 'react';
import { get, money, notifyCart, post, useLoad } from '../lib';
import { Empty, Icon, LoadState, Quantity, useToast } from '../components/ui';

export default function CartPage() {
  const { data: cart, setData: setCart, error, reload } = useLoad(() => get('Cart', 'get'), []);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  // Server trả về giỏ mới, React vẽ lại đúng chỗ thay đổi, trang không tải lại
  const change = async (action, body) => {
    setBusy(true);
    try {
      const next = await post('Cart', action, body);
      setCart(next);
      notifyCart(next);
    } catch (e) {
      toast.fail(e);
      reload();
    }
    setBusy(false);
  };

  const selected = cart?.lines.filter((l) => l.isSelected).reduce((t, l) => t + l.quantity, 0);

  return (
    <div className="wrap block">
      <div className="head"><h1>Giỏ hàng</h1></div>
      <LoadState data={cart} error={error} reload={reload} />
      {cart?.lines.length === 0 && (
        <Empty icon="bag" title="Giỏ hàng đang trống" text="Thêm điện thoại, laptop hay bàn phím vào giỏ để đặt một lần.">
          <a href="/Shop.aspx" className="btn small">Xem sản phẩm</a>
        </Empty>
      )}
      {cart?.lines.length > 0 && (
        <div className="cart">
          <div className="panel">
            <div className="cart-head">
              <span>{cart.lines.length} dòng trong giỏ</span>
              {cart.lines.some((l) => l.problem) && <small>Dòng có nhãn đỏ không chọn được để đặt</small>}
            </div>
            {cart.lines.map((line) => (
              <div key={line.product.id} className={line.product.available <= 0 ? 'cart-line sold-out' : 'cart-line'}>
                <input
                  type="checkbox" aria-label={'Chọn ' + line.product.name}
                  checked={line.isSelected} disabled={busy || Boolean(line.problem)}
                  onChange={(e) => change('select', { id: line.product.id, selected: e.target.checked })}
                />
                <img src={line.product.image} alt="" />
                <div className="grow">
                  <a href={`/Product.aspx?id=${line.product.id}`}><b>{line.product.name}</b></a>
                  <p className="num">{money(line.product.price)}</p>
                  {line.problem && <span className="badge inline"><Icon name="info" />{line.problem}</span>}
                </div>
                <Quantity
                  value={line.quantity} max={Math.max(line.quantity, line.product.available)} disabled={busy}
                  onChange={(quantity) => change('quantity', { id: line.product.id, quantity })}
                />
                <span className="price">{money(line.amount)}</span>
                <button type="button" className="round plain" aria-label={'Xóa ' + line.product.name + ' khỏi giỏ'} title="Xóa khỏi giỏ" disabled={busy} onClick={() => change('remove', { id: line.product.id })}><Icon name="trash" /></button>
              </div>
            ))}
          </div>
          <aside className="panel sum">
            <h2>Đang chọn</h2>
            <div className="row"><span>{selected} sản phẩm</span><span className="num">{money(cart.selectedTotal)}</span></div>
            <div className="row"><span>Vận chuyển</span><span className="good">Miễn phí</span></div>
            <div className="row total"><span>Tổng cộng</span><span className="price big">{money(cart.selectedTotal)}</span></div>
            <button type="button" className="btn primary wide" disabled={busy || cart.selectedTotal === 0} onClick={() => { location.href = '/Checkout.aspx'; }}>
              Đặt hàng
            </button>
            {cart.selectedTotal === 0 && <p className="note">Chọn ít nhất một sản phẩm để đặt.</p>}
            <a href="/Shop.aspx" className="more">Tiếp tục mua sắm</a>
          </aside>
        </div>
      )}
      {toast.view}
    </div>
  );
}
