import { useState } from 'react';
import { CATEGORIES, RECEIPT_STATUS, get, post, queryParam, useLoad } from '../lib';
import { Icon, LoadState, Modal, useToast } from '../components/ui';

const today = () => new Date().toLocaleDateString('sv-SE'); // dạng 2026-12-03
const day = (text) => new Date(text).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

export default function AdminInventoryPage() {
  const [tab, setTab] = useState(0); // 0 là Tổng, 1 đến 3 là danh mục
  const [modal, setModal] = useState(queryParam('new') ? 'create' : queryParam('history') ? 'history' : '');
  const [version, setVersion] = useState(0);
  const toast = useToast();
  const refresh = () => setVersion((v) => v + 1);

  return (
    <>
      <div className="head">
        <h1>Kho hàng</h1>
        <div className="actions">
          <button type="button" className="btn ghost small" onClick={() => setModal('history')}><Icon name="clock" />Lịch sử nhập hàng</button>
          <button type="button" className="btn primary small" onClick={() => setModal('create')}><Icon name="plus" />Tạo phiếu nhập</button>
        </div>
      </div>
      <div className="tabs">
        {[{ id: 0, name: 'Tổng' }, ...CATEGORIES].map((c) => (
          <button type="button" key={c.id} className={tab === c.id ? 'on' : ''} aria-pressed={tab === c.id} onClick={() => setTab(c.id)}>{c.name}</button>
        ))}
      </div>
      {tab === 0 && <Dashboard key={version} />}
      <StockTable key={tab + '-' + version} category={tab} />

      {modal === 'create' && (
        <CreateReceipt onClose={() => setModal('')} onSaved={() => { toast.ok('Đã lưu phiếu, đang chờ xác nhận.'); setModal('history'); }} />
      )}
      {modal === 'history' && <History toast={toast} onChanged={refresh} onClose={() => setModal('')} />}
      {toast.view}
    </>
  );
}

function Dashboard() {
  const { data, error, reload } = useLoad(() => get('AdminInventory', 'dashboard'), []);
  if (!data) return <LoadState data={data} error={error} reload={reload} />;
  const cards = [
    ['Tổng sản phẩm', data.totalProducts, data.inactiveProducts + ' đang ngừng bán'],
    ['Đã bán', data.sold, 'chiếc đã giao'],
    ['Đang xử lý', data.processing, 'chiếc đã xác nhận hoặc đang chuẩn bị'],
    ['Đang giao', data.shipping, 'chiếc'],
    ['Còn lại', data.remaining, 'chiếc trong kho'],
  ];
  return (
    <div className="cards">
      {cards.map(([label, value, note]) => (
        <div className="stat" key={label}><span>{label}</span><strong>{value}</strong><small>{note}</small></div>
      ))}
    </div>
  );
}

