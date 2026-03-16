"use client";

import { useEffect, useState } from "react";
import { getLogs, getSettings } from "@/lib/storage";
import { estimateRM } from "@/lib/normalProgram";
import { WorkoutLog, UserSettings } from "@/lib/types";

interface WeekSummary {
  week: number;
  sqMax: number;
  bpMax: number;
  dlMax: number;
  sqEstRM: number;
  bpEstRM: number;
  dlEstRM: number;
  completedSets: number;
  totalSets: number;
}

function getWeekSummaries(logs: WorkoutLog[]): WeekSummary[] {
  const weekMap = new Map<number, WorkoutLog[]>();
  logs.forEach((log) => {
    const existing = weekMap.get(log.week) || [];
    existing.push(log);
    weekMap.set(log.week, existing);
  });

  const summaries: WeekSummary[] = [];
  weekMap.forEach((weekLogs, week) => {
    let sqMax = 0, bpMax = 0, dlMax = 0;
    let sqBestWeight = 0, sqBestReps = 0;
    let bpBestWeight = 0, bpBestReps = 0;
    let dlBestWeight = 0, dlBestReps = 0;
    let completedSets = 0, totalSets = 0;

    weekLogs.forEach((log) => {
      log.exercises.forEach((ex) => {
        const liftType = ex.exerciseName.includes("SQ") || ex.exerciseName.includes("スクワット")
          ? "SQ"
          : ex.exerciseName.includes("BP") || ex.exerciseName.includes("ベンチ")
          ? "BP"
          : ex.exerciseName.includes("DL") || ex.exerciseName.includes("デッド")
          ? "DL"
          : null;

        ex.sets.forEach((set) => {
          totalSets++;
          if (set.completed) completedSets++;
          const kg = set.actualKg ?? 0;
          const reps = set.actualReps ?? 0;

          if (liftType === "SQ" && kg > sqMax) {
            sqMax = kg;
            if (kg > sqBestWeight || (kg === sqBestWeight && reps > sqBestReps)) {
              sqBestWeight = kg;
              sqBestReps = reps;
            }
          }
          if (liftType === "BP" && kg > bpMax) {
            bpMax = kg;
            if (kg > bpBestWeight || (kg === bpBestWeight && reps > bpBestReps)) {
              bpBestWeight = kg;
              bpBestReps = reps;
            }
          }
          if (liftType === "DL" && kg > dlMax) {
            dlMax = kg;
            if (kg > dlBestWeight || (kg === dlBestWeight && reps > dlBestReps)) {
              dlBestWeight = kg;
              dlBestReps = reps;
            }
          }
        });
      });
    });

    summaries.push({
      week,
      sqMax,
      bpMax,
      dlMax,
      sqEstRM: sqBestWeight > 0 ? estimateRM(sqBestWeight, sqBestReps) : 0,
      bpEstRM: bpBestWeight > 0 ? estimateRM(bpBestWeight, bpBestReps) : 0,
      dlEstRM: dlBestWeight > 0 ? estimateRM(dlBestWeight, dlBestReps) : 0,
      completedSets,
      totalSets,
    });
  });

  return summaries.sort((a, b) => a.week - b.week);
}

export default function ProgressPage() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [summaries, setSummaries] = useState<WeekSummary[]>([]);

  useEffect(() => {
    setSettings(getSettings());
    const logs = getLogs();
    setSummaries(getWeekSummaries(logs));
  }, []);

  if (!settings) return <div className="p-6 text-center text-[#888]">読み込み中...</div>;

  const config = settings.currentConfig;

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <div className="pt-2">
        <h1 className="text-xl font-bold">進捗</h1>
        <p className="text-sm text-[#888]">推定1RM推移 & 達成率</p>
      </div>

      {/* Current 1RM */}
      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4">
        <h2 className="text-sm text-[#888] mb-3">
          {config.mode === "peaking" ? "Goal" : "設定1RM"}
        </h2>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-xl font-bold">
              {config.mode === "normal" ? config.sqRM : config.sqGoal}
            </div>
            <div className="text-xs text-[#888]">SQ</div>
          </div>
          <div>
            <div className="text-xl font-bold">
              {config.mode === "normal" ? config.bpRM : config.bpGoal}
            </div>
            <div className="text-xs text-[#888]">BP</div>
          </div>
          <div>
            <div className="text-xl font-bold">
              {config.mode === "normal" ? config.dlRM : config.dlGoal}
            </div>
            <div className="text-xs text-[#888]">DL</div>
          </div>
        </div>
      </div>

      {summaries.length === 0 ? (
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-8 text-center">
          <p className="text-[#888]">まだトレーニング記録がありません</p>
          <p className="text-sm text-[#555] mt-1">記録を始めると推移が表示されます</p>
        </div>
      ) : (
        <>
          {/* Estimated 1RM table */}
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4">
            <h2 className="text-sm text-[#888] mb-3">推定1RM推移（Epley式）</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[#888] border-b border-[#2a2a2a]">
                    <th className="text-left py-2">Week</th>
                    <th className="text-right py-2">SQ</th>
                    <th className="text-right py-2">BP</th>
                    <th className="text-right py-2">DL</th>
                    <th className="text-right py-2">達成率</th>
                  </tr>
                </thead>
                <tbody>
                  {summaries.map((s) => (
                    <tr key={s.week} className="border-b border-[#222]">
                      <td className="py-2 font-medium">W{s.week}</td>
                      <td className="py-2 text-right font-mono text-blue-300">
                        {s.sqEstRM > 0 ? `${s.sqEstRM}kg` : "-"}
                      </td>
                      <td className="py-2 text-right font-mono text-blue-300">
                        {s.bpEstRM > 0 ? `${s.bpEstRM}kg` : "-"}
                      </td>
                      <td className="py-2 text-right font-mono text-blue-300">
                        {s.dlEstRM > 0 ? `${s.dlEstRM}kg` : "-"}
                      </td>
                      <td className="py-2 text-right">
                        {s.totalSets > 0
                          ? `${Math.round((s.completedSets / s.totalSets) * 100)}%`
                          : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Week max weights */}
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4">
            <h2 className="text-sm text-[#888] mb-3">週間最大重量</h2>
            <div className="space-y-2">
              {summaries.map((s) => (
                <div key={s.week} className="flex items-center gap-3">
                  <span className="text-sm font-medium w-8">W{s.week}</span>
                  <div className="flex-1 flex gap-2">
                    {[
                      { label: "SQ", val: s.sqMax, color: "bg-blue-500" },
                      { label: "BP", val: s.bpMax, color: "bg-green-500" },
                      { label: "DL", val: s.dlMax, color: "bg-red-500" },
                    ].map(({ label, val, color }) => (
                      <div key={label} className="flex-1">
                        <div className="flex justify-between text-xs mb-0.5">
                          <span className="text-[#666]">{label}</span>
                          <span className="font-mono">{val > 0 ? `${val}` : "-"}</span>
                        </div>
                        <div className="h-1.5 bg-[#222] rounded-full overflow-hidden">
                          <div
                            className={`h-full ${color} rounded-full transition-all`}
                            style={{
                              width: val > 0
                                ? `${Math.min((val / (config.mode === "normal"
                                    ? (label === "SQ" ? config.sqRM : label === "BP" ? config.bpRM : config.dlRM)
                                    : (label === "SQ" ? config.sqGoal : label === "BP" ? config.bpGoal : config.dlGoal)
                                  )) * 100, 100)}%`
                                : "0%",
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
