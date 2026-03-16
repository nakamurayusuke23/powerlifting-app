import { PeakingConfig, PeakingWeekProgram, PeakingDayProgram, PeakingSet, mround } from './types';

/**
 * 5週間ピーキングプログラム
 * Goal重量から逆算
 */

function generateBPPeaking(config: PeakingConfig, week: number): PeakingDayProgram {
  const goal = config.bpGoal;

  // W4 2nd = Goal, 1st = Goal-5, 毎週+5
  const w4First = goal - 5;
  const first = mround(w4First - (4 - week) * 5);
  const second = mround(first + 5);

  // Down = 1st(W1) * 0.83 ベース
  const w1First = mround(goal - 20);
  const downBase = mround(w1First * 0.83);
  const downIncrements = [0, 10, 17.5, 10, 0];
  const down = mround(downBase + downIncrements[week - 1]);
  const pause = mround(down - 10);

  const exercises: PeakingSet[] = [
    { name: 'ピーキング BP', first, second, sets: 1 },
    { name: 'ダウンセット BP', targetKg: down, reps: 6, sets: 3 },
    { name: 'ポーズ BP', targetKg: pause, reps: 5, sets: 1 },
    { name: 'ナロー BP', targetKg: pause, reps: 6, sets: 2 },
  ];

  return { day: 1, label: 'BP Day', lift: 'BP', exercises };
}

function generateSQPeaking(config: PeakingConfig, week: number): PeakingDayProgram {
  const goal = config.sqGoal;

  // W4 2nd = Goal*0.975, 1st = 2nd - 10
  // W1-2: +10刻み, W3-4: +7.5刻み
  const w4Second = mround(goal * 0.975);
  const w4First = mround(w4Second - 10);

  // 逆算: W1から
  const firstValues = [
    mround(goal * 0.975 - 35),
    mround(goal * 0.975 - 25),
    mround(goal * 0.975 - 17.5),
    mround(goal * 0.975 - 10),
  ];
  const secondValues = [
    mround(goal * 0.975 - 25),
    mround(goal * 0.975 - 15),
    mround(goal * 0.975 - 7.5),
    mround(goal * 0.975),
  ];

  const first = week <= 4 ? firstValues[week - 1] : 0;
  const second = week <= 4 ? secondValues[week - 1] : 0;

  // Down = W1 1st * 0.92
  const w1First = mround(goal * 0.975 - 35);
  const downBase = mround(w1First * 0.92);
  const downIncrements = [0, 10, 17.5, 10, 0];
  const down = mround(downBase + downIncrements[week - 1]);
  const pause = mround(down - 15);

  const exercises: PeakingSet[] = [
    { name: 'ピーキング SQ', first, second, sets: 1 },
    { name: 'ダウンセット SQ', targetKg: down, reps: 5, sets: 2 },
    { name: 'ポーズ SQ', targetKg: pause, reps: 5, sets: 1 },
  ];

  return { day: 2, label: 'SQ Day', lift: 'SQ', exercises };
}

function generateLightBPPeaking(config: PeakingConfig): PeakingDayProgram {
  const lbp = mround(config.lbpFixed);
  return {
    day: 3,
    label: 'Light BP',
    lift: 'LBP',
    exercises: [
      { name: 'ライト BP', targetKg: lbp, reps: 6, sets: 5 },
    ],
  };
}

function generateDLPeaking(config: PeakingConfig, week: number): PeakingDayProgram {
  const goal = config.dlGoal;

  // W4 2nd = Goal*0.95, 1st = 2nd - 5
  const firstValues = [
    mround(goal * 0.95 - 30),
    mround(goal * 0.95 - 20),
    mround(goal * 0.95 - 12.5),
    mround(goal * 0.95 - 5),
  ];
  const secondValues = [
    mround(goal * 0.95 - 25),
    mround(goal * 0.95 - 15),
    mround(goal * 0.95 - 7.5),
    mround(goal * 0.95),
  ];

  const first = week <= 4 ? firstValues[week - 1] : 0;
  const second = week <= 4 ? secondValues[week - 1] : 0;

  // Down = W1 1st * 0.9
  const w1First = mround(goal * 0.95 - 30);
  const downBase = mround(w1First * 0.9);
  const downIncrements = [0, 10, 17.5, 10, 0];
  const down = mround(downBase + downIncrements[week - 1]);
  const pause = mround(down - 15);

  const exercises: PeakingSet[] = [
    { name: 'ピーキング DL', first, second, sets: 1 },
    { name: 'ダウンセット DL', targetKg: down, reps: 5, sets: 2 },
    { name: 'ポーズ DL', targetKg: pause, reps: 5, sets: 1 },
  ];

  return { day: 4, label: 'DL Day', lift: 'DL', exercises };
}

export function generatePeakingProgram(config: PeakingConfig): PeakingWeekProgram[] {
  const weeks: PeakingWeekProgram[] = [];

  for (let w = 1; w <= 5; w++) {
    weeks.push({
      week: w,
      days: [
        generateBPPeaking(config, w),
        generateSQPeaking(config, w),
        generateLightBPPeaking(config),
        generateDLPeaking(config, w),
      ],
    });
  }

  return weeks;
}
