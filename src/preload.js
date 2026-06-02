const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('guanJi', {
  loadSettings: () => ipcRenderer.invoke('settings:load'),
  saveSettings: (settings) => ipcRenderer.invoke('settings:save', settings),
  startShutdown: (seconds) => ipcRenderer.invoke('shutdown:start', { seconds }),
  cancelShutdown: () => ipcRenderer.invoke('shutdown:cancel'),
});
