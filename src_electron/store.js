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
exports.updateSettings = exports.getSettings = exports.saveSettings = exports.loadSettings = void 0;
const electron_1 = require("electron");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
// 설정 파일 저장 위치 지정
const settingsPath = path.join(electron_1.app.getPath('userData'), 'spacetime-settings.json');
console.log('Settings path:', settingsPath);
// 기본값 설정
const defaultSettings = {
    firstRun: true,
    deviceId: '',
    licenseDate: null,
    syncState: false,
    falseSyncReason: '',
    session: null,
    installed: false,
    //ntpDiff: 0
};
// 설정 불러오기 함수
function loadSettings() {
    try {
        if (fs.existsSync(settingsPath)) {
            const rawData = fs.readFileSync(settingsPath, 'utf8');
            return { ...defaultSettings, ...JSON.parse(rawData) };
        }
        else {
            saveSettings(defaultSettings); // 기본값 저장
            return defaultSettings;
        }
    }
    catch (error) {
        console.error('Error loading settings:', error);
        return defaultSettings;
    }
}
exports.loadSettings = loadSettings;
// 설정 저장 함수
function saveSettings(settings) {
    try {
        fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
    }
    catch (error) {
        console.error('Error saving settings:', error);
    }
}
exports.saveSettings = saveSettings;
// Settings 전역 인스턴스
let globalSettings;
function getSettings() {
    if (!globalSettings) {
        globalSettings = loadSettings();
    }
    return globalSettings;
}
exports.getSettings = getSettings;
function updateSettings(updates) {
    globalSettings = { ...globalSettings, ...updates };
    saveSettings(globalSettings);
}
exports.updateSettings = updateSettings;
//# sourceMappingURL=store.js.map