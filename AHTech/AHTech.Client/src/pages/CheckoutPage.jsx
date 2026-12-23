import { useEffect, useRef, useState } from 'react';
import { PAYMENT, PAY_MINUTES, get, money, openPayment, post, queryParam, useLoad } from '../lib';
import { Icon, LoadState, useToast } from '../components/ui';

// Icon và câu giải thích của từng cách trả, cùng thứ tự với PAYMENT
const PAYMENT_NOTE = [
  { icon: 'cash', text: 'Trả tiền mặt lúc nhận máy' },
  { icon: 'bank', text: 'Đặt xong hiện ngay mã QR để quét bằng app ngân hàng' },
];

export default function CheckoutPage() {
  const buyNowId = Number(queryParam('id'));
  const buyNowQuantity = Number(queryParam('quantity'));
  const { data, error, reload } = useLoad(
    () => get('Orders', 'checkout', { id: buyNowId, quantity: buyNowQuantity }), []);

  const [receiver, setReceiver] = useState(null);
  const [payment, setPayment] = useState(0);
  const [busy, setBusy] = useState(false);
  // Mã riêng của lần đặt này. Bấm hai lần vẫn cùng mã nên server chỉ tạo một đơn.
  const requestId = useRef(crypto.randomUUID());
  const toast = useToast();

  // Lần đầu có dữ liệu thì tự điền thông tin nhận hàng đã lưu
  useEffect(() => {
    if (data) setReceiver((old) => old ?? data.receiver);
  }, [data]);

  const setField = (name) => (e) => setReceiver({ ...receiver, [name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const order = await post('Orders', 'place', {
        requestId: requestId.current,
        buyNowProductId: buyNowId,
        buyNowQuantity,
        receiver,
        paymentMethod: payment,
        expectedTotal: data.total,
      });
      // Chuyển khoản thì mở thẳng mã QR. Cổng thanh toán lỗi thì đơn vẫn còn, khách trả lại ở trang đơn.
      if (payment === 1 && await openPayment(order.id).catch(() => false)) return;
      location.href = '/Orders.aspx?id=' + order.id;
    } catch (err) {
      toast.fail(err);
      setBusy(false);
      reload();
    }
  };

  if (!data || !receiver || error) {
    return (
      <div className="wrap block">
        <LoadState data={data} error={error} />
        {error && <p className="center"><a href="/Cart.aspx" className="btn ghost small">Về giỏ hàng</a></p>}
      </div>
    );
  }

  return (
    <div className="wrap block">
      <a href="/Cart.aspx" className="back"><Icon name="back" />Về giỏ hàng</a>
      <div className="head"><h1>Đặt hàng</h1></div>
      <form className="checkout" onSubmit={submit}>
        <div>
          <section className="panel form">
            <div className="row"><h2>Thông tin nhận hàng</h2><span className="note">{data.receiver.address ? 'Đã điền sẵn từ lần đặt trước' : 'Đã điền sẵn từ tài khoản'}</span></div>
            <div className="two">
              <div className="field">
                <label htmlFor="name">Họ tên <b>*</b></label>
                <input id="name" required maxLength={100} autoComplete="name" value={receiver.name} onChange={setField('name')} />
              </div>
              <div className="field">
                <label htmlFor="phone">Số điện thoại <b>*</b></label>
                <input id="phone" required pattern="0[0-9]{9}" title="10 số, bắt đầu bằng 0" inputMode="numeric" autoComplete="tel" aria-describedby="phone-hint" value={receiver.phone} onChange={setField('phone')} />
                <span className="hint" id="phone-hint">10 số, bắt đầu bằng 0</span>
              </div>
            </div>
            <div className="field">
              <label htmlFor="address">Địa chỉ chi tiết <b>*</b></label>
              <textarea id="address" required maxLength={300} rows="3" aria-describedby="address-hint" value={receiver.address} onChange={setField('address')} />
              <span className="hint" id="address-hint">Tối đa 300 ký tự</span>
            </div>
          </section>
          <section className="panel">
            <h2>Thanh toán</h2>
            {PAYMENT.map((name, i) => (
              <label key={name} className="choice">
                <input type="radio" name="payment" checked={payment === i} onChange={() => setPayment(i)} />
                <i><Icon name={PAYMENT_NOTE[i].icon} /></i>
                <span><b>{name}</b><small>{PAYMENT_NOTE[i].text}</small></span>
              </label>
            ))}
            {payment === 1 && <p className="alert info"><Icon name="info" /><span><b>Trả trong {PAY_MINUTES} phút, quá giờ đơn tự hủy.</b> Tiền là thật, hàng và giao hàng là giả lập. Muốn thử, hãy mua món "Phím thử thanh toán" giá 10.000₫.</span></p>}
          </section>
        </div>
        <aside className="panel sum">
          <h2>Đơn hàng</h2>
          {data.lines.map((l) => (
            <div key={l.product.id} className="mini">
              <div className="counted"><img src={l.product.image} alt="" /><em aria-hidden="true">{l.quantity}</em></div>
              <span>{l.product.name}<span className="sr-only">, số lượng {l.quantity}</span></span>
              <b className="num">{money(l.amount)}</b>
            </div>
          ))}
          <div className="row first"><span>Tạm tính</span><span className="num">{money(data.total)}</span></div>
          <div className="row"><span>Vận chuyển</span><span className="good">Miễn phí</span></div>
          <div className="row total"><b>Tổng cộng</b><span className="price big">{money(data.total)}</span></div>
          <button type="submit" className={busy ? 'btn primary wide busy' : 'btn primary wide'} disabled={busy}>{busy ? 'Đang đặt...' : payment === 1 ? 'Đặt hàng và trả tiền' : 'Xác nhận đặt hàng'}</button>
          <p className="note">Bấm hai lần vẫn chỉ tạo một đơn. Đơn mới ở trạng thái Chờ xác nhận, kho chỉ trừ khi cửa hàng xác nhận.</p>
        </aside>
      </form>
      {toast.view}
    </div>
  );
}
