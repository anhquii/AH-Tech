import { useState } from 'react';
import { money } from '../lib';
import { Icon } from './ui';

/** Thẻ sản phẩm server tìm thấy trong câu trả lời, giá lấy từ CSDL. */
export function ChatProducts({ products }) {
  if (!products?.length) return null;
  return (
    <div className="chat-products">
      {products.map((p) => (
        <a key={p.id} href={`/Product.aspx?id=${p.id}`}>
          <img src={p.image} alt="" loading="lazy" />
          <span><b>{p.name}</b><span>{money(p.price)}</span></span>
        </a>
      ))}
    </div>
  );
}

export const Dots = () => <span className="dots" role="status" aria-label="Đang trả lời"><i /><i /><i /></span>;

export function ChatForm({ onAsk, busy, placeholder, counter }) {
  const [text, setText] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (busy || !text.trim()) return;
    onAsk(text);
    setText('');
  };
  return (
    <form className="chat-form" onSubmit={submit}>
      <input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder={placeholder} aria-label="Câu hỏi cho trợ lý" autoFocus />
      {counter && <small>{text.length}/300</small>}
      <button aria-label="Gửi" disabled={busy || !text.trim()}><Icon name="up" /></button>
    </form>
  );
}

export const AI_NOTE = 'Câu trả lời do AI viết, có thể sai. Hàng và giao hàng là giả lập.';
