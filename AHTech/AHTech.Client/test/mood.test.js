import test from 'node:test';
import assert from 'node:assert/strict';
import { FLASH_MS, flashAfter, pickMood } from '../src/components/mood.js';

test('đang chờ thì luôn là đang nghĩ, kể cả khi còn đang mấp máy miệng', () => {
  assert.equal(pickMood(true, null), 'think');
  assert.equal(pickMood(true, 'talk'), 'think');
});

test('không chờ thì theo nét mặt tạm, hết thì về bình thường', () => {
  assert.equal(pickMood(false, 'happy'), 'happy');
  assert.equal(pickMood(false, 'talk'), 'talk');
  assert.equal(pickMood(false, null), 'idle');
});

test('chỉ mấp máy miệng khi trợ lý trả lời được', () => {
  assert.equal(flashAfter({ role: 'bot', text: 'Chào bạn' }), 'talk');
  assert.equal(flashAfter({ role: 'bot', text: 'Trợ lý đang bận', error: true }), null);
  assert.equal(flashAfter({ role: 'user', text: 'Alo' }), null);
  assert.equal(flashAfter(undefined), null);
});

test('trả lời 2,5 giây, vui 2 giây', () => assert.deepEqual(FLASH_MS, { talk: 2500, happy: 2000 }));
