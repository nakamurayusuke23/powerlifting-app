import { UserSettings, WorkoutLog, NormalConfig, PeakingConfig } from './types';

const SETTINGS_KEY = 'pl_settings';
const LOGS_KEY = 'pl_logs';

// --- Default ---

const defaultSettings: UserSettings = {
  currentConfig: {
    mode: 'normal',
    sqRM: 180,
    bpRM: 120,
    dlRM: 200,
  },
  cycleStartDate: new Date().toISOString().slice(0, 10),
  currentWeek: 1,
  currentDay: 1,
};

// --- Settings ---

export function getSettings(): UserSettings {
  if (typeof window === 'undefined') return defaultSettings;
  const raw = localStorage.getItem(SETTINGS_KEY);
  if (!raw) return defaultSettings;
  try {
    return JSON.parse(raw);
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings: UserSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

// --- Workout Logs ---

export function getLogs(): WorkoutLog[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(LOGS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveLog(log: WorkoutLog): void {
  const logs = getLogs();
  const idx = logs.findIndex((l) => l.id === log.id);
  if (idx >= 0) {
    logs[idx] = log;
  } else {
    logs.push(log);
  }
  localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
}

export function getLogsByWeek(week: number, mode: string): WorkoutLog[] {
  return getLogs().filter((l) => l.week === week && l.programMode === mode);
}
