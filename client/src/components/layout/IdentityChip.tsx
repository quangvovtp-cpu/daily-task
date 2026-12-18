import StatusBadge from "./StatusBadge";
import { useWorkspace } from "../../store/useWorkspace";
import { useLang } from "../../store/useLang";

export default function IdentityChip() {
  const isAdmin = useWorkspace(s => s.kind) === "owner";
  const nickname = useWorkspace(s => s.nickname);
  const t = useLang(s => s.t);
  if (isAdmin) return <StatusBadge />;
  return (
    <span className="inline-flex items-center gap-1.5 text-[10px] px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 max-w-full">
      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "var(--emerald)" }} />
      <span className="truncate">{nickname ? `${nickname} · ${t("space")}` : t("space")}</span>
    </span>
  );
}
