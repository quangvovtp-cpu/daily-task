import { useState } from "react";
import { useApp } from "../store/useAppStore";
import * as api from "../api/client";
import StatusBadge from "../components/layout/StatusBadge";

export default function Settings() {
  const { settings, refresh } = useApp();
  const [dailyLimit, setDailyLimit] = useState(settings.dailyLimitMin);
  const [githubRepo, setGithubRepo] = useState(localStorage.getItem("githubRepoUrl") || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.patchSettings({ dailyLimitMin: dailyLimit });   // ← xuống Mongo
      localStorage.setItem("githubRepoUrl", githubRepo);        // cấu hình client-only
      await refresh();
      alert("✅ Đã lưu vào server (MongoDB).");
    } catch (e: any) {
      alert("❌ Lưu thất bại: " + (e?.message || e));
    } finally { setSaving(false); }
  };

  return (
    <div className="p-4 lg:p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Settings</h1>
        <StatusBadge />
      </div>
      <div className="space-y-4">
        <div className="bg-white border border-gray-100 rounded-2xl p-4">
          <h2 className="text-lg font-semibold mb-3">Daily Task Limit</h2>
          <p className="text-xs text-gray-500 mb-3">Số phút tối đa mỗi ngày; vượt sẽ cảnh báo quá tải.</p>
          <div className="flex items-center gap-3">
            <input type="number" value={dailyLimit} min={60} max={1440}
              onChange={e => setDailyLimit(Number(e.target.value))}
              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm" />
            <span className="text-sm text-gray-500">phút ({Math.round(dailyLimit / 60)}h)</span>
          </div>
        </div>
        <div className="bg-white border border-gray-100 rounded-2xl p-4">
          <h2 className="text-lg font-semibold mb-3">GitHub Repository</h2>
          <input type="url" value={githubRepo} onChange={e => setGithubRepo(e.target.value)}
            placeholder="https://github.com/quangvovtp-cpu/daily-task"
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
        </div>
        <button onClick={handleSave} disabled={saving}
          className="w-full bg-black text-white py-3 rounded-xl font-medium disabled:opacity-50">
          {saving ? "Đang lưu..." : "Save Settings"}
        </button>
      </div>
    </div>
  );
}
