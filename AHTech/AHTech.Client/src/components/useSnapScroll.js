import { useEffect } from 'react';
import { advance, BAR, fits, push, start, stopsOf } from './snap';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const LINE = 33; // Firefox báo số dòng thay vì px, một dòng tính là 33px
const OWN = '.chat-box, dialog, textarea, select'; // những chỗ có phần cuộn riêng

/** Lăn chuột ở trang này thì trang trôi theo tay rồi nằm ngay ngắn ở một phần. selector chọn các phần. */
export default function useSnapScroll(selector) {
  useEffect(() => {
    let frame = 0;
    let state = null;
    let placed = 0; // vị trí mình vừa đặt, để biết có thứ khác vừa cuộn trang không

    const page = document.documentElement;
    const sections = () => [...document.querySelectorAll(selector)];
    const max = () => page.scrollHeight - page.clientHeight;
    const stops = () => stopsOf(sections().map((el) => el.getBoundingClientRect().top + window.scrollY - BAR), max());

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const tick = (now) => {
      if (Math.abs(window.scrollY - placed) > 2) return stop(); // khách kéo thanh cuộn, hoặc trang tự nhảy
      const done = advance(state, now, stops());
      window.scrollTo({ top: state.pos, behavior: 'instant' });
      placed = window.scrollY;
      frame = done ? 0 : requestAnimationFrame(tick);
    };

    const onWheel = (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.shiftKey || !e.deltaY || calm.matches) return;
      if (e.target.closest?.(OWN)) return;
      if (!fits(sections().map((el) => el.offsetHeight), window.innerHeight)) return stop();
      e.preventDefault();
      if (!frame) {
        placed = window.scrollY;
        state = start(placed);
        frame = requestAnimationFrame(tick);
      }
      const unit = [1, LINE, window.innerHeight][e.deltaMode];
      push(state, e.deltaY * unit, max(), performance.now());
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointerdown', stop);
    window.addEventListener('keydown', stop);
    return () => {
      stop();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointerdown', stop);
      window.removeEventListener('keydown', stop);
    };
  }, [selector]);
}
