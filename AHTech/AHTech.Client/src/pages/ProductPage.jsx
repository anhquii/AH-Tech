import { useState } from 'react';
import { get, goToLogin, money, queryParam, useLoad, userKind } from '../lib';
import { Icon, LoadState, Modal, Quantity, useToast } from '../components/ui';
import useAddToCart from '../components/useAddToCart';

export default function ProductPage() {
  const { data: p, error, reload } = useLoad(() => get('Catalog', 'detail', { id: queryParam('id') }), []);
  const [image, setImage] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const toast = useToast();
  const addToCart = useAddToCart(toast);

  if (!p) return <div className="wrap block"><LoadState data={p} error={error} reload={reload} /></div>;

  const soldOut = p.available <= 0;
  const buyNow = () => {
    if (userKind() === 'guest') return goToLogin();
    if (userKind() === 'admin') return toast.fail(new Error('Tài khoản Admin không mua hàng.'));
    location.href = `/Checkout.aspx?id=${p.id}&quantity=${quantity}`;
  };

  return (
    <div className="wrap block">
      <nav className="crumb" aria-label="Vị trí trang">
        <a href={`/Shop.aspx?category=${p.categoryId}`} className="back"><Icon name="back" />{p.category}</a>
        <span aria-hidden="true">/</span>{p.name}
      </nav>
      <div className="detail">
        <div>
          <div className="big-image">
            <img src={p.images[image]} alt={p.name} />
            <button type="button" onClick={() => setZoom(true)}>
              <Icon name="expand" />{p.images.length > 1 ? `${image + 1} / ${p.images.length} · ` : ''}Xem ảnh lớn
            </button>
          </div>
          {p.images.length > 1 && (
            <div className="thumbs">
              {p.images.map((url, i) => (
                <button type="button" key={url} className={i === image ? 'on' : ''} onClick={() => setImage(i)} aria-label={`Ảnh ${i + 1}`}>
                  <img src={url} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <span className="brand">{p.category} · {p.brand}</span>
          <h1>{p.name}</h1>
          <p className="lead">{p.description}</p>
          <p className="price-line">
            <span className="price">{money(p.price)}</span>
            <span className={soldOut ? 'stock out' : 'stock'}>{soldOut ? 'Hết hàng' : `Còn hàng, có thể đặt ${p.available} chiếc`}</span>
          </p>
          <div className="buy">
            <Quantity value={quantity} max={p.available} disabled={soldOut} onChange={setQuantity} />
            <button type="button" className="btn ghost" disabled={soldOut} onClick={() => addToCart(p, quantity)}><Icon name="bag" />Thêm vào giỏ</button>
            <button type="button" className="btn primary" disabled={soldOut} onClick={buyNow}>Mua ngay</button>
          </div>
          <ul className="perks">
            <li><Icon name="truck" />Miễn phí vận chuyển</li>
            <li><Icon name="cash" />Thanh toán khi nhận hàng hoặc chuyển khoản bằng mã QR</li>
            <li><Icon name="shield" />Chỉ hủy được khi đơn còn Chờ xác nhận và chưa trả tiền</li>
          </ul>
          <h2>Thông số kỹ thuật</h2>
          <table className="specs">
            <tbody>
              {p.specs.map((s) => <tr key={s.name}><th scope="row">{s.name}</th><td>{s.value}</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>
      {zoom && (
        <Modal wide title={p.name} onClose={() => setZoom(false)}>
          <img className="zoomed" src={p.images[image]} alt={p.name} />
        </Modal>
      )}
      {toast.view}
    </div>
  );
}
