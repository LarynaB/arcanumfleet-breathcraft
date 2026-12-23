const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("breathcraft", {
  checkEnv: () => ipcRenderer.invoke("breathcraft:check-env"),
  start: (opts) => ipcRenderer.invoke("breathcraft:start", opts),
  stop: () => ipcRenderer.invoke("breathcraft:stop"),
  onMetrics: (cb) => ipcRenderer.on("breathcraft:metrics", (_e, d) => cb(d)),
  onStatus: (cb) => ipcRenderer.on("breathcraft:status", (_e, d) => cb(d)),
  onError: (cb) => ipcRenderer.on("breathcraft:error", (_e, d) => cb(d)),
});
