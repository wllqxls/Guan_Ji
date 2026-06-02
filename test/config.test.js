const test = require('node:test');
const assert = require('node:assert/strict');

const { DEFAULT_SETTINGS, sanitizeSettings } = require('../src/shared/config');

test('default settings use countdown mode with safe values', () => {
  assert.deepEqual(DEFAULT_SETTINGS, {
    mode: 'countdown',
    fixedHour: 23,
    fixedMinute: 30,
    countdownHours: 1,
    countdownMinutes: 0,
  });
});

test('sanitize settings keeps only expected fields', () => {
  const settings = sanitizeSettings({
    mode: 'fixed',
    fixedHour: 8,
    fixedMinute: 5,
    countdownHours: 2,
    countdownMinutes: 45,
    privateNote: 'do not save',
  });

  assert.deepEqual(settings, {
    mode: 'fixed',
    fixedHour: 8,
    fixedMinute: 5,
    countdownHours: 2,
    countdownMinutes: 45,
  });
});

test('sanitize settings clamps invalid values', () => {
  const settings = sanitizeSettings({
    mode: 'bad-mode',
    fixedHour: 99,
    fixedMinute: -10,
    countdownHours: 200,
    countdownMinutes: 75,
  });

  assert.deepEqual(settings, DEFAULT_SETTINGS);
});
