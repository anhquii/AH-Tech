import { useMemo } from 'react';
import { get, money, useLoad } from '../lib';
import { LoadState, useToast } from '../components/ui';
import ProductReel from '../components/ProductReel';
import useAddToCart from '../components/useAddToCart';
import useSnapScroll from '../components/useSnapScroll';

// Sản phẩm giới thiệu ở trang chủ, chọn theo mã SKU. Món nào ngừng bán thì tự biến mất.
const FEATURED = ['DT-APL-01', 'LT-APL-01', 'BP-KEY-01', 'DT-SAM-01', 'LT-ASU-01', 'BP-AKK-01', 'DT-SAM-03', 'LT-APL-02'];
const STAR = 'BP-KEY-01';

// Chín thẻ của mỗi bên hành lang: ảnh cận cảnh trong Content/img/hero, tên theo SKU. Camera xen bàn phím, laptop.
const HALL = ['dt-apl-01-2', 'bp-key-01', 'dt-xia-02', 'lt-asu-01', 'dt-sam-01', 'bp-key-02', 'dt-xia-01', 'bp-akk-01', 'lt-apl-01'];
const SECONDS = 22; // một thẻ đi hết hành lang trong 22 giây, bằng số trong site.css

/** Một dãy thẻ. --d là độ trễ, làm các thẻ cách đều nhau và lớp phủ tối chạy cùng nhịp với thẻ.
    Mặt thẻ vẽ hai lần: lần hai lật ngược làm bóng trên sàn. */
function Rail({ side }) {
  return HALL.map((name, i) => {
    const src = `/Content/img/hero/${name}.webp`;
    return (
      <div key={name} className={`rail-card ${side}`} style={{ '--d': `${(-SECONDS / HALL.length) * i}s` }}>
        <img className="face" src={src} alt="" />
        <img className="face mirror" src={src} alt="" />
      </div>
    );
  });
}

/** Dải đen giới thiệu một sản phẩm, chữ và thông số lấy từ CSDL. */
function Spotlight({ id }) {
  const { data: p } = useLoad(() => get('Catalog', 'detail', { id }), [id]);
  if (!p) return null;
  return (
    <section className="spot">
      <div className="wrap">
        <div>
          <p className="over">{p.category}</p>
          <h2>{p.name}</h2>
          <p className="lead">{p.description}</p>
          <p className="cost">{money(p.price)}</p>
          <div className="spot-specs">
            {p.specs.slice(0, 3).map((s) => <div key={s.name}><small>{s.name}</small><b>{s.value}</b></div>)}
          </div>
          <a href={`/Product.aspx?id=${p.id}`}>Xem chi tiết {p.name}</a>
        </div>
        <img className="spot-img" src={p.images[0]} alt={p.name} loading="lazy" />
      </div>
    </section>
  );
}

export default function HomePage() {
  const { data, error, reload } = useLoad(() => get('Catalog', 'search'), []);
  const toast = useToast();
  const addToCart = useAddToCart(toast);
  const featured = useMemo(() => FEATURED.map((sku) => data?.find((p) => p.sku === sku)).filter(Boolean), [data]);
  const star = data?.find((p) => p.sku === STAR);
  useSnapScroll('.hall, .featured, .spot');

  return (
    <>
      <section className="hall">
        <div className="hall-stage" aria-hidden="true">
          <div><Rail side="right" /><Rail side="left" /></div>
        </div>
        <div className="hall-shade" />
        <div className="hall-text">
          <h1>Điện thoại, laptop, bàn phím.<br /><em>Ngay trước mắt.</em></h1>
          <div>
            <p>Máy chính hãng của Apple, Samsung, ASUS, Keychron và nhiều hãng khác. Cửa hàng giả lập, không giao hàng thật.</p>
            <a href="/Shop.aspx" className="btn primary">Xem cửa hàng</a>
            <button type="button" className="btn glass" onClick={() => window.dispatchEvent(new Event('open-chat'))}>Hỏi trợ lý</button>
          </div>
        </div>
      </section>

      <section className="featured">
        <h2>Sản phẩm nổi bật.</h2>
        <a href="/Shop.aspx">Xem tất cả sản phẩm</a>
        <div className="wrap"><LoadState data={data} error={error} reload={reload} cards={4} /></div>
        {featured.length > 0 && <ProductReel products={featured} onAdd={addToCart} />}
      </section>

      {star && <Spotlight id={star.id} />}
      {toast.view}
    </>
  );
}
