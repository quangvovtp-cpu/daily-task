import { useState, useEffect } from "react";
import { useLang } from "../../store/useLang";

export default function ConnectionPanel() {
  const t = useLang((s: any) => s.t);
  const [status, setStatus] = useState({ connected: false, latency: 0 });

  useEffect(() => {
    const check = async () => {
      try {
        const start = Date.now();
        await fetch("/api/ping");
        setStatus({ connected: true, latency: Date.now() - start });
      } catch {
        setStatus({ connected: false, latency: 0 });
      }
    };
    check();
    const id = setInterval(check, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex items-center gap-2 text-xs">
      <div className={`w-2 h-2 rounded-full ${status.connected ? "bg-green-500" : "bg-red-500"}`} />
      <span className="text-gray-600">
        {status.connected ? `${t("ad_live")} (${status.latency}ms)` : t("ad_offline")}
      </span>
    </div>
  );
}
