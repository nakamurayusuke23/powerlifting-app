"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { getSettings, saveSettings, saveLog } from "@/lib/storage";
import { generateNormalProgram } from "@/lib/normalProgram";
import { generatePeakingProgram } from "@/lib/peakingProgram";
import {
  UserSettings, DayProgram, PeakingDayProgram,
  WorkoutLog, ExerciseLog, SetLog,
} from "@/lib/types";

function WorkoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [dayProgram, setDayProgram] = useState<DayProgram | PeakingDayProgram | null>(null);
  const [exerciseLogs, setExerciseLogs] = useState<ExerciseLog[]>([]);
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState(false);

  const week = parseInt(searchParams.get("week") || "1");
  const day = parseInt(searchParams.get("day") || "1");

  useEffect(() => {
    const s = getSettings();
    setSettings(s);

    let dp: DayProgram | PeakingDayProgram | null = null;
    if (s.currentConfig.mode === "normal") {
      const program = generateNormalProgram(s.currentConfig);
      dp = program[week - 1]?.days[day - 1] || null;
    } else {
      const program = generatePeakingProgram(s.currentConfig);
      dp = program[week - 1]?.days[day - 1] || null;
    }
    setDayProgram(dp);

    if (dp) {
      const logs: ExerciseLog[] = dp.exercises.map((ex) => {
        const targetKg = "targetKg" in ex ? (ex.targetKg ?? 0) : ("first" in ex ? (ex.first ?? 0) : 0);
        const numSets = "sets" in ex ? (ex.sets ?? 1) : 1;
        // For peaking exercises with 1st+2nd, create 2 sets
        const isPeakingMain = "first" in ex && ex.first;
        const actualSets = isPeakingMain ? 2 : numSets;

        return {
          exerciseName: ex.name,
          targetKg,
          sets: Array.from({ length: actualSets }, (_, i) => ({
            setIndex: i,
            actualKg: isPeakingMain ? (i === 0 ? ex.first ?? 0 : ("second" in ex ? ex.second ?? 0 : 0)) : targetKg,
            actualReps: null,
            completed: false,
            rpe: null,
          })),
        };
      });
      setExerciseLogs(logs);
    }
  }, [week, day]);

  const toggleSet = useCallback((exIdx: number, setIdx: number) => {
    setExerciseLogs((prev) => {
      const next = [...prev];
      const ex = { ...next[exIdx] };
      const sets = [...ex.sets];
      sets[setIdx] = { ...sets[setIdx], completed: !sets[setIdx].completed };
      ex.sets = sets;
      next[exIdx] = ex;
      return next;
    });
  }, []);

  const updateSetKg = useCallback((exIdx: number, setIdx: number, kg: number) => {
    setExerciseLogs((prev) => {
      const next = [...prev];
      const ex = { ...next[exIdx] };
      const sets = [...ex.sets];
      sets[setIdx] = { ...sets[setIdx], actualKg: kg };
      ex.sets = sets;
      next[exIdx] = ex;
      return next;
    });
  }, []);

  const updateSetReps = useCallback((exIdx: number, setIdx: number, reps: number) => {
    setExerciseLogs((prev) => {
      const next = [...prev];
      const ex = { ...next[exIdx] };
      const sets = [...ex.sets];
      sets[setIdx] = { ...sets[setIdx], actualReps: reps };
      ex.sets = sets;
      next[exIdx] = ex;
      return next;
    });
  }, []);

  const updateRpe = useCallback((exIdx: number, setIdx: number, rpe: number) => {
    setExerciseLogs((prev) => {
      const next = [...prev];
      const ex = { ...next[exIdx] };
      const sets = [...ex.sets];
      sets[setIdx] = { ...sets[setIdx], rpe };
      ex.sets = sets;
      next[exIdx] = ex;
      return next;
    });
  }, []);

  const handleSave = () => {
    if (!settings) return;
    const log: WorkoutLog = {
      id: `${settings.currentConfig.mode}-w${week}d${day}-${Date.now()}`,
      date: new Date().toISOString(),
      programMode: settings.currentConfig.mode,
      week,
      day,
      exercises: exerciseLogs,
      notes,
    };
    saveLog(log);

    // Advance to next day/week
    const s = { ...settings };
    const maxDays = 4;
    const maxWeeks = s.currentConfig.mode === "peaking" ? 5 : 6;
    if (day < maxDays) {
      s.currentDay = day + 1;
    } else if (week < maxWeeks) {
      s.currentWeek = week + 1;
      s.currentDay = 1;
    }
    saveSettings(s);
    setSaved(true);
  };

  if (!dayProgram || !settings) {
    return <div className="p-6 text-center text-[#888]">読み込み中...</div>;
  }

  if (saved) {
    return (
      <div className="p-4 max-w-lg mx-auto space-y-6 pt-12 text-center">
        <div className="text-5xl">&#10003;</div>
        <h2 className="text-xl font-bold">トレーニング記録を保存しました</h2>
        <p className="text-[#888]">W{week} Day {day} - {dayProgram.label}</p>
        <button
          onClick={() => router.push("/")}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl font-medium"
        >
          ホームに戻る
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <div className="pt-2 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold">{dayProgram.label}</h1>
          <p className="text-sm text-[#888]">W{week} / Day {day}</p>
        </div>
        <button
          onClick={() => router.back()}
          className="text-sm text-[#888] border border-[#2a2a2a] px-3 py-1.5 rounded-lg"
        >
          戻る
        </button>
      </div>

      {exerciseLogs.map((exLog, exIdx) => (
        <div key={exIdx} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4">
          <h3 className="font-medium mb-3">{exLog.exerciseName}</h3>
          <div className="space-y-2">
            {exLog.sets.map((set, setIdx) => {
              const isPeakingMain = dayProgram.exercises[exIdx] &&
                "first" in dayProgram.exercises[exIdx] &&
                (dayProgram.exercises[exIdx] as { first?: number }).first;
              const setLabel = isPeakingMain
                ? (setIdx === 0 ? "1st" : "2nd")
                : `Set ${setIdx + 1}`;

              return (
                <div key={setIdx} className={`flex items-center gap-2 p-2 rounded-lg transition-colors ${
                  set.completed ? "bg-green-500/10" : "bg-[#111]"
                }`}>
                  {/* Complete toggle */}
                  <button
                    onClick={() => toggleSet(exIdx, setIdx)}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm transition-colors ${
                      set.completed
                        ? "border-green-500 bg-green-500 text-white"
                        : "border-[#444] text-[#444]"
                    }`}
                  >
                    {set.completed ? "&#10003;" : ""}
                  </button>

                  <span className="text-xs text-[#888] w-8">{setLabel}</span>

                  {/* Weight input */}
                  <input
                    type="number"
                    step="2.5"
                    value={set.actualKg ?? ""}
                    onChange={(e) => updateSetKg(exIdx, setIdx, parseFloat(e.target.value) || 0)}
                    className="w-20 bg-[#222] border border-[#333] rounded-lg px-2 py-1.5 text-sm text-center font-mono"
                    placeholder="kg"
                  />
                  <span className="text-xs text-[#666]">kg</span>

                  {/* Reps input */}
                  <input
                    type="number"
                    value={set.actualReps ?? ""}
                    onChange={(e) => updateSetReps(exIdx, setIdx, parseInt(e.target.value) || 0)}
                    className="w-14 bg-[#222] border border-[#333] rounded-lg px-2 py-1.5 text-sm text-center font-mono"
                    placeholder="reps"
                  />
                  <span className="text-xs text-[#666]">r</span>

                  {/* RPE selector */}
                  <select
                    value={set.rpe ?? ""}
                    onChange={(e) => updateRpe(exIdx, setIdx, parseFloat(e.target.value) || 0)}
                    className="w-16 bg-[#222] border border-[#333] rounded-lg px-1 py-1.5 text-xs text-center"
                  >
                    <option value="">RPE</option>
                    {[6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10].map((v) => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Notes */}
      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="メモ（体調、フォームの気づきなど）"
          className="w-full bg-transparent text-sm resize-none h-20 outline-none placeholder-[#555]"
        />
      </div>

      {/* Save button */}
      <button
        onClick={handleSave}
        className="w-full bg-green-600 hover:bg-green-500 text-white py-3.5 rounded-xl font-medium text-lg transition-colors"
      >
        記録を保存
      </button>
    </div>
  );
}

export default function WorkoutPage() {
  return (
    <Suspense fallback={<div className="p-6 text-center text-[#888]">読み込み中...</div>}>
      <WorkoutContent />
    </Suspense>
  );
}
