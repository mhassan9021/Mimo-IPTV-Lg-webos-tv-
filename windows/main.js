/* Mimo IPTV desktop shell: loads the same web app, full screen on request. */
const { app, BrowserWindow, Menu, globalShortcut, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const pkg = require('./package.json');

const settingsFile = () => path.join(app.getPath('userData'), 'shell.json');
function readSettings() { try { return JSON.parse(fs.readFileSync(settingsFile(), 'utf8')) || {}; } catch (e) { return {}; } }
function writeSettings(o) {
  try { fs.mkdirSync(path.dirname(settingsFile()), { recursive: true }); fs.writeFileSync(settingsFile(), JSON.stringify(o)); } catch (e) {}
}

/* Software rendering for machines whose GPU driver paints green bands at the
   top and bottom edge of the window. Settings can switch it; --disable-gpu and
   the View menu do the same thing. */
const gpuOff = process.argv.indexOf('--disable-gpu') >= 0 || readSettings().gpu === 'off';
if (gpuOff) app.disableHardwareAcceleration();

let win = null;

function create() {
  win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 600,
    backgroundColor: '#0b0d12',
    autoHideMenuBar: true,
    title: 'Mimo IPTV ' + pkg.version,
    icon: path.join(__dirname, 'app', 'assets', 'icon512.png'),
    /* Providers commonly answer a browser but send no CORS headers, and some
       serve plain http on a custom port. Android and the TV builds allow both;
       a plain Electron window does not unless we say so here, which is why a
       working account could fail only on Windows. */
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false,
      allowRunningInsecureContent: true,
      backgroundThrottling: false,
      additionalArguments: ['--mimo-gpu=' + (gpuOff ? 'off' : 'on')]
    }
  });
  win.loadFile(path.join(__dirname, 'app', 'index.html'), {
    query: { shell: 'windows', v: pkg.version, gpu: gpuOff ? 'off' : 'on' }
  });
  win.on('closed', () => { win = null; });
}

function toggleFull() { if (win) win.setFullScreen(!win.isFullScreen()); }

function restart(withGpuOff) {
  const args = process.argv.slice(1).filter((a) => a !== '--disable-gpu');
  if (withGpuOff) args.push('--disable-gpu');
  app.relaunch({ args: args });
  app.exit(0);
}

ipcMain.on('mimo:gpu', (e, v) => {
  const off = v === 'off';
  writeSettings(Object.assign(readSettings(), { gpu: off ? 'off' : 'on' }));
  restart(off);
});

app.whenReady().then(() => {
  /* macOS needs its own application menu for Quit, Hide and About; Windows
     only shows View and Help. */
  const menus = [];
  if (process.platform === 'darwin') {
    menus.push({ label: app.getName(), submenu: [
      { role: 'about' }, { type: 'separator' },
      { role: 'hide' }, { role: 'hideOthers' }, { role: 'unhide' },
      { type: 'separator' }, { role: 'quit' }
    ]});
  }
  menus.push(
    { label: 'View', submenu: [
      { label: 'Full screen (F11)', accelerator: 'F11', click: toggleFull },
      { label: 'Reload', accelerator: 'CmdOrCtrl+R', role: 'reload' },
      { label: 'Zoom in', role: 'zoomIn' }, { label: 'Zoom out', role: 'zoomOut' },
      { label: 'Reset zoom', role: 'resetZoom' },
      { type: 'separator' },
      { label: gpuOff ? 'Hardware acceleration: off. Turn back on (restarts)' : 'Hardware acceleration: on. Turn off (restarts)',
        click: () => { writeSettings(Object.assign(readSettings(), { gpu: gpuOff ? 'on' : 'off' })); restart(!gpuOff); } },
      { type: 'separator' }, { label: 'Quit', role: 'quit' }
    ]},
    { label: 'Help', submenu: [
      { label: 'Mimo IPTV ' + pkg.version, enabled: false },
      { label: 'Settings > About shows the same version', enabled: false }
    ]}
  );
  Menu.setApplicationMenu(Menu.buildFromTemplate(menus));
  globalShortcut.register('F11', toggleFull);
  create();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) create(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

/* 0.9.119: a no-op touch so the desktop build runs for this version. */
// 0.9.123 build
