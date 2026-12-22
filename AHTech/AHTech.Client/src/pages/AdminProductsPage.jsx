import { useEffect, useState } from 'react';
import { CATEGORIES, get, money, post, queryParam, uploadImage, useLoad } from '../lib';
import { Icon, Confirm, LoadState, Modal, useToast } from '../components/ui';

const EMPTY = {
  id: 0, sku: '', name: '', categoryId: 1, brandId: 0, price: '', description: '', images: [],
  specs: [{ name: '', value: '' }],
};

export default function AdminProductsPage() {
  const { data, error, reload } = useLoad(() => get('AdminProducts', 'list'), []);
  const options = useLoad(() => get('Catalog', 'options'), []);
  const [editing, setEditing] = useState(null);
  const [toggling, setToggling] = useState(null);
  const [category, setCategory] = useState(0);
  const toast = useToast();

  // Trang Tổng quan mở thẳng khung thêm sản phẩm bằng ?new=1
  useEffect(() => {
    if (queryParam('new') && options.data) setEditing({ ...EMPTY, brandId: options.data.brands[0].id });
  }, [options.data]);

  const edit = async (id) => {
    try {
      setEditing(await get('AdminProducts', 'detail', { id }));
    } catch (e) {
      toast.fail(e);
    }
  };

  const setActive = async (p) => {
    try {
      await post('AdminProducts', 'active', { id: p.id, active: !p.isActive });
      toast.ok(p.isActive ? 'Đã ngừng bán.' : 'Đã mở bán.');
      reload();
    } catch (e) {
      toast.fail(e);
    }
  };

  return (
    <>
      <div className="head">
        <div>
          <h1>Sản phẩm</h1>
          {data && <p>{data.length} sản phẩm · {data.filter((p) => !p.isActive).length} đang ngừng bán</p>}
        </div>
        <button type="button" className="btn primary small" disabled={!options.data} onClick={() => setEditing({ ...EMPTY, brandId: options.data.brands[0].id })}><Icon name="plus" />Thêm sản phẩm</button>
      </div>
      <div className="tabs">
        {[{ id: 0, name: 'Tất cả' }, ...CATEGORIES].map((c) => (
          <button type="button" key={c.id} className={category === c.id ? 'on' : ''} aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>{c.name}</button>
        ))}
      </div>
      <LoadState data={data} error={error} reload={reload} />
      {data && (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Sản phẩm</th><th>Danh mục</th><th>Hãng</th><th className="num">Giá bán</th><th>Trạng thái</th><th /></tr></thead>
            <tbody>
              {data.filter((p) => !category || p.categoryId === category).map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="mini">
                      <img src={p.image} alt="" loading="lazy" />
                      <span><b>{p.name}</b><br /><small className="muted code">{p.sku}</small></span>
                    </div>
                  </td>
                  <td>{p.category}</td>
                  <td>{p.brand}</td>
                  <td className="num"><b>{money(p.price)}</b></td>
                  <td><span className={p.isActive ? 'tag ok' : 'tag s5'}>{p.isActive ? 'Đang bán' : 'Ngừng bán'}</span></td>
                  <td className="nowrap">
                    <button type="button" className="btn ghost small" onClick={() => edit(p.id)}>Sửa</button>
                    <button type="button" className="btn soft small" onClick={() => setToggling(p)}>{p.isActive ? 'Ngừng bán' : 'Mở bán'}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="note">Số lượng tồn kho quản lý ở trang Kho hàng. Ngừng bán chỉ ẩn sản phẩm khỏi cửa hàng, không xóa dữ liệu.</p>
      {editing && (
        <ProductForm
          start={editing} brands={options.data?.brands ?? []}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); toast.ok('Đã lưu sản phẩm.'); reload(); }}
        />
      )}
      {toggling && (
        <Confirm
          title={toggling.isActive ? 'Ngừng bán sản phẩm?' : 'Mở bán sản phẩm?'}
          text={toggling.isActive ? `Khách sẽ không thấy ${toggling.name} ở cửa hàng nữa. Bạn mở bán lại được bất cứ lúc nào.` : `Khách sẽ thấy và đặt được ${toggling.name}.`}
          yes={toggling.isActive ? 'Ngừng bán' : 'Mở bán'} danger={toggling.isActive}
          onYes={() => setActive(toggling)} onClose={() => setToggling(null)}
        />
      )}
      {toast.view}
    </>
  );
}

