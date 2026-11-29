/* Small bridge: lets Settings read and change the shell's graphics setting. */
const { contextBridge, ipcRenderer } = require('electron');
const arg = (process.argv || []).filter((a) => String(a).indexOf('--mimo-gpu=') === 0)[0] || '';
contextBridge.exposeInMainWorld('MIMO_SHELL', {
  gpu: arg ? arg.split('=')[1] : 'on',
  setGpu: (v) => ipcRenderer.send('mimo:gpu', v === 'off' ? 'off' : 'on')
});
