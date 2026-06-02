const timerEditor = document.querySelector('#timerEditor');
const estimateText = document.querySelector('#estimateText');
const statusText = document.querySelector('#statusText');
const startButton = document.querySelector('#startButton');
const cancelButton = document.querySelector('#cancelButton');
const modeButtons = Array.from(document.querySelectorAll('.mode-tab'));

const state = {
  mode: 'countdown',
  fixedHour: 23,
  fixedMinute: 30,
  countdownHours: 1,
  countdownMinutes: 0,
  running: false,
  targetTime: 0,
  timerId: null,
};

function pad2(value) {
  return String(value).padStart(2, '0');
}

function clampInteger(value, min, max) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) return min;
  return Math.min(max, Math.max(min, parsed));
}

function formatDuration(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds || 0));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
}

function calculateFixedTarget(now) {
  const target = new Date(now);
  target.setHours(state.fixedHour, state.fixedMinute, 0, 0);

  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }

  return target;
}

function calculateCountdownSeconds() {
  return state.countdownHours * 3600 + state.countdownMinutes * 60;
}

function secondsUntil(target) {
  return Math.max(0, Math.ceil((target.getTime() - Date.now()) / 1000));
}

function dayLabel(now, target) {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  const targetDay = new Date(target);
  targetDay.setHours(0, 0, 0, 0);

  const diff = Math.round((targetDay.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return '今天';
  if (diff === 1) return '明天';
  return `${target.getMonth() + 1}月${target.getDate()}日`;
}

function estimatedTargetText() {
  const now = new Date();
  const target = state.mode === 'fixed'
    ? calculateFixedTarget(now)
    : new Date(now.getTime() + calculateCountdownSeconds() * 1000);

  return `${dayLabel(now, target)} ${pad2(target.getHours())}:${pad2(target.getMinutes())}`;
}

function currentPlanSeconds() {
  if (state.mode === 'fixed') {
    return secondsUntil(calculateFixedTarget(new Date()));
  }

  return calculateCountdownSeconds();
}

function settingsSnapshot() {
  return {
    mode: state.mode,
    fixedHour: state.fixedHour,
    fixedMinute: state.fixedMinute,
    countdownHours: state.countdownHours,
    countdownMinutes: state.countdownMinutes,
  };
}

function setStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.classList.toggle('is-error', isError);
}

async function saveSettingsQuietly() {
  try {
    await window.guanJi.saveSettings(settingsSnapshot());
  } catch {
    setStatus('本地设置保存失败，但不会影响本次使用。', true);
  }
}

function numberInput(value, min, max, label, onChange) {
  const input = document.createElement('input');
  input.className = 'time-input';
  input.type = 'number';
  input.inputMode = 'numeric';
  input.min = String(min);
  input.max = String(max);
  input.value = pad2(value);
  input.setAttribute('aria-label', label);

  input.addEventListener('input', () => {
    const nextValue = clampInteger(input.value, min, max);
    onChange(nextValue);
    estimateText.textContent = `预计关机：${estimatedTargetText()}`;
    startButton.disabled = state.running || currentPlanSeconds() <= 0;
  });

  input.addEventListener('blur', () => {
    input.value = pad2(clampInteger(input.value, min, max));
    saveSettingsQuietly();
  });

  return input;
}

function renderEditor() {
  timerEditor.replaceChildren();

  if (state.running) {
    const remaining = Math.max(0, Math.ceil((state.targetTime - Date.now()) / 1000));
    const display = document.createElement('div');
    display.className = 'running-display';
    display.textContent = formatDuration(remaining);
    timerEditor.append(display);
    return;
  }

  const row = document.createElement('div');
  row.className = 'time-row';

  if (state.mode === 'fixed') {
    row.append(
      numberInput(state.fixedHour, 0, 23, '固定时间小时', (value) => {
        state.fixedHour = value;
      }),
      separator(),
      numberInput(state.fixedMinute, 0, 59, '固定时间分钟', (value) => {
        state.fixedMinute = value;
      }),
    );

    timerEditor.append(row, labelRow(['小时', '分钟']));
    return;
  }

  row.append(
    numberInput(state.countdownHours, 0, 99, '倒计时小时', (value) => {
      state.countdownHours = value;
    }),
    separator(),
    numberInput(state.countdownMinutes, 0, 59, '倒计时分钟', (value) => {
      state.countdownMinutes = value;
    }),
    separator(),
    readonlyTime('00'),
  );

  timerEditor.append(row, labelRow(['小时', '分钟', '秒']));
}

function separator() {
  const span = document.createElement('span');
  span.className = 'time-separator';
  span.textContent = ':';
  return span;
}

function readonlyTime(value) {
  const span = document.createElement('span');
  span.className = 'time-readonly';
  span.textContent = value;
  return span;
}

function labelRow(labels) {
  const row = document.createElement('div');
  row.className = 'time-label-row';
  for (const label of labels) {
    const span = document.createElement('span');
    span.textContent = label;
    row.append(span);
  }
  return row;
}

function render() {
  for (const button of modeButtons) {
    const isActive = button.dataset.mode === state.mode;
    button.classList.toggle('is-active', isActive);
    button.disabled = state.running;
  }

  renderEditor();
  estimateText.textContent = state.running
    ? `计划关机：${estimatedTargetText()}`
    : `预计关机：${estimatedTargetText()}`;
  startButton.disabled = state.running || currentPlanSeconds() <= 0;
  cancelButton.disabled = !state.running;
}

function tick() {
  if (!state.running) return;

  const remaining = Math.max(0, Math.ceil((state.targetTime - Date.now()) / 1000));
  renderEditor();

  if (remaining <= 0) {
    clearInterval(state.timerId);
    state.timerId = null;
    state.running = false;
    setStatus('关机时间已到，系统正在处理关机命令。');
    render();
  }
}

async function startPlan() {
  const seconds = currentPlanSeconds();
  if (seconds <= 0) {
    setStatus('请设置大于 0 的倒计时时长。', true);
    return;
  }

  startButton.disabled = true;
  setStatus('正在创建关机计划...');

  const result = await window.guanJi.startShutdown(seconds);
  if (!result.ok) {
    setStatus(result.error || '创建关机计划失败。', true);
    render();
    return;
  }

  await saveSettingsQuietly();
  state.running = true;
  state.targetTime = Date.now() + seconds * 1000;
  clearInterval(state.timerId);
  state.timerId = setInterval(tick, 1000);
  setStatus('计划已启动，可随时取消。');
  render();
}

async function cancelPlan() {
  cancelButton.disabled = true;
  setStatus('正在取消关机计划...');

  const result = await window.guanJi.cancelShutdown();
  if (!result.ok) {
    setStatus(result.error || '取消关机失败。', true);
    render();
    return;
  }

  clearInterval(state.timerId);
  state.timerId = null;
  state.running = false;
  setStatus('已取消关机计划。');
  render();
}

for (const button of modeButtons) {
  button.addEventListener('click', () => {
    if (state.running) return;
    state.mode = button.dataset.mode;
    setStatus('调整时间不会自动关机，点击开始后才会创建计划。');
    render();
    saveSettingsQuietly();
  });
}

startButton.addEventListener('click', startPlan);
cancelButton.addEventListener('click', cancelPlan);

window.guanJi.loadSettings().then((settings) => {
  Object.assign(state, settings);
  render();
}).catch(() => {
  setStatus('本地设置读取失败，已使用默认设置。', true);
  render();
});
