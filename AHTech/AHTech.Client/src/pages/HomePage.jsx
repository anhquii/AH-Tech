import { get, money, useLoad } from '../lib';
import { LoadState, useToast } from '../components/ui';
import ProductCard from '../components/ProductCard';
import useAddToCart from '../components/useAddToCart';

// Sản phẩm giới thiệu ở trang chủ, chọn theo mã SKU. Món nào ngừng bán thì tự biến mất.
const FEATURED = ['DT-APL-01', 'DT-SAM-01', 'LT-APL-01', 'BP-KEY-01'];
const STAR = 'BP-KEY-01';

const SLOTS = 9;    // số thẻ mỗi bên hành lang
const SECONDS = 22; // một thẻ đi hết hành lang trong 22 giây

/** Thẻ của hành lang: sản phẩm xen với hai thẻ trang trí. null là thẻ xanh, 'logo' là thẻ logo. */
function railCards(products) {
  const of = (category) => products.filter((p) => p.categoryId === category);
  const [phones, laptops, keyboards] = [of(1), of(2), of(3)];
  const list = [phones[0], keyboards[0], laptops[0], null, phones[2], 'logo', laptops[1], keyboards[1], phones[1]];
  return list.map((p) => (p === undefined ? null : p));
}

function Rail({ cards, side }) {
  return cards.slice(0, SLOTS).map((p, i) => (
    <div key={side + i} className={`rail-card ${side} look${i % 4}${p ? '' : ' blank'}${p === 'logo' ? ' logo-card' : ''}`} style={{ animationDelay: `${(-SECONDS / SLOTS) * i}s` }}>
      {p === 'logo' && <div dangerouslySetInnerHTML={{ __html: document.querySelector('.site-header .logo').innerHTML }} />}
      {p?.id && <><img src={p.image} alt="" /><b>{p.name}</b><span>{money(p.price)}</span></>}
    </div>
  ));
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
  const cards = railCards(data ?? []);
  const featured = FEATURED.map((sku) => data?.find((p) => p.sku === sku)).filter(Boolean);
  const star = data?.find((p) => p.sku === STAR);

  return (
    <>
      <section className="hall">
        <div className="hall-stage" aria-hidden="true">
          <div><Rail cards={cards} side="right" /><Rail cards={cards} side="left" /></div>
        </div>
        <div className="hall-text">
          <h1>Điện thoại, laptop, bàn phím.<br /><em>Ngay trước mắt.</em></h1>
          <div>
            <p>Máy chính hãng của Apple, Samsung, ASUS, Keychron và nhiều hãng khác. Cửa hàng giả lập, không giao hàng thật.</p>
            <a href="/Shop.aspx" className="btn primary">Xem cửa hàng</a>
            <button type="button" className="btn" onClick={() => window.dispatchEvent(new Event('open-chat'))}><i className="dot" />Hỏi trợ lý</button>
          </div>
        </div>
      </section>

      <section className="featured">
        <div className="wrap">
          <div className="head">
            <h2>Sản phẩm nổi bật.</h2>
            <a href="/Shop.aspx">Xem tất cả sản phẩm</a>
          </div>
          <LoadState data={data} error={error} reload={reload} cards={4} />
          {data && <div className="grid">{featured.map((p) => <ProductCard key={p.id} product={p} onAdd={addToCart} />)}</div>}
        </div>
      </section>

      {star && <Spotlight id={star.id} />}
      {toast.view}
    </>
  );
}
