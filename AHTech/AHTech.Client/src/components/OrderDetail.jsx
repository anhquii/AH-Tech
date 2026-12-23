import { ORDER_STATUS, PAYMENT, PAY_MINUTES, dateTime, money } from '../lib';
import { Icon, StatusTag } from './ui';

/** Chi tiết đơn, dùng chung cho khách và Admin. */
export default function OrderDetail({ order }) {
  const steps = order.status === 5 ? [0, 5] : [0, 1, 2, 3, 4];
  return (
    <>
      <div className="panel">
      <ol className="steps">
        {steps.map((s) => {
          const done = order.history.find((h) => h.status === s);
          return (
            <li key={s} className={done ? (s === 5 ? 'done bad' : 'done') : ''}>
              <b>{ORDER_STATUS[s]}</b>
              <small>{done ? dateTime(done.changedAt) : 'Chưa tới'}</small>
            </li>
          );
        })}
      </ol>
      {order.autoCancelled && <p className="alert info why"><Icon name="info" />Tự hủy vì quá {PAY_MINUTES} phút chưa trả tiền.</p>}
      </div>
      <div className="two">
        <div className="panel">
          <h3 className="over">Nhận hàng</h3>
          <p><b>{order.receiver.name} · {order.receiver.phone}</b></p>
          <p>{order.receiver.address}</p>
        </div>
        <div className="panel">
          <h3 className="over">Thanh toán</h3>
          <p><b>{PAYMENT[order.paymentMethod]}</b></p>
          <p className="tags">
            <span className={order.isPaid ? 'tag ok' : 'tag line'}>{order.isPaid ? 'Đã thanh toán' : 'Chưa thanh toán'}</span>
            <StatusTag status={order.status} />
          </p>
          {order.paidAt && <p className="muted">Nhận tiền lúc {dateTime(order.paidAt)}</p>}
        </div>
      </div>
      <div className="table-wrap">
        <table className="table order-items">
          <thead><tr><th>Sản phẩm</th><th className="num">Giá</th><th className="num">SL</th><th className="num">Thành tiền</th></tr></thead>
          <tbody>
            {order.items.map((i) => (
              <tr key={i.productId}>
                <td>{i.productName}<br /><small className="muted code">{i.sku}</small></td>
                <td className="num">{money(i.unitPrice)}</td>
                <td className="num">{i.quantity}</td>
                <td className="num">{money(i.unitPrice * i.quantity)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr><td colSpan="3">Tổng cộng, miễn phí vận chuyển</td><td className="num price">{money(order.total)}</td></tr></tfoot>
        </table>
      </div>
    </>
  );
}
