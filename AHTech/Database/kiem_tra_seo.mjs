// Kiểm tra phần dành cho Google và khung xem trước link. Chỉ đọc, không đổi dữ liệu, nên chạy được cả trên host.
// Cách chạy: node kiem_tra_seo.mjs http://localhost:5080
const BASE = (process.argv[2] ?? 'http://localhost:5080').replace(/\/$/, '');
const SUFFIX = 'Bài tập lớn, hàng giả lập.';
let failed = 0;
const check = (name, ok, extra = '') => {
  if (!ok) failed++;
  console.log(ok ? 'ĐẠT  ' : 'HỎNG ', name, ok ? '' : extra);
};

const decode = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&#([0-9]+);/g, (_, n) => String.fromCodePoint(n))
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

async function page(path) {
  const r = await fetch(BASE + path);
  const raw = await r.text();
  // Đọc nội dung một thẻ meta theo name hoặc property
  const meta = (name) => {
    const tag = raw.match(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`));
    return tag ? decode(tag[1]) : null;
  };
  return {
    path, status: r.status, cache: r.headers.get('cache-control') ?? '', type: r.headers.get('content-type') ?? '', raw, meta,
    title: decode(raw.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '').trim(),
    canonical: decode(raw.match(/<link rel="canonical" href="([^"]*)"/)?.[1] ?? ''),
    // Nội dung thấy được khi chưa chạy JavaScript: bỏ mọi khối script
    body: decode(raw.replace(/<head>[\s\S]*?<\/head>/, '').replace(/<script[\s\S]*?<\/script>/g, '')),
    data: JSON.parse(raw.match(/<script type="application\/json" id="page-data">([\s\S]*?)<\/script>/)?.[1] ?? '{}'),
    hidden: /noindex/.test(meta('robots') ?? ''),
  };
}
const api = async (action, params = {}) =>
  (await fetch(`${BASE}/Api/Catalog.ashx?` + new URLSearchParams({ action, ...params }))).json();
const vnd = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.') + '₫';

const all = await api('search');
const p1 = await api('detail', { id: 1 });
const trial = all.find((p) => p.sku === 'BP-THU-01');

// --- Thẻ trong <head> ---
const home = await page('/');
const shop = await page('/Shop.aspx');
const apple = await page('/Shop.aspx?category=1&brand=1');
const product = await page('/Product.aspx?id=1&utm_source=zalo&fbclid=x');

check('Tiêu đề trang chủ', home.title === 'AH Tech: điện thoại, laptop, bàn phím', home.title);
check('Tiêu đề Cửa hàng', shop.title === 'Sản phẩm | AH! Tech', shop.title);
check('Tiêu đề theo danh mục và hãng', apple.title === 'Điện thoại Apple | AH! Tech', apple.title);
check('Tiêu đề là tên sản phẩm', product.title === `${p1.name} | AH! Tech`, product.title);

check('/ và /Default.aspx có chung địa chỉ chính',
  /^https?:\/\/[^/]+\/$/.test(home.canonical) && (await page('/Default.aspx')).canonical === home.canonical, home.canonical);
check('Đuôi utm_source, fbclid không lọt vào địa chỉ chính', product.canonical.endsWith('/Product.aspx?id=1'), product.canonical);
check('Đảo thứ tự bộ lọc vẫn ra một địa chỉ',
  apple.canonical.endsWith('/Shop.aspx?category=1&brand=1') && (await page('/Shop.aspx?brand=1&category=1')).canonical === apple.canonical, apple.canonical);

for (const p of [home, shop, apple, product]) {
  check('Google được phép đưa lên: ' + p.path, !p.hidden && p.canonical !== '');
  check('Mô tả ghi rõ hàng giả lập: ' + p.path, (p.meta('description') ?? '').endsWith(SUFFIX), p.meta('description'));
  check('Khung xem trước khớp tiêu đề và mô tả: ' + p.path,
    p.meta('og:title') === p.title && p.meta('og:description') === p.meta('description') && p.meta('og:url') === p.canonical);
  check('Ảnh xem trước là địa chỉ đầy đủ: ' + p.path, /^https?:\/\//.test(p.meta('og:image') ?? ''), p.meta('og:image'));
}
check('Mô tả sản phẩm mở đầu bằng giá', (product.meta('description') ?? '').startsWith(`Giá ${vnd(p1.price)}. `), product.meta('description'));
check('Ảnh xem trước là ảnh sản phẩm', (product.meta('og:image') ?? '').endsWith(p1.image));
check('Có ảnh xem trước của trang chủ', (home.meta('og:image') ?? '').endsWith('/Content/img/og-home.jpg')
  && (await fetch(BASE + '/Content/img/og-home.jpg')).status === 200);

for (const path of ['/Login.aspx', '/Register.aspx', '/Assistant.aspx', '/Forbidden.aspx', '/Error.html', '/khong-co',
  '/Product.aspx?id=99999', '/Shop.aspx?q=apple', '/Shop.aspx?category=99', `/Product.aspx?id=${trial?.id}`])
  check('Google không đưa lên: ' + path, (await page(path)).hidden);

// --- Icon và tên web trên trang tìm kiếm ---
// Google không nhận icon SVG, và muốn địa chỉ icon đứng yên nên không có đuôi ?v=
const icons = [...home.raw.matchAll(/<link [^>]*rel="icon"[^>]*>/g)].map((m) => m[0].match(/href="([^"]*)"/)[1]);
check('Trang chủ khai đúng một icon PNG, địa chỉ cố định', icons.join() === '/Content/favicon.png', icons.join());
const bytes = async (path) => { const r = await fetch(BASE + path); return r.ok ? Buffer.from(await r.arrayBuffer()) : Buffer.alloc(24); };
const png = await bytes('/Content/favicon.png');
check('Icon PNG vuông, từ 48px trở lên', png.toString('latin1', 1, 4) === 'PNG' && png.readUInt32BE(16) === png.readUInt32BE(20) && png.readUInt32BE(16) >= 48);
check('Có favicon.ico ở gốc web', (await bytes('/favicon.ico')).readUInt32LE(0) === 0x00010000);
const siteOf = (p) => JSON.parse(p.raw.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1] ?? '{}');
const site = siteOf(home);
check('Trang chủ khai tên web cho Google', site['@type'] === 'WebSite' && site.name === 'AH! Tech' && site.url === home.canonical, JSON.stringify(site));
check('Chỉ trang chủ khai tên web', !siteOf(shop)['@type'] && !siteOf(product)['@type']);

// --- Nội dung server in sẵn ---
check('Trang Sản phẩm có sẵn tên', product.body.includes(`<h1>${p1.name}</h1>`));
check('Trang Sản phẩm có sẵn giá và mô tả', product.body.includes(vnd(p1.price)) && product.body.includes(p1.description));
check('Trang Sản phẩm có sẵn đủ thông số', p1.specs.length > 0 && p1.specs.every((s) => product.body.includes(s.name) && product.body.includes(s.value)));
check('Trang Sản phẩm không còn chữ Đang tải', !product.body.includes('Đang tải'));
check('Dữ liệu gửi cho React đúng món', product.data.product?.name === p1.name);

// Cửa hàng: danh sách server in phải trùng danh sách React sẽ xin từ API
const linksOf = (p) => [...new Set([...p.body.matchAll(/\/Product\.aspx\?id=(\d+)/g)].map((m) => Number(m[1])))];
for (const [query, filter] of [['', {}], ['?category=1&brand=1', { category: 1, brands: 1 }], ['?category=abc', { category: 'abc' }],
  ['?category=<b>', { category: 'abc' }], ['?brand=<b>', { brands: 'NaN' }], ['?category=1&category=2', { category: 1 }],
  ['?brand=abc', { brands: 'NaN' }], ['?brand=0', { brands: 0 }], ['?q=apple', { q: 'apple' }]]) {
  const p = await page('/Shop.aspx' + query);
  const want = (await api('search', filter)).map((x) => x.id);
  check('Cửa hàng in đúng danh sách: ' + (query || 'không lọc'),
    p.status === 200 && linksOf(p).join() === want.join() && p.data.products?.map((x) => x.id).join() === want.join(), linksOf(p).join());
}
// Món thử thanh toán giá 10.000₫ không được tính vào câu giới thiệu
const real = all.filter((p) => p !== trial);
check('Mô tả Cửa hàng không tính món thử thanh toán', (shop.meta('description') ?? '').startsWith(
  `Sản phẩm: ${real.length} sản phẩm, giá từ ${vnd(Math.min(...real.map((p) => p.price)))}.`), shop.meta('description'));
if (trial && !real.some((p) => p.brandId === trial.brandId))
  check('Google không đưa lên trang hãng chỉ có món thử', (await page('/Shop.aspx?brand=' + trial.brandId)).hidden);
// Giá và tồn kho nằm trong trang, nên bấm Quay lại phải tải trang mới
for (const p of [home, shop, product]) check('Trình duyệt không giữ bản cũ: ' + p.path, p.cache.includes('no-store'), p.cache);
const phones = await page('/Shop.aspx?category=1');
check('Cửa hàng có sẵn tiêu đề, tên và giá', phones.body.includes('<h1>Điện thoại</h1>')
  && all.filter((p) => p.categoryId === 1).every((p) => phones.body.includes(p.name) && phones.body.includes(vnd(p.price))));
const attack = await page('/Shop.aspx?q=' + encodeURIComponent('</script><script>alert(1)</script>"'));
check('Từ khóa có mã lạ không chạy được', attack.status === 200 && !attack.raw.includes('<script>alert(1)'));

const star = all.find((p) => p.sku === 'BP-KEY-01');
check('Trang chủ có đúng một tiêu đề lớn', home.body.match(/<h1/g)?.length === 1 && home.body.includes('Công nghệ dành cho bạn'));
check('Trang chủ có sẵn 8 món nổi bật', linksOf(home).length === 8 && home.data.featured?.length === 8, linksOf(home).join());
check('Trang chủ có sẵn món giới thiệu', home.body.includes(`<h2>${star.name}</h2>`) && home.body.includes(vnd(star.price)) && home.data.star?.id === star.id);

// --- File cho Google ---
const robots = await page('/robots.txt');
check('robots.txt', robots.status === 200 && robots.type.includes('text/plain') && /^Disallow: \/Admin\/$/m.test(robots.raw)
  && /^Sitemap: https?:\/\/\S+\/sitemap\.xml$/m.test(robots.raw) && !robots.raw.includes('/Api'), robots.raw.slice(0, 200));
const map = await page('/sitemap.xml');
const locs = [...map.raw.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => decode(m[1]));
const paths = locs.map((l) => l.replace(/^https?:\/\/[^/]+/, ''));
check('sitemap.xml là XML, địa chỉ đầy đủ, không trùng', map.status === 200 && map.type.includes('xml') && locs.length > 0
  && locs.every((l) => /^https?:\/\//.test(l)) && new Set(locs).size === locs.length);
check('sitemap có đủ món đang bán, trừ món thử thanh toán',
  paths.filter((p) => p.startsWith('/Product.aspx?id=')).sort().join() === all.filter((p) => p !== trial).map((p) => '/Product.aspx?id=' + p.id).sort().join());
check('sitemap có trang chủ, Cửa hàng và menu', ['/', '/Shop.aspx', '/Shop.aspx?category=1&brand=1'].every((p) => paths.includes(p)));
check('sitemap không có trang riêng tư', !paths.some((p) => /Login|Register|Admin|Cart|Orders|Checkout/.test(p)));
const pages = await Promise.all(paths.map(page));
const wrong = pages.filter((p, i) => p.status !== 200 || p.hidden || p.canonical !== locs[i]).map((p) => p.path);
check('Mọi trang trong sitemap đều mở được và đúng địa chỉ chính', pages.length > 0 && wrong.length === 0, wrong.join(' '));

console.log(failed ? `\nCó ${failed} mục HỎNG.` : '\nĐẠT hết.');
process.exitCode = failed ? 1 : 0;
