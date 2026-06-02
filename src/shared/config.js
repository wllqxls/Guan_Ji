const { clampInteger } = require('./time');

const DEFAULT_SETTINGS = Object.freeze({
  mode: 'countdown',
  fixedHour: 23,
  fixedMinute: 30,
  countdownHours: 1,
  countdownMinutes: 0,
});

function parseIntegerInRange(value, min, max, fallback) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < min || parsed > max) {
    return fallback;
  }
  return clampInteger(parsed, min, max);
}

function sanitizeSettings(value) {
  const input = value && typeof value === 'object' ? value : {};
  const mode = input.mode === 'fixed' || input.mode === 'countdown' ? input.mode : DEFAULT_SETTINGS.mode;

  return {
    mode,
    fixedHour: parseIntegerInRange(input.fixedHour, 0, 23, DEFAULT_SETTINGS.fixedHour),
    fixedMinute: parseIntegerInRange(input.fixedMinute, 0, 59, DEFAULT_SETTINGS.fixedMinute),
    countdownHours: parseIntegerInRange(input.countdownHours, 0, 99, DEFAULT_SETTINGS.countdownHours),
    countdownMinutes: parseIntegerInRange(input.countdownMinutes, 0, 59, DEFAULT_SETTINGS.countdownMinutes),
  };
}

module.exports = {
  DEFAULT_SETTINGS,
  sanitizeSettings,
};
