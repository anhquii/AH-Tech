import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, fits, push, start, stopsOf } from '../src/components/snap.js';

const STOPS = [0, 670, 1339, 1729];
const MAX = 1729;

/** Lăn n nấc, mỗi nấc cách nhau gap mili giây, rồi chờ trang nằm yên. Trả về chỗ dừng. */
function roll(from, notches, delta = 100, gap = 40) {
  const s = start(from);
  let now = 1000;
  let left = notches;
  let next = now;
  for (let i = 0; i < 3000; i++, now += 7) {
    if (left > 0 && now >= next) { push(s, delta, MAX, now); left--; next = now + gap; }
    if (advance(s, now, STOPS)) return s.pos;
    assert.ok(s.pos >= 0 && s.pos <= MAX, `ra ngoài trang: ${s.pos}`);
  }
  assert.fail('không chịu dừng');
}

test('chỗ dừng làm tròn lên, không vượt cuối trang, có cuối trang', () => {
  assert.deepEqual(stopsOf([0, 670.4, 1339.005], 1729), [0, 671, 1339, 1729]);
  assert.deepEqual(stopsOf([0, 900], 800), [0, 800, 800]);
});

test('lăn nhẹ thì bị kéo về, lăn đủ thì sang phần kế', () => {
  assert.equal(roll(0, 1), 0);
  assert.equal(roll(0, 5), 670);
  assert.equal(roll(670, 5, -100), 0);
});

test('lăn mạnh cỡ nào cũng nằm đúng một chỗ dừng', () => {
  for (const n of [1, 2, 3, 5, 8, 13, 40]) for (const d of [30, 100, 700]) for (const from of STOPS) {
    assert.ok(STOPS.includes(roll(from, n, d)));
    assert.ok(STOPS.includes(roll(from, n, -d)));
  }
  assert.equal(roll(0, 40, 700), MAX);
});

test('đang hút mà lăn ngược thì trang theo tay ngay', () => {
  const s = start(0);
  push(s, 400, MAX, 0);
  for (let t = 0; t <= 300; t += 10) advance(s, t, STOPS); // đã ngừng lăn quá 200ms nên đang bị hút về 670
  const before = s.pos;
  assert.ok(before > 300 && before < 670);
  push(s, -100, MAX, 310);
  advance(s, 320, STOPS);
  assert.ok(s.pos < before);
});

test('tab ngủ 10 giây rồi quay lại thì không nhảy vọt', () => {
  const s = start(0);
  push(s, 400, MAX, 0);
  advance(s, 0, STOPS);
  advance(s, 10000, STOPS);
  assert.ok(s.pos < 250);
});

test('chỉ hút khi cửa sổ đủ cao và phần nào cũng vừa vùng nhìn', () => {
  assert.equal(fits([670, 670, 670], 734), true);
  assert.equal(fits([555, 555, 555], 619), false);
  assert.equal(fits([670, 670, 900], 734), false);
});
