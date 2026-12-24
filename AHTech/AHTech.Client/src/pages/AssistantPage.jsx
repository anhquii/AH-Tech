import { useEffect, useRef } from 'react';
import { queryParam, userKind } from '../lib';
import Ant from '../components/Ant';
import { AI_NOTE, ChatForm, ChatProducts, Dots } from '../components/ChatParts';
import { Icon } from '../components/ui';
import useChat from '../components/useChat';
import useMood from '../components/useMood';

const isAdmin = userKind() === 'admin';
const ASKS = isAdmin
  ? ['Có bao nhiêu đơn đang chờ xác nhận?', 'Sản phẩm nào sắp hết hàng?', 'Sản phẩm nào đang ngừng bán?', 'Khi nào thì kho bị trừ?']
  : ['So sánh iPhone 18 Pro Max với Galaxy S25 Ultra giúp mình', 'Laptop dưới 25 triệu cho sinh viên', 'Bàn phím cơ nào gõ êm?', 'Đơn hàng của tôi tới đâu rồi?'];
const HOME = isAdmin ? '/Admin/Default.aspx' : '/Default.aspx';

/** Trang vừa rời để sang đây. Chỉ nhận địa chỉ trong web này, tránh bị dẫn sang trang lạ. */
function backUrl() {
  const from = queryParam('from');
  const url = URL.canParse(from, location.origin) ? new URL(from, location.origin) : null;
  return from && url?.origin === location.origin ? url.origin + url.pathname + url.search : HOME;
}

export default function AssistantPage() {
  const { messages, busy, ask, clear } = useChat();
  const mood = useMood(messages, busy);
  const endRef = useRef(null);
  const empty = messages.length === 0;

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages, busy]);

  return (
    <div className="ask-page">
      <aside>
        <a href={HOME} className="logo" aria-label="AH! Tech, về trang đầu" dangerouslySetInnerHTML={{ __html: document.getElementById('logo').innerHTML }} />
        <button type="button" className="ask-new" disabled={busy || empty} onClick={clear}><Icon name="plus" />Cuộc trò chuyện mới</button>
        <div className="ask-quick">
          <span>HỎI NHANH</span>
          {ASKS.map((q) => <button type="button" key={q} disabled={busy} onClick={() => ask(q)}>{q}</button>)}
        </div>
        <div className="ask-end">
          <a href={HOME}><Icon name="back" />{isAdmin ? 'Về trang quản trị' : 'Về cửa hàng'}</a>
          <p>Cuộc trò chuyện chỉ giữ trong lúc mở trang. {AI_NOTE}</p>
        </div>
      </aside>

      <main id="main">
        <div className="ask-glow" />
        <header>
          <b><Ant mood={mood} />Kiến Không Ngủ<small>Trợ lý AH! Tech</small></b>
          <a className="round" href={backUrl() + '#tro-ly'} aria-label="Thu nhỏ về khung chat" title="Thu nhỏ"><Icon name="shrink" /></a>
        </header>
        {empty ? (
          <div className="ask-empty">
            <Ant mood={mood} />
            <h1>{isAdmin ? 'Hôm nay bạn cần xem gì?' : 'Hôm nay bạn muốn tìm máy gì?'}</h1>
            <ChatForm onAsk={ask} busy={busy} placeholder={isAdmin ? 'Hỏi về đơn hàng, kho hay sản phẩm' : 'Hỏi về điện thoại, laptop, bàn phím hay đơn hàng của bạn'} />
            <div className="ask-chips">{ASKS.map((q) => <button type="button" key={q} onClick={() => ask(q)}>{q}</button>)}</div>
          </div>
        ) : (
          <>
            <div className="ask-log" aria-live="polite">
              {messages.map((m, i) => (m.role === 'user'
                ? <p key={i} className="ask-user">{m.text}</p>
                : (
                  <div key={i} className="ask-bot">
                    <span className="ask-face"><Ant {...(!busy && i === messages.length - 1 ? { mood } : { still: true })} /></span>
                    <div><p className={m.error ? 'bad' : ''}>{m.text}</p><ChatProducts products={m.products} /></div>
                  </div>
                )))}
              {busy && (
                <div className="ask-bot wait-bot"><span className="ask-face"><Ant mood="think" /></span><Dots /><small>Đang xem kho và soạn câu trả lời</small></div>
              )}
              <div ref={endRef} />
            </div>
            <div className="ask-bar">
              <ChatForm onAsk={ask} busy={busy} placeholder="Hỏi tiếp" counter />
              <small>{AI_NOTE}</small>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
