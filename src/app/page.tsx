"use client";

import { useEffect, useState } from "react";
import { getSettings, getLogs } from "@/lib/storage";
import { generateNormalProgram } from "@/lib/normalProgram";
import { generatePeakingProgram } from "@/lib/peakingProgram";
import { UserSettings, DayProgram, PeakingDayProgram } from "@/lib/types";
import Link from "next/link";

export default function Home() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [todayProgram, setTodayProgram] = useState<DayProgram | PeakingDayProgram | null>(null);

  useEffect(() => {
    const s = getSettings();
    setSettings(s);

    const config = s.currentConfig;
    const week = s.currentWeek;
    const day = s.currentDay;

    if (config.mode === "normal") {
      const program = generateNormalProgram(config);
      const weekData = program[week - 1];
      if (weekData) {
        const dayData = weekData.days[day - 1];
        setTodayProgram(dayData || null);
      }
    } else {
      const program = generatePeakingProgram(config);
      const weekData = program[week - 1];
      if (weekData) {
        const dayData = weekData.days[day - 1];
        setTodayProgram(dayData || null);
      }
    }
  }, []);

  if (!settings) return <div className="p-6 text-center text-[#888]">読み込み中...</div>;

  const config = settings.currentConfig;
  const isPeaking = config.mode === "peaking";
  const logs = getLogs();
  const totalSessions = logs.length;

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      {/* Header */}
      <div className="pt-2">
        <h1 className="text-2xl font-bold">PL Tracker</h1>
        <p className="text-sm text-[#888]">
          {isPeaking ? "ピーキング 5週間" : "通常サイクル 6週間"} ・ W{settings.currentWeek} / Day {settings.currentDay}
        </p>
      </div>

      {/* Mode badge */}
      <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
        isPeaking ? "bg-red-500/20 text-red-400" : "bg-blue-500/20 text-blue-400"
      }`}>
        {isPeaking ? "PEAKING" : "NORMAL CYCLE"}
      </div>

      {/* Current 1RM / Goals */}
      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4">
        <h2 className="text-sm text-[#888] mb-3">
          {isPeaking ? "Goal 重量" : "現在の1RM"}
        </h2>
        <div className="grid grid-cols-3 gap-4 text-center">
          {isPeaking && config.mode === "peaking" ? (
            <>
              <div>
                <div className="text-2xl font-bold">{config.sqGoal}</div>
                <div className="text-xs text-[#888]">SQ</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{config.bpGoal}</div>
                <div className="text-xs text-[#888]">BP</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{config.dlGoal}</div>
                <div className="text-xs text-[#888]">DL</div>
              </div>
            </>
          ) : config.mode === "normal" ? (
            <>
              <div>
                <div className="text-2xl font-bold">{config.sqRM}</div>
                <div className="text-xs text-[#888]">SQ</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{config.bpRM}</div>
                <div className="text-xs text-[#888]">BP</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{config.dlRM}</div>
                <div className="text-xs text-[#888]">DL</div>
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* Today's workout */}
      {todayProgram && (
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-sm text-[#888]">今日のトレーニング</h2>
            <span className="text-lg font-bold text-blue-400">{todayProgram.label}</span>
          </div>
          <div className="space-y-2">
            {todayProgram.exercises.map((ex, i) => (
              <div key={i} className="flex justify-between items-center py-1.5 border-b border-[#2a2a2a] last:border-0">
                <span className="text-sm">{ex.name}</span>
                <span className="text-sm font-mono text-blue-300">
                  {"first" in ex && ex.first
                    ? `${ex.first} / ${ex.second} kg`
                    : "targetKg" in ex
                    ? `${ex.targetKg}kg × ${ex.reps}r${(ex.sets ?? 0) > 1 ? ` × ${ex.sets}s` : ""}`
                    : ""}
                </span>
              </div>
            ))}
          </div>
          <Link
            href={`/workout?week=${settings.currentWeek}&day=${settings.currentDay}`}
            className="block mt-4 text-center bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-medium transition-colors"
          >
            トレーニング開始
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4">
        <h2 className="text-sm text-[#888] mb-2">統計</h2>
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <div className="text-xl font-bold">{totalSessions}</div>
            <div className="text-xs text-[#888]">セッション数</div>
          </div>
          <div>
            <div className="text-xl font-bold">W{settings.currentWeek}</div>
            <div className="text-xs text-[#888]">現在の週</div>
          </div>
        </div>
      </div>
    </div>
  );
}
