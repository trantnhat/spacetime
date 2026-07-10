import { app, BrowserWindow, Menu, Tray, ipcMain, session  } from 'electron';
// 🚨 가장 먼저!
app.disableHardwareAcceleration();
app.commandLine.appendSwitch('disable-gpu');
// 👉 sandbox 영향 제거
app.commandLine.appendSwitch('no-sandbox');

import * as path from 'path';
import * as os from 'os';
import * as dns from 'dns';
import * as fs from 'fs';
import { spawn } from 'child_process';
import { loadSettings, saveSettings, getSettings, updateSettings, SpaceTimeSettings } from './store';

// Import for system operations
const sudo = require('sudo-prompt');
const fetch = require('node-fetch');
const dotenv = require('dotenv');

let command;

if (process.defaultApp) {
    command =
        `"${process.execPath}" "${app.getAppPath()}"`;
} else {
    command =
        `"${process.execPath}"`;
}

const exe = process.execPath;
const appPath = app.getAppPath();

const taskCmd =
  `schtasks /create ` +
  `/tn "SpaceBitAgent" ` +
  `/tr "\\"${exe}\\" \\"${appPath}\\"" ` +
  `/sc onlogon ` +
  `/rl highest ` +
  `/f`;

console.log(process.defaultApp);
console.log(process.execPath);
console.log(app.getAppPath());

sudo.exec(
  taskCmd,
  { name: 'SpaceBit' },
  (error, stdout, stderr) => {
    console.log('error=', error);
    console.log('stdout=', stdout);
    console.log('stderr=', stderr);
  }
);
console.log("cwd:", process.cwd());
console.log("__dirname:", __dirname);

const envPath = app.isPackaged
  ? path.join(process.resourcesPath, ".env")
  : path.join(process.cwd(), ".env");

dotenv.config({ path: envPath }); // 260414

console.log("envPath:", envPath);
console.log("ENV:", process.env);
console.log("API:", process.env.REACT_APP_API_URL);

// Kiểm tra môi trường development
const isDev = process.env.REACT_APP_ENV === 'development' || !app.isPackaged;

const apiUrl = process.env.REACT_APP_API_URL || process.env.NEXT_PUBLIC_API_URL;
const ntpServer = process.env.NTP_SERVER;

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let contextMenu: Menu | null = null;

// Load settings
const settings = getSettings();

// Get tray icon path
const getTrayIconPath = (): string => {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'assets', 'tray-icon.ico');
  } else {
    return path.join(__dirname, '../public/logo.ico');
  }
};

// Build context menu for system tray
function buildContextMenu(): Menu {
  return Menu.buildFromTemplate([
    {
      label: '표준시간 상태',
      submenu: [
        { label: `NTP 서버 주소 : ${apiUrl}`, click: () => {} },
        {
          label: `Time Sync : ${settings.syncState ? '작동 중' : '실패'}`,
          click: () => {},
        },
      ],
    },
    { label: 'Show App', click: () => mainWindow?.show() },
    { label: 'Quit', click: () => app.exit(0) },
  ]);
}

// Network information gathering
async function getNetworkInfo() {
  const interfaces = os.networkInterfaces();
  const networkDetails: any[] = [];

  for (const [name, details] of Object.entries(interfaces)) {
    details?.forEach((iface) => {
      if (iface.family === 'IPv4' && !iface.internal) {
        networkDetails.push({
          name,
          ip: iface.address,
          subnetMask: iface.netmask,
          mac: iface.mac,
        });
      }
    });
  }

  const defaultGateway = '0.0.0.0'; // Simplified for now
  const dnsServers = dns.getServers();
  
  // Get public IP
  let publicIP = null;
  try {
    const response = await fetch('https://api.ipify.org?format=json');
    const data = await response.json();
    publicIP = data.ip;
  } catch (error) {
    console.error('Failed to get public IP:', error);
  }

  return {
    networkDetails,
    defaultGateway,
    dnsServers,
    publicIP,
  };
}

