import { app, BrowserWindow, Menu, Notification, ipcMain, session, shell } from 'electron';
import { existsSync } from 'fs';
import path from 'path';
import {
  checkForUpdate, exePath, onlyReplacing, onUpdateState, removeOldDownloads, replaceOldExe, replaceOnQuit, restartToUpdate, setAutoUpdate, updateState,
} from './update';

// One instance only, so a second launch can't leave a stray process around.
if (!onlyReplacing && !app.requestSingleInstanceLock()) app.quit();
const APP_ID = 'com.urmamge.dragtrainer';
// Windows only shows toast notifications for apps with an AppUserModelID.
app.setAppUserModelId(APP_ID);

let win: BrowserWindow | null = null;
// Held so click handlers survive until the toast is dismissed.
const toasts = new Set<Notification>();

const shortcut = () => path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Drag Trainer.lnk');

// Electron can point this shortcut at the unpacked copy, which is deleted on close. That leaves
// a dead shortcut and a blank taskbar icon, so it gets put right on open and on close.
function writeShortcut(operation: 'create' | 'update'): void {
  if (!exePath || existsSync(shortcut()) !== (operation === 'update')) return;
  shell.writeShortcutLink(shortcut(), operation, {
    target: exePath, cwd: path.dirname(exePath), icon: exePath, iconIndex: 0, appUserModelId: APP_ID,
  });
}

function focusWindow(): void {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

function createWindow(): void {
  win = new BrowserWindow({
    width: 1060,
    height: 720,
    minWidth: 860,
    minHeight: 640,
    backgroundColor: '#14161b',
    title: 'Drag Trainer',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, '..', 'static', 'index.html'));
  win.on('closed', () => { win = null; });
  // The app never opens other pages itself; links go to the real browser via open-kofi only.
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e) => e.preventDefault());
}

// Fixed URL in the main process, so the page can't ask it to open anything else.
ipcMain.on('open-kofi', () => { shell.openExternal('https://ko-fi.com/urmamge'); });

ipcMain.on('open-releases', () => { shell.openExternal('https://github.com/urmamge/drag-trainer/releases'); });

ipcMain.handle('update-state', () => updateState());
ipcMain.on('update-auto', (_e, on: unknown) => setAutoUpdate(on === true));
ipcMain.on('update-check', () => { void checkForUpdate(); });
ipcMain.on('update-restart', restartToUpdate);
onUpdateState((s) => win?.webContents.send('update-state', s));

ipcMain.on('notify', (_e, title: unknown, body: unknown) => {
  if (typeof title !== 'string' || typeof body !== 'string' || !Notification.isSupported()) return;
  const n = new Notification({ title, body });
  toasts.add(n);
  n.on('click', () => { focusWindow(); toasts.delete(n); });
  n.on('close', () => toasts.delete(n));
  n.on('failed', (_ev, err) => { console.error('notification failed:', err); toasts.delete(n); });
  // Windows drops notifications from apps with no Start Menu shortcut, and takes a moment to notice a new one.
  const isNew = !existsSync(shortcut());
  writeShortcut('create');
  setTimeout(() => n.show(), isNew ? 5000 : 0);
  if (win && !win.isFocused()) win.flashFrame(true);
});

app.on('second-instance', focusWindow);

app.whenReady().then(async () => {
  if (onlyReplacing) {
    await replaceOldExe();
    return app.quit();
  }
  // Camera only (for hand tracking, which runs locally); never the microphone or anything else.
  session.defaultSession.setPermissionRequestHandler((_wc, permission, callback, details) => {
    const types = 'mediaTypes' in details ? details.mediaTypes ?? [] : [];
    callback(permission === 'media' && types.length > 0 && types.every((t) => t === 'video'));
  });
  session.defaultSession.setPermissionCheckHandler((_wc, permission) => permission === 'media');
  writeShortcut('update');
  createWindow();
  void replaceOldExe().then(removeOldDownloads);
});

// The X button ends the whole app: no tray, no background process.
app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => {
  if (!onlyReplacing) writeShortcut('update');
  replaceOnQuit();
  process.exit(0);
});
