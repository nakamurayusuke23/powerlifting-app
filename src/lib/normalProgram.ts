import { NormalConfig, WeekProgram, DayProgram, ExerciseSet, mround } from './types';

/**
 * 6週間パワーリフティングプログラム
 * Excel の数式ロジックをそのまま移植
 */

// SQ漸進: W1-4 +5kg/週, W5-6 +2.5kg/週
function sqIncrement(week: number): number {
  if (week <= 1) return 0;
  if (week <= 4) return (week - 1) * 5;
  // W5 = 4*5 + 2.5 = 22.5, W6 = 4*5 + 5 = 25
  return 20 + (week - 4) * 2.5;
}

// BP漸進: W1 +0, W2 +5, W3 +7.5, W4 +10, W5 +12.5, W6 +15
function bpTopIncrement(week: number): number {
  if (week <= 1) return 0;
  if (week <= 2) return 5;
  return 5 + (week - 2) * 2.5;
}

function bpMainIncrement(week: number): number {
  if (week <= 1) return 0;
  if (week <= 2) return 5;
  return 5 + (week - 2) * 2.5;
}

// DL漸進: W1-4 +5kg/週, W5-6 +2.5kg/週
function dlIncrement(week: number): number {
  if (week <= 1) return 0;
  if (week <= 4) return (week - 1) * 5;
  return 20 + (week - 4) * 2.5;
}

function generateSQDay(config: NormalConfig, week: number): DayProgram {
  const base = config.sqRM * 0.825;
  const inc = sqIncrement(week);
  const main = mround(base + inc);
  const memory = mround(base + inc + 5);
  const pause = mround(main * 0.9);
  const wide = mround(main * 0.8);
  const slow = mround(main * 0.7);

  return {
    day: 1,
    label: 'SQ Day',
    lift: 'SQ',
    exercises: [
      { name: 'メインセット', targetKg: main, reps: 5, sets: 3 },
      { name: 'メモリセット', targetKg: memory, reps: 3, sets: 1 },
      { name: 'ポーズSQ', targetKg: pause, reps: 5, sets: 3 },
      { name: 'ワイドSQ', targetKg: wide, reps: 5, sets: 3 },
      { name: 'スローSQ', targetKg: slow, reps: 5, sets: 2 },
    ],
  };
}

function generateBPDay(config: NormalConfig, week: number): DayProgram {
  const topBase = config.bpRM * 0.85;
  const mainBase = topBase * 0.85;
  const topInc = bpTopIncrement(week);
  const mainInc = bpMainIncrement(week);

  const top = mround(topBase + topInc);
  const main = mround(mainBase + mainInc);
  const memory = mround(mainBase + mainInc + 5);
  const wide = mround(main * 0.95);
  const pause = mround(main * 0.9);

  return {
    day: 2,
    label: 'BP Day',
    lift: 'BP',
    exercises: [
      { name: 'トップシングル', targetKg: top, reps: 1, sets: 1 },
      { name: 'メインセット', targetKg: main, reps: 6, sets: 3 },
      { name: 'メモリセット', targetKg: memory, reps: 3, sets: 1 },
      { name: 'ワイドBP', targetKg: wide, reps: 6, sets: 3 },
      { name: 'ポーズBP', targetKg: pause, reps: 5, sets: 3 },
    ],
  };
}

function generateDLDay(config: NormalConfig, week: number): DayProgram {
  const base = config.dlRM * 0.8;
  const inc = dlIncrement(week);
  const main = mround(base + inc);
  const memory = mround(base + inc + 5);
  const pause = mround(main * 0.9);
  const narrow = mround(main * 0.85);

  return {
    day: 3,
    label: 'DL Day',
    lift: 'DL',
    exercises: [
      { name: 'メインセット', targetKg: main, reps: 5, sets: 3 },
      { name: 'メモリセット', targetKg: memory, reps: 3, sets: 1 },
      { name: 'ポーズDL', targetKg: pause, reps: 5, sets: 3 },
      { name: 'ナローDL', targetKg: narrow, reps: 5, sets: 3 },
    ],
  };
}

function generateLightBPDay(config: NormalConfig): DayProgram {
  const lightKg = mround(config.bpRM * 0.85 * 0.85);
  return {
    day: 4,
    label: 'Light BP',
    lift: 'LBP',
    exercises: [
      { name: 'ライトBP', targetKg: lightKg, reps: 6, sets: 5 },
    ],
  };
}

export function generateNormalProgram(config: NormalConfig): WeekProgram[] {
  const weeks: WeekProgram[] = [];

  for (let w = 1; w <= 6; w++) {
    weeks.push({
      week: w,
      days: [
        generateSQDay(config, w),
        generateBPDay(config, w),
        generateDLDay(config, w),
        generateLightBPDay(config),
      ],
    });
  }

  return weeks;
}

// Epley式 推定1RM
export function estimateRM(weight: number, reps: number): number {
  if (reps <= 1) return weight;
  return mround(weight * (1 + reps / 30));
}