// Main time synchronization function
async function syncDateTime(): Promise<void> {
  const batBasePath = app.isPackaged
    ? process.resourcesPath
    : path.join(__dirname, 'scripts');

  const disableAutoTimeBat = path.join(batBasePath, 'disable_auto_time.bat');
  const setDateTimeBat = path.join(batBasePath, 'set_date.bat');

  const options = { name: 'SpaceTime App' };
  const currentSettings = getSettings();

  if (!currentSettings.deviceId /*|| !currentSettings.installed*/) {
    console.log('Device not enrolled');
    return;
  }

  const now = new Date().toISOString();
  console.log(`Time sync request: ${now}, ${apiUrl}`);

  try {
    console.log('API address:', `${apiUrl}/api/device/syncDevice?deviceId=${currentSettings.deviceId}&datetime=${now}`);
    
    const response = await fetch(`${apiUrl}/api/device/syncDevice?deviceId=${currentSettings.deviceId}&datetime=${now}`);
    
    console.log('Response status:', response.ok);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Server response:', data);


      let serverUtcDatetime = data?.utcDatetime;
      // let serverUtcDatetime = data?.utc; // test version server 1.1

      // 두 시간의 차이를 절대값 밀리초(ms) 단위로 구함
      let timeDifference : number = 0;

      if (!serverUtcDatetime) {
        console.error('No UTC datetime value from server');

          // 서버 날짜 문자열 공백을 'T'로 치환하여 표준 ISO 포맷 규격 호환성 확보
        const serverTime = new Date(data?.datetime.replace(' ', 'T')).getTime();

        const localTime = new Date().getTime();

        // 두 시간의 차이를 절대값 밀리초(ms) 단위로 구함
        timeDifference = Math.abs(serverTime - localTime);
        
      } else {
        
        // 서버 날짜 문자열 공백을 'T', 'Z'로 치환하여 표준 UTC ISO 포맷 규격 호환성 확보
        const isoString = serverUtcDatetime.replace(' ', 'T') + 'Z';
        const serverUtcTime = new Date(isoString).getTime();
        
        // 1. 현재 PC의 UTC 기준 밀리초를 구합니다.
        const utcTime = new Date().getTime();

        // 두 시간의 차이를 절대값 밀리초(ms) 단위로 구함
        timeDifference = Math.abs(serverUtcTime - utcTime);

      }

      // 오차가 5초(5000ms) 이내이면 아래 동작을 하지 않고 리턴
      if (timeDifference <= 30000) {
          console.log(`시간 차이가 30초 이내이므로 작업을 건너뜁니다. (오차: ${timeDifference / 1000}초)`);
          // Report success to server
          try {
            const successResponse = await fetch(`${apiUrl}/api/device/syncSuccess?deviceId=${currentSettings.deviceId}`, {
              method: 'GET',
            });
            
            console.log('syncSuccess response:', successResponse.ok);
            
            if (successResponse.ok) {
              updateSettings({
                syncState: true,
                falseSyncReason: '',
              });
              console.log('Success request completed');
            
              // if (mainWindow && !mainWindow.isDestroyed()) {
              //   mainWindow.webContents.reload(); // 화면 리로드
              // }
            } else {
              console.error('Success request failed:', successResponse.statusText);
            }
          } catch (err) {
            console.error('Error during success request:', err);
          }
          updateSettings({
            syncState: true,
            falseSyncReason: data.validError,
          });
          return;
      }
      
      if (!data.valid) {
        updateSettings({
          syncState: false,
          falseSyncReason: data.validError,
        });
        return;
      }

      const [datePart, timePart] = serverUtcDatetime.split(' ');
      const [year, month, day] = datePart.split('-');
      const korDateForCmd = `${year}-${month}-${day}`;
      const timeForCmd = timePart;

      const batContent = `
@echo off
net session >nul 2>&1 || (echo Need Administrator authority. & pause & exit)
date ${korDateForCmd}
time ${timeForCmd}
echo Date was changed Successfully!
      `.trim();

      console.log('Writing batch file...');
      fs.writeFileSync(setDateTimeBat, batContent, 'utf8');
      
      console.log('Executing disable auto time batch...');
      
      // Step 1: Disable auto time
      sudo.exec(`"${disableAutoTimeBat}" "${ntpServer}"`, options, (error1: any, stdout1: any, stderr1: any) => {
        console.log('First batch executed');
        if (error1) {
          console.error('disable_auto_time.bat failed:', error1.message);
          return;
        }
        
        if (stderr1) {
          console.warn('stderr:', stderr1);
        }
        
        console.log('stdout1:', stdout1);
        if (stdout1?.includes('Auto Time setting is disabled')) {
          console.log('Auto Time setting is disabled');
        }
        
        console.log('First batch done:', stdout1 || 'success');
        console.log('Calling second batch:', setDateTimeBat);
        
        // Step 2: Set time
        sudo.exec(`"${setDateTimeBat}"`, options, async (error2: any, stdout2: any, stderr2: any) => {
          try {
            console.log('Second batch executed');
            if (error2) {
              console.error('set_date.bat failed:', error2.message);
              return;
            }
            
            console.log('Second batch done:', stdout2 || 'success');

            // Report success to server
            try {
              const successResponse = await fetch(`${apiUrl}/api/device/syncSuccess?deviceId=${currentSettings.deviceId}`, {
                method: 'GET',
              });
              
              console.log('syncSuccess response:', successResponse.ok);
              
              if (successResponse.ok) {
                updateSettings({
                  syncState: true,
                  falseSyncReason: '',
                });
                console.log('Success request completed');
              
                // if (mainWindow && !mainWindow.isDestroyed()) {
                //   mainWindow.webContents.reload(); // 화면 리로드
                // }
              } else {
                console.error('Success request failed:', successResponse.statusText);
              }
            } catch (err) {
              console.error('Error during success request:', err);
            }
          } catch (secondBatchErr) {
            console.error('Error during second batch:', secondBatchErr);
          }
        });
      });
      
      console.log('Batch execution initiated');
    } else {
      console.error('API request failed:', response.statusText);
    }
  } catch (err) {
    console.error('Failed to sync API:', err);
  }

}

// Tạo cửa sổ chính
function createWindow(serverURL : string): void {
  // Tạo browser window
  mainWindow = new BrowserWindow({
    width: 1500,
    height: 1000,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false, // Bảo mật: không cho phép Node.js trong renderer
      contextIsolation: true, // Bảo mật: cô lập context
      preload: path.join(__dirname, 'preload.js'), // Script preload
      webSecurity: true, // Bảo mật web
      devTools: true, // Chỉ cho phép DevTools trong development
    },
    show: false, // Ẩn cho đến khi ready
    icon: getTrayIconPath(), // Icon ứng dụng
    title: 'SpaceTime',
  });

  mainWindow.setTitle('SpaceTime');

  // Load ứng dụng từ Next.js server
  //const serverURL = process.env.API_URL;

if (!serverURL) {
  throw new Error("API_URL is not defined in .env");
}
  console.log(`Loading Electron app from: ${serverURL}`);
  
  // Luôn load từ spacebit.iptime.org:3300 cho cả dev và production
  mainWindow.loadURL(serverURL!);
  
  // Thêm retry mechanism nếu server chưa ready
  let retryCount = 0;
  const maxRetries = 10;
  
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    if (retryCount < maxRetries) {
      retryCount++;
      console.log(`Failed to connect to server, retrying... (${retryCount}/${maxRetries})`);
      setTimeout(() => {
        mainWindow?.loadURL(serverURL);
      }, 2000); // Retry sau 2 giây
    } else {
      console.error(`Cannot connect to Next.js server at ${serverURL}`);
      // Hiển thị error page
      mainWindow?.loadURL(`data:text/html,
        <html>
          <body style="font-family: Arial; padding: 50px; text-align: center; background: #1a1a2e; color: white;">
            <h1>🚀 SPACE:TIME</h1>
            <p style="color: #ff6b6b;">Không thể kết nối tới server!</p>
            <p>Vui lòng đảm bảo Next.js server đang chạy trên port 3300</p>
            <p style="background: #2d2d3d; padding: 10px; border-radius: 5px; margin: 20px auto; max-width: 400px;">
              <code>npm run dev</code> hoặc <code>npm start</code>
            </p>
            <button onclick="location.href='${serverURL}'" style="padding: 10px 20px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">Thử lại</button>
          </body>
        </html>
      `);
    }
  });

  // DevTools chỉ được mở trong development mode và khi được yêu cầu
  if (isDev && process.env.OPEN_DEVTOOLS === 'true') {
    mainWindow.webContents.openDevTools();
  }

  // Chặn việc mở DevTools bằng phím tắt trong production
  if (!isDev) {
    mainWindow.webContents.on('before-input-event', (event, input) => {
      // Chặn F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U
      if (
        input.key === 'F12' ||
        (input.control && input.shift && input.key === 'I') ||
        (input.control && input.shift && input.key === 'J') ||
        (input.control && input.key === 'U')
      ) {
        event.preventDefault();
      }
    });

    // Chặn context menu (right-click) trong production
    mainWindow.webContents.on('context-menu', (event) => {
      event.preventDefault();
    });
  }

  // Hiện window khi ready
  mainWindow.once('ready-to-show', () => {
    if (mainWindow) {
      mainWindow.show();
      
      // Focus window trên macOS
      if (process.platform === 'darwin') {
        mainWindow.focus();
      }
    }
  });

  // Xử lý khi đóng window - hide to tray instead of quit
  mainWindow.on('close', (event) => {
    event.preventDefault(); // Prevent closing
    mainWindow?.hide(); // Hide to tray
  });

  // Ngăn navigation tới external links
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    // Chỉ cho phép spacebit.iptime.org trong development 'http://spacebit.iptime.org:'
    if (isDev && url.startsWith(process.env.URL + ':')) {
      return { action: 'allow' };
    }
    // Block tất cả external links khác
    return { action: 'deny' };
  });

  // Error handling đã được xử lý ở trên với retry mechanism
}

