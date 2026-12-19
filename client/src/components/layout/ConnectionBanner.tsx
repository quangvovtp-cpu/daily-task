import { WifiOff, RefreshCw } from "lucide-react";
import { useApp } from "../../store/useAppStore";

// Chỉ hiện khi mất kết nối server (useApp đã tự ping/poll ở nền).
export default function ConnectionBanner() {
  const { online, lastError, failCount, check } = useApp();
  if (online) return null;
  return (
    <div className="bg-red-50 border-b border-red-200 px-4 py-2 flex items-center justify-between gap-2 text-sm">
      <div className="flex items-center gap-2 min-w-0">
        <WifiOff size={16} className="text-red-600 shrink-0" />
        <span className="text-red-800 truncate">
          Mất kết nối server{failCount > 1 ? ` (×${failCount})` : ""} — server miễn phí có thể mất ~1 phút để thức dậy.
        </span>
      </div>
      <button onClick={check} className="flex items-center gap-1 px-2 py-1 bg-red-600 text-white rounded shrink-0 hover:bg-red-700">
        <RefreshCw size={14} /> Thử lại
      </button>
      {lastError && <span className="hidden" aria-hidden>{lastError}</span>}
    </div>
  );
}
