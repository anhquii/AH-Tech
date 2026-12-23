import { useState } from 'react';
import { ORDER_STATUS, dateTime, get, money, useLoad } from '../lib';
import { Icon, LoadState, StatusTag } from '../components/ui';

const LOW = 5; // khách còn đặt được từ 5 chiếc trở xuống là sắp hết

/** Doanh thu từng ngày, chỉ cộng đơn Đã giao, tính theo ngày đặt. */
function revenue(orders, days) {
  const list = [...Array(days)].map((_, i) => {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - (days - 1 - i));
    return { day, total: 0 };
  });
  for (const o of orders) {
    if (o.status !== 4) continue;
    const key = new Date(o.createdAt).toDateString();
    const found = list.find((d) => d.day.toDateString() === key);
    if (found) found.total += o.total;
  }
  return list;
}

function Tile({ href, icon, value, unit, title, todo, done, urgent }) {
  return (
    <a href={href} className={value ? (urgent ? 'tile urgent' : 'tile') : 'tile calm'}>
      <span className="tile-top"><i><Icon name={icon} /></i>{value ? <Icon name="arrow" /> : <u><Icon name="check" /></u>}</span>
      <strong>{value}{value > 0 && <small>{unit}</small>}</strong>
      <span><b>{title}</b><em>{value ? todo : done}</em></span>
    </a>
  );
}

