"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
electron_1.contextBridge.exposeInMainWorld('electronAPI', {
    // Platform info
    platform: process.platform,
    // App info
    getAppVersion: () => electron_1.ipcRenderer.invoke('get-app-version'),
    // Window controls
    minimizeWindow: () => electron_1.ipcRenderer.send('window-minimize'),
    maximizeWindow: () => electron_1.ipcRenderer.send('window-maximize'),
    closeWindow: () => electron_1.ipcRenderer.send('window-close'),
    // Notification
    showNotification: (title, body) => electron_1.ipcRenderer.send('show-notification', { title, body }),
    // File operations
    openFile: () => electron_1.ipcRenderer.invoke('open-file'),
    saveFile: (data) => electron_1.ipcRenderer.invoke('save-file', data),
    // Environment check
    isElectron: true,
    isDev: process.env.NODE_ENV === 'development',
});
// SpaceTime specific APIs
electron_1.contextBridge.exposeInMainWorld('spacetime', {
    // Network information
    getNetworkInfo: () => electron_1.ipcRenderer.invoke('get-network-info'),
    // Installation status
    getInstalled: () => electron_1.ipcRenderer.invoke('get-installed'),
    setInstalled: (installed) => electron_1.ipcRenderer.send('set-installed', installed),
    // Device ID management
    getDeviceId: () => electron_1.ipcRenderer.invoke('get-device-id'),
    setDeviceId: (deviceId) => electron_1.ipcRenderer.send('set-device-id', deviceId),
    // Session management
    getSession: () => electron_1.ipcRenderer.invoke('get-session'),
    setSession: (session) => electron_1.ipcRenderer.send('set-session', session),
    // License management
    getLicenseDate: () => electron_1.ipcRenderer.invoke('get-license-date'),
    setLicenseDate: (licenseDate) => electron_1.ipcRenderer.send('set-license-date', licenseDate),
    // Batch file execution
    runBatch: (batchFilePath) => electron_1.ipcRenderer.send('run-batch', batchFilePath),
    onBatchResult: (callback) => {
        electron_1.ipcRenderer.on('batch-result', (event, result) => callback(result));
    },
    // Time synchronization
    forceSync: () => electron_1.ipcRenderer.send('force-sync'),
    getSyncStatus: () => electron_1.ipcRenderer.invoke('get-sync-status'),
    // System control
    send: (channel, data) => {
        const validChannels = [
            'force-sync',
            'run-batch',
            'set-installed',
            'set-device-id',
            'set-session',
            'set-license-date'
        ];
        if (validChannels.includes(channel)) {
            electron_1.ipcRenderer.send(channel, data);
        }
    },
    receive: (channel, func) => {
        const validChannels = [
            'batch-result',
            'sync-status-update',
            'network-info-update'
        ];
        if (validChannels.includes(channel)) {
            electron_1.ipcRenderer.on(channel, (event, ...args) => func(...args));
        }
    },
});
//# sourceMappingURL=preload.js.map