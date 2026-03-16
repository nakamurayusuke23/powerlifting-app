// ===== Core Types =====

export type Lift = 'SQ' | 'BP' | 'DL';
export type ProgramMode = 'normal' | 'peaking';

// 2.5kg刻みに丸める
export function mround(value: number, multiple: number = 2.5): number {
  return Math.round(value / multiple) * multiple;
}

// --- Normal 6-week program ---

export interface NormalConfig {
  mode: 'normal';
  sqRM: number;
  bpRM: number;
  dlRM: number;
}

export interface ExerciseSet {
  name: string;       // e.g. "メインセット", "ポーズSQ"
  targetKg: number;
  reps: number;
  sets: number;
}

export interface DayProgram {
  day: number;        // 1-4
  label: string;      // e.g. "SQ Day", "BP Day"
  lift: Lift | 'LBP';
  exercises: ExerciseSet[];
}

export interface WeekProgram {
  week: number;
  days: DayProgram[];
}

// --- Peaking 5-week program ---

export interface PeakingConfig {
  mode: 'peaking';
  bpGoal: number;
  sqGoal: number;
  dlGoal: number;
  lbpFixed: number;
}

export interface PeakingSet {
  name: string;
  first?: number;
  second?: number;
  targetKg?: number;
  reps?: number;
  sets?: number;
}

export interface PeakingDayProgram {
  day: number;
  label: string;
  lift: Lift | 'LBP';
  exercises: PeakingSet[];
}

export interface PeakingWeekProgram {
  week: number;
  days: PeakingDayProgram[];
}

// --- Workout log ---

export interface SetLog {
  setIndex: number;
  actualKg: number | null;
  actualReps: number | null;
  completed: boolean;
  rpe: number | null;
}

export interface ExerciseLog {
  exerciseName: string;
  targetKg: number;
  sets: SetLog[];
}

export interface WorkoutLog {
  id: string;
  date: string;          // ISO string
  programMode: ProgramMode;
  week: number;
  day: number;
  exercises: ExerciseLog[];
  notes: string;
}

// --- User settings ---

export interface UserSettings {
  currentConfig: NormalConfig | PeakingConfig;
  cycleStartDate: string;   // ISO string
  currentWeek: number;
  currentDay: number;
}
