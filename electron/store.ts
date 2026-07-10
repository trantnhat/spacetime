import { app } from 'electron';
import * as fs from 'fs';
import * as path from 'path';

// Settings interface
export interface SpaceTimeSettings {
  firstRun: boolean;
  deviceId: string;
  licenseDate: string | null;
  syncState: boolean;
  falseSyncReason: string;
  session: any;
  installed: boolean;
}

// 설정 파일 저장 위치 지정
const settingsPath = path.join(app.getPath('userData'), 'spacetime-settings.json');
console.log('Settings path:', settingsPath);

// 기본값 설정
const defaultSettings: SpaceTimeSettings = {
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
export function loadSettings(): SpaceTimeSettings {
  try {
    if (fs.existsSync(settingsPath)) {
      const rawData = fs.readFileSync(settingsPath, 'utf8');
      return { ...defaultSettings, ...JSON.parse(rawData) };
    } else {
      saveSettings(defaultSettings); // 기본값 저장
      return defaultSettings;
    }
  } catch (error) {
    console.error('Error loading settings:', error);
    return defaultSettings;
  }
}

// 설정 저장 함수
export function saveSettings(settings: SpaceTimeSettings): void {
  try {
    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
  } catch (error) {
    console.error('Error saving settings:', error);
  }
}

// Settings 전역 인스턴스
let globalSettings: SpaceTimeSettings;

export function getSettings(): SpaceTimeSettings {
  if (!globalSettings) {
    globalSettings = loadSettings();
  }
  return globalSettings;
}

export function updateSettings(updates: Partial<SpaceTimeSettings>): void {
  globalSettings = { ...globalSettings, ...updates };
  saveSettings(globalSettings);
}
