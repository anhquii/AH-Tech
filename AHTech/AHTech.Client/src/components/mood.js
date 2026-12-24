/** Nét mặt tạm của kiến giữ trong bao lâu, tính bằng mili giây. */
export const FLASH_MS = { talk: 2500, happy: 2000 };

/** Chọn nét mặt. Đang chờ trả lời thì luôn là "đang nghĩ". */
export const pickMood = (busy, flash) => (busy ? 'think' : flash ?? 'idle');

/** Chờ xong thì làm mặt gì: có câu trả lời thì mấp máy miệng, báo lỗi thì thôi. */
export const flashAfter = (message) => (message?.role === 'bot' && !message.error ? 'talk' : null);
