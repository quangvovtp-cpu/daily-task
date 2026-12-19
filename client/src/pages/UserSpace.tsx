import { useState, useEffect } from "react";
import { useLang } from "../store/useLang";
import { useWorkspace } from "../store/useWorkspace";

type Tab = "tasks" | "health" | "spend";

export default function UserSpace() {
  const t = useLang((s: any) => s.t);
  const { nickname } = useWorkspace();
  const [tab, setTab] = useState<Tab>("tasks");
  const [tasks, setTasks] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [spends, setSpends] = useState<any[]>([]);

  useEffect(() => {
    // Load data
  }, []);

  const tabs = [
    { k: "tasks" as Tab, label: t("tasks"), n: tasks.length },
    { k: "health" as Tab, label: t("checkin"), n: logs.length },
    { k: "spend" as Tab, label: t("spendCol"), n: spends.length },
  ];

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-2xl font-bold">{t("space_title", { name: nickname })}</h1>
      
      <div className="flex gap-2">
        {tabs.map((tb) => (
          <button
            key={tb.k}
            onClick={() => setTab(tb.k)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
              tab === tb.k
                ? "bg-black text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {tb.label} ({tb.n})
          </button>
        ))}
      </div>

      {tab === "tasks" && (
        <div className="space-y-2">
          {!tasks.length && <p className="text-gray-400 text-sm">{t("ad_empty_rows")}</p>}
        </div>
      )}

      {tab === "health" && (
        <div className="space-y-2">
          {!logs.length && <p className="text-gray-400 text-sm">{t("ad_empty_rows")}</p>}
        </div>
      )}

      {tab === "spend" && (
        <div className="space-y-2">
          {!spends.length && <p className="text-gray-400 text-sm">{t("ad_empty_rows")}</p>}
        </div>
      )}
    </div>
  );
}
