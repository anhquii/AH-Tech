// Kiểm tra web tự chuyển http sang https và cookie có cờ Secure. Chỉ đọc, không đổi dữ liệu, nên chạy được trên host.
// Chỉ đúng với bản đóng gói (Release). Bản chạy ở máy bằng http không bật hai việc này.
// Cách chạy: node kiem_tra_https.mjs https://ahtech-001-site1.ktempurl.com
// Địa chỉ http khác cổng thì ghi thêm ở sau: node kiem_tra_https.mjs https://localhost:44300 http://localhost:5081
const HTTPS = (process.argv[2] ?? 'https://ahtech-001-site1.ktempurl.com').replace(/\/$/, '');
const HTTP = (process.argv[3] ?? HTTPS.replace('https:', 'http:')).replace(/\/$/, '');
let failed = 0;
const check = (name, ok, extra = '') => {
  if (!ok) failed++;
  console.log(ok ? 'ĐẠT  ' : 'HỎNG ', name, ok ? '' : extra);
};
const open = (url, headers = {}) => fetch(url, { redirect: 'manual', headers });

for (const path of ['/', '/Login.aspx?returnUrl=%2fCart.aspx', '/Shop.aspx?category=1&q=b%C3%A0n%20ph%C3%ADm', '/Api/Catalog.ashx?action=options', '/khong-co']) {
  const r = await open(HTTP + path);
  check('http chuyển sang https: ' + path, r.status === 301 && r.headers.get('location') === HTTPS + path, `${r.status} ${r.headers.get('location')}`);
}
const odd = await open(HTTP + '//evil.test/');
check('Địa chỉ lạ không dẫn ra ngoài web', odd.status === 301 && odd.headers.get('location').startsWith(HTTPS + '/'), odd.headers.get('location'));
check('Mở bằng https thì không chuyển tiếp', (await open(HTTPS + '/')).status === 200);

// Có dấu đã đăng nhập mà không có Session: trang Đăng nhập báo hết phiên và gửi lệnh xóa dấu, nhờ vậy xem được cờ của cookie
const mark = (await open(HTTPS + '/Login.aspx', { cookie: 'AHSignedIn=1' })).headers.getSetCookie().find((c) => c.startsWith('AHSignedIn='));
check('Cookie AHSignedIn có cờ Secure', /;\s*secure/i.test(mark ?? ''), mark);

console.log(failed ? `\nCó ${failed} mục HỎNG.` : '\nĐẠT hết.');
process.exitCode = failed ? 1 : 0;
