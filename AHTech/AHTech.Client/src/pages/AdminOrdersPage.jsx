import { useEffect, useState } from 'react';
import { ORDER_STATUS, dateTime, get, money, post, queryParam, useLoad } from '../lib';
import { Empty, Icon, LoadState, Modal, StatusTag, useToast } from '../components/ui';
import OrderDetail from '../components/OrderDetail';

const NEXT = ['Xác nhận đơn', 'Bắt đầu chuẩn bị hàng', 'Xác nhận giao hàng', 'Xác nhận đã giao hàng'];

export default function AdminOrdersPage() {
  const [status, setStatus] = useState(queryParam('status'));
  const [openId, setOpenId] = useState(null);
  const { data, error, reload } = useLoad(() => get('AdminOrders', 'list', { status }), [status]);
  const toast = useToast();

  return (
    <>
      <div className="head">
        <div>
          <h1>Đơn hàng</h1>
          {data && <p>{data.length} đơn{status === '' && ` · ${data.filter((o) => o.status === 0).length} đơn đang chờ xác nhận`}</p>}
        </div>
      </div>
      <div className="tabs">
        <button type="button" className={status === '' ? 'on' : ''} aria-pressed={status === ''} onClick={() => setStatus('')}>Tất cả</button>
        {ORDER_STATUS.map((name, i) => (
          <button type="button" key={name} className={status === String(i) ? 'on' : ''} aria-pressed={status === String(i)} onClick={() => setStatus(String(i))}>{name}</button>
        ))}
      </div>
      <LoadState data={data} error={error} reload={reload} />
      {data?.length === 0 && <Empty icon="receipt" title="Không có đơn nào" text="Chưa có đơn ở trạng thái này." />}
      {data?.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Mã đơn</th><th>Khách</th><th>Ngày đặt</th><th>Thanh toán</th><th>Trạng thái</th><th className="num">Tổng tiền</th><th /></tr></thead>
            <tbody>
              {data.map((o) => (
                <tr key={o.id}>
                  <td className="code">{o.code}</td>
                  <td>{o.customer}</td>
                  <td>{dateTime(o.createdAt)}</td>
                  <td>{o.paymentMethod === 0 ? 'COD' : 'Chuyển khoản'}<br /><small className={o.isPaid ? 'good' : 'muted'}>{o.isPaid ? 'Đã trả' : 'Chưa trả'}</small></td>
                  <td><StatusTag status={o.status} /></td>
                  <td className="num">{money(o.total)}</td>
                  <td><button type="button" className="btn ghost small" onClick={() => setOpenId(o.id)}>{o.status < 4 ? 'Xem và xử lý' : 'Xem'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {openId && <OrderModal id={openId} toast={toast} onClose={() => { setOpenId(null); reload(); }} />}
      {toast.view}
    </>
  );
}

function OrderModal({ id, toast, onClose }) {
  const { data: order, setData: setOrder, error, reload } = useLoad(() => get('AdminOrders', 'detail', { id }), [id]);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const next = async () => {
    setBusy(true);
    setProblem('');
    try {
      setOrder(await post('AdminOrders', 'next', { id, status: order.status }));
      toast.ok('Đã cập nhật đơn hàng.');
    } catch (e) {
      setProblem(e.message);
      reload();
    }
    setBusy(false);
  };

  const waitMoney = order?.status === 0 && order.paymentMethod === 1 && !order.isPaid;
  // Khách đã mở trang trả tiền thì cho bấm: server hỏi lại payOS rồi mới xác nhận
  const mayBePaid = waitMoney && order.paymentStarted;
  // Đơn đã hủy cũng hỏi payOS, vì tiền có thể về sau khi hủy
  const cancelled = order?.status === 5 && order.paymentMethod === 1;
  const askMoney = mayBePaid || (cancelled && order.paymentStarted);
  const cash = useLoad(() => (askMoney ? post('AdminOrders', 'money', { id }) : Promise.resolve(null)), [askMoney]);
  const received = askMoney ? cash.data?.received ?? 0 : 0;
  useEffect(() => {
    if (mayBePaid && cash.data?.isPaid) reload();
  }, [cash.data]);
  return (
    <Modal wide title={order ? 'Đơn ' + order.code : 'Đơn hàng'} onClose={onClose}>
      <LoadState data={order} error={error} reload={reload} />
      {problem && <p className="alert" role="alert">{problem}</p>}
      {order && <OrderDetail order={order} />}
      {askMoney && !cash.data && <p className="note" role="status">{cash.error ? 'Chưa hỏi được payOS nên chưa biết đã nhận bao nhiêu tiền.' : 'Đang hỏi payOS xem đã nhận bao nhiêu tiền...'}</p>}
      {waitMoney && received > 0 && received < order.total && (
        <p className="alert" role="alert"><Icon name="warn" />Đã nhận {money(received)}, còn thiếu {money(order.total - received)}. Khách không trả nốt được thì hoàn lại trong app MB Bank.</p>
      )}
      {cancelled && received > 0 && (
        <p className="alert" role="alert"><Icon name="warn" />Tiền về sau khi hủy, cần hoàn {money(received)} cho khách trong app MB Bank.</p>
      )}
      {waitMoney && !received && (!askMoney || cash.data) && <p className="note">{mayBePaid ? 'Chưa thấy tiền về. Bấm nút dưới để hỏi lại cổng thanh toán, đủ tiền thì đơn được xác nhận.' : 'Khách chưa trả tiền nên chưa xác nhận được.'}</p>}
      {order && order.status < 4 && (
        <div className="actions">
          <button type="button" className="btn ghost small" data-close>Quay lại</button>
          <button type="button" className={busy ? 'btn primary small busy' : 'btn primary small'} disabled={busy || (waitMoney && !mayBePaid)} onClick={next}>{mayBePaid ? 'Kiểm tra tiền và xác nhận' : NEXT[order.status]}</button>
        </div>
      )}
    </Modal>
  );
}
