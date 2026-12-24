import { useEffect, useState } from 'react';
import { get, money, useDebounced } from '../lib';
import { Icon } from './ui';

const SHOWN = 6;

/** Ô tìm trên thanh menu. Ngừng gõ 300 mili giây thì hiện gợi ý ngay bên dưới. Bấm Enter vẫn sang trang Cửa hàng. */
export default function SearchBox() {
  // Khách có thể gõ vào ô của server trước khi React kịp vẽ, nên lấy lại chữ và con trỏ từ ô đó
  const [first] = useState(() => document.querySelector('.search input'));
  const [text, setText] = useState(first?.value ?? '');
  const [found, setFound] = useState(null); // { keyword, products } hoặc { keyword, error }
  const typing = text.trim();
  const keyword = useDebounced(typing);

  useEffect(() => {
    if (!keyword) {
      setFound(null);
      return;
    }
    let ignore = false; // Gõ tiếp rồi thì bỏ câu trả lời của từ khóa cũ, dù nó về sau
    get('Catalog', 'search', { q: keyword })
      .then((products) => !ignore && setFound({ keyword, products }))
      .catch(() => !ignore && setFound({ keyword, error: true }));
    return () => {
      ignore = true;
    };
  }, [keyword]);

  // Mũi tên lên xuống đi giữa ô tìm và các dòng gợi ý
  const move = (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step || e.nativeEvent.isComposing) return;
    const stops = [...e.currentTarget.querySelectorAll('input, a')];
    const next = stops[stops.indexOf(document.activeElement) + step];
    if (!next) return;
    e.preventDefault();
    next.focus();
  };

  const products = found?.products;
  return (
    <div onKeyDown={move}>
      <label>
        <Icon name="search" />
        <input type="search" name="q" value={text} placeholder="Tìm theo tên hoặc hãng" aria-label="Tìm sản phẩm"
          autoComplete="off" autoFocus={first === document.activeElement} onChange={(e) => setText(e.target.value)} />
      </label>
      <span className="sr-only" role="status">{typing && products && `Có ${products.length} sản phẩm`}</span>
      {typing && found && (
        <div className="suggest">
          {found.error && <p>Chưa tìm được lúc này. Bạn thử gõ lại nhé.</p>}
          {products?.length === 0 && <p>Không có sản phẩm nào khớp với “{found.keyword}”.</p>}
          {products?.slice(0, SHOWN).map((p) => (
            <a key={p.id} href={`/Product.aspx?id=${p.id}`}>
              <img src={p.image} alt="" />
              <span><b>{p.name}</b>{p.brand}{p.available <= 0 && ' · Hết hàng'}</span>
              <span className="num">{money(p.price)}</span>
            </a>
          ))}
          {products?.length > SHOWN && (
            <a className="all" href={`/Shop.aspx?q=${encodeURIComponent(found.keyword)}`}>
              Xem tất cả {products.length} sản phẩm<Icon name="next" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
