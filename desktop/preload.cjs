const { contextBridge, ipcRenderer } = require('electron');

const version = process.argv.find(arg => arg.startsWith('--kodefjell-version='))?.split('=')[1];
contextBridge.exposeInMainWorld('kodefjell', {
  version,
  checkForUpdates: version && ((manual, language) => ipcRenderer.invoke('check-for-updates', manual, language))
});
