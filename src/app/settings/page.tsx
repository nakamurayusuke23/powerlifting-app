"use client";

import { useEffect, useState } from "react";
import { getSettings, saveSettings } from "@/lib/storage";
import { UserSettings, NormalConfig, PeakingConfig } from "@/lib/types";

export default function SettingsPage() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    setSettings(getSettings());
  }, []);

  const save = (s: UserSettings) => {
    setSettings(s);
    saveSettings(s);
    setToast("保存しました");
    setTimeout(() => setToast(""), 2000);
  };

  if (!settings) return <div className="p-6 text-center text-[#888]">読み込み中...</div>;

  const config = settings.currentConfig;
  const isPeaking = config.mode === "peaking";

  const updateNormal = (field: keyof NormalConfig, value: number) => {
    if (config.mode !== "normal") return;
    save({
      ...settings,
      currentConfig: { ...config, [field]: value },
    });
  };

  const updatePeaking = (field: keyof PeakingConfig, value: number) => {
    if (config.mode !== "peaking") return;
    save({
      ...settings,
      currentConfig: { ...config, [field]: value },
    });
  };

  const switchMode = () => {
    if (isPeaking) {
      // Switch to normal
      save({
        ...settings,
        currentConfig: {
          mode: "normal",
          sqRM: 180,
          bpRM: 120,
          dlRM: 200,
        },
        currentWeek: 1,
        currentDay: 1,
      });
    } else {
      // Switch to peaking
      const nc = config as NormalConfig;
      save({
        ...settings,
        currentConfig: {
          mode: "peaking",
          sqGoal: Math.round(nc.sqRM * 1.05),
          bpGoal: Math.round(nc.bpRM * 1.05),
          dlGoal: Math.round(nc.dlRM * 1.05),
          lbpFixed: Math.round(nc.bpRM * 0.65),
        },
        currentWeek: 1,
        currentDay: 1,
      });
    }
    setShowConfirm(false);
  };

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <div className="pt-2">
        <h1 className="text-xl font-bold">設定</h1>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-green-600 text-white px-4 py-2 rounded-lg text-sm z-50">
          {toast}
        </div>
      )}

      {/* Mode switch */}
      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="font-medium">プログラムモード</h2>
            <p className="text-sm text-[#888]">
              {isPeaking ? "ピーキング 5週間" : "通常サイクル 6週間"}
            </p>
          </div>
          <button
            onClick={() => setShowConfirm(true)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              isPeaking
                ? "bg-blue-600/20 text-blue-400"
                : "bg-red-600/20 text-red-400"
            }`}
          >
            {isPeaking ? "通常に切替" : "ピーキングに切替"}
          </button>
        </div>
      </div>

      {/* Confirm dialog */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-6 max-w-sm w-full space-y-4">
            <h3 className="font-bold text-lg">モード切替</h3>
            <p className="text-sm text-[#888]">
              {isPeaking
                ? "通常サイクルに切り替えます。週・日がリセットされます。"
                : "ピーキングモードに切り替えます。現在の1RMから目標重量を自動算出します。"}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-2 border border-[#444] rounded-lg text-sm"
              >
                キャンセル
              </button>
              <button
                onClick={switchMode}
                className="flex-1 py-2 bg-blue-600 rounded-lg text-sm font-medium"
              >
                切替
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Weight inputs */}
      {!isPeaking && config.mode === "normal" ? (
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4 space-y-4">
          <h2 className="text-sm text-[#888]">1RM設定（kg）</h2>
          {([
            { label: "SQ", field: "sqRM" as const, value: config.sqRM },
            { label: "BP", field: "bpRM" as const, value: config.bpRM },
            { label: "DL", field: "dlRM" as const, value: config.dlRM },
          ]).map(({ label, field, value }) => (
            <div key={field} className="flex items-center gap-4">
              <span className="w-8 font-bold">{label}</span>
              <input
                type="number"
                step="2.5"
                value={value}
                onChange={(e) => updateNormal(field, parseFloat(e.target.value) || 0)}
                className="flex-1 bg-[#222] border border-[#333] rounded-lg px-4 py-2.5 text-lg font-mono text-center"
              />
              <span className="text-sm text-[#888]">kg</span>
            </div>
          ))}
        </div>
      ) : config.mode === "peaking" ? (
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4 space-y-4">
          <h2 className="text-sm text-[#888]">Goal重量（kg）</h2>
          {([
            { label: "SQ", field: "sqGoal" as const, value: config.sqGoal },
            { label: "BP", field: "bpGoal" as const, value: config.bpGoal },
            { label: "DL", field: "dlGoal" as const, value: config.dlGoal },
          ]).map(({ label, field, value }) => (
            <div key={field} className="flex items-center gap-4">
              <span className="w-8 font-bold">{label}</span>
              <input
                type="number"
                step="2.5"
                value={value}
                onChange={(e) => updatePeaking(field, parseFloat(e.target.value) || 0)}
                className="flex-1 bg-[#222] border border-[#333] rounded-lg px-4 py-2.5 text-lg font-mono text-center"
              />
              <span className="text-sm text-[#888]">kg</span>
            </div>
          ))}
          <div className="flex items-center gap-4">
            <span className="w-8 font-bold text-sm">LBP</span>
            <input
              type="number"
              step="2.5"
              value={config.lbpFixed}
              onChange={(e) => updatePeaking("lbpFixed", parseFloat(e.target.value) || 0)}
              className="flex-1 bg-[#222] border border-[#333] rounded-lg px-4 py-2.5 text-lg font-mono text-center"
            />
            <span className="text-sm text-[#888]">kg</span>
          </div>
        </div>
      ) : null}

      {/* Week / Day override */}
      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4 space-y-4">
        <h2 className="text-sm text-[#888]">進行状況</h2>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="text-xs text-[#666]">Week</label>
            <select
              value={settings.currentWeek}
              onChange={(e) => save({ ...settings, currentWeek: parseInt(e.target.value) })}
              className="w-full bg-[#222] border border-[#333] rounded-lg px-3 py-2.5 text-center mt-1"
            >
              {Array.from({ length: isPeaking ? 5 : 6 }, (_, i) => (
                <option key={i + 1} value={i + 1}>W{i + 1}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="text-xs text-[#666]">Day</label>
            <select
              value={settings.currentDay}
              onChange={(e) => save({ ...settings, currentDay: parseInt(e.target.value) })}
              className="w-full bg-[#222] border border-[#333] rounded-lg px-3 py-2.5 text-center mt-1"
            >
              {[1, 2, 3, 4].map((d) => (
                <option key={d} value={d}>Day {d}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* New cycle */}
      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4">
        <button
          onClick={() => {
            save({
              ...settings,
              currentWeek: 1,
              currentDay: 1,
              cycleStartDate: new Date().toISOString().slice(0, 10),
            });
          }}
          className="w-full text-center text-yellow-500 font-medium"
        >
          新しいサイクルを開始
        </button>
        <p className="text-xs text-[#555] text-center mt-1">
          W1 / Day1 にリセットされます
        </p>
      </div>
    </div>
  );
}
