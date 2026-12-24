import { useCallback, useEffect, useRef, useState } from 'react';

// ---------- Gọi server ----------

async function send(url, options) {
  const response = await fetch(url, options);
  if (response.status === 401) {
    goToLogin();
    throw new Error('Bạn cần đăng nhập.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message ?? 'Không kết nối được máy chủ.');
  return data;
}

/** Lấy dữ liệu. Ví dụ: get('Cart', 'get') */
export function get(api, action, params = {}) {
  const query = new URLSearchParams({ action, ...params });
  return send(`/Api/${api}.ashx?${query}`);
}

/** Gửi dữ liệu để thay đổi. Ví dụ: post('Cart', 'add', { id: 1, quantity: 2 }) */
export function post(api, action, body) {
  return send(`/Api/${api}.ashx?action=${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

/** Mở trang mã QR của payOS cho một đơn. Trả về false nếu đơn không còn gì để trả. */
export async function openPayment(orderId) {
  const { url } = await post('Payment', 'start', { id: Number(orderId) });
  if (!url) return false;
  // Bấm Quay lại từ payOS thì về trang đơn, và tải lại để không hiện trang cũ trình duyệt còn giữ
  history.replaceState(null, '', '/Orders.aspx?id=' + orderId);
  window.addEventListener('pageshow', (e) => e.persisted && location.reload());
  location.href = url;
  return true;
}

/** Thu ảnh về tối đa 1200px và chuyển sang WebP ngay trên trình duyệt, để ảnh gửi lên host nhẹ. */
async function toWebp(file) {
  const image = await createImageBitmap(file).catch(() => {
    throw new Error('File này không phải ảnh.');
  });
  const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
  if (scale === 1 && file.type === 'image/webp') return file; // Đã gọn sẵn, nén lại chỉ làm mờ thêm
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const pen = canvas.getContext('2d');
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((done) => canvas.toBlob(done, 'image/webp', 0.88));
  // Safari không tạo được WebP thì gửi ảnh gốc, server vẫn nhận JPG và PNG
  return blob?.type === 'image/webp' ? new File([blob], 'anh.webp', { type: blob.type }) : file;
}

export async function uploadImage(file) {
  const form = new FormData();
  form.append('file', await toWebp(file));
  return send('/Api/AdminProducts.ashx?action=upload', {
    method: 'POST',
    headers: { 'X-Requested-With': 'AHTech' },
    body: form,
  });
}

/** Dữ liệu server gửi kèm trong trang, có sẵn ngay lần vẽ đầu nên không phải chờ gọi API. */
export function pageData() {
  return JSON.parse(document.getElementById('page-data')?.textContent || '{}');
}

// ---------- Hook: tải dữ liệu kèm trạng thái đang tải và lỗi ----------

/** initial là dữ liệu server gửi kèm trang. Có nó thì bỏ lần tải đầu, đổi deps mới gọi server. */
export function useLoad(load, deps, initial = null) {
  const [data, setData] = useState(initial);
  const ready = useRef(initial !== null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (ready.current) {
      ready.current = false;
      return;
    }
    let ignore = false; // Bỏ kết quả cũ nếu người dùng đã đổi bộ lọc
    load()
      .then((result) => {
        if (ignore) return;
        setData(result);
        setError('');
      })
      .catch((e) => !ignore && setError(e.message));
    return () => {
      ignore = true;
    };
  }, [...deps, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, setData, error, reload };
}

/** Trả về giá trị sau khi nó đứng yên một lúc. Dùng cho ô tìm: gõ xong mới gọi server, đỡ gọi từng phím. */
export function useDebounced(value, wait = 300) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), wait);
    return () => clearTimeout(timer); // Đổi tiếp trước khi hết giờ thì hủy hẹn cũ, đếm lại từ đầu
  }, [value, wait]);
  return settled;
}

// ---------- Tiện ích ----------

export const money = (n) => n.toLocaleString('vi-VN') + '₫';

export const dateTime = (text) =>
  new Date(text).toLocaleString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).replace(/^(\S+) (\S+)$/, '$2 $1').replace(',', '');

export const queryParam = (name) => new URLSearchParams(location.search).get(name) ?? '';

export const userKind = () => document.body.dataset.user;

export function goToLogin() {
  location.href = '/Login.aspx?returnUrl=' + encodeURIComponent(location.pathname + location.search);
}

/** Báo cho số trên nút Giỏ hàng biết là giỏ vừa đổi. */
export function notifyCart(cart) {
  window.dispatchEvent(new CustomEvent('cart-changed', { detail: cart.lines.length }));
}

export const ORDER_STATUS = [
  'Chờ xác nhận', 'Đã xác nhận', 'Đang chuẩn bị', 'Đang giao', 'Đã giao', 'Đã hủy',
];
export const PAY_MINUTES = 3; // Cùng số với Order.PayMinutes ở server. Giờ thật do server tính, số này chỉ để viết câu
export const PAYMENT = ['Thanh toán khi nhận hàng', 'Chuyển khoản bằng mã QR'];
export const RECEIPT_STATUS = ['Chờ xác nhận', 'Đã xác nhận', 'Đã hoàn tác'];
export const CATEGORIES = [
  { id: 1, name: 'Điện thoại' },
  { id: 2, name: 'Laptop' },
  { id: 3, name: 'Bàn phím' },
];
