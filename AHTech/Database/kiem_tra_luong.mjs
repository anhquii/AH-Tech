// Kiểm tra tự động các luật bán hàng qua web đang chạy.
// Cách chạy: node kiem_tra_luong.mjs http://localhost:5080
// Chạy xong hãy chạy lại bảy file SQL 01 đến 07 để có dữ liệu sạch.
// Phần chuyển khoản dùng một payOS giả do chính bài này dựng lên, không tốn tiền. Trước khi mở web phải đặt:
// Phần tự hủy lùi giờ đặt bằng sqlcmd, nên chỉ chạy được với CSDL ở máy này. Web nối vào CSDL khác thì đặt tên đó ở biến AHTECH_DB.
//   AHTECH_PAYOS_URL=http://localhost:5099, AHTECH_PAYOS_CLIENT_ID=thu, AHTECH_PAYOS_API_KEY=thu, AHTECH_PAYOS_CHECKSUM_KEY=khoa-thu
import fs from 'node:fs';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { createHmac } from 'node:crypto';

const BASE = process.argv[2] ?? 'http://localhost:5080';
const doc = fs.readFileSync(new URL('./TAI_KHOAN_DEMO.md', import.meta.url), 'utf8');
const accounts = [...doc.matchAll(/\| (\S+@\S+) \| `(.+?)` \|/g)].map((m) => ({ email: m[1], password: m[2] }));
let failed = 0;
const decode = (s) => s.replace(/&#([0-9]+);/g, (_, n) => String.fromCharCode(n));
const check = (name, ok, extra = '') => {
  if (!ok) failed++;
  console.log(ok ? 'ĐẠT  ' : 'HỎNG ', name, ok ? '' : extra);
};

class Client {
  cookie = '';
  async raw(url, options = {}) {
    const r = await fetch(BASE + url, { redirect: 'manual', ...options, headers: { cookie: this.cookie, ...options.headers } });
    for (const c of r.headers.getSetCookie()) if (c.startsWith('ASP.NET_SessionId=') ) this.cookie = c.split(';')[0];
    return r;
  }
  async form(url, fields) {
    const html = await (await this.raw(url)).text();
    const body = new URLSearchParams();
    for (const m of html.matchAll(/<input type="hidden" name="([^"]+)"[^>]*value="([^"]*)"/g)) body.set(m[1], m[2]);
    for (const [k, v] of Object.entries(fields)) body.set(k, v);
    return this.raw(url, { method: 'POST', body });
  }
  login(a) { return this.form('/Login.aspx', { txtEmail: a.email, txtPassword: a.password, btnLogin: 'x' }); }
  async get(api, action, params = {}) {
    const r = await this.raw(`/Api/${api}.ashx?` + new URLSearchParams({ action, ...params }));
    return { status: r.status, data: await r.json().catch(() => null) };
  }
  async post(api, action, body) {
    const r = await this.raw(`/Api/${api}.ashx?action=${action}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    return { status: r.status, data: await r.json().catch(() => null) };
  }
}

const [adminAcc, minhAcc, lanAcc] = accounts;
const guest = new Client(), admin = new Client(), minh = new Client(), lan = new Client();

// --- Trang và quyền ---
for (const p of ['/', '/Shop.aspx', '/Product.aspx?id=1', '/Login.aspx', '/Register.aspx']) check('Mở ' + p, (await guest.raw(p)).status === 200);
check('Khách lạ vào giỏ bị chuyển sang đăng nhập', (await guest.raw('/Cart.aspx')).headers.get('location')?.includes('Login.aspx'));
check('Khách lạ gọi API giỏ bị chặn', (await guest.get('Cart', 'get')).status === 401);
check('Sai mật khẩu không vào được', (await new Client().login({ ...adminAcc, password: 'sai-mat-khau' })).status === 200);
check('Admin đăng nhập', (await admin.login(adminAcc)).headers.get('location')?.includes('/Admin/Default'));
check('Minh đăng nhập', (await minh.login(minhAcc)).status === 302);
check('Lan đăng nhập', (await lan.login(lanAcc)).status === 302);
check('Khách không gọi được API Admin', (await minh.get('AdminOrders', 'list')).status === 403);
check('Admin không có giỏ hàng', (await admin.get('Cart', 'get')).status === 403);
for (const p of ['/Cart.aspx', '/Checkout.aspx', '/Orders.aspx']) check('Minh mở ' + p, (await minh.raw(p)).status === 200);
for (const p of ['/Admin/Orders.aspx', '/Admin/Products.aspx', '/Admin/Inventory.aspx', '/Admin/Customers.aspx', '/Admin/CustomerDetail.aspx?id=2']) check('Admin mở ' + p, (await admin.raw(p)).status === 200);
const evil = await new Client().form('/Login.aspx?returnUrl=//evil.test', { txtEmail: minhAcc.email, txtPassword: minhAcc.password, btnLogin: 'x' });
check('Không bị dẫn sang trang lạ sau đăng nhập', !evil.headers.get('location')?.includes('evil'));

// --- Đăng ký ---
const mail = `test${Date.now()}@ahtech.test`, phone = '09' + String(Date.now()).slice(-8);
const reg = { txtName: 'Người Thử', txtEmail: mail, txtPhone: phone, txtPassword: 'ThuNghiem1', txtConfirm: 'ThuNghiem1', btnRegister: 'x' };
check('Đăng ký mới', (await guest.form('/Register.aspx', reg)).status === 302);
check('Đăng ký trùng email bị chặn', decode(await (await guest.form('/Register.aspx', reg)).text()).includes('Email đã được sử dụng'));

// --- Cookie và chặn đoán mật khẩu ---
const marks = (await new Client().login(lanAcc)).headers.getSetCookie().filter((c) => /^(ASP\.NET_SessionId|AHSignedIn)=/.test(c));
check('Cookie chỉ có cờ Secure khi chạy https', marks.length === 2 && marks.every((c) => /;\s*secure/i.test(c) === BASE.startsWith('https:')), marks.join(' | '));
// Tài khoản riêng, vì cuối phần này nó bị chặn 15 phút
const triedAcc = { email: 'khoa-' + mail, password: 'ThuNghiem1' };
await guest.form('/Register.aspx', { ...reg, txtEmail: triedAcc.email, txtPhone: '08' + phone.slice(2) });
for (let i = 0; i < 9; i++) await new Client().login({ ...triedAcc, password: 'sai-' + i });
check('Sai 9 lần vẫn đăng nhập đúng được', (await new Client().login(triedAcc)).status === 302);
const tries = await Promise.all(Array.from({ length: 10 }, (_, i) => new Client().login({ ...triedAcc, email: i % 2 ? triedAcc.email.toUpperCase() : triedAcc.email, password: 'sai-' + i })));
check('Đăng nhập đúng thì đếm lại từ đầu', !decode(await tries.at(-1).text()).includes('quá 10 lần'));
const lockedOut = await new Client().login(triedAcc);
check('Sai 10 lần thì bị chặn, kể cả khi nhập đúng', lockedOut.status === 200 && decode(await lockedOut.text()).includes('quá 10 lần'), lockedOut.status);
const wideLetter = await new Client().login({ ...triedAcc, email: triedAcc.email.replace('t', '\uff54') });
check('Đổi kiểu chữ trong email không lách được', wideLetter.status === 200, wideLetter.status);
check('Tài khoản khác cùng mạng không bị chặn', (await new Client().login(lanAcc)).status === 302);

// --- Tìm và lọc ---
const asus = (await guest.get('Catalog', 'search', { q: 'ASUS', category: 2, min: 10000000, max: 20000000 })).data;
check('Lọc Laptop ASUS 10 đến 20 triệu', asus.length === 1 && asus[0].sku === 'LT-ASU-02', JSON.stringify(asus));
check('Tìm theo tên hãng', (await guest.get('Catalog', 'search', { q: 'keychron' })).data.length === 3);

// --- Hết hàng ---
const find = async (sku) => (await guest.get('Catalog', 'search')).data.find((p) => p.sku === sku);
const out = await find('DT-XIA-01');
check('Hàng hết vẫn hiện với số 0', out?.available === 0);
check('Không thêm được hàng hết', (await minh.post('Cart', 'add', { id: out.id, quantity: 1 })).status === 400);

// --- Hai khách tranh chiếc cuối ---
const last = await find('BP-ASU-01');
check('Azoth còn đúng 1', last.available === 1);
const receiver = { name: 'Người Nhận', phone: '0911111111', address: '1 Đường Thử' };
const order = (p, qty = 1, method = 0, requestId = crypto.randomUUID()) => ({
  requestId, buyNowProductId: p.id, buyNowQuantity: qty, receiver, paymentMethod: method, expectedTotal: p.price * qty });
const race = await Promise.all([minh.post('Orders', 'place', order(last)), lan.post('Orders', 'place', order(last))]);
check('Hai khách cùng đặt chiếc cuối, chỉ một người được', race.filter((r) => r.status === 200).length === 1, JSON.stringify(race));
check('Sau đó thành Hết hàng', (await find('BP-ASU-01')).available === 0);
const winner = race[0].status === 200 ? minh : lan, loser = winner === minh ? lan : minh;
const raceId = race.find((r) => r.status === 200).data.id;
check('Không xem được đơn người khác', (await loser.get('Orders', 'detail', { id: raceId })).status === 404);
check('Không hủy được đơn người khác', (await loser.post('Orders', 'cancel', { id: raceId })).status === 404);
check('Hủy đơn chờ xác nhận', (await winner.post('Orders', 'cancel', { id: raceId })).data.status === 5);
check('Hủy xong đặt lại được', (await find('BP-ASU-01')).available === 1);

// --- Bấm đặt hàng hai lần ---
const key = await find('BP-KEY-01'), rid = crypto.randomUUID();
const twice = await Promise.all([minh.post('Orders', 'place', order(key, 2, 0, rid)), minh.post('Orders', 'place', order(key, 2, 0, rid))]);
check('Bấm đặt hai lần chỉ có một đơn', twice[0].data.id === twice[1].data.id && twice[0].status === 200, JSON.stringify(twice));
check('Sai tổng tiền bị chặn', (await minh.post('Orders', 'place', { ...order(key), expectedTotal: 1 })).status === 400);
check('Số lượng âm bị chặn', (await minh.post('Orders', 'place', order(key, -1))).status === 400);
check('Đặt quá kho bị chặn', (await minh.post('Orders', 'place', order(key, 999))).status === 400);

// --- Admin xử lý đơn và kho ---
const id = twice[0].data.id;
const stock = async (sku, c) => (await admin.get('AdminInventory', 'stock', { category: c })).data.find((r) => r.sku === sku);
const s0 = await stock('BP-KEY-01', 3);
const dbl = await Promise.all([0, 1].map(() => admin.post('AdminOrders', 'next', { id, status: 0 })));
check('Bấm xác nhận hai lần chỉ một lần thành công', dbl.filter((r) => r.status === 200).length === 1);
const s1 = await stock('BP-KEY-01', 3);
check('Kho trừ đúng một lần', s1.remaining === s0.remaining - 2 && s1.processing === s0.processing + 2, JSON.stringify([s0, s1]));
check('Đã xác nhận thì khách không hủy được', (await minh.post('Orders', 'cancel', { id })).status === 400);
await admin.post('AdminOrders', 'next', { id, status: 1 });
await admin.post('AdminOrders', 'next', { id, status: 2 });
const s2 = await stock('BP-KEY-01', 3);
check('Đang giao không trừ kho thêm', s2.shipping === s0.shipping + 2 && s2.processing === s0.processing && s2.remaining === s1.remaining);
const done = (await admin.post('AdminOrders', 'next', { id, status: 3 })).data;
const s3 = await stock('BP-KEY-01', 3);
check('Đã giao thì cộng Đã bán, COD thành đã trả', s3.sold === s0.sold + 2 && s3.remaining === s1.remaining && done.isPaid && done.history.length === 5);
check('Đơn kết thúc không đi tiếp', (await admin.post('AdminOrders', 'next', { id, status: 4 })).status === 400);

// --- Chuyển khoản qua payOS giả ---
const links = new Map(); // Mã thanh toán -> { amount, paid, status }
const payos = { down: false, payOnCancel: false, partOnCancel: false, badRequest: '' };
const fakePayos = http.createServer(async (req, res) => {
  let text = '';
  for await (const part of req) text += part;
  const reply = (code, data = null, status = 200) => {
    res.writeHead(status, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ code, desc: code === '00' ? 'success' : 'lỗi', data }));
  };
  if (payos.down) return reply('99', null, 500);
  if (req.headers['x-client-id'] !== 'thu' || req.headers['x-api-key'] !== 'thu') return reply('401', null, 401);
  const [, code, cancel] = req.url.match(/^\/v2\/payment-requests(?:\/(\d+)(\/cancel)?)?$/) ?? [];
  if (!code) {
    const b = JSON.parse(text);
    const signed = `amount=${b.amount}&cancelUrl=${b.cancelUrl}&description=${b.description}&orderCode=${b.orderCode}&returnUrl=${b.returnUrl}`;
    if (createHmac('sha256', 'khoa-thu').update(signed).digest('hex') !== b.signature) payos.badRequest = 'sai chữ ký';
    if (b.description.length > 9) payos.badRequest = 'nội dung quá 9 ký tự';
    if (Object.keys(b).some((k) => k.startsWith('buyer'))) payos.badRequest = 'gửi thông tin khách';
    if (payos.badRequest || links.has(String(b.orderCode))) return reply('20');
    links.set(String(b.orderCode), { amount: b.amount, paid: 0, status: 'PENDING' });
    return reply('00', { orderCode: b.orderCode, status: 'PENDING', checkoutUrl: 'http://localhost:5099/web/' + b.orderCode });
  }
  const link = links.get(code);
  if (!link) return reply('101');
  if (link.broken) return reply('99', null, 500);
  if (cancel) {
    if (payos.payOnCancel) Object.assign(link, { paid: link.amount, status: 'PAID' });
    if (link.status !== 'PENDING') return reply('102');
    link.status = 'CANCELLED';
    if (payos.partOnCancel) link.paid = 1000;
  }
  return reply('00', { orderCode: Number(code), amount: link.amount, amountPaid: link.paid, amountRemaining: link.amount - link.paid, status: link.status });
});
await new Promise((ok) => fakePayos.listen(5099, ok));

const buy = async () => (await minh.post('Orders', 'place', order(key, 1, 1))).data.id;
const start = (id, who = minh) => who.post('Payment', 'start', { id });
const verify = (id, who = minh) => who.post('Payment', 'check', { id });
const confirmOrder = (id) => admin.post('AdminOrders', 'next', { id, status: 0 });
const linkOf = (r) => links.get(r.data?.url?.split('/').pop());
const detail = async (id) => (await minh.get('Orders', 'detail', { id })).data;

const p1 = await buy();
check('Không còn đường giả lập đã chuyển khoản', (await minh.post('Orders', 'transfer', { id: p1 })).status === 404);
check('Chưa trả tiền thì Admin chưa xác nhận được', (await confirmOrder(p1)).status === 400);
const opened = await start(p1);
check('Tạo được link trả tiền, đúng chữ ký và số tiền', opened.status === 200 && linkOf(opened)?.amount === key.price && !payos.badRequest, payos.badRequest + JSON.stringify(opened));
check('Bấm trả tiền lần nữa dùng lại link cũ', (await start(p1)).data?.url === opened.data?.url);
check('Khách khác không tạo được link', (await start(p1, lan)).status === 404);
check('Khách khác không kiểm tra được', (await verify(p1, lan)).status === 404);
check('Khách lạ không gọi được thanh toán', (await verify(p1, guest)).status === 401);
check('Tự gõ status=PAID không thành đã trả', (await minh.raw(`/Orders.aspx?order=${p1}&code=00&status=PAID`)).status === 200 && !(await detail(p1)).isPaid);
check('Chưa có tiền thì vẫn chưa trả', (await verify(p1)).data?.isPaid === false);
Object.assign(linkOf(opened) ?? {}, { paid: 1000, status: 'UNDERPAID' });
const part = await verify(p1);
check('Chuyển thiếu: báo số đã nhận, chưa tính đã trả', part.data?.isPaid === false && part.data?.received === 1000, JSON.stringify(part));
check('Chuyển thiếu thì Admin chưa xác nhận được', (await confirmOrder(p1)).status === 400);
check('Chuyển thiếu thì khách chưa hủy được', (await minh.post('Orders', 'cancel', { id: p1 })).status === 400);
Object.assign(linkOf(opened) ?? {}, { status: 'CANCELLED' });
check('Link đóng mà đã nhận một phần thì không tạo link mới', (await start(p1)).status === 400);
Object.assign(linkOf(opened) ?? {}, { paid: key.price, status: 'PAID' });
payos.down = true;
check('payOS lỗi thì báo 503, đơn không đổi', (await verify(p1)).status === 503 && !(await detail(p1)).isPaid);
check('payOS lỗi thì chưa cho hủy đơn đã có link', (await minh.post('Orders', 'cancel', { id: p1 })).status === 503);
check('payOS lỗi thì Admin chưa xác nhận được', (await confirmOrder(p1)).status === 503);
payos.down = false;
check('Tiền về đủ thì thành đã trả', (await verify(p1)).data?.isPaid === true && (await detail(p1)).paidAt != null);
check('Đã trả thì không tạo thêm link', !(await start(p1)).data?.url);
check('Đã trả thì khách không tự hủy được', (await minh.post('Orders', 'cancel', { id: p1 })).status === 400);
check('Đã trả thì Admin xác nhận được', (await confirmOrder(p1)).status === 200);

const p2 = await buy(), o2 = await start(p2);
Object.assign(linkOf(o2) ?? {}, { paid: key.price, status: 'PAID' });
check('Khách đóng trang sau khi trả: Admin bấm xác nhận thì web tự hỏi payOS', (await confirmOrder(p2)).data?.isPaid === true);

const p3 = await buy(), o3 = await start(p3);
check('Hủy đơn chưa trả thì hủy luôn link', (await minh.post('Orders', 'cancel', { id: p3 })).data?.status === 5 && linkOf(o3)?.status === 'CANCELLED');
check('Đơn đã hủy không tạo được link', (await start(p3)).status === 400);

const p4 = await buy();
await start(p4);
payos.payOnCancel = true;
check('Tiền về đúng lúc bấm hủy thì đơn không bị hủy', (await minh.post('Orders', 'cancel', { id: p4 })).status !== 200 && (await detail(p4)).status === 0);
payos.payOnCancel = false;
check('Sau đó kiểm tra lại thấy đã trả', (await verify(p4)).data?.isPaid === true);

const p5 = await buy(), before5 = links.size;
const both = await Promise.all([start(p5), start(p5)]);
const open5 = [...links.values()].slice(before5).filter((l) => l.status === 'PENDING').length;
check('Bấm trả tiền hai lần cùng lúc chỉ còn một link dùng được', open5 === 1 && both[0].data?.url === both[1].data?.url, JSON.stringify(both));
Object.assign(linkOf(both[0]) ?? {}, { status: 'CANCELLED' });
const again = await start(p5);
check('Hủy ở trang payOS rồi trả lại thì có link mới', again.status === 200 && again.data?.url !== both[0].data?.url);
check('Đơn COD không tạo được link', (await start((await minh.post('Orders', 'place', order(key))).data.id)).status === 400);
// --- Đơn chuyển khoản tự hủy sau 3 phút ---
const thu = await find('BP-THU-01');
const buyThu = async (method = 1) => (await minh.post('Orders', 'place', order(thu, 1, method))).data.id;
/** Lùi giờ đặt trong CSDL để khỏi chờ thật. */
const age = (...ids) => execFileSync('sqlcmd', ['-S', '.\\SQLEXPRESS', '-E', '-I', '-b', '-d', process.env.AHTECH_DB ?? 'AHTech', '-Q',
  `UPDATE Orders SET CreatedAt = DATEADD(SECOND, -200, CreatedAt) WHERE Id IN (${ids.join(',')})`]);
const moneyOf = (id, who = admin) => who.post('AdminOrders', 'money', { id });

const fresh = await detail(await buyThu());
check('Đơn chuyển khoản mới còn gần 180 giây', fresh.paySecondsLeft > 170 && fresh.paySecondsLeft <= 180, fresh.paySecondsLeft);
const cod = await buyThu(0);
check('Đơn COD không có hạn trả tiền', (await detail(cod)).paySecondsLeft === null);
check('Khách tự hủy trong hạn thì không ghi là tự hủy', (await detail(p3)).autoCancelled === false);

// Đơn lỗi được tạo trước, để chắc rằng nó không chặn các đơn phía sau
const broken = await buyThu(), brokenLink = linkOf(await start(broken));
const noLink = await buyThu();
const unpaid = await buyThu(), unpaidLink = linkOf(await start(unpaid));
const partial = await buyThu(), partialOpen = await start(partial), partialLink = linkOf(partialOpen);
const paid = await buyThu(), paidLink = linkOf(await start(paid));
const odd = await buyThu(), oddLink = linkOf(await start(odd));
Object.assign(brokenLink, { broken: true });
Object.assign(partialLink, { paid: 1000, status: 'UNDERPAID' });
Object.assign(paidLink, { paid: thu.price, status: 'PAID' });
Object.assign(oddLink, { status: 'PROCESSING' });
const before = (await find('BP-THU-01')).available;
age(broken, noLink, unpaid, partial, paid, odd, cod);
// Không ai mở đơn. Đồng hồ trong web 15 giây quét một lần. Xem bằng danh sách, vì danh sách không hỏi payOS
const statusOf = async (id) => (await minh.get('Orders', 'list')).data.find((o) => o.id === id);
for (let i = 0; i < 25 && !((await statusOf(unpaid)).status === 5 && (await statusOf(paid)).isPaid); i++) await new Promise((ok) => setTimeout(ok, 1000));
check('Quá giờ, chưa mở mã QR: web tự hủy', (await statusOf(noLink)).status === 5);
check('Quá giờ, chưa có đồng nào: đóng mã QR rồi hủy đơn', (await statusOf(unpaid)).status === 5 && unpaidLink.status === 'CANCELLED');
check('Quá giờ nhưng đã đủ tiền: ghi đã trả, không hủy', (await statusOf(paid)).isPaid && (await statusOf(paid)).status === 0);
check('Quá giờ, đã nhận một phần: không hủy, không đóng mã', (await statusOf(partial)).status === 0 && partialLink.status === 'UNDERPAID');
check('Quá giờ, payOS lỗi: chưa hủy, không chặn đơn khác', (await statusOf(broken)).status === 0);
check('Quá giờ, payOS báo đang xử lý: chưa hủy', (await statusOf(odd)).status === 0 && oddLink.status === 'PROCESSING');
check('Đơn COD quá 3 phút không bị hủy', (await statusOf(cod)).status === 0);
check('Hủy xong nhả đúng hai chiếc', (await find('BP-THU-01')).available === before + 2);
const gone = await detail(unpaid);
check('Đơn tự hủy có ghi lý do và lịch sử', gone.autoCancelled === true && gone.history.at(-1).status === 5 && gone.paySecondsLeft === null);
brokenLink.broken = false;
check('payOS hết lỗi thì lượt sau hủy tiếp', (await verify(broken)).data?.isCancelled === true && (await statusOf(broken)).status === 5);

const onPage = await buyThu();
age(onPage);
check('Trang đơn hỏi lúc hết giờ thì hủy ngay', (await verify(onPage)).data?.isCancelled === true && (await detail(onPage)).status === 5);
const tooLate = await buyThu();
age(tooLate);
check('Hết giờ thì không mở được mã QR', (await start(tooLate)).status === 400);
check('Hết giờ mà đã nhận một phần thì vẫn mở lại được mã cũ', (await start(partial)).data?.url === partialOpen.data.url);
check('Admin không xác nhận được đơn thiếu tiền', (await confirmOrder(partial)).status === 400);

const raced = await buyThu(), racedLink = linkOf(await start(raced));
payos.payOnCancel = true;
age(raced);
await verify(raced);
check('Tiền về đủ đúng lúc web đóng mã: không hủy', (await statusOf(raced)).status === 0 && racedLink.status === 'PAID');
payos.payOnCancel = false;
check('Sau đó đơn thành đã trả', (await verify(raced)).data?.isPaid === true);
const racedPart = await buyThu();
await start(racedPart);
payos.partOnCancel = true;
age(racedPart);
await verify(racedPart);
payos.partOnCancel = false;
check('Tiền về một phần đúng lúc web đóng mã: không hủy', (await statusOf(racedPart)).status === 0);

const closed = await buyThu(), closedLink = linkOf(await start(closed));
closedLink.status = 'CANCELLED';
const closedState = await verify(closed);
check('Khách hủy ở trang payOS khi còn giờ: báo mã đã đóng, đơn còn', closedState.data?.isClosed === true && (await statusOf(closed)).status === 0);

Object.assign(unpaidLink, { paid: thu.price, status: 'PAID' });
await verify(unpaid);
check('Tiền về sau khi hủy: đơn vẫn Đã hủy, không ghi đã trả', (await statusOf(unpaid)).status === 5 && !(await statusOf(unpaid)).isPaid);
const late = await moneyOf(unpaid);
check('Tiền về sau khi hủy: Admin thấy số tiền cần hoàn', late.data?.received === thu.price && late.data.isPaid === false, JSON.stringify(late));
check('Admin thấy số tiền khách chuyển thiếu', (await moneyOf(partial)).data?.received === 1000);
check('Khách không gọi được phần xem tiền của Admin', (await moneyOf(partial, minh)).status === 403);
const thuRow = await stock('BP-THU-01', 3);
check('Kho báo thêm số khách còn đặt được', thuRow.available === (await find('BP-THU-01')).available && thuRow.available < thuRow.remaining, JSON.stringify(thuRow));

fakePayos.close();
fakePayos.closeAllConnections();

// --- Giỏ hàng ---
const akko = await find('BP-AKK-01'), logi = await find('BP-LOG-01');
await minh.post('Cart', 'add', { id: akko.id, quantity: 2 });
await minh.post('Cart', 'add', { id: logi.id, quantity: 1 });
let cart = (await minh.post('Cart', 'select', { id: logi.id, selected: false })).data;
check('Tổng tiền chỉ tính món được chọn', cart.selectedTotal === akko.price * 2);
const co = (await minh.get('Orders', 'checkout')).data;
check('Đặt hàng tự điền thông tin lần trước', co.receiver.name === 'Người Nhận' && co.lines.length === 1);
const rookie = new Client();
await rookie.login({ email: mail, password: reg.txtPassword });
const first = (await rookie.get('Orders', 'checkout', { id: akko.id, quantity: 1 })).data?.receiver;
check('Khách mới: tự điền họ tên và số điện thoại lúc đăng ký', first?.name === reg.txtName && first.phone === phone && first.address === '', JSON.stringify(first));
await admin.post('AdminProducts', 'active', { id: logi.id, active: false });
cart = (await minh.get('Cart', 'get')).data;
check('Ngừng bán vẫn nằm trong giỏ nhưng có nhãn', cart.lines.find((l) => l.product.id === logi.id).problem === 'Ngừng bán');
check('Ngừng bán không hiện ở cửa hàng', !(await find('BP-LOG-01')));
const sitemap = async () => (await guest.raw('/sitemap.xml')).text();
check('Ngừng bán: trang báo 404 và biến khỏi sitemap', (await guest.raw('/Product.aspx?id=' + logi.id)).status === 404
  && (await sitemap()).includes(`id=${akko.id}<`) && !(await sitemap()).includes(`id=${logi.id}<`));
await admin.post('AdminProducts', 'active', { id: logi.id, active: true });
const fromCart = await minh.post('Orders', 'place', { ...order(akko, 2), buyNowProductId: 0, buyNowQuantity: 0 });
check('Đặt từ giỏ', fromCart.status === 200, JSON.stringify(fromCart));
cart = (await minh.get('Cart', 'get')).data;
check('Chỉ xóa khỏi giỏ món đã đặt', cart.lines.length === 1 && cart.lines[0].product.id === logi.id);

// --- Sản phẩm ---
const np = { id: 0, sku: 'TEST-' + Date.now(), name: 'Sản phẩm thử', categoryId: 3, brandId: 1, price: 500000, description: '', images: ['/Content/img/keyboard-1.svg'], specs: [{ name: 'Kiểu', value: '60%' }] };
const created = await admin.post('AdminProducts', 'save', np);
check('Thêm sản phẩm, kho bằng 0', created.status === 200 && (await find(np.sku)).available === 0);
check('Trùng SKU bị chặn', (await admin.post('AdminProducts', 'save', np)).status === 400);
check('Giá 0 bị chặn', (await admin.post('AdminProducts', 'save', { ...np, sku: 'X1', price: 0 })).status === 400);
const ed = await admin.post('AdminProducts', 'save', { ...np, id: created.data.id, name: 'Tên mới', price: 600000 });
check('Sửa sản phẩm', ed.status === 200 && (await find(np.sku)).name === 'Tên mới', JSON.stringify(ed));
// Mô tả dài nhất được phép, có dấu nháy, xuống dòng và mã lạ: thẻ mô tả vẫn gọn, trang vẫn đọc được
const long = ('Máy "xịn" </script><b>\n' + 'mô tả dài '.repeat(190)).trim();
await admin.post('AdminProducts', 'save', { ...np, id: created.data.id, name: 'Tên mới', price: 600000, description: long });
const longPage = await (await guest.raw('/Product.aspx?id=' + created.data.id)).text();
const longMeta = decode(longPage.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '').replace(/&quot;/g, '"');
check('Mô tả dài: thẻ mô tả gọn và vẫn ghi hàng giả lập', longMeta.length <= 160 && longMeta.startsWith('Giá 600.000₫. Máy "xịn"') && longMeta.endsWith('Bài tập lớn, hàng giả lập.'), longMeta);
check('Mô tả có mã lạ không phá khối dữ liệu', JSON.parse(longPage.match(/id="page-data">([\s\S]*?)<\/script>/)?.[1] ?? '{}').product?.description === long);
const fake = new FormData(); fake.append('file', new Blob(['<html>xin chao</html>']), 'a.png');
check('File giả làm ảnh bị chặn', (await admin.raw('/Api/AdminProducts.ashx?action=upload', { method: 'POST', headers: { 'X-Requested-With': 'AHTech' }, body: fake })).status === 400);

// --- Phiếu nhập ---
const pid = created.data.id, date = new Date().toLocaleDateString('sv-SE');
const mk = async (q) => (await admin.post('AdminInventory', 'create', { importDate: date, items: [{ productId: pid, quantity: q }] })).data.id;
const r1 = await mk(5);
check('Phiếu chưa xác nhận thì chưa cộng kho', (await find(np.sku)).available === 0);
const cf = await Promise.all([0, 1].map(() => admin.post('AdminInventory', 'confirm', { id: r1 })));
check('Xác nhận phiếu hai lần chỉ cộng một lần', cf.filter((r) => r.status === 200).length === 1 && (await find(np.sku)).available === 5);
check('Đã xác nhận thì không hoàn tác được', (await admin.post('AdminInventory', 'undo', { id: r1 })).status === 400);
const r2 = await mk(9);
check('Hoàn tác phiếu chờ', (await admin.post('AdminInventory', 'undo', { id: r2 })).status === 200 && (await find(np.sku)).available === 5);
check('Hoàn tác rồi không xác nhận được', (await admin.post('AdminInventory', 'confirm', { id: r2 })).status === 400);
check('Phiếu trùng sản phẩm bị chặn', (await admin.post('AdminInventory', 'create', { importDate: date, items: [{ productId: pid, quantity: 1 }, { productId: pid, quantity: 2 }] })).status === 400);

// --- Trợ lý chat. Chưa có key Gemini thì trả 503, có key thì 200. Không được là 500. ---
const chatOk = (s) => s === 200 || s === 503;
check('Chat: câu hỏi rỗng bị chặn', (await guest.post('Chat', 'ask', { question: ' ' })).status === 400);
check('Chat: câu hỏi quá 300 ký tự bị chặn', (await guest.post('Chat', 'ask', { question: 'a'.repeat(301) })).status === 400);
check('Chat: khách lạ hỏi được', chatOk((await guest.post('Chat', 'ask', { question: 'Laptop nào rẻ nhất?' })).status));
check('Chat: khách đã đăng nhập hỏi đơn', chatOk((await minh.post('Chat', 'ask', { question: 'Đơn của tôi tới đâu rồi?', history: [{ role: 'bot', text: 'Chào bạn' }, { role: 'la', text: 'x' }] })).status));
check('Chat: Admin hỏi được', chatOk((await admin.post('Chat', 'ask', { question: 'Có bao nhiêu đơn chờ xác nhận?' })).status));
for (const p of ['/', '/Admin/Orders.aspx']) check('Có khung chat ở ' + p, (await (await admin.raw(p)).text()).includes('data-react="chat"'));

// --- Phân quyền ---
const html = async (c, p) => decode(await (await c.raw(p)).text());
const guestHome = await html(guest, '/'), minhHome = await html(minh, '/'), adminShop = await html(admin, '/');
check('Khách lạ không thấy Giỏ hàng, Đơn hàng của tôi', !guestHome.includes('/Cart.aspx') && !guestHome.includes('/Orders.aspx'));
check('Khách lạ thấy Đăng ký và Đăng nhập', guestHome.includes('href="/Register.aspx"') && guestHome.includes('href="/Login.aspx"'));
check('Khách hàng không thấy Đăng ký, Đăng nhập', !minhHome.includes('/Register.aspx') && !minhHome.includes('/Login.aspx'));
check('Khách hàng thấy Đơn hàng của tôi và Giỏ hàng', minhHome.includes('Đơn hàng của tôi') && minhHome.includes('href="/Cart.aspx"'));
check('Admin ở trang bán hàng không thấy Giỏ hàng', !adminShop.includes('/Cart.aspx'));
check('Chân trang vẫn có danh mục', guestHome.includes('/Shop.aspx?category=1') && guestHome.includes('Tất cả sản phẩm'));

// Bấm một ô trên trang Phân quyền. Gửi kèm mọi ô đang tick, như trình duyệt thật.
// fake: { menu, role } để sửa tay hai ô ẩn của ô được bấm.
async function setCell(c, menuId, roleId, on, fake) {
  const page = await (await c.raw('/Admin/Permissions.aspx')).text();
  const body = new URLSearchParams();
  for (const m of page.matchAll(/<input type="hidden" name="([^"]+)"[^>]*value="([^"]*)"/g)) body.set(m[1], m[2]);
  let target;
  for (const [tag] of page.matchAll(/<input[^>]*type="checkbox"[^>]*>/g)) {
    const name = tag.match(/name="([^"]+)"/)?.[1];
    if (!name || tag.includes('disabled')) continue;
    const mine = tag.includes(`data-cell="${menuId}-${roleId}"`);
    if (mine) target = name;
    if (mine ? on : tag.includes('checked')) body.set(name, 'on');
  }
  body.set('__EVENTTARGET', target);
  if (fake) {
    const prefix = target.slice(0, target.lastIndexOf('$') + 1);
    body.set(prefix + 'hfMenu', fake.menu);
    body.set(prefix + 'hfRole', fake.role);
  }
  return decode(await (await c.raw('/Admin/Permissions.aspx', { method: 'POST', body })).text());
}

const permPage = await html(admin, '/Admin/Permissions.aspx');
check('Admin mở trang Phân quyền', permPage.includes('Bấm vào ô là lưu ngay'));
check('Thanh bên có mục Phân quyền', permPage.includes('href="/Admin/Permissions.aspx"'));
check('Khách hàng mở trang Phân quyền bị chặn', (await minh.raw('/Admin/Permissions.aspx')).headers.get('location')?.includes('Forbidden'));
check('Ô Tổng quan, Phân quyền của Admin và ô Đăng nhập không sửa được',
  !['19-1', '20-1', '24-2'].some((k) => permPage.includes(`data-cell="${k}"`)));
check('Lưu ô Laptop của khách lạ', (await setCell(admin, 2, 2, false)).includes('Đã lưu. Khách chưa đăng nhập không còn thấy “Laptop”.'));
const offHome = await html(guest, '/');
check('Khách lạ mất menu Laptop và các hãng con', !offHome.includes('category=2'));
check('Chỉ ô đó đổi: khách lạ vẫn thấy Điện thoại', offHome.includes('/Shop.aspx?category=1'));
check('Chỉ ô đó đổi: khách hàng vẫn thấy Laptop', (await html(minh, '/')).includes('/Shop.aspx?category=2'));
check('Sửa tay để đổi ô cố định bị từ chối', (await setCell(admin, 2, 2, true, { menu: 20, role: 1 })).includes('Ô này không đổi được.'));
check('Admin vẫn mở được Phân quyền', (await admin.raw('/Admin/Permissions.aspx')).status === 200);
check('Bật lại Laptop', (await setCell(admin, 2, 2, true)).includes('thấy lại “Laptop”'));
check('Khách lạ thấy lại Laptop', (await html(guest, '/')).includes('/Shop.aspx?category=2'));

const forbid = async (c, p) => (await c.raw(p)).headers.get('location')?.includes('Forbidden') === true;
await setCell(admin, 2, 2, false);
check('Tắt Laptop: sitemap bỏ mục Laptop', (await sitemap()).includes('category=1') && !(await sitemap()).includes('category=2'));
check('Khách lạ mở thẳng Laptop bị chặn', await forbid(guest, '/Shop.aspx?category=2'));
check('Địa chỉ khác hoa thường vẫn bị chặn', await forbid(guest, '/shop.aspx?category=2'));
check('Hãng con của Laptop cũng bị chặn', await forbid(guest, '/Shop.aspx?category=2&brand=5'));
check('Thêm tham số vẫn bị chặn', await forbid(guest, '/Shop.aspx?category=2&sort=price'));
check('Đổi thứ tự tham số vẫn bị chặn', await forbid(guest, '/Shop.aspx?brand=5&category=2'));
check('Trang tất cả sản phẩm vẫn mở', (await guest.raw('/Shop.aspx')).status === 200);
check('Khách hàng vẫn mở được Laptop', (await minh.raw('/Shop.aspx?category=2')).status === 200);
await setCell(admin, 2, 2, true);
check('Bật lại thì sitemap có Laptop', (await sitemap()).includes('category=2'));
check('Bật lại thì khách lạ mở được Laptop', (await guest.raw('/Shop.aspx?category=2')).status === 200);

await setCell(admin, 17, 1, false);
check('Tắt Kho hàng: Admin mở Kho hàng bị chặn', await forbid(admin, '/Admin/Inventory.aspx'));
const dash = await html(admin, '/Admin/Default.aspx');
check('Tắt Kho hàng: Tổng quan vẫn mở, thanh bên mất Kho hàng', dash.includes('Tổng quan') && !dash.includes('href="/Admin/Inventory.aspx"'));
check('Tắt Kho hàng: API Tổng quan vẫn chạy', (await admin.get('AdminInventory', 'dashboard')).status === 200);
await setCell(admin, 17, 1, true);

await setCell(admin, 22, 0, false);
check('Tắt Giỏ hàng: khách hàng mở giỏ bị chặn', await forbid(minh, '/Cart.aspx'));
check('Giỏ hàng thêm tham số vẫn bị chặn', await forbid(minh, '/Cart.aspx?x=1'));
check('Thêm / cuối vẫn bị chặn', await forbid(minh, '/Cart.aspx/'));
check('Tắt Giỏ hàng: trang Thanh toán cũng bị chặn', await forbid(minh, '/Checkout.aspx'));
await setCell(admin, 22, 0, true);
check('Bật lại Giỏ hàng', (await minh.raw('/Cart.aspx')).status === 200);

await setCell(admin, 23, 2, false);
check('Tắt Đăng ký: mở trang Đăng ký bị chặn', await forbid(guest, '/Register.aspx'));
check('Đường dẫn thêm phần sau .aspx vẫn bị chặn', await forbid(guest, '/Register.aspx/x'));
check('Tắt Đăng ký: trang Đăng nhập không còn thẻ Đăng ký', !(await html(guest, '/Login.aspx')).includes('/Register.aspx'));
await setCell(admin, 23, 2, true);
check('Ô cố định không chặn: khách lạ vào giỏ vẫn sang đăng nhập', (await guest.raw('/Cart.aspx')).headers.get('location')?.includes('Login.aspx'));

// --- Khách hàng, đăng xuất ---
const sorted = decode(await (await admin.form('/Admin/Customers.aspx', { 'ctl00$MainContent$ddlSort': 'money', __EVENTTARGET: 'ctl00$MainContent$ddlSort' })).text());
check('Sắp xếp khách theo tiền đã chi', sorted.indexOf('Khách Lan') > 0 && sorted.includes('Khách Minh'));
check('Thay đổi bằng GET bị chặn', (await minh.get('Cart', 'add', { id: 1 })).status === 405);
await minh.raw('/Logout.aspx', { method: 'POST' });
check('Đăng xuất', (await minh.get('Cart', 'get')).status === 401);

console.log(failed ? `\n${failed} mục hỏng` : '\nTất cả đều đạt');
process.exitCode = failed ? 1 : 0;
