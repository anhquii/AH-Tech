import { useEffect, useState } from 'react';
import { dateTime, get, money, openPayment, post, queryParam, useLoad } from '../lib';
import { Confirm, Empty, Icon, LoadState, StatusTag, useToast } from '../components/ui';
import OrderDetail from '../components/OrderDetail';

export default function OrdersPage() {
  const id = queryParam('order') || queryParam('id'); // payOS đưa khách về bằng tham số "order"
  return <div className="wrap block">{id ? <Detail id={id} /> : <List />}</div>;
}

function List() {
  const { data, error, reload } = useLoad(() => get('Orders', 'list'), []);
  return (
    <>
      <div className="head">
        <div>
          <h1>Đơn hàng của tôi</h1>
          {data?.length > 0 && <p>{data.length} đơn. Bấm một đơn để xem tiến trình và thanh toán.</p>}
        </div>
      </div>
      <LoadState data={data} error={error} reload={reload} />
      {data?.length === 0 && (
        <Empty icon="receipt" title="Bạn chưa có đơn hàng nào" text="Đặt hàng xong, đơn sẽ hiện ở đây cùng tiến trình giao.">
          <a href="/Shop.aspx" className="btn small">Bắt đầu mua sắm</a>
        </Empty>
      )}
      {data?.length > 0 && (
        <div className="panel orders">
          <div className="order-row order-head"><span>Mã đơn</span><span>Ngày đặt</span><span>Số lượng</span><span>Trạng thái</span><span className="num">Tổng tiền</span><span /></div>
          {data.map((o) => (
            <a key={o.id} className="order-row" href={`/Orders.aspx?id=${o.id}`}>
              <b>{o.code}</b>
              <span className="num">{dateTime(o.createdAt)}</span>
              <span>{o.itemCount} sản phẩm</span>
              <StatusTag status={o.status} />
              <span className="price">{money(o.total)}</span>
              <Icon name="next" />
            </a>
          ))}
        </div>
      )}
    </>
  );
}

/** Câu báo dưới khung chuyển khoản. */
function payNote({ received, isClosed, expired, total }) {
  if (received > 0) {
    const text = `Đã nhận ${money(received)}, còn thiếu ${money(Math.max(0, total - received))}.`;
    return isClosed ? text + ' Mã QR đã đóng, hãy liên hệ cửa hàng.' : text;
  }
  if (expired) return 'Đã hết giờ. Đang kiểm tra lần cuối xem tiền đã về chưa.';
  if (isClosed) return 'Mã QR đã đóng. Bấm nút để tạo mã mới.';
  return 'Đang chờ tiền về. Trang này tự cập nhật sau khi bạn trả.';
}

function Detail({ id }) {
  const { data: order, setData: setOrder, error, reload } = useLoad(() => get('Orders', 'detail', { id }), [id]);
  const [askCancel, setAskCancel] = useState(false);
  const [busy, setBusy] = useState(false);
  const [cash, setCash] = useState({ received: 0, isClosed: false }); // Câu trả lời mới nhất của payOS
  const [left, setLeft] = useState(null); // Số giây còn lại để trả tiền
  const [round, setRound] = useState(0); // Tăng lên để bắt đầu lượt hỏi mới
  const toast = useToast();
  const waiting = order?.status === 0 && order.paymentMethod === 1 && !order.isPaid;
  const expired = waiting && left === 0;
  const asking = waiting && (order.paymentStarted || expired);
  const { received, isClosed } = cash;

  // Server cho biết còn bao nhiêu giây, trình duyệt chỉ đếm lùi. Giờ máy khách sai cũng không sao
  useEffect(() => {
    if (order?.paySecondsLeft == null) {
      setLeft(null);
      return undefined;
    }
    const end = Date.now() + order.paySecondsLeft * 1000;
    const tick = () => setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [order]);

  // Đã mở trang trả tiền, hoặc vừa hết giờ, thì 5 giây hỏi server một lần, tối đa 10 phút
  useEffect(() => {
    if (!asking) return undefined;
    let timer, stopped = false;
    const until = Date.now() + 10 * 60 * 1000;
    const ask = async () => {
      try {
        const result = await post('Payment', 'check', { id: Number(id) });
        if (stopped) return;
        setCash(result);
        if (result.isCancelled) {
          reload();
          return;
        }
        if (result.isPaid) {
          toast.ok('Đã nhận được tiền. Cảm ơn bạn!');
          reload();
          return;
        }
      } catch {
        // Lỡ một lần thì lần sau hỏi lại
      }
      if (!stopped && Date.now() < until) timer = setTimeout(ask, 5000);
    };
    ask();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [asking, expired, id, round]);

  const pay = async () => {
    setBusy(true);
    try {
      if (await openPayment(id)) return;
      reload();
    } catch (e) {
      toast.fail(e);
      reload();
    }
    setBusy(false);
  };

  const act = async (action, message) => {
    try {
      setOrder(await post('Orders', action, { id: Number(id) }));
      toast.ok(message);
    } catch (e) {
      toast.fail(e);
      reload();
    }
  };

  if (!order) return <LoadState data={order} error={error} reload={reload} />;
  const pending = order.status === 0;

  return (
    <>
      <a href="/Orders.aspx" className="back"><Icon name="back" />Đơn hàng của tôi</a>
      <div className="head">
        <div>
          <h1>Đơn {order.code}</h1>
          <p>Đặt lúc {dateTime(order.createdAt)}</p>
        </div>
        <button type="button" className="btn ghost small" onClick={() => { reload(); setRound((n) => n + 1); }}><Icon name="reload" />Cập nhật trạng thái</button>
      </div>
      {waiting && (
        <section className="transfer">
          <div>
            <span className="fake">TIỀN LÀ THẬT · HÀNG VÀ GIAO HÀNG LÀ GIẢ LẬP</span>
            <h2>Chuyển khoản bằng mã QR</h2>
            <dl><dt>Số tiền</dt><dt>Nội dung</dt><dd className="num">{money(order.total)}</dd><dd className="code">{order.code}</dd></dl>
            {!expired && !received && left !== null && (
              <p className="pay-left" role="timer">Còn <b>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</b> để trả. Quá giờ đơn tự hủy.</p>
            )}
            {asking && <p className="pay-wait" role="status">{payNote({ received, isClosed, expired, total: order.total })}</p>}
          </div>
          <button type="button" className={busy ? 'btn light busy' : 'btn light'} disabled={busy || (expired && !received) || (isClosed && received > 0)} onClick={pay}>Trả tiền bằng mã QR</button>
        </section>
      )}
      <OrderDetail order={order} />
      {pending && !order.isPaid && (
        <div className="cancel-row">
          Chỉ hủy được khi đơn còn Chờ xác nhận và chưa trả tiền.
          <button type="button" className="btn danger small" onClick={() => setAskCancel(true)}>Hủy đơn hàng</button>
        </div>
      )}
      {askCancel && (
        <Confirm
          title={`Hủy đơn ${order.code}?`} text="Đơn sẽ chuyển sang trạng thái Đã hủy. Việc này không hoàn tác được." yes="Hủy đơn" danger
          onYes={() => act('cancel', 'Đã hủy đơn hàng.')} onClose={() => setAskCancel(false)}
        />
      )}
      {toast.view}
    </>
  );
}
