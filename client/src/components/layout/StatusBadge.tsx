import { useApp } from "../../store/useAppStore";
export default function StatusBadge() {
  const { online, lastError, failCount } = useApp();
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${online ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
      <span className={`w-2 h-2 rounded-full ${online ? "bg-green-500 animate-pulse" : "bg-red-500"}`} />
      {online ? "Server Online" : `Offline${failCount > 1 ? ` ×${failCount}` : ""} · ${lastError || "..."}`}
    </span>
  );
}
