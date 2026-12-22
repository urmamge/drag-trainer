// Kept as a plain script (no import/export): sandboxed preloads get a limited
// require, and the renderer only needs these few calls.
const { contextBridge, ipcRenderer } = require('electron') as typeof import('electron');

contextBridge.exposeInMainWorld('cps', {
  notify: (title: string, body: string) => ipcRenderer.send('notify', title, body),
  openKofi: () => ipcRenderer.send('open-kofi'),
  openReleases: () => ipcRenderer.send('open-releases'),
  updateState: () => ipcRenderer.invoke('update-state'),
  onUpdateState: (fn: (s: unknown) => void) => { ipcRenderer.on('update-state', (_e, s) => fn(s)); },
  setAutoUpdate: (on: boolean) => ipcRenderer.send('update-auto', on),
  checkForUpdate: () => ipcRenderer.send('update-check'),
  restartToUpdate: () => ipcRenderer.send('update-restart'),
});
