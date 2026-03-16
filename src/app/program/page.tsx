"use client";

import { useEffect, useState } from "react";
import { getSettings } from "@/lib/storage";
import { generateNormalProgram } from "@/lib/normalProgram";
import { generatePeakingProgram } from "@/lib/peakingProgram";
import { UserSettings, WeekProgram, PeakingWeekProgram } from "@/lib/types";

export default function ProgramPage() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [normalWeeks, setNormalWeeks] = useState<WeekProgram[]>([]);
  const [peakingWeeks, setPeakingWeeks] = useState<PeakingWeekProgram[]>([]);
  const [openWeek, setOpenWeek] = useState<number>(1);

  useEffect(() => {
    const s = getSettings();
    setSettings(s);
    setOpenWeek(s.currentWeek);

    if (s.currentConfig.mode === "normal") {
      setNormalWeeks(generateNormalProgram(s.currentConfig));
    } else {
      setPeakingWeeks(generatePeakingProgram(s.currentConfig));
    }
  }, []);

  if (!settings) return <div className="p-6 text-center text-[#888]">読み込み中...</div>;

  const isPeaking = settings.currentConfig.mode === "peaking";
  const totalWeeks = isPeaking ? 5 : 6;

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <div className="pt-2">
        <h1 className="text-xl font-bold">プログラム</h1>
        <p className="text-sm text-[#888]">
          {isPeaking ? "ピーキング 5週間" : "通常サイクル 6週間"}
        </p>
      </div>

      {/* Week tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {Array.from({ length: totalWeeks }, (_, i) => i + 1).map((w) => (
          <button
            key={w}
            onClick={() => setOpenWeek(w)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              openWeek === w
                ? "bg-blue-600 text-white"
                : w === settings.currentWeek
                ? "bg-blue-600/20 text-blue-400 border border-blue-600/40"
                : "bg-[#1a1a1a] text-[#888] border border-[#2a2a2a]"
            }`}
          >
            W{w}{w === settings.currentWeek ? " ←" : ""}
          </button>
        ))}
      </div>

      {/* Week content */}
      {!isPeaking && normalWeeks[openWeek - 1] && (
        <div className="space-y-3">
          {normalWeeks[openWeek - 1].days.map((day) => (
            <div key={day.day} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm text-[#888]">Day {day.day}</span>
                <span className="font-bold text-blue-400">{day.label}</span>
              </div>
              <div className="space-y-1.5">
                {day.exercises.map((ex, i) => (
                  <div key={i} className="flex justify-between items-center py-1 border-b border-[#222] last:border-0">
                    <span className="text-sm">{ex.name}</span>
                    <span className="text-sm font-mono text-blue-300">
                      {ex.targetKg}kg × {ex.reps}r × {ex.sets}s
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {isPeaking && peakingWeeks[openWeek - 1] && (
        <div className="space-y-3">
          {peakingWeeks[openWeek - 1].days.map((day) => (
            <div key={day.day} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm text-[#888]">Day {day.day}</span>
                <span className="font-bold text-red-400">{day.label}</span>
              </div>
              <div className="space-y-1.5">
                {day.exercises.map((ex, i) => (
                  <div key={i} className="flex justify-between items-center py-1 border-b border-[#222] last:border-0">
                    <span className="text-sm">{ex.name}</span>
                    <span className="text-sm font-mono text-red-300">
                      {"first" in ex && ex.first
                        ? `1st: ${ex.first}kg / 2nd: ${ex.second}kg`
                        : `${ex.targetKg}kg × ${ex.reps}r × ${ex.sets}s`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
