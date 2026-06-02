function pad2(value) {
  return String(value).padStart(2, '0');
}

function clampInteger(value, min, max) {
  const number = Number.parseInt(value, 10);
  if (Number.isNaN(number)) return min;
  return Math.min(max, Math.max(min, number));
}

function calculateFixedTarget(now, hour, minute) {
  const target = new Date(now);
  target.setHours(clampInteger(hour, 0, 23), clampInteger(minute, 0, 59), 0, 0);

  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }

  return target;
}

function calculateCountdownSeconds(hours, minutes) {
  return clampInteger(hours, 0, 99) * 3600 + clampInteger(minutes, 0, 59) * 60;
}

function calculateSecondsUntil(now, target) {
  return Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 1000));
}

function formatDuration(totalSeconds) {
  const seconds = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  return `${pad2(hours)}:${pad2(minutes)}:${pad2(remainingSeconds)}`;
}

function formatClock(hour, minute) {
  return `${pad2(clampInteger(hour, 0, 23))}:${pad2(clampInteger(minute, 0, 59))}`;
}

function formatEstimatedTarget(now, target) {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  const targetDay = new Date(target);
  targetDay.setHours(0, 0, 0, 0);

  const dayDiff = Math.round((targetDay.getTime() - today.getTime()) / 86400000);
  const label = dayDiff === 0 ? '今天' : dayDiff === 1 ? '明天' : `${target.getMonth() + 1}月${target.getDate()}日`;

  return `${label} ${formatClock(target.getHours(), target.getMinutes())}`;
}

module.exports = {
  calculateCountdownSeconds,
  calculateFixedTarget,
  calculateSecondsUntil,
  clampInteger,
  formatClock,
  formatDuration,
  formatEstimatedTarget,
};
