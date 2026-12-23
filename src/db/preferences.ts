import { getDatabase } from './database';

export type FontSizeOption = 'small' | 'medium' | 'large';
export type AudioSpeedOption = 0.75 | 1 | 1.25 | 1.5;

export interface AppSettings {
  vibrateOnScan: boolean;
  keepScreenAwake: boolean;
  fontSize: FontSizeOption;
  highContrast: boolean;
  reduceMotion: boolean;
  audioSpeed: AudioSpeedOption;
  autoPlayAudio: boolean;
  showTranscript: boolean;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  vibrateOnScan: true,
  keepScreenAwake: false,
  fontSize: 'medium',
  highContrast: false,
  reduceMotion: true,
  audioSpeed: 1,
  autoPlayAudio: false,
  showTranscript: true,
};

const PREF_KEY = 'user_settings_json';

export async function loadAppSettings(): Promise<AppSettings> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ value: string | null }>(
    `SELECT value FROM app_preferences WHERE key = ?`,
    [PREF_KEY]
  );

  if (!row?.value) {
    return { ...DEFAULT_APP_SETTINGS };
  }

  try {
    const parsed = JSON.parse(row.value) as Partial<AppSettings>;
    return {
      ...DEFAULT_APP_SETTINGS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_APP_SETTINGS };
  }
}

export async function saveAppSettings(next: AppSettings): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT OR REPLACE INTO app_preferences (key, value, updated_at)
     VALUES (?, ?, ?)`,
    [PREF_KEY, JSON.stringify(next), now]
  );
}
