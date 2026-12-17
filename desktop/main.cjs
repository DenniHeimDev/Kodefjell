const { app, BrowserWindow, dialog, ipcMain, net, protocol, session } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { createUpdateCheck } = require('./updates.cjs');

// Keep this origin and the app name stable so localStorage survives upgrades.
const home = 'kodefjell://app/index.html';
protocol.registerSchemesAsPrivileged([{
  scheme: 'kodefjell',
  privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true }
}]);

async function serveAsset(request) {
  const url = new URL(request.url);
  if (url.host !== 'app' || !/^\/(?:art\/|lib\/)?[\w-]+\.[a-z0-9]+$/i.test(url.pathname)) {
    return new Response(null, { status: 404 });
  }
  const file = path.join(__dirname, '..', 'dist', url.pathname.slice(1));
  const response = await net.fetch(pathToFileURL(file).href);
  const headers = new Headers(response.headers);
  headers.set('Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-src 'none'; form-action 'none'");
  return new Response(response.body, { status: response.status, headers });
}

async function start() {
  protocol.handle('kodefjell', serveAsset);
  session.defaultSession.setPermissionRequestHandler((_, __, callback) => callback(false));
  const canUpdate = app.isPackaged && process.platform === 'win32';
  const win = new BrowserWindow({
    width: 1320, height: 900, minWidth: 760, minHeight: 560,
    backgroundColor: '#0a0f1b', autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      additionalArguments: canUpdate ? ['--kodefjell-version=' + app.getVersion()] : [],
      sandbox: true, contextIsolation: true, nodeIntegration: false
    }
  });
  win.removeMenu();
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', event => {
    if (event.url.split('#')[0] !== home) event.preventDefault();
  });
  app.on('second-instance', () => {
    if (win.isMinimized()) win.restore();
    win.focus();
  });

  if (canUpdate) {
    const { autoUpdater } = require('electron-updater');
    const check = createUpdateCheck(autoUpdater, win, dialog, app.getVersion());
    ipcMain.handle('check-for-updates', (event, manual, language) => {
      if (event.senderFrame !== win.webContents.mainFrame ||
          event.senderFrame.url.split('#')[0] !== home) return;
      return check(manual === true, language);
    });
  }
  await win.loadURL(home);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.whenReady().then(start).catch(error => {
    dialog.showErrorBox('Kodefjell', error.message);
    app.quit();
  });
  app.on('window-all-closed', () => app.quit());
}