/** Biểu đồ cột: ngày cao nhất tô đen, hôm nay tô xanh. */
function Bars({ bars }) {
  const max = Math.max(...bars.map((b) => b.total));
  const step = Math.max(1, Math.ceil(max / 3e6)) * 1e6; // mỗi vạch ngang là một số triệu tròn
  const y = (v) => 170 - (v / (step * 3)) * 146;
  const slot = 596 / bars.length;
  const width = Math.min(28, slot * 0.6);
  return (
    <svg className="chart" viewBox="0 0 660 200" role="img" aria-label="Doanh thu từng ngày">
      <defs><linearGradient id="barAc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5AA9FF" /><stop offset="1" stopColor="#0058CC" /></linearGradient></defs>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <line x1="44" x2="640" y1={y(step * i)} y2={y(step * i)} stroke="#E8E8EB" strokeDasharray={i ? '3 5' : ''} />
          <text x="34" y={y(step * i) + 4} textAnchor="end">{(step * i) / 1e6}tr</text>
        </g>
      ))}
      {bars.map((b, i) => {
        const x = 44 + slot * i + (slot - width) / 2;
        const today = i === bars.length - 1;
        const label = [b.day.getDate(), b.day.getMonth() + 1].map((n) => String(n).padStart(2, '0')).join('/');
        return (
          <g key={label}>
            <rect x={x} y={y(b.total) - (b.total ? 0 : 3)} width={width} height={170 - y(b.total) + (b.total ? 0 : 3)} rx={Math.min(8, width / 2)}
              fill={today ? 'url(#barAc)' : b.total && b.total === max ? '#1D1D1F' : '#D2D2D6'}>
              <title>{label}: {money(b.total)}</title>
            </rect>
            {(today || (bars.length - 1 - i) % (bars.length > 7 ? 5 : 1) === 0) && (
              <text x={x + width / 2} y="192" textAnchor="middle" className={today ? 'now' : ''}>{today ? 'Hôm nay' : label}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

const SLICE = ['#0058CC', '#86868B', '#424245', '#6E6E73', '#1D1D1F', '#D2D2D6'];
const ROUND = 439.82; // chu vi vòng tròn bán kính 70

/** Biểu đồ vòng: mỗi trạng thái một cung. */
function Donut({ counts }) {
  const total = counts.reduce((t, n) => t + n, 0);
  let start = 0;
  return (
    <svg className="donut" viewBox="0 0 180 180" role="img" aria-label="Số đơn theo trạng thái">
      {counts.map((n, i) => {
        const length = total ? (n / total) * ROUND : 0;
        const arc = n > 0 && (
          <circle key={i} cx="90" cy="90" r="70" fill="none" stroke={SLICE[i]} strokeWidth={i === 0 ? 22 : 18}
            strokeDasharray={`${Math.max(length - 3, 1)} ${ROUND}`} strokeDashoffset={-start} transform="rotate(-90 90 90)" />
        );
        start += length;
        return arc;
      })}
      <text x="90" y="90" textAnchor="middle" className="total-num">{total}</text>
      <text x="90" y="112" textAnchor="middle">tổng số đơn</text>
    </svg>
  );
}

export default function AdminDashboardPage({ name }) {
  // shortcut: tải hết đơn và kho rồi tính trên trình duyệt. Dữ liệu lớn thì viết API tổng hợp.
  const orders = useLoad(() => get('AdminOrders', 'list'), []);
  const receipts = useLoad(() => get('AdminInventory', 'receipts'), []);
  const stock = useLoad(() => get('AdminInventory', 'stock'), []);
  const [chosen, setDays] = useState(0);

  if (!orders.data || !receipts.data || !stock.data) {
    const reload = () => [orders, receipts, stock].forEach((x) => x.reload());
    return <LoadState data={null} error={orders.error || receipts.error || stock.error} reload={reload} />;
  }

  const count = (status) => orders.data.filter((o) => o.status === status).length;
  // Chưa bấm chọn: xem 7 ngày, nếu 7 ngày chưa bán được gì thì xem 30 ngày
  const days = chosen || (revenue(orders.data, 7).some((b) => b.total) ? 7 : 30);
  const bars = revenue(orders.data, days);
  const counts = ORDER_STATUS.map((_, i) => count(i));
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Chào buổi sáng' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  const sum = bars.reduce((t, b) => t + b.total, 0);
  const low = stock.data.filter((p) => p.available <= LOW).length;

  return (
    <>
      <div className="head">
        <div>
          <p>{new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}</p>
          <h1>{hello}, {name}</h1>
        </div>
        <div className="actions">
          <a href="/Admin/Products.aspx?new=1" className="btn ghost small"><Icon name="plus" />Thêm sản phẩm</a>
          <a href="/Admin/Inventory.aspx?new=1" className="btn primary small"><Icon name="plus" />Tạo phiếu nhập</a>
        </div>
      </div>

      <div className="tiles">
        <Tile icon="receipt" href="/Admin/Orders.aspx?status=0" value={count(0)} unit="đơn" title="Chờ xác nhận" todo="Xác nhận để trừ kho" done="Không có đơn chờ" urgent />
        <Tile icon="inbox" href="/Admin/Inventory.aspx?history=1" value={receipts.data.filter((r) => r.status === 0).length} unit="phiếu" title="Phiếu nhập chờ duyệt" todo="Xem và duyệt phiếu" done="Không có phiếu chờ" />
        <Tile icon="warn" href="/Admin/Inventory.aspx?new=1" value={low} unit="sản phẩm" title="Sắp hết hàng" todo="Tạo phiếu nhập" done="Kho đủ hàng" />
        <Tile icon="truck" href="/Admin/Orders.aspx?status=3" value={count(3)} unit="đơn" title="Đang giao" todo="Theo dõi đơn" done="Không có đơn đang giao" />
      </div>

      <div className="dash">
        <section className="panel">
          <div className="row">
            <h2>Doanh thu {days} ngày</h2>
            <div className="seg">
              {[7, 30].map((d) => <button type="button" key={d} className={days === d ? 'on' : ''} onClick={() => setDays(d)}>{d} ngày</button>)}
            </div>
          </div>
          <p className="note"><b className="price big">{money(sum)}</b> chỉ tính đơn đã giao, theo ngày đặt</p>
          <Bars bars={bars} />
        </section>
        <section className="panel">
          <div className="row"><h2>Đơn theo trạng thái</h2><a href="/Admin/Orders.aspx">Xem tất cả</a></div>
          <div className="split">
            <Donut counts={counts} />
            <div className="legend">
              {ORDER_STATUS.map((label, i) => (
                <a key={label} href={`/Admin/Orders.aspx?status=${i}`}>
                  <i style={{ background: SLICE[i] }} />
                  <span>{label}</span>
                  <b className="num">{counts[i]}</b>
                </a>
              ))}
            </div>
          </div>
        </section>
      </div>

      <div className="table-wrap">
        <div className="row table-title"><h2>Đơn mới nhất</h2><a href="/Admin/Orders.aspx">Xem tất cả đơn</a></div>
        <table className="table">
          <thead><tr><th>Mã đơn</th><th>Khách</th><th>Ngày đặt</th><th>Trạng thái</th><th className="num">Tổng tiền</th></tr></thead>
          <tbody>
            {orders.data.slice(0, 5).map((o) => (
              <tr key={o.id}>
                <td className="code"><b>{o.code}</b></td><td>{o.customer}</td><td>{dateTime(o.createdAt)}</td>
                <td><StatusTag status={o.status} /></td><td className="num">{money(o.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
