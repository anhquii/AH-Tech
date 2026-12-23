// Phần tính toán của cuộn trang chủ: trang trôi theo tay, ngừng lăn thì trượt về chỗ dừng gần nhất.

export const BAR = 64; // chiều cao thanh menu dính trên đầu
const QUIET = 200; // ngừng lăn 0,2 giây thì bắt đầu hút
const FORCE = 1.25; // lăn 100px thì trang đi 125px
const FOLLOW = 7; // theo tay: số càng lớn đuổi càng nhanh
const PULL = 5; // hút về: chậm hơn cho êm
const LOW = 620; // cửa sổ thấp hơn thì để cuộn thường

/** Các chỗ dừng. tops là vị trí cuộn đưa từng phần lên sát thanh menu, max là cuối trang. */
export const stopsOf = (tops, max) => [...tops.map((y) => Math.max(0, Math.min(max, Math.ceil(y - 0.01)))), max];

/** Mọi phần đều vừa vùng nhìn thì mới hút, không thì khách không đọc được đoạn bị khuất. */
export const fits = (heights, windowHeight) => windowHeight >= LOW && heights.every((h) => h <= windowHeight - BAR + 1);

/** pos là chỗ đang đứng, target là chỗ muốn tới. */
export const start = (y) => ({ pos: y, target: y, wheelAt: 0, pulled: false, last: null });

/** Khách vừa lăn thêm delta px. */
export function push(state, delta, max, now) {
  if (state.pulled) state.target = state.pos; // đang bị hút thì bỏ đích cũ, theo tay ngay
  state.pulled = false;
  state.target = Math.max(0, Math.min(max, state.target + delta * FORCE));
  state.wheelAt = now;
}

/** Đi thêm một bước cho khung hình lúc now. Trả về true khi đã nằm yên ở chỗ dừng. */
export function advance(state, now, stops) {
  // Chặn ở 0,05 giây để chuyển tab rồi quay lại trang không nhảy vọt
  const dt = Math.min(0.05, Math.max(0, now - (state.last ?? now)) / 1000);
  state.last = now;
  if (!state.pulled && now - state.wheelAt > QUIET) {
    state.pulled = true;
    state.target = stops.reduce((a, b) => (Math.abs(b - state.target) < Math.abs(a - state.target) ? b : a));
  }
  // Mỗi bước đi một phần quãng đường còn lại, nên nhanh lúc đầu và chậm dần khi gần tới
  state.pos += (state.target - state.pos) * (1 - Math.exp(-dt * (state.pulled ? PULL : FOLLOW)));
  if (!state.pulled || Math.abs(state.target - state.pos) >= 0.5) return false;
  state.pos = state.target;
  return true;
}
