import { useEffect, useState } from 'react';
import { post } from '../lib';

const KEY = 'ahtech-chat';
const owner = () => document.body.dataset.uid ?? '';

/** Cuộc trò chuyện của đúng người đang đăng nhập. Đổi tài khoản thì bỏ, để người sau không đọc được. */
function restore() {
  let saved = null;
  try {
    saved = JSON.parse(sessionStorage.getItem(KEY));
  } catch { /* dữ liệu hỏng thì coi như chưa có */ }
  if (saved?.owner !== owner() || !Array.isArray(saved.messages)) return [];
  // Đổi trang lúc trợ lý đang trả lời thì câu trả lời đó mất
  if (saved.messages.at(-1)?.role === 'user') {
    return [...saved.messages, { role: 'bot', text: 'Câu trả lời bị ngắt khi chuyển trang. Bạn hỏi lại nhé.', error: true }];
  }
  return saved.messages;
}

/** Phần dùng chung của khung chat nhỏ và trang trợ lý. Tin nhắn nằm trong sessionStorage nên đi theo khi đổi trang. */
export default function useChat() {
  const [messages, setMessages] = useState(restore); // { role: 'user' | 'bot', text, error, products }
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    sessionStorage.setItem(KEY, JSON.stringify({ owner: owner(), messages }));
  }, [messages]);

  const ask = async (text) => {
    const question = text.trim();
    if (!question || busy) return;

    // Gửi kèm vài tin gần nhất để trợ lý hiểu câu hỏi nối tiếp. Bỏ các tin báo lỗi.
    const history = messages.filter((m) => !m.error).slice(-6).map(({ role, text }) => ({ role, text }));
    setMessages((list) => [...list, { role: 'user', text: question }]);
    setBusy(true);
    try {
      const data = await post('Chat', 'ask', { question, history });
      setMessages((list) => [...list, { role: 'bot', text: data.answer, products: data.products }]);
    } catch (err) {
      setMessages((list) => [...list, { role: 'bot', text: err.message, error: true }]);
    } finally {
      setBusy(false);
    }
  };

  return { messages, busy, ask, clear: () => setMessages([]) };
}