function StockTable({ category }) {
  const { data, error, reload } = useLoad(() => get('AdminInventory', 'stock', { category }), [category]);
  if (!data) return <LoadState data={data} error={error} reload={reload} />;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead><tr><th>Tên sản phẩm</th><th>Mã sản phẩm</th><th className="num">Đã bán</th><th className="num">Đang xử lý</th><th className="num">Đang giao</th><th className="num">Còn lại</th></tr></thead>
        <tbody>
          {data.map((r) => (
            <tr key={r.id}>
              <td>{r.name}</td><td className="code">{r.sku}</td>
              <td className="num">{r.sold}</td><td className="num">{r.processing}</td>
              <td className="num">{r.shipping}</td><td className={r.remaining ? 'num' : 'num bad'}>{r.remaining}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CreateReceipt({ onClose, onSaved }) {
  const products = useLoad(() => get('AdminProducts', 'list'), []);
  const [date, setDate] = useState(today());
  const [items, setItems] = useState([{ productId: '', quantity: 1 }]);
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);

  const setItem = (index, name, value) =>
    setItems(items.map((it, i) => (i === index ? { ...it, [name]: value } : it)));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setProblem('');
    try {
      await post('AdminInventory', 'create', {
        importDate: date,
        items: items.map((i) => ({ productId: Number(i.productId), quantity: Number(i.quantity) })),
      });
      onSaved();
    } catch (err) {
      setProblem(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal wide title="Tạo phiếu nhập" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        {problem && <p className="alert" role="alert"><Icon name="warn" />{problem}</p>}
        <LoadState data={products.data} error={products.error} reload={products.reload} />
        <label>Ngày nhập<input type="date" required max={today()} value={date} onChange={(e) => setDate(e.target.value)} /></label>
        {items.map((it, i) => (
          <div className="spec-row" key={i}>
            <select required aria-label="Sản phẩm" value={it.productId} onChange={(e) => setItem(i, 'productId', e.target.value)}>
              <option value="">Chọn sản phẩm</option>
              {products.data?.map((p) => (
                <option key={p.id} value={p.id} disabled={items.some((x, j) => j !== i && String(x.productId) === String(p.id))}>{p.name}</option>
              ))}
            </select>
            <input type="number" required min="1" max="9999" aria-label="Số lượng" value={it.quantity} onChange={(e) => setItem(i, 'quantity', e.target.value)} />
            <button type="button" className="round plain" aria-label="Xóa dòng này" disabled={items.length === 1} onClick={() => setItems(items.filter((_, j) => j !== i))}><Icon name="close" /></button>
          </div>
        ))}
        <button type="button" className="link add-row" onClick={() => setItems([...items, { productId: '', quantity: 1 }])}><Icon name="plus" />Thêm dòng</button>
        <p className="note">Lưu rồi không sửa được. Khi chưa xác nhận, bạn có thể hoàn tác phiếu.</p>
        <div className="actions">
          <button type="button" className="btn ghost small" data-close>Quay lại</button>
          <button type="submit" className={busy ? 'btn primary small busy' : 'btn primary small'} disabled={busy}>Lưu phiếu</button>
        </div>
      </form>
    </Modal>
  );
}

const ReceiptTag = ({ status }) => <span className={['tag s0', 'tag s4', 'tag s5'][status]}>{RECEIPT_STATUS[status]}</span>;

function History({ toast, onChanged, onClose }) {
  const { data, setData, error, reload } = useLoad(() => get('AdminInventory', 'receipts'), []);
  const [openId, setOpenId] = useState(null);
  const [asking, setAsking] = useState(null);
  const [busy, setBusy] = useState(false);
  const open = data?.find((r) => r.id === openId);

  const act = async (action) => {
    setBusy(true);
    try {
      setData(await post('AdminInventory', action, { id: openId }));
      toast.ok(action === 'confirm' ? 'Đã cộng hàng vào kho.' : 'Đã hoàn tác phiếu.');
      onChanged();
    } catch (e) {
      toast.fail(e);
      reload();
    }
    setAsking(null);
    setBusy(false);
  };

  if (open) {
    return (
      <Modal wide title={'Phiếu ' + open.code} onClose={onClose} key="detail">
        <button type="button" className="link back" onClick={() => setOpenId(null)}><Icon name="back" />Danh sách phiếu</button>
        <p>Ngày nhập: {day(open.importDate)} · <ReceiptTag status={open.status} /></p>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Sản phẩm</th><th>Mã</th><th className="num">Số lượng</th></tr></thead>
            <tbody>{open.items.map((i) => <tr key={i.sku}><td>{i.productName}</td><td className="code">{i.sku}</td><td className="num">{i.quantity}</td></tr>)}</tbody>
          </table>
        </div>
        {open.status === 0 && !asking && (
          <div className="actions">
            <button type="button" className="btn ghost small" onClick={() => setAsking('undo')}>Hoàn tác phiếu</button>
            <button type="button" className="btn primary small" onClick={() => setAsking('confirm')}>Xác nhận nhập kho</button>
          </div>
        )}
        {asking && (
          <div className="actions ask">
            <p>{asking === 'confirm' ? 'Xác nhận xong sẽ không sửa hay hoàn tác được. Bạn đã kiểm tra số lượng chưa?' : 'Phiếu sẽ chuyển sang Đã hoàn tác và không cộng kho.'}</p>
            <button type="button" className="btn ghost small" onClick={() => setAsking(null)}>Quay lại</button>
            <button type="button" className={`btn small ${asking === 'undo' ? 'red' : 'primary'}${busy ? ' busy' : ''}`} disabled={busy} onClick={() => act(asking)}>Đồng ý</button>
          </div>
        )}
      </Modal>
    );
  }

  return (
    <Modal wide title="Lịch sử nhập hàng" onClose={onClose} key="list">
      <p className="muted">Phiếu Chờ xác nhận chưa cộng vào kho. Mở phiếu để xác nhận hoặc hoàn tác.</p>
      <LoadState data={data} error={error} reload={reload} />
      {data && (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Mã phiếu</th><th>Ngày nhập</th><th>Hàng nhập</th><th>Trạng thái</th><th /></tr></thead>
            <tbody>
              {data.map((r) => (
                <tr key={r.id}>
                  <td className="code">{r.code}</td>
                  <td>{day(r.importDate)}</td>
                  <td>{r.items.length} sản phẩm · {r.items.reduce((t, i) => t + i.quantity, 0)} chiếc</td>
                  <td><ReceiptTag status={r.status} /></td>
                  <td><button type="button" className="btn ghost small" onClick={() => setOpenId(r.id)}>Xem</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
}
