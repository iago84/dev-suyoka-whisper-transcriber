const { contextBridge, ipcRenderer, shell } = require('electron');
contextBridge.exposeInMainWorld('suyoka', {
    app: {
        getInfo: () => ipcRenderer.invoke('app:get-info'),
        minimize: () => ipcRenderer.invoke('app:minimize'),
        maximize: () => ipcRenderer.invoke('app:maximize'),
        close: () => ipcRenderer.invoke('app:close')
    },
    dialog: {
        openFolder: () => ipcRenderer.invoke('dialog:open-folder')
    },
    license: {
        activate: (licenseKey) => ipcRenderer.invoke('license:activate', licenseKey),
        validate: () => ipcRenderer.invoke('license:validate'),
        statusOffline: () => ipcRenderer.invoke('license:status-offline'),
        getToken: () => ipcRenderer.invoke('license:get-token')
    },
    updates: {
        check: () => ipcRenderer.invoke('updates:check')
    },
    shell: { openExternal: (url) => shell.openExternal(url) }
});
