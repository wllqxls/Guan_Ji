const test = require('node:test');
const assert = require('node:assert/strict');

const {
  calculateCountdownSeconds,
  calculateFixedTarget,
  formatDuration,
} = require('../src/shared/time');

test('fixed time later today schedules today', () => {
  const now = new Date('2026-06-01T10:15:00+08:00');
  const target = calculateFixedTarget(now, 23, 30);

  assert.equal(target.getFullYear(), 2026);
  assert.equal(target.getMonth(), 5);
  assert.equal(target.getDate(), 1);
  assert.equal(target.getHours(), 23);
  assert.equal(target.getMinutes(), 30);
});

test('fixed time earlier than now schedules tomorrow', () => {
  const now = new Date('2026-06-01T23:45:00+08:00');
  const target = calculateFixedTarget(now, 23, 30);

  assert.equal(target.getFullYear(), 2026);
  assert.equal(target.getMonth(), 5);
  assert.equal(target.getDate(), 2);
  assert.equal(target.getHours(), 23);
  assert.equal(target.getMinutes(), 30);
});

test('countdown hours and minutes convert to seconds', () => {
  assert.equal(calculateCountdownSeconds(2, 30), 9000);
});

test('duration formats as HH:mm:ss', () => {
  assert.equal(formatDuration(9000), '02:30:00');
  assert.equal(formatDuration(59), '00:00:59');
  assert.equal(formatDuration(3661), '01:01:01');
});
