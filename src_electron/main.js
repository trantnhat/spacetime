"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiFetch = void 0;
const CONST_CHECK_TIME_OUT = 30; // 260704 PJT
const electron_1 = require("electron");
// 🚨 가장 먼저!
electron_1.app.disableHardwareAcceleration();
electron_1.app.commandLine.appendSwitch('disable-gpu');
// 👉 sandbox 영향 제거
electron_1.app.commandLine.appendSwitch('no-sandbox');
const path = __importStar(require("path"));
const os = __importStar(require("os"));
const dns = __importStar(require("dns"));
const store_1 = require("./store");
// Import for system operations
const sudo = require('sudo-prompt');
const dotenv = require('dotenv');
// .env 파일 직접 지정
const envPath = electron_1.app.isPackaged
    ? path.join(process.resourcesPath, ".env")
    : path.join(__dirname, "..", ".env");
const env = dotenv.config({
    path: envPath
});
const dotenvExpand = require("dotenv-expand");
dotenvExpand.expand(env);
let command;
if (process.defaultApp) {
    command =
        `"${process.execPath}" "${electron_1.app.getAppPath()}"`;
}
else {
    command =
        `"${process.execPath}"`;
}
const exe = process.execPath;
const appPath = electron_1.app.getAppPath();
const exePath = `"${process.execPath}"`;
const schtasks = "--schtasks";
function boot_spacebit(is_debug = false) {
    if (is_debug === true)
        return;
    const taskCmd = `schtasks /create ` +
        `/tn "SpaceBitAgent" ` +
        `/tr "\\"${exe}\\" \\"${appPath}\\" \\"${schtasks}\\" " ` +
        `/sc onlogon ` +
        `/rl highest ` +
        `/f`;
    console.log(taskCmd);
    sudo.exec(taskCmd, { name: 'SpaceBit' }, (error, stdout, stderr) => {
        console.log('error=', error);
        console.log('stdout=', stdout);
        console.log('stderr=', stderr);
    });
}
function boot_spacebit_watchdog(is_debug = false) {
    if (is_debug === true)
        return;
    const watchdogPath = path.join(path.dirname(process.execPath), "/resources/restart.vbs");
    const taskCmd = `schtasks /create ` +
        `/tn "SpaceBitWatchdog" ` +
        `/sc minute ` +
        `/mo 1 ` +
        `/tr "wscript.exe \\"${watchdogPath}\\"" ` +
        `/rl HIGHEST /f && schtasks /run /tn "SpaceBitWatchdog"`;
    sudo.exec(taskCmd, { name: "SpaceBit" }, (error, stdout, stderr) => {
        console.log("error=", error);
        console.log("stdout=", stdout);
        console.log("stderr=", stderr);
    });
}
console.log(process.defaultApp);
console.log(process.execPath);
console.log(electron_1.app.getAppPath());
console.log("cwd:", process.cwd());
console.log("__dirname:", __dirname);
dotenv.config({ path: envPath }); // 260414
console.log("envPath:", envPath);
console.log("ENV:", process.env);
console.log("API:", process.env.REACT_APP_API_URL);
// Kiểm tra môi trường development
const isDev = process.env.REACT_APP_ENV === 'development' || !electron_1.app.isPackaged;
const apiUrl = process.env.REACT_APP_API_URL || process.env.NEXT_PUBLIC_API_URL;
const ntpServer = process.env.NTP_SERVER;
let mainWindow = null;
let tray = null;
let contextMenu = null;
// [bootloader] b3.5.13 Start 260703 PJT
const { autoUpdater } = require("electron-updater");
const APP_VERSION = electron_1.app.getVersion(); // 예시
const APP_PLATFORM = process.platform;
const APP_ARCH = process.arch;
console.log(APP_ARCH);
const fetch = require('node-fetch');
async function apiFetch(url, options = {}) {
    const headers = {
        "Content-Type": "application/json",
        "X-App-Version": APP_VERSION,
        "X-App-Platform": process.platform,
        "X-App-Arch": APP_ARCH,
        ...(options.headers || {})
    };
    return fetch(url, {
        ...options,
        headers
    });
}
exports.apiFetch = apiFetch;
let checking = false;
// [bootloader]
async function checkUpdate() {
    console.log("current-version", APP_VERSION);
    if (checking) {
        console.log("Already checking...");
        return;
    }
    checking = true;
    try {
        await autoUpdater.checkForUpdatesAndNotify();
    }
    catch (err) {
        console.error(err);
    }
    finally {
        checking = false;
    }
}
autoUpdater.on("checking-for-update", () => {
    console.log("checking-for-update");
    checking = true;
    //retstart(); //test
});
autoUpdater.on("update-available", (info) => {
    console.log("update-available", info.version);
    checking = true;
});
autoUpdater.on("update-not-available", () => {
    console.log("update-not-available");
    checking = false;
});
autoUpdater.on("download-progress", (p) => {
    console.log("download", p.percent);
    checking = true;
});
autoUpdater.on("error", (err) => {
    console.error("error", err);
    checking = false;
});
autoUpdater.on("update-downloaded", (info) => {
    checking = true;
    mainWindow.setProgressBar(-1); // 진행 표시 제거
    mainWindow.flashFrame(true); // 작업 표시줄 아이콘 깜빡임
    console.log("update-downloaded", info.version);
    autoUpdater.quitAndInstall(true, false);
    setInterval(() => {
        electron_1.app.exit(0);
    });
});
// b3.5.13 End 260703 PJT
// Load settings
const settings = (0, store_1.getSettings)();
// Get tray icon path
const getTrayIconPath = () => {
    if (electron_1.app.isPackaged) {
        return path.join(process.resourcesPath, 'assets', 'tray-icon.ico');
    }
    else {
        return path.join(__dirname, '../public/logo.ico');
    }
};
// Build context menu for system tray
function buildContextMenu() {
    const settings = (0, store_1.loadSettings)(); // 최신 설정 읽기
    return electron_1.Menu.buildFromTemplate([
        {
            label: "Standard Time Status",
            submenu: [
                {
                    label: `NTP Server Address : ${ntpServer}`,
                    click: () => { },
                },
                {
                    label: `Time Sync : ${settings.syncState ? "Working" : "Fail"}`,
                    submenu: [
                        {
                            label: `Status : ${settings.falseSyncReason}`,
                            click: () => { },
                        },
                    ],
                },
                {
                    label: `APP Version : ${APP_VERSION}`,
                    click: () => { },
                },
            ],
        },
        {
            label: "Show App",
            click: () => mainWindow?.show(),
        }
        // ,
        // {
        //   label: "Quit",
        //   click: () => app.exit(0),
        // },
    ]);
}
// Network information gathering
async function getNetworkInfo() {
    const interfaces = os.networkInterfaces();
    const networkDetails = [];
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
        const response = await apiFetch('https://api.ipify.org?format=json');
        const data = await response.json();
        publicIP = data.ip;
    }
    catch (error) {
        console.error('Failed to get public IP:', error);
    }
    return {
        networkDetails,
        defaultGateway,
        dnsServers,
        publicIP,
    };
}
// 260703 PJT setupntp로 실행하기
const util_1 = require("util");
const child_process_1 = require("child_process");
const execAsync = (0, util_1.promisify)(child_process_1.exec);
function sudoExec(command, options) {
    return new Promise((resolve, reject) => {
        try {
            sudo.exec(command, options, (error, stdout, stderr) => {
                if (error) {
                    reject(error);
                    return;
                }
                resolve({
                    stdout: stdout ?? "",
                    stderr: stderr ?? ""
                });
            });
        }
        catch (error) {
            console.error('Failed to sudo.exec:', error);
            reject(error);
        }
    });
}
async function run(cmd) {
    console.log("> " + cmd);
    let result = {
        stderr: "",
        stdout: ""
    };
    try {
        result = await sudoExec(cmd, {
            name: "SpaceBit",
        });
        if (result.stderr) {
            console.warn(result.stderr);
        }
    }
    catch (error) {
        console.error('Failed to run:', error);
        result.stderr = error instanceof Error
            ? error.message
            : String(error);
        if (result.stderr.includes("w32tm /query /source")) {
            result.stderr = "[err=3]check network router will block ntp protocol"; // [[E3]]
        }
        else if (result.stderr.includes("grant")) { //[[E2]]
            result.stderr = "[err=6]grant error"; // [[E6]]
        }
        else {
            //throw(error); 
        }
    }
    return result;
}
async function setupNtp(ntp) {
    try {
        async function isCurrentNtpServer(ntp) {
            const { stdout, stderr } = await run("w32tm /query /source");
            const match = stdout.match(/\s*([^\r\n]+)/i);
            ntp.status = stderr;
            if (!match) {
                return ntp;
            }
            const currentPeer = match[1].split(",")[0].trim();
            console.log("Current:", currentPeer);
            console.log("Target :", ntpServer);
            ntp.sync = currentPeer.toLowerCase() === ntpServer.toLowerCase();
            ntp.server = currentPeer;
            return ntp;
        }
        ntp = await isCurrentNtpServer(ntp);
        if (ntp.status != "") {
            ntp.sync = false;
            //return ntp; //setting directly
        }
        if (ntp.sync == true) {
            if (Math.abs(ntp.diff) <= CONST_CHECK_TIME_OUT) {
                ntp.sync = true;
                ntp.status = `[sc=1]it settings success.`; // [[S1]]
                return ntp;
            }
            else {
                ntp.sync = false;
                ntp.status = `[err=5]it settings to ntpServer but need to check router ntp port open(UDP/123)`; // [[E1]]          
            }
        }
        else {
            if (ntp.server == "") { // [[E4]]
                ntp.status = "[err=4]connection refused.";
                //return ntp; //setting directly
            }
            if (ntp.server == "Local CMOS Clock") { // [[E1]]
                ntp.sync = false;
                ntp.status = "[err=1]Wait moment or reboot.";
                return ntp;
            }
            //ntp.status == stderr;
        }
        {
            // 현재 Offset 확인
            const { stdout, stderr } = await run(`w32tm /stripchart /computer:${ntpServer} /samples:1 /dataonly`);
            const match = stdout.match(/([-+]?\d+\.\d+)s/);
            if (match) {
                const offset = parseFloat(match[1]);
                ntp.diff = Number(offset.toFixed(6));
                if (Math.abs(ntp.diff) <= CONST_CHECK_TIME_OUT) {
                    if (ntp.server === ntpServer) {
                        ntp.sync = true;
                        ntp.status = `[sc=2]it settings server.`; // [[SC2]]
                        return ntp;
                    }
                    else {
                        ntp.sync = false;
                        ntp.status = `[war=2]it closed to server but needs settings.`; // [[W2]]
                    }
                }
                else {
                    ntp.sync = false;
                    ntp.status = `[war=1]it settings ${ntp.server} to ntpServer.`; // [[W1]]
                }
            }
            else {
                ntp.sync = false;
                ntp.status = stderr;
                return ntp; // with stderr
            }
        }
        // NTP 서버 설정
        await run(`w32tm /config /manualpeerlist:"${ntpServer},0x8" /syncfromflags:manual /update`);
        // Registry
        await run(`reg add "HKLM\\SYSTEM\\CurrentControlSet\\Services\\W32Time\\Parameters" /v Type /t REG_SZ /d NTP /f`);
        await run(`reg add "HKLM\\SYSTEM\\CurrentControlSet\\Services\\W32Time\\Parameters" /v NtpServer /t REG_SZ /d "${ntpServer},0x8" /f`);
        // 시간 보정 범위
        await run(`reg add HKLM\\SYSTEM\\CurrentControlSet\\Services\\W32Time\\Config /v MaxPosPhaseCorrection /t REG_DWORD /d 0xffffffff /f`);
        await run(`reg add HKLM\\SYSTEM\\CurrentControlSet\\Services\\W32Time\\Config /v MaxNegPhaseCorrection /t REG_DWORD /d 0xffffffff /f`);
        // 서비스 자동 시작
        await run(`sc config w32time start= demand`);
        if (ntp.server != ntpServer) {
            await run("net stop w32time");
        }
        await run("net start w32time");
        // 즉시 동기화
        await run("w32tm /resync /force");
    }
    catch (error) {
        console.error("Failed to setupNtp:", error);
        ntp.status = error instanceof Error
            ? error.message
            : String(error);
        ntp.status = "[err=2]" + ntp.status;
        //throw error; // 호출한 곳에서 처리하도록 전달
    }
    //console.log(await run("w32tm /query /peers"));
    console.log("Complete");
    return ntp;
}
function refreshTrayMenu() {
    if (!tray)
        return;
    tray.setContextMenu(buildContextMenu());
}
//////////////
// Main time synchronization function
async function syncDateTime() {
    const batBasePath = electron_1.app.isPackaged
        ? process.resourcesPath
        : path.join(__dirname, 'scripts');
    const disableAutoTimeBat = path.join(batBasePath, 'disable_auto_time.bat');
    const setDateTimeBat = path.join(batBasePath, 'set_date.bat');
    const options = { name: 'SpaceBit' };
    const currentSettings = (0, store_1.getSettings)();
    if (!currentSettings.deviceId /*|| !currentSettings.installed*/) {
        console.log('Device not enrolled');
        return;
    }
    const now = new Date().toISOString();
    console.log(`Time sync request: ${now}, ${apiUrl}`);
    try {
        console.log('API address:', `${apiUrl}/api/device/syncDevice?deviceId=${currentSettings.deviceId}&datetime=${now}`);
        const start = process.hrtime.bigint();
        console.log('Start Fetch:', start);
        const response = await apiFetch(`${apiUrl}/api/device/syncDevice?deviceId=${currentSettings.deviceId}&datetime=${now}`);
        const end = process.hrtime.bigint();
        console.log('End Fetch:', end);
        console.log('Response status:', response.ok);
        if (response.ok) {
            const data = await response.json();
            console.log('Server response:', data);
            let serverUtcDatetime = data?.utcDatetime;
            // let serverUtcDatetime = data?.utc; // test version server 1.1
            // 두 시간의 차이를 절대값 밀리초(ms) 단위로 구함
            let timeDifference = 0;
            if (!serverUtcDatetime) {
                console.error('No UTC datetime value from server');
                // 서버 날짜 문자열 공백을 'T'로 치환하여 표준 ISO 포맷 규격 호환성 확보
                const serverTime = new Date(data?.datetime.replace(' ', 'T')).getTime();
                const localTime = new Date().getTime();
                // 두 시간의 차이를 절대값 밀리초(ms) 단위로 구함
                timeDifference = Math.abs(serverTime - localTime);
            }
            else {
                // 서버 날짜 문자열 공백을 'T', 'Z'로 치환하여 표준 UTC ISO 포맷 규격 호환성 확보
                const isoString = serverUtcDatetime.replace(' ', 'T') + 'Z';
                const serverUtcTime = new Date(isoString).getTime();
                // 1. 현재 PC의 UTC 기준 밀리초를 구합니다.
                const utcTime = new Date().getTime();
                // 두 시간의 차이를 절대값 밀리초(ms) 단위로 구함
                timeDifference = Math.abs(serverUtcTime - utcTime);
            }
            let ntp = {
                sync: false,
                diff: timeDifference / 1000,
                server: "",
                status: "",
            };
            // 오차가 CONST_CHECK_TIME_OUT 이내이면 아래 동작을 하지 않고 리턴
            if (timeDifference <= CONST_CHECK_TIME_OUT * 1000) {
                console.log(`시간 차이가 ${CONST_CHECK_TIME_OUT}초 이내이므로 작업을 건너뜁니다. (오차: ${timeDifference / 1000}초)`);
                // Report success to server
                try {
                    ntp = await setupNtp(ntp);
                    const params = new URLSearchParams({
                        deviceId: currentSettings.deviceId,
                        startNs: start.toString(),
                        endNs: end.toString(),
                        ntpDiff: ntp.diff.toString(),
                        ntpSync: ntp.sync.toString(),
                        ntpServer: ntp.server.toString(),
                        ntpStatus: ntp.status.toString()
                    });
                    const successResponse = await apiFetch(`${apiUrl}/api/device/syncSuccess?${params}`, {
                        method: 'GET',
                    });
                    console.log('syncSuccess response:', successResponse.ok);
                    if (successResponse.ok) {
                        (0, store_1.updateSettings)({
                            syncState: ntp.sync,
                            falseSyncReason: ntp.status,
                        });
                        refreshTrayMenu();
                        console.log('Success request completed');
                        // if (mainWindow && !mainWindow.isDestroyed()) {
                        //   mainWindow.webContents.reload(); // 화면 리로드
                        // }
                    }
                    else {
                        console.error('Success request failed:', successResponse.statusText);
                    }
                }
                catch (err) {
                    console.error('Error during success request:', err);
                }
                return;
            }
            if (!data.valid) {
                (0, store_1.updateSettings)({
                    syncState: false,
                    falseSyncReason: data.validError,
                });
                refreshTrayMenu();
                return;
            }
            // for change report backward from task check
            console.log('Executing disable auto time batch...');
            // Report success to server
            try {
                ntp = await setupNtp(ntp);
                const params = new URLSearchParams({
                    deviceId: currentSettings.deviceId,
                    startNs: start.toString(),
                    endNs: end.toString(),
                    ntpDiff: ntp.diff.toString(),
                    ntpSync: ntp.sync.toString(),
                    ntpServer: ntp.server.toString(),
                    ntpStatus: ntp.status.toString(),
                    history: "true"
                });
                const successResponse = await apiFetch(`${apiUrl}/api/device/syncSuccess?${params}`, {
                    method: 'GET',
                });
                console.log('syncSuccess response:', successResponse.ok);
                if (successResponse.ok) {
                    (0, store_1.updateSettings)({
                        syncState: ntp.sync,
                        falseSyncReason: ntp.status,
                    });
                    refreshTrayMenu();
                    console.log('Success request completed');
                    // if (mainWindow && !mainWindow.isDestroyed()) {
                    //   mainWindow.webContents.reload(); // 화면 리로드
                    // }
                }
                else {
                    console.error('Success request failed:', successResponse.statusText);
                    (0, store_1.updateSettings)({
                        syncState: false,
                        falseSyncReason: successResponse.statusText,
                    });
                    refreshTrayMenu();
                }
            }
            catch (err) {
                console.error('Error during success request:', err);
            }
        }
        else {
            console.error('API request failed:', response.statusText);
        }
    }
    catch (err) {
        console.error('Failed to sync API:', err);
        let falseSyncReason = err.message;
        if (err.errno == "ENOTFOUND") {
            falseSyncReason = "[err=5]connection refused"; // [[E4]]
        }
        (0, store_1.updateSettings)({
            syncState: false,
            falseSyncReason: falseSyncReason,
        });
        refreshTrayMenu();
    }
}
// Tạo cửa sổ chính
function createWindow(serverURL) {
    // Tạo browser window
    mainWindow = new electron_1.BrowserWindow({
        width: 1500,
        height: 1000,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js'),
            webSecurity: true,
            devTools: true, // Chỉ cho phép DevTools trong development
        },
        show: false,
        icon: getTrayIconPath(),
        title: 'SpaceTime',
    });
    mainWindow.setTitle('SpaceTime');
    //autoUpdater.forceDevUpdateConfig = true; // !! when test in debug must comment
    // [bootloader]
    let platform_arch = APP_PLATFORM;
    if (APP_ARCH.indexOf("arm") > -1) {
        platform_arch += "/" + APP_ARCH;
    }
    autoUpdater.setFeedURL({
        provider: "generic",
        url: `${apiUrl}/download/${platform_arch}` // 260710 PJT
    });
    console.log(`${apiUrl}/download/${platform_arch}`);
    // Load ứng dụng từ Next.js server
    //const serverURL = process.env.API_URL;
    if (!serverURL) {
        throw new Error("API_URL is not defined in .env");
    }
    console.log(`Loading Electron app from: ${serverURL}`);
    // Luôn load từ spacebit.org:3300 cho cả dev và production
    mainWindow.loadURL(serverURL);
    // Thêm retry mechanism nếu server chưa ready
    let retryCount = 0;
    const maxRetries = 10;
    mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
        // if (retryCount < maxRetries) {
        //   retryCount++;
        console.log(`Failed to connect to server, retrying... (${retryCount}/${maxRetries})`);
        setTimeout(() => {
            mainWindow?.loadURL(serverURL);
        }, 2000); // Retry sau 2 giây
        // } else {
        //   console.error(`Cannot connect to Next.js server at ${serverURL}`);
        //   // Hiển thị error page
        //   mainWindow?.loadURL(`data:text/html,
        //     <html>
        //       <body style="font-family: Arial; padding: 50px; text-align: center; background: #1a1a2e; color: white;">
        //         <h1>🚀 SPACE:TIME</h1>
        //         <p style="color: #ff6b6b;">Không thể kết nối tới server!</p>
        //         <p>Vui lòng đảm bảo Next.js server đang chạy trên port 3300</p>
        //         <p style="background: #2d2d3d; padding: 10px; border-radius: 5px; margin: 20px auto; max-width: 400px;">
        //           <code>npm run dev</code> hoặc <code>npm start</code>
        //         </p>
        //         <button onclick="location.href='${serverURL}'" style="padding: 10px 20px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">Thử lại</button>
        //       </body>
        //     </html>
        //   `);
        // }
    });
    // DevTools chỉ được mở trong development mode và khi được yêu cầu
    if (isDev && process.env.OPEN_DEVTOOLS === 'true') {
        mainWindow.webContents.openDevTools();
    }
    // Chặn việc mở DevTools bằng phím tắt trong production
    if (!isDev) {
        mainWindow.webContents.on('before-input-event', (event, input) => {
            // Chặn F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U
            if (input.key === 'F12' ||
                (input.control && input.shift && input.key === 'I') ||
                (input.control && input.shift && input.key === 'J') ||
                (input.control && input.key === 'U')) {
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
        // Chỉ cho phép spacebit.org trong development 'http://spacebit.org:'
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
electron_1.app.setLoginItemSettings({
    openAtLogin: true,
    path: electron_1.app.getPath('exe'),
    args: ['--autostart'],
});
// // App event handlers
//  import { createServer } from './server';
//  async function waitForServer(url: string, timeout = 15000) {
//   const start = Date.now();
//   while (Date.now() - start < timeout) {
//     try {
//       const res = await apiFetch(url);
//       if (res.ok) return true;
//     } catch (e) {}
//     await new Promise((r) => setTimeout(r, 500));
//   }
//   throw new Error("Server did not start in time");
//}
electron_1.app.whenReady().then(async () => {
    // b2.2.11
    await electron_1.session.defaultSession.setProxy({
        mode: "system"
    });
    electron_1.app.setLoginItemSettings({
        openAtLogin: true,
        path: process.execPath
    });
    const settings = electron_1.app.getLoginItemSettings();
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
    const serverURL = `${process.env.URL}:${port}`; //`http://localhost:${port}`;
    console.log("Next server URL:", serverURL);
    // [bootloader] 260703 PJT added check schtask
    const isTaskScheduler = process.argv.includes(schtasks);
    const isDebug = !electron_1.app.isPackaged;
    const results = await Promise.allSettled([
        boot_spacebit(isDebug),
        boot_spacebit_watchdog(isDebug)
    ]);
    if (isTaskScheduler) {
        console.log("Started by Task Scheduler_2", results);
    }
    else {
        console.log("Started manually_2", results);
        electron_1.app.quit();
        return;
    }
    if (!isAutoLaunch) {
        createWindow(serverURL);
    }
    // Create system tray
    tray = new electron_1.Tray(getTrayIconPath());
    tray.setToolTip('SpaceTime is running');
    // Set initial menu
    contextMenu = buildContextMenu();
    tray.setContextMenu(contextMenu);
    // Tray click event
    tray.on('click', () => {
        if (mainWindow) {
            mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
        }
        else {
            createWindow(serverURL);
        }
    });
    // macOS: tạo window mới khi click dock icon
    electron_1.app.on('activate', () => {
        if (electron_1.BrowserWindow.getAllWindows().length === 0) {
            createWindow(serverURL);
        }
    });
    // boot X 버튼을 눌러도 종료하지 않고 숨김 // error 목록 추가 260705
    mainWindow.on('close', (e) => {
        e.preventDefault(); //if (!app.isQuiting) {
        mainWindow.hide();
    });
    // boot important place before fetch
    // // Initial time sync
    setImmediate(() => {
        syncDateTime();
    });
    // await syncDateTime();
    // Setup background sync every 5 minutes
    setInterval(() => {
        checkUpdate();
        syncDateTime();
        if (tray) {
            tray.setContextMenu(buildContextMenu()); // Update menu
        }
    }, CONST_CHECK_TIME_OUT * 1000); // 1min -> 30 sec
});
// boot Quit khi tất cả windows đóng (trừ macOS)
electron_1.app.on('window-all-closed', () => {
    // On Windows/Linux, keep running in background with tray
    // Only quit on macOS when no windows
    // if (process.platform === 'darwin') {
    //   app.quit();
    // }
});
// boot X 버튼을 눌러도 종료하지 않고 숨김 // error 목록 추가 260705
electron_1.app.on('before-quit', (e) => {
    // On Windows/Linux, keep running in background with tray
    // Only quit on macOS when no windows
    e.preventDefault(); //if (!app.isQuiting) {
});
// IPC Handlers for communication with renderer process
electron_1.ipcMain.handle('get-network-info', async () => {
    const info = await getNetworkInfo();
    return info;
});
electron_1.ipcMain.handle('get-installed', async () => {
    return (0, store_1.getSettings)().installed || false;
});
electron_1.ipcMain.on('set-installed', (event, installed) => {
    (0, store_1.updateSettings)({ installed });
});
electron_1.ipcMain.handle('get-session', async () => {
    console.log('get-session called');
    const session = (0, store_1.getSettings)().session;
    console.log('session:', session);
    return session || null;
});
electron_1.ipcMain.on('set-session', (event, session) => {
    console.log('set-session called');
    (0, store_1.updateSettings)({ session });
});
electron_1.ipcMain.handle('get-device-id', async () => {
    return (0, store_1.getSettings)().deviceId || '';
});
electron_1.ipcMain.on('set-device-id', (event, deviceId) => {
    (0, store_1.updateSettings)({ deviceId });
});
electron_1.ipcMain.handle('get-license-date', async () => {
    return (0, store_1.getSettings)().licenseDate || '';
});
electron_1.ipcMain.on('set-license-date', (event, licenseDate) => {
    (0, store_1.updateSettings)({ licenseDate });
});
electron_1.ipcMain.on('run-batch', (ipcEvent, batchFilePath) => {
    const absolutePath = path.join(__dirname, batchFilePath);
    const options = { name: 'SpaceTime App' };
    sudo.exec(`"${absolutePath}"`, options, (error, stdout, stderr) => {
        if (error) {
            ipcEvent.reply('batch-result', { success: false, message: error.message });
            return;
        }
        ipcEvent.reply('batch-result', { success: true, message: stdout || 'Batch file executed successfully' });
    });
});
// Force sync function
electron_1.ipcMain.on('force-sync', async () => {
    console.log('Force sync requested');
    await syncDateTime();
});
// Get sync status
electron_1.ipcMain.handle('get-sync-status', async () => {
    const currentSettings = (0, store_1.getSettings)();
    return {
        syncState: currentSettings.syncState,
        falseSyncReason: currentSettings.falseSyncReason,
        deviceId: currentSettings.deviceId,
    };
});
// Security: Window opening is already controlled via setWindowOpenHandler in createWindow()
//# sourceMappingURL=main.js.map