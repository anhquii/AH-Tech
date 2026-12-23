import test from 'node:test';
import assert from 'node:assert/strict';
import { measure, mod, place } from '../src/components/reel.js';

test('mod không ra số âm', () => assert.equal(mod(-1, 8), 7));

test('khung cao 250, tỉ lệ 4:3, thu lại khi màn hẹp', () => {
  assert.equal(measure(1466).h, 250);
  assert.ok(Math.abs(measure(1466).w - 333.33) < 0.01);
  assert.ok(measure(400).w <= 400 * 0.55 + 0.01);
});

test('đủ khung để chỗ nối luôn nằm ngoài màn hình', () => {
  for (const width of [320, 1366, 1466, 1920, 2560, 3840]) {
    const m = measure(width);
    assert.ok((m.count - 1) * m.pitch >= 2 * m.limit, `màn ${width}`);
  }
});

test('khung trôi qua giữa vẫn giữ nguyên ô, món đi theo thứ tự', () => {
  const at = (pos) => place(pos, 6, 8).find((t) => t.k === 9);
  assert.deepEqual(at(8), { slot: 3, k: 9, item: 1 });
  assert.deepEqual(at(10.4), { slot: 3, k: 9, item: 1 });
});

test('còn 1 hoặc 2 món thì lặp lại, không có ô trống', () => {
  for (const total of [1, 2]) {
    const tiles = place(-3.2, 6, total);
    assert.equal(new Set(tiles.map((t) => t.slot)).size, 6);
    assert.ok(tiles.every((t) => t.item >= 0 && t.item < total));
  }
});
