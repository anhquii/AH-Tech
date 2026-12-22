import { useEffect, useRef, useState } from 'react';
import { ORDER_STATUS } from '../lib';

// Nét vẽ của từng icon, lấy từ bảng Icon trên canvas
const ICON = {
  receipt: 'M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1zM16 8H8M16 12H8M13 16H8',
  inbox: 'M22 12h-6l-2 3h-4l-2-3H2M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z',
  warn: 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
  truck: 'M1 3h15v13H1zM16 8h4l3 3v5h-7zM5.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  close: 'M18 6 6 18M6 6l12 12',
  check: 'M20 6 9 17l-5-5',
  back: 'M15 6l-6 6 6 6',
  next: 'M9 6l6 6-6 6',
  up: 'M12 19V5M5 12l7-7 7 7',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  bag: 'M6 7h12l1 14H5zM9 7V5a3 3 0 0 1 6 0v2',
  trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
  cash: 'M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 12h.01M18 12h.01',
  bank: 'M2 5h20v14H2zM2 10h20',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  reload: 'M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5',
  expand: 'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7',
  shrink: 'M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7',
};
export const Icon = ({ name }) => <svg className="ic" viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[name]} /></svg>;

/** Khung chờ hoặc lỗi. Có dữ liệu rồi thì không hiện gì. Chờ dưới 0,3 giây thì CSS chưa cho khung chờ hiện ra. */
export function LoadState({ data, error, reload, cards }) {
  if (error) {
    return (
      <div className="load-error" role="alert">
        <i><Icon name="warn" /></i>
        <b>Không tải được dữ liệu</b>
        <span>{error}</span>
        {reload && <button type="button" className="btn ghost small" onClick={reload}><Icon name="reload" />Thử lại</button>}
      </div>
    );
  }
  if (data) return null;
  return (
    <div className={cards ? 'grid wait' : 'panel wait'} role="status" aria-label="Đang tải">
      {[...Array(cards || 5)].map((_, i) => (cards
        ? <div className="card" key={i}><span className="sk thumb" /><span className="sk short" /><span className="sk" /><span className="sk half" /></div>
        : <span className="sk" key={i} />))}
    </div>
  );
}

/** Trang không có gì: icon, một câu nói chuyện gì đang xảy ra, và nút đi tiếp. */
export function Empty({ icon, title, text, children }) {
  return (
    <div className="empty">
      <i><Icon name={icon} /></i>
      <b>{title}</b>
      <span>{text}</span>
      {children}
    </div>
  );
}

/** Thông báo ở góc trên phải. Thành công tự tắt sau 4 giây, lỗi phải bấm đóng. */
export function useToast() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (toast?.kind !== 'ok') return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  return {
    ok: (text) => setToast({ text, kind: 'ok' }),
    fail: (error) => setToast({ text: error.message, kind: 'bad' }),
    view: toast && (
      <div className={`toast ${toast.kind}`} role={toast.kind === 'bad' ? 'alert' : 'status'}>
        <i><Icon name={toast.kind === 'bad' ? 'warn' : 'check'} /></i>
        <span>{toast.text}</span>
        <button type="button" aria-label="Đóng thông báo" onClick={() => setToast(null)}><Icon name="close" /></button>
      </div>
    ),
  };
}

/**
 * Cửa sổ nổi. Đóng bằng nút X, phím Esc hoặc bấm ra nền tối.
 * Đã gõ gì vào form bên trong thì hỏi lại trước khi đóng. Nút "Quay lại" gắn data-close để đi qua bước hỏi này.
 */
export function Modal({ title, onClose, children, wide }) {
  const ref = useRef(null);
  const changed = useRef(false);
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    ref.current.showModal();
  }, []);

  const tryClose = () => (changed.current ? setAsking(true) : onClose());

  return (
    <>
      <dialog
        ref={ref} className={wide ? 'modal wide' : 'modal'} aria-label={title}
        onClose={onClose}
        onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); tryClose(); } }}
        onClick={(e) => { if (e.target === ref.current || e.target.closest('[data-close]')) tryClose(); }}
      >
        <div className="modal-in" onChange={() => { changed.current = true; }}>
          <div className="modal-head">
            <h2>{title}</h2>
            <button type="button" className="round" aria-label="Đóng" data-close><Icon name="close" /></button>
          </div>
          {children}
        </div>
      </dialog>
      {asking && (
        <Confirm
          title="Bỏ thay đổi?" text="Những gì bạn vừa nhập chưa được lưu." yes="Bỏ thay đổi" danger
          onYes={onClose} onClose={() => setAsking(false)}
        />
      )}
    </>
  );
}

/** Hộp hỏi lại. Việc không hoàn tác được thì truyền danger để nút màu đỏ. */
export function Confirm({ title, text, yes, danger, onYes, onClose }) {
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    await onYes();
    onClose();
  };
  return (
    <Modal title={title} onClose={onClose}>
      <p>{text}</p>
      <div className="actions">
        <button type="button" className="btn ghost small" data-close>Quay lại</button>
        <button type="button" className={`btn small ${danger ? 'red' : 'primary'}${busy ? ' busy' : ''}`} disabled={busy} onClick={run}>{yes}</button>
      </div>
    </Modal>
  );
}

export function Quantity({ value, max = 9999, onChange, disabled }) {
  return (
    <div className="qty">
      <button type="button" aria-label="Giảm" disabled={disabled || value <= 1} onClick={() => onChange(value - 1)}><Icon name="minus" /></button>
      <span>{value}</span>
      <button type="button" aria-label="Tăng" disabled={disabled || value >= max} onClick={() => onChange(value + 1)}><Icon name="plus" /></button>
    </div>
  );
}

export function StatusTag({ status }) {
  return <span className={`tag s${status}`}>{ORDER_STATUS[status]}</span>;
}
