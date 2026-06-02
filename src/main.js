const { app, BrowserWindow, ipcMain } = require('electron');
const { execFile } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');

const { sanitizeSettings } = require('./shared/config');

const SETTINGS_FILE = 'settings.json';

function createWindow() {
  const window = new BrowserWindow({
    width: 430,
    height: 570,
    minWidth: 430,
    minHeight: 570,
    maxWidth: 430,
    maxHeight: 570,
    resizable: false,
    title: '软软关机计时器',
    backgroundColor: '#fffaf2',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  window.removeMenu();
  window.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

function getSettingsPath() {
  return path.join(app.getPath('userData'), SETTINGS_FILE);
}

async function loadSettings() {
  try {
    const raw = await fs.readFile(getSettingsPath(), 'utf8');
    return sanitizeSettings(JSON.parse(raw));
  } catch {
    return sanitizeSettings({});
  }
}

async function saveSettings(settings) {
  const safeSettings = sanitizeSettings(settings);
  await fs.mkdir(path.dirname(getSettingsPath()), { recursive: true });
  await fs.writeFile(getSettingsPath(), `${JSON.stringify(safeSettings, null, 2)}\n`, 'utf8');
  return safeSettings;
}

function runShutdownCommand(args) {
  return new Promise((resolve, reject) => {
    execFile('shutdown', args, { windowsHide: true }, (error, stdout, stderr) => {
      if (error) {
        const message = (stderr || stdout || error.message || '').trim();
        reject(new Error(message || '系统命令执行失败。'));
        return;
      }

      resolve();
    });
  });
}

function commandError(prefix, error) {
  const detail = error && error.message ? `\n${error.message}` : '';
  return `${prefix}${detail}`;
}

ipcMain.handle('settings:load', async () => {
  return loadSettings();
});

ipcMain.handle('settings:save', async (_event, settings) => {
  return saveSettings(settings);
});

ipcMain.handle('shutdown:start', async (_event, payload) => {
  const seconds = Number.parseInt(payload && payload.seconds, 10);

  if (!Number.isInteger(seconds) || seconds <= 0) {
    return { ok: false, error: '关机时间无效，请重新设置。' };
  }

  try {
    await runShutdownCommand(['/s', '/t', String(seconds)]);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: commandError('创建关机计划失败。', error) };
  }
});

ipcMain.handle('shutdown:cancel', async () => {
  try {
    await runShutdownCommand(['/a']);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: commandError('取消关机失败。', error) };
  }
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
