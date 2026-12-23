import { useEffect, useState } from 'react';
import { get, money, pageData, queryParam, useLoad } from '../lib';
import { Empty, Icon, LoadState, useToast } from '../components/ui';
import ProductCard from '../components/ProductCard';
import useAddToCart from '../components/useAddToCart';

const MAX = 90; // thanh giá tính bằng triệu đồng, phải cao hơn món đắt nhất

/** Hai thanh kéo chồng lên nhau: chọn giá thấp nhất và cao nhất. */
function PriceRange({ lo, hi, onChange }) {
  const left = (v) => `calc(11px + (100% - 22px) * ${v / MAX})`;
  // Nhãn chạy theo nút kéo. Kéo gần nhau quá thì gộp thành một nhãn để chữ không đè lên nhau.
  const tag = (v) => ({ left: left(v), transform: `translateX(${(-100 * v) / MAX}%)` });
  const apart = (hi - lo) / MAX > 0.7;
  return (
    <>
      <div className="range">
        <i />
        <i className="fill" style={{ left: left(lo), width: `calc((100% - 22px) * ${(hi - lo) / MAX})` }} />
        <input type="range" min="0" max={MAX} step="0.5" value={lo} aria-label="Giá thấp nhất"
          aria-valuetext={money(lo * 1e6)} onChange={(e) => onChange([Math.min(Number(e.target.value), hi), hi])} />
        <input type="range" min="0" max={MAX} step="0.5" value={hi} aria-label="Giá cao nhất"
          aria-valuetext={money(hi * 1e6)} onChange={(e) => onChange([lo, Math.max(Number(e.target.value), lo)])} />
      </div>
      <div className="range-text" aria-hidden="true">
        {apart
          ? <><span style={tag(lo)}>{money(lo * 1e6)}</span><span style={tag(hi)}>{money(hi * 1e6)}</span></>
          : <span style={tag((lo + hi) / 2)}>{money(lo * 1e6)} – {money(hi * 1e6)}</span>}
      </div>
      <p className="note">Kéo hai đầu để chọn khoảng giá.</p>
    </>
  );
}

export default function ShopPage() {
  const [keyword, setKeyword] = useState(queryParam('q'));
  const [search, setSearch] = useState(keyword);
  const [category, setCategory] = useState(queryParam('category'));
  const [brands, setBrands] = useState(() => (queryParam('brand') ? [Number(queryParam('brand'))] : []));
  const [price, setPrice] = useState([0, MAX]);
  const [priceSearch, setPriceSearch] = useState(price);
  const [start] = useState(pageData);
  const toast = useToast();
  const addToCart = useAddToCart(toast);

  // Gõ xong 300 mili giây mới tìm, đỡ gọi server liên tục
  useEffect(() => {
    const timer = setTimeout(() => setSearch(keyword), 300);
    return () => clearTimeout(timer);
  }, [keyword]);

  useEffect(() => {
    const timer = setTimeout(() => setPriceSearch(price), 300);
    return () => clearTimeout(timer);
  }, [price]);

  const options = useLoad(() => get('Catalog', 'options'), [], start.options);
  // Đổi bất kỳ bộ lọc nào thì React tự tải lại danh sách
  const products = useLoad(
    () => get('Catalog', 'search', {
      q: search, category, brands: brands.join(','),
      min: priceSearch[0] > 0 ? priceSearch[0] * 1e6 : '',
      max: priceSearch[1] < MAX ? priceSearch[1] * 1e6 : '',
    }),
    [search, category, brands, priceSearch],
    start.products,
  );

  const toggleBrand = (id) =>
    setBrands((old) => (old.includes(id) ? old.filter((b) => b !== id) : [...old, id]));

  const reset = () => {
    setKeyword('');
    setCategory('');
    setBrands([]);
    setPrice([0, MAX]);
  };

  const title = options.data?.categories.find((c) => String(c.id) === category)?.name ?? 'Sản phẩm';

  return (
    <div className="wrap block">
      <div className="head">
        <div>
          <h1>{title}</h1>
          <p>Máy chính hãng, giá và số lượng lấy từ kho của cửa hàng.</p>
        </div>
        <p className="num">{products.data && <><b>{products.data.length}</b> sản phẩm</>}</p>
      </div>
      <div className="shop">
        <aside className="panel filter" aria-label="Bộ lọc">
          <label htmlFor="keyword"><b>Từ khóa</b></label>
          <div className="with-icon">
            <Icon name="search" />
            <input id="keyword" value={keyword} placeholder="Tên hoặc hãng" onChange={(e) => setKeyword(e.target.value)} />
          </div>
          <fieldset>
            <legend>Danh mục</legend>
            <label><input type="radio" name="cat" checked={category === ''} onChange={() => setCategory('')} /> Tất cả</label>
            {options.data?.categories.map((c) => (
              <label key={c.id}>
                <input type="radio" name="cat" checked={category === String(c.id)} onChange={() => setCategory(String(c.id))} /> {c.name}
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Mức giá</legend>
            <PriceRange lo={price[0]} hi={price[1]} onChange={setPrice} />
          </fieldset>
          <fieldset>
            <legend>Hãng</legend>
            {options.data?.brands.map((b) => (
              <label key={b.id}>
                <input type="checkbox" checked={brands.includes(b.id)} onChange={() => toggleBrand(b.id)} /> {b.name}
              </label>
            ))}
          </fieldset>
          <button type="button" className="btn ghost small wide" onClick={reset}>Xóa bộ lọc</button>
        </aside>
        <div>
          <LoadState data={products.data} error={products.error} reload={products.reload} cards={6} />
          {products.data?.length === 0 && (
            <Empty icon="search" title="Không có sản phẩm phù hợp" text="Thử bỏ bớt hãng hoặc chọn mức giá rộng hơn.">
              <button type="button" className="btn ghost small" onClick={reset}>Xóa bộ lọc</button>
            </Empty>
          )}
          <div className="grid">
            {products.data?.map((p) => <ProductCard key={p.id} product={p} onAdd={addToCart} />)}
          </div>
        </div>
      </div>
      {toast.view}
    </div>
  );
}
