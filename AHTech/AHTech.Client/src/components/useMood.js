import { useEffect, useRef, useState } from 'react';
import { FLASH_MS, flashAfter, pickMood } from './mood';

/** Nét mặt của kiến theo cuộc trò chuyện. open là khung chat đang mở, trang trợ lý thì luôn mở. */
export default function useMood(messages, busy, open = true) {
  const [flash, setFlash] = useState(null); // nét mặt tạm: 'talk', 'happy' hoặc null
  const wasBusy = useRef(false);

  // Vừa mở khung thì vui
  useEffect(() => {
    if (open) setFlash('happy');
  }, [open]);

  // Bắt đầu chờ thì bỏ nét mặt cũ, chờ xong thì làm mặt theo câu trả lời
  useEffect(() => {
    if (wasBusy.current !== busy) setFlash(busy ? null : flashAfter(messages.at(-1)));
    wasBusy.current = busy;
  }, [busy, messages]);

  // Hết giờ thì về bình thường
  useEffect(() => {
    if (!flash) return undefined;
    const timer = setTimeout(() => setFlash(null), FLASH_MS[flash]);
    return () => clearTimeout(timer);
  }, [flash]);

  return pickMood(busy, flash);
}
