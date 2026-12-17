import { useState } from "react";
import { useApp } from "../store/useAppStore";
import StatusBadge from "../components/layout/StatusBadge";

export default function Settings() {
  const { settings } = useApp();
  const [dailyLimit, setDailyLimit] = useState(settings.dailyLimitMin);
  const [githubRepo, setGithubRepo] = useState(localStorage.getItem("githubRepoUrl") || "");

  const handleSave = () => {
    // TODO: Gọi API để cập nhật settings
    localStorage.setItem("dailyLimitMin", String(dailyLimit));
    localStorage.setItem("githubRepoUrl", githubRepo);
    alert("✅ Đã lưu cài đặt (local)");
  };

  return (
    <div className="p-4 lg:p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Settings</h1>
        <StatusBadge />
      </div>

      <div className="space-y-4">
        {/* Daily Limit */}
        <div className="bg-white border border-gray-100 rounded-2xl p-4">
          <h2 className="text-lg font-semibold mb-3">Daily Task Limit</h2>
          <p className="text-xs text-gray-500 mb-3">
            Số phút tối đa cho các task trong ngày. Vượt quá sẽ hiển thị cảnh báo quá tải.
          </p>
          <div className="flex items-center gap-3">
            <input
              type="number"
              value={dailyLimit}
              onChange={(e) => setDailyLimit(Number(e.target.value))}
              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm"
              min={60}
              max={1440}
            />
            <span className="text-sm text-gray-500">phút</span>
          </div>
          <p className="text-xs text-gray-400 mt-2">
            Mặc định: 480 phút (8 giờ). Bạn đang đặt: {Math.round(dailyLimit / 60)} giờ
          </p>
        </div>

        {/* GitHub Repo */}
        <div className="bg-white border border-gray-100 rounded-2xl p-4">
          <h2 className="text-lg font-semibold mb-3">GitHub Repository</h2>
          <p className="text-xs text-gray-500 mb-3">
            URL repo GitHub để deploy lên GitHub Pages. Dùng cho chiến lược remote hosting.
          </p>
          <input
            type="url"
            value={githubRepo}
            onChange={(e) => setGithubRepo(e.target.value)}
            placeholder="https://github.com/username/daily-task-app"
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
          />
          <p className="text-xs text-gray-400 mt-2">
            💡 GitHub Pages chỉ host frontend tĩnh. Backend cần deploy riêng (Render, Railway, Vercel).
          </p>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          className="w-full bg-black text-white py-3 rounded-xl font-medium hover:bg-gray-800 transition"
        >
          Save Settings
        </button>

        {/* Info */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
          <h3 className="font-medium text-sm mb-2 text-blue-900">ℹ️ GitHub Pages Strategy</h3>
          <ul className="text-xs text-blue-800 space-y-1 list-disc list-inside">
            <li>GitHub Pages phục vụ file tĩnh (HTML/CSS/JS) từ repo</li>
            <li>Không chạy được Node.js server</li>
            <li>Chiến lược: Frontend trên Pages + Backend trên Render.com (free tier)</li>
            <li>Hoặc: Dùng localStorage thay cho backend (mất data khi xóa cache)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
