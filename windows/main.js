/* Mimo IPTV desktop shell: loads the same web app, full screen on request. */
const { app, BrowserWindow, Menu, globalShortcut } = require('electron');
const path = require('path');

let win = null;

function create() {
  win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 600,
    backgroundColor: '#0b0d12',
    autoHideMenuBar: true,
    title: 'Mimo IPTV',
    icon: path.join(__dirname, 'app', 'assets', 'icon512.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, webSecurity: true }
  });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  win.on('closed', () => { win = null; });
}

function toggleFull() { if (win) win.setFullScreen(!win.isFullScreen()); }

app.whenReady().then(() => {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'View', submenu: [
      { label: 'Full screen (F11)', accelerator: 'F11', click: toggleFull },
      { label: 'Reload', accelerator: 'CmdOrCtrl+R', role: 'reload' },
      { label: 'Zoom in', role: 'zoomIn' }, { label: 'Zoom out', role: 'zoomOut' },
      { label: 'Reset zoom', role: 'resetZoom' },
      { type: 'separator' }, { label: 'Quit', role: 'quit' }
    ]}
  ]));
  globalShortcut.register('F11', toggleFull);
  create();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) create(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
