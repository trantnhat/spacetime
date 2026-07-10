// Type definitions cho Electron preload API

export interface ElectronAPI {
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
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
