const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('tamenDesktop', {
  isElectron: true,
  platform: process.platform,
  showWindow: () => ipcRenderer.send('tamen:show-window'),
  minimizeToTray: () => ipcRenderer.send('tamen:hide-window'),
  quitApp: () => ipcRenderer.send('tamen:quit-app'),
  minimize: () => ipcRenderer.send('tamen:window-minimize'),
  maximize: () => ipcRenderer.send('tamen:window-maximize'),
  isMaximized: () => ipcRenderer.invoke('tamen:is-maximized'),
  setTrayTooltip: (text) => ipcRenderer.send('tamen:set-tray-tooltip', text),
  setAutoLaunch: (enabled) => ipcRenderer.send('tamen:set-auto-launch', enabled),
  getAutoLaunch: () => ipcRenderer.invoke('tamen:get-auto-launch'),
});
