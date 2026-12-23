import { useState } from 'react';
import { money, pageData } from '../lib';
import { useToast } from '../components/ui';
import ProductReel from '../components/ProductReel';
import useAddToCart from '../components/useAddToCart';
import useSnapScroll from '../components/useSnapScroll';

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
function Spotlight({ product: p }) {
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
  // Món nổi bật và món giới thiệu do server chọn, danh sách mã nằm ở Default.aspx.cs
  const [{ featured, star }] = useState(pageData);
  const toast = useToast();
  const addToCart = useAddToCart(toast);
  useSnapScroll('.hall, .featured, .spot');

  return (
    <>
      <section className="hall">
        <div className="hall-stage" aria-hidden="true">
          <div><Rail side="right" /><Rail side="left" /></div>
        </div>
        <div className="hall-shade" />
        <div className="hall-text">
          <h1>AH Tech<br /><em>Công nghệ dành cho bạn</em></h1>
          <div>
            <a href="/Shop.aspx" className="btn primary">Xem cửa hàng</a>
            <button type="button" className="btn glass" onClick={() => window.dispatchEvent(new Event('open-chat'))}>Hỏi trợ lý</button>
          </div>
        </div>
      </section>

      <section className="featured">
        <h2>Sản phẩm nổi bật.</h2>
        <a href="/Shop.aspx">Xem tất cả sản phẩm</a>
        {featured.length > 0 && <ProductReel products={featured} onAdd={addToCart} />}
      </section>

      {star && <Spotlight product={star} />}
      {toast.view}
    </>
  );
}