// Check if auto launch
const isAutoLaunch = process.argv.includes('--autostart');

// Windows auto startup
app.setLoginItemSettings({
  openAtLogin: true,
  path: app.getPath('exe'),
  args: ['--autostart'],
});

// // App event handlers
//  import { createServer } from './server';

//  async function waitForServer(url: string, timeout = 15000) {
//   const start = Date.now();

//   while (Date.now() - start < timeout) {
//     try {
//       const res = await fetch(url);
//       if (res.ok) return true;
//     } catch (e) {}

//     await new Promise((r) => setTimeout(r, 500));
//   }

//   throw new Error("Server did not start in time");
//}

app.whenReady().then(async () => {
  // b2.2.11
  await session.defaultSession.setProxy({
    mode: "system"
  });

  app.setLoginItemSettings({
    openAtLogin: true,
    path: process.execPath
  });

  const settings = app.getLoginItemSettings();
  console.log("settings.openAtLogin:" + settings.openAtLogin);

  // Create main window only if not auto-launched
 
  // const serverManager = createServer({
  //   port: 3300,
  //   isDev,
  //   cwd: path.join(__dirname, '..'),
  // });

  let port = 3300;
  // try {
  //   port = await serverManager.start();
  // } catch (err) {
  //   console.error("Next server start failed:", err);
  // }
  const serverURL = `${process.env.URL}:${port}`;//`http://localhost:${port}`;
  console.log("Next server URL:", serverURL);

  if (!isAutoLaunch) {
    createWindow(serverURL);
  }

  // Initial time sync
  await syncDateTime();

  // Setup background sync every 5 minutes
  setInterval(() => {
    syncDateTime();
    if (tray) {
      tray.setContextMenu(buildContextMenu()); // Update menu
    }
  }, 30 * 1000); // 1min -> 30 sec

  // Create system tray
  tray = new Tray(getTrayIconPath());
  tray.setToolTip('SpaceTime is running');
  
  // Set initial menu
  contextMenu = buildContextMenu();
  tray.setContextMenu(contextMenu);
  
  // Tray click event
  tray.on('click', () => {
    if (mainWindow) {
      mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
    } else {
      createWindow(serverURL);
    }
  });

  // macOS: tạo window mới khi click dock icon
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow(serverURL);
    }
  });
});

// Quit khi tất cả windows đóng (trừ macOS)
app.on('window-all-closed', () => {
  // On Windows/Linux, keep running in background with tray
  // Only quit on macOS when no windows
  if (process.platform === 'darwin') {
    app.quit();
  }
});

// IPC Handlers for communication with renderer process
ipcMain.handle('get-network-info', async () => {
  const info = await getNetworkInfo();
  return info;
});

ipcMain.handle('get-installed', async () => {
  return getSettings().installed || false;
});

ipcMain.on('set-installed', (event, installed: boolean) => {
  updateSettings({ installed });
});

ipcMain.handle('get-session', async () => {
  console.log('get-session called');
  const session = getSettings().session;
  console.log('session:', session);
  return session || null;
});

ipcMain.on('set-session', (event, session: any) => {
  console.log('set-session called');
  updateSettings({ session });
});

ipcMain.handle('get-device-id', async () => {
  return getSettings().deviceId || '';
});

ipcMain.on('set-device-id', (event, deviceId: string) => {
  updateSettings({ deviceId });
});

ipcMain.handle('get-license-date', async () => {
  return getSettings().licenseDate || '';
});

ipcMain.on('set-license-date', (event, licenseDate: string) => {
  updateSettings({ licenseDate });
});

ipcMain.on('run-batch', (ipcEvent, batchFilePath: string) => {
  const absolutePath = path.join(__dirname, batchFilePath);
  const options = { name: 'SpaceTime App' };

  sudo.exec(`"${absolutePath}"`, options, (error: any, stdout: any, stderr: any) => {
    if (error) {
      ipcEvent.reply('batch-result', { success: false, message: error.message });
      return;
    }
    ipcEvent.reply('batch-result', { success: true, message: stdout || 'Batch file executed successfully' });
  });
});

// Force sync function
ipcMain.on('force-sync', async () => {
  console.log('Force sync requested');
  await syncDateTime();
});

// Get sync status
ipcMain.handle('get-sync-status', async () => {
  const currentSettings = getSettings();
  return {
    syncState: currentSettings.syncState,
    falseSyncReason: currentSettings.falseSyncReason,
    deviceId: currentSettings.deviceId,
  };
});

// Security: Window opening is already controlled via setWindowOpenHandler in createWindow()