require("electron").contextBridge.exposeInMainWorld("desktop", {
  electron: true,
});
