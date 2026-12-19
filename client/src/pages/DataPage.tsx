import { useEffect, useState } from "react";
import * as api from "../api/client";
import { useLang } from "../store/useLang";
import { useWorkspace } from "../store/useWorkspace";
import type { UserData, Workspace } from "../types";

interface Col { key: string; label: string; render?: (v: any, row: any) => any; }

function Section({ title, rows, columns }: { title: string; rows: any[]; columns: Col[] }) {
  const t = useLang(s => s.t);
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 min-w-0">
      <div className="flex justify-between items-center mb-2 gap-2">
        <h3 className="font-semibold text-sm">{title}</h3>
        <span className="text-[11px] text-gray-400 shrink-0">{t("dt_rows", { n: rows.length })}</span>
      </div>
      {!rows.length ? (
        <p className="text-xs text-gray-400 py-3">{t("dt_empty")}</p>
      ) : (
        <div className="overflow-x-auto -mx-1">
          <table className="w-full text-xs min-w-[480px]">
            <thead>
              <tr className="text-left text-gray-400 border-b border-gray-100">
                {columns.map(c => <th key={c.key} className="py-1.5 px-1 font-medium whitespace-nowrap">{c.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={row.id || i} className="border-b border-gray-50">
                  {columns.map(c => (
                    <td key={c.key} className="py-1.5 px-1 align-top whitespace-nowrap">
                      {c.render ? c.render(row[c.key], row) : String(row[c.key] ?? "")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function DataTables({ data }: { data: UserData | null }) {
  const t = useLang(s => s.t);
  if (!data) return null;
  const when = (v: any) => (v ? new Date(v).toLocaleString() : "");
  return (
    <div className="space-y-4">
      <Section
        title={t("dt_sec_tasks")}
        rows={data.tasks || []}
        columns={[
          { key: "title", label: t("dt_col_title") },
          { key: "status", label: t("dt_col_status") },
          { key: "date", label: t("dt_col_when") },
          { key: "estimateMin", label: "min" },
          { key: "updatedAt", label: t("dt_col_when"), render: when },
        ]}
      />
      <Section
        title={t("dt_sec_health")}
        rows={data.healthlogs || []}
        columns={[
          { key: "date", label: t("dt_col_when") },
          { key: "sleepHours", label: "Sleep (h)" },
          { key: "steps", label: "Steps" },
          { key: "waterMl", label: "Water (ml)" },
          { key: "mood", label: "Mood" },
          { key: "stress", label: "Stress" },
        ]}
      />
      <Section
        title={t("dt_sec_spend")}
        rows={data.spends || []}
        columns={[
          { key: "date", label: t("dt_col_when") },
          { key: "label", label: t("dt_col_title") },
          { key: "category", label: t("dt_col_category") },
          { key: "kind", label: t("dt_col_type") },
          { key: "amount", label: t("dt_col_amount") },
        ]}
      />
    </div>
  );
}

export default function DataPage() {
  const t = useLang(s => s.t);
  const isAdmin = useWorkspace(s => s.kind) === "owner";
  const nickname = useWorkspace(s => s.nickname);
  const [tab, setTab] = useState<"admin" | "user">("user");
  const [users, setUsers] = useState<Workspace[]>([]);
  const [sel, setSel] = useState("");
  const [adminData, setAdminData] = useState<UserData | null>(null);
  const [myData, setMyData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.meData().then(setMyData).catch(() => setMyData(null));
  }, []);

  useEffect(() => {
    if (!isAdmin || tab !== "admin") return;
    api.adminOverview().then(ws => {
      setUsers(ws);
      setSel(s => s || ws[0]?.id || "");
    }).catch(() => setUsers([]));
  }, [isAdmin, tab]);

  useEffect(() => {
    if (tab !== "admin" || !sel) return;
    setLoading(true);
    api.adminUserData(sel).then(setAdminData).catch(() => setAdminData(null)).finally(() => setLoading(false));
  }, [tab, sel]);

  return (
    <div className="p-4 lg:p-6 max-w-4xl mx-auto pb-24 lg:pb-6 min-w-0 space-y-4">
      <h1 className="text-2xl font-bold">{t("dt_title")}</h1>

      {isAdmin && (
        <div className="flex gap-2 text-sm">
          <button onClick={() => setTab("user")} className={`px-3 py-1.5 rounded-lg transition-colors ${tab === "user" ? "bg-black text-white" : "bg-gray-100 text-gray-500"}`}>
            {t("dt_tab_user")}
          </button>
          <button onClick={() => setTab("admin")} className={`px-3 py-1.5 rounded-lg transition-colors ${tab === "admin" ? "bg-black text-white" : "bg-gray-100 text-gray-500"}`}>
            {t("dt_tab_admin", { name: nickname || "admin" })}
          </button>
        </div>
      )}

      {tab === "user" && <DataTables data={myData} />}

      {tab === "admin" && isAdmin && (
        <div className="space-y-4">
          <select value={sel} onChange={e => setSel(e.target.value)} className="text-sm bg-gray-100 rounded-lg px-3 py-2 max-w-full">
            <option value="">{t("dt_pick_user")}</option>
            {users.map(w => <option key={w.id} value={w.id}>{w.nickname} ({w.id})</option>)}
          </select>
          {loading ? <p className="text-xs text-gray-400">{t("dt_loading")}</p> : <DataTables data={adminData} />}
        </div>
      )}
    </div>
  );
}
