import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Platform info
  platform: process.platform,
  
  // App info
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  
  // Window controls
  minimizeWindow: () => ipcRenderer.send('window-minimize'),
  maximizeWindow: () => ipcRenderer.send('window-maximize'),
  closeWindow: () => ipcRenderer.send('window-close'),
  
  // Notification
  showNotification: (title: string, body: string) => 
    ipcRenderer.send('show-notification', { title, body }),
  
  // File operations
  openFile: () => ipcRenderer.invoke('open-file'),
  saveFile: (data: any) => ipcRenderer.invoke('save-file', data),
  
  // Environment check
  isElectron: true,
  isDev: process.env.NODE_ENV === 'development',
});

// SpaceTime specific APIs
contextBridge.exposeInMainWorld('spacetime', {
  // Network information
  getNetworkInfo: () => ipcRenderer.invoke('get-network-info'),
  
  // Installation status
  getInstalled: () => ipcRenderer.invoke('get-installed'),
  setInstalled: (installed: boolean) => ipcRenderer.send('set-installed', installed),
  
  // Device ID management
  getDeviceId: () => ipcRenderer.invoke('get-device-id'),
  setDeviceId: (deviceId: string) => ipcRenderer.send('set-device-id', deviceId),
  
  // Session management
  getSession: () => ipcRenderer.invoke('get-session'),
  setSession: (session: any) => ipcRenderer.send('set-session', session),
  
  // License management
  getLicenseDate: () => ipcRenderer.invoke('get-license-date'),
  setLicenseDate: (licenseDate: string) => ipcRenderer.send('set-license-date', licenseDate),
  
  // Batch file execution
  runBatch: (batchFilePath: string) => ipcRenderer.send('run-batch', batchFilePath),
  onBatchResult: (callback: (result: { success: boolean; message: string }) => void) => {
    ipcRenderer.on('batch-result', (event, result) => callback(result));
  },
  
  // Time synchronization
  forceSync: () => ipcRenderer.send('force-sync'),
  getSyncStatus: () => ipcRenderer.invoke('get-sync-status'),
  
  // System control
  send: (channel: string, data?: any) => {
    const validChannels = [
      'force-sync',
      'run-batch',
      'set-installed',
      'set-device-id',
      'set-session',
      'set-license-date'
    ];
    if (validChannels.includes(channel)) {
      ipcRenderer.send(channel, data);
    }
  },
  
  receive: (channel: string, func: (...args: any[]) => void) => {
    const validChannels = [
      'batch-result',
      'sync-status-update',
      'network-info-update'
    ];
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (event, ...args) => func(...args));
    }
  },
});

// Type definitions for TypeScript
declare global {
  interface Window {
    electronAPI: {
      platform: string;
      getAppVersion: () => Promise<string>;
      minimizeWindow: () => void;
      maximizeWindow: () => void;
      closeWindow: () => void;
      showNotification: (title: string, body: string) => void;
      openFile: () => Promise<string | null>;
      saveFile: (data: any) => Promise<boolean>;
      isElectron: boolean;
      isDev: boolean;
    };
    
    spacetime: {
      // Network
      getNetworkInfo: () => Promise<{
        networkDetails: Array<{
          name: string;
          ip: string;
          subnetMask: string;
          mac: string;
        }>;
        defaultGateway: string;
        dnsServers: string[];
        publicIP: string | null;
      }>;
      
      // Installation
      getInstalled: () => Promise<boolean>;
      setInstalled: (installed: boolean) => void;
      
      // Device ID
      getDeviceId: () => Promise<string>;
      setDeviceId: (deviceId: string) => void;
      
      // Session
      getSession: () => Promise<any>;
      setSession: (session: any) => void;
      
      // License
      getLicenseDate: () => Promise<string>;
      setLicenseDate: (licenseDate: string) => void;
      
      // Batch operations
      runBatch: (batchFilePath: string) => void;
      onBatchResult: (callback: (result: { success: boolean; message: string }) => void) => void;
      
      // Time sync
      forceSync: () => void;
      getSyncStatus: () => Promise<{
        syncState: boolean;
        falseSyncReason: string;
        deviceId: string;
      }>;
      
      // Communication
      send: (channel: string, data?: any) => void;
      receive: (channel: string, func: (...args: any[]) => void) => void;
    };
  }
}