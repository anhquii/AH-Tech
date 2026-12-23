import { money } from '../lib';
import { Icon } from './ui';

export default function ProductCard({ product, onAdd }) {
  const soldOut = product.available <= 0;
  return (
    <article className={soldOut ? 'card sold-out' : 'card'}>
      <a href={`/Product.aspx?id=${product.id}`} className="thumb">
        <img src={product.image} alt={product.name} loading="lazy" />
        {soldOut && <span className="badge">Hết hàng</span>}
      </a>
      <span className="brand">{product.brand}</span>
      <h3><a href={`/Product.aspx?id=${product.id}`}>{product.name}</a></h3>
      <div className="row">
        <span className="price">{money(product.price)}</span>
        <span className={soldOut ? 'stock out' : 'stock'}>{soldOut ? 'Hết hàng' : 'Còn hàng'}</span>
      </div>
      <button type="button" className="btn small" disabled={soldOut} onClick={() => onAdd(product)}>
        {soldOut ? 'Hết hàng' : <><Icon name="plus" />Thêm vào giỏ</>}
      </button>
    </article>
  );
}