function ProductForm({ start, brands, onClose, onSaved }) {
  const [p, setP] = useState(start);
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (name) => (e) => setP({ ...p, [name]: e.target.value });
  const setSpec = (index, name, value) =>
    setP({ ...p, specs: p.specs.map((s, i) => (i === index ? { ...s, [name]: value } : s)) });

  const addImages = async (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    setBusy(true);
    setProblem('');
    try {
      for (const file of files) {
        const { url } = await uploadImage(file);
        setP((old) => ({ ...old, images: [...old.images, url] }));
      }
    } catch (err) {
      setProblem(err.message);
    }
    setBusy(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setProblem('');
    try {
      await post('AdminProducts', 'save', {
        id: p.id, sku: p.sku, name: p.name, categoryId: Number(p.categoryId), brandId: Number(p.brandId),
        price: Number(p.price), description: p.description, images: p.images,
        specs: p.specs.filter((s) => s.name.trim() || s.value.trim()),
      });
      onSaved();
    } catch (err) {
      setProblem(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal wide title={p.id ? 'Sửa sản phẩm' : 'Thêm sản phẩm'} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        {problem && <p className="alert" role="alert"><Icon name="warn" />{problem}</p>}
        <div className="two">
          <label>Mã SKU<input required maxLength={30} disabled={p.id > 0} value={p.sku} onChange={set('sku')} /></label>
          <label>Giá bán<input required type="number" min="1" max="1000000000" value={p.price} onChange={set('price')} /></label>
        </div>
        <label>Tên sản phẩm<input required maxLength={150} value={p.name} onChange={set('name')} /></label>
        <div className="two">
          <label>Danh mục
            <select value={p.categoryId} onChange={set('categoryId')}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          </label>
          <label>Hãng
            <select value={p.brandId} onChange={set('brandId')}>{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
          </label>
        </div>
        <label>Mô tả<textarea rows="3" maxLength={2000} value={p.description} onChange={set('description')} /></label>

        <b>Hình ảnh</b>
        <div className="photos">
          {p.images.map((url, i) => (
            <div key={url + i}>
              <img src={url} alt={`Ảnh ${i + 1}`} />
              <button type="button" aria-label={`Bỏ ảnh ${i + 1}`} title="Bỏ ảnh này" onClick={() => setP({ ...p, images: p.images.filter((_, j) => j !== i) })}><Icon name="close" /></button>
            </div>
          ))}
          <label className={busy ? 'add busy' : 'add'} title="Thêm ảnh">
            <Icon name="plus" />
            <input type="file" multiple accept=".jpg,.jpeg,.png,.webp" aria-label="Thêm ảnh" disabled={busy} onChange={addImages} />
          </label>
        </div>
        <span className="hint">Nhận JPG, PNG, WEBP. Ảnh được tự thu nhỏ và chuyển sang WebP.</span>

        <b>Thông số kỹ thuật</b>
        {p.specs.map((s, i) => (
          <div className="spec-row" key={i}>
            <input aria-label="Tên thông số" placeholder="Tên, ví dụ RAM" value={s.name} onChange={(e) => setSpec(i, 'name', e.target.value)} />
            <input aria-label="Giá trị" placeholder="Giá trị, ví dụ 16GB" value={s.value} onChange={(e) => setSpec(i, 'value', e.target.value)} />
            <button type="button" className="round plain" aria-label="Xóa thông số này" onClick={() => setP({ ...p, specs: p.specs.filter((_, j) => j !== i) })}><Icon name="close" /></button>
          </div>
        ))}
        <button type="button" className="link add-row" onClick={() => setP({ ...p, specs: [...p.specs, { name: '', value: '' }] })}><Icon name="plus" />Thêm thông số</button>
        <p className="note">Số lượng tồn kho được quản lý ở trang Kho hàng.</p>
        <div className="actions">
          <button type="button" className="btn ghost small" data-close>Quay lại</button>
          <button type="submit" className={busy ? 'btn primary small busy' : 'btn primary small'} disabled={busy}>Lưu</button>
        </div>
      </form>
    </Modal>
  );
}
