import { Fragment, useEffect, useRef, useState } from 'react';
import { userKind } from '../lib';
import Ant from './Ant';
import { AI_NOTE, ChatForm, ChatProducts, Dots } from './ChatParts';
import { Icon } from './ui';
import useChat from './useChat';
import useMood from './useMood';

const GREETING = userKind() === 'admin'
  ? 'Chào bạn, mình là Kiến Không Ngủ, trợ lý của AH! Tech. Bạn cần xem gì về đơn hàng, kho hay sản phẩm?'
  : 'Chào bạn, mình là Kiến Không Ngủ, trợ lý của AH! Tech. Bạn đang tìm điện thoại, laptop hay bàn phím?';

/** Nút "Hỏi Kiến" ở góc màn hình. Bấm vào thì mở khung chat nhỏ, có nút mở rộng sang trang riêng. */
export default function ChatWidget() {
  // Trang trợ lý bấm "Thu nhỏ" thì về đây với #tro-ly, mở sẵn khung
  const [open, setOpen] = useState(location.hash === '#tro-ly');
  const { messages, busy, ask } = useChat();
  const mood = useMood(messages, busy, open);
  const logRef = useRef(null);

  // Nút "Hỏi Kiến" ở trang chủ và chân trang cũng mở khung này
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener('open-chat', show);
    return () => window.removeEventListener('open-chat', show);
  }, []);

  // Có tin mới thì cuộn xuống cuối
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, busy, open]);

  if (!open) {
    return (
      <div className="chat">
        <button type="button" className="btn chat-toggle" onClick={() => setOpen(true)}><Ant mood={mood} />Hỏi Kiến</button>
      </div>
    );
  }

  const here = encodeURIComponent(location.pathname + location.search);
  return (
    <div className="chat">
      <section className="chat-box" aria-label="Kiến Không Ngủ, trợ lý AH! Tech" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
        <header>
          <span className="chat-face"><Ant mood={mood} /></span>
          <span className="chat-name"><b>Kiến Không Ngủ</b><small>Trợ lý AH! Tech · {busy ? 'Đang trả lời...' : 'Sẵn sàng'}</small></span>
          <a className="round" href={`/Assistant.aspx?from=${here}`} aria-label="Mở rộng thành trang riêng" title="Mở rộng"><Icon name="expand" /></a>
          <button type="button" className="round plain" aria-label="Đóng" onClick={() => setOpen(false)}><Icon name="close" /></button>
        </header>
        <div className="chat-log" aria-live="polite" ref={logRef}>
          <p className="chat-msg bot">{GREETING}</p>
          {messages.map((m, i) => (
            <Fragment key={i}>
              <p className={`chat-msg ${m.role}${m.error ? ' bad' : ''}`}>{m.text}</p>
              <ChatProducts products={m.products} />
            </Fragment>
          ))}
          {busy && <p className="chat-msg bot"><Dots /></p>}
        </div>
        <ChatForm onAsk={ask} busy={busy} placeholder="Nhập câu hỏi" />
        <p className="chat-note">{AI_NOTE}</p>
      </section>
    </div>
  );
}
