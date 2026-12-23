import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { money } from '../lib';
import { measure, mod, place, sliceAngle, SLICES } from './reel';
import { Icon } from './ui';

const SECONDS = 5; // mỗi món đi qua giữa trong 5 giây
const CHECK = 80; // cứ 80 mili giây xem lại chuột đang nằm trên cái gì
const WAIT = 300; // rời chuột ra 0,3 giây mới chạy tiếp, đủ để rê từ ảnh xuống nút
const EDGE = 0.06; // 6% mỗi mép đã mờ gần hết, không tính là khung

const calm = matchMedia('(prefers-reduced-motion: reduce)');

/**
 * Dải sản phẩm cong chạy từ phải sang trái. Món ở giữa có tên, giá và nút mua bên dưới.
 * Cả dải chỉ có một biến vị trí: pos = 2.5 là đang ở giữa món số 2 và món số 3.
 * Vị trí đổi ở mỗi khung hình nên để trong ref và ghi thẳng vào style, không qua state.
 */
export default function ProductReel({ products, onAdd }) {
  const root = useRef(null);
  const info = useRef(null);
  const tiles = useRef([]); // các khung trên trang
  const move = useRef({ pos: 0, target: null, speed: calm.matches ? 0 : 1, held: false }).current;
  const [size, setSize] = useState(null);
  const [center, setCenter] = useState(0);
  const total = products.length;
  const product = products[center % total];

  useLayoutEffect(() => {
    const watch = new ResizeObserver(([entry]) => entry.contentRect.width > 0 && setSize(measure(entry.contentRect.width)));
    watch.observe(root.current);
    return () => watch.disconnect();
  }, []);

  // Chỉ dừng khi chuột nằm trên khung nhìn thấy được, hoặc trên cụm tên, giá, nút.
  // Phải hỏi lại liên tục, vì khung tự chạy và trang có thể cuộn trong khi chuột đứng yên.
  useEffect(() => {
    let mouse = null;
    let lastOn = 0;
    const onMove = (e) => { mouse = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null; };
    const onLeave = () => { mouse = null; };
    const isOn = () => {
      if (info.current.querySelector(':focus-visible')) return true; // đang dùng bàn phím
      const hit = mouse && document.elementFromPoint(...mouse);
      if (!hit) return false;
      if (info.current.contains(hit)) return true;
      const box = root.current.getBoundingClientRect();
      const x = (mouse[0] - box.left) / box.width;
      return root.current.contains(hit) && x > EDGE && x < 1 - EDGE;
    };
    const timer = setInterval(() => {
      const now = performance.now();
      if (isOn()) {
        move.held = true;
        lastOn = now;
      } else if (now - lastOn > WAIT) move.held = false;
    }, CHECK);
    window.addEventListener('pointermove', onMove);
    document.documentElement.addEventListener('mouseleave', onLeave);
    return () => {
      clearInterval(timer);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
    };
  }, [move]);

  // Chuyển động
  useLayoutEffect(() => {
    if (!size) return;
    let frame = 0;
    let last = 0;

    const draw = () => {
      for (const { slot, k, item } of place(move.pos, size.count, total)) {
        const tile = tiles.current[slot];
        const angle = (move.pos - k) * size.pitch;
        const hidden = Math.abs(angle) > size.limit;
        tile.style.visibility = hidden ? 'hidden' : '';
        // Xoay thẳng từng lát. Nếu xoay cả khung rồi xoay lát bên trong, trình duyệt phải tự xếp lớp 3D
        // và thỉnh thoảng vẽ thiếu một dải, thành vệt trắng chớp.
        if (!hidden) [...tile.children].forEach((slice, i) => { slice.style.transform = turn(size.radius, angle + sliceAngle(i, size.unit)); });
        tile.dataset.k = k;
        const { image } = products[item];
        if (tile.dataset.image !== image) {
          tile.dataset.image = image;
          tile.querySelectorAll('img').forEach((img) => { img.src = image; });
        }
      }
      setCenter(mod(Math.round(move.pos), total));
    };

    const tick = (now) => {
      // Chuyển tab rồi quay lại thì khoảng cách hai lần vẽ rất dài, nên chặn ở 0,05 giây để dải không vọt đi
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      if (move.target !== null) {
        move.pos += (move.target - move.pos) * (calm.matches ? 1 : Math.min(1, dt * 7));
        if (Math.abs(move.target - move.pos) < 0.002) {
          move.pos = move.target;
          move.target = null;
        }
      } else {
        const speed = move.held || calm.matches ? 0 : 1;
        move.speed += (speed - move.speed) * Math.min(1, dt * 6); // chậm dần rồi mới dừng
        move.pos += (dt / SECONDS) * move.speed;
      }
      draw();
      frame = requestAnimationFrame(tick);
    };

    draw();
    // Cuộn qua khỏi dải thì ngừng vẽ cho đỡ tốn máy
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    seen.observe(root.current);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [size, products, total, move]);

  const step = (by) => { move.target = Math.round(move.target ?? move.pos) + by; };

  // Bấm khung ở giữa thì mở sản phẩm, bấm khung bên thì đưa món đó vào giữa
  const pick = (e) => {
    const k = Number(e.currentTarget.dataset.k);
    if (k === Math.round(move.pos)) location.href = `/Product.aspx?id=${products[mod(k, total)].id}`;
    else move.target = k;
  };

  // Các khung chỉ vẽ lại khi đổi cỡ cửa sổ, không vẽ lại mỗi lần đổi món ở giữa
  const band = useMemo(() => size && Array.from({ length: size.count }, (_, slot) => (
    <div
      key={slot} className="reel-tile" onClick={(e) => pick(e)} ref={(el) => { tiles.current[slot] = el; }}
      style={{ width: size.w, height: size.h, marginLeft: -size.w / 2, marginTop: -size.h / 2, perspective: size.camera }}
    >
      {Array.from({ length: SLICES }, (_, i) => <Slice key={i} i={i} size={size} />)}
    </div>
  )), [size, products]);

  const soldOut = product.available <= 0;
  return (
    <div className="reel" ref={root}>
      <div className="reel-band" aria-hidden="true">{band}</div>
      <div className="reel-info" ref={info}>
        <div key={product.id} className="reel-text">
          <h3>{product.name}</h3>
          <span className="price">{money(product.price)}</span>
          <span className={soldOut ? 'stock out' : 'stock'}>{soldOut ? 'Hết hàng' : 'Còn hàng'}</span>
        </div>
        <div className="reel-buttons">
          <button type="button" className="round" aria-label="Món trước" onClick={() => step(-1)}><Icon name="back" /></button>
          <button type="button" className="btn small" disabled={soldOut} onClick={() => onAdd(product)}>
            {soldOut ? 'Hết hàng' : <><Icon name="plus" />Thêm vào giỏ</>}
          </button>
          <a href={`/Product.aspx?id=${product.id}`} className="btn ghost small">Xem chi tiết</a>
          <button type="button" className="round" aria-label="Món sau" onClick={() => step(1)}><Icon name="next" /></button>
        </div>
      </div>
    </div>
  );
}

/** Đặt một miếng lên mặt trụ: tiến về phía người xem tới trục, xoay quanh trục, rồi lùi lại mặt trụ. */
const turn = (radius, angle) => `translateZ(${radius}px) rotateY(${angle}deg) translateZ(${-radius}px)`;

/** Lát thứ i của một khung: khe hẹp nhìn vào đúng phần ảnh của nó. Góc xoay ghi ở draw(). */
function Slice({ i, size }) {
  const width = size.w / SLICES;
  return (
    <div
      className="reel-slice"
      // Rộng thêm 1px để hai lát cạnh nhau chồng lên nhau, không hở khe
      style={{ left: (size.w - width) / 2, width: width + (i < SLICES - 1 ? 1 : 0) }}
    >
      <img alt="" draggable={false} style={{ left: -i * width, width: size.w }} />
    </div>
  );
}
