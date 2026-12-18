import { useState } from "react";
import { UserPlus, Crown } from "lucide-react";
import { useWorkspace } from "../../store/useWorkspace";

export default function Onboarding() {
  const create = useWorkspace(s => s.create);
  const [nick, setNick] = useState("");
  const [busy, setBusy] = useState(false);
  const go = async (owner: boolean) => { setBusy(true); try { await create(nick.trim() || (owner ? "Stevie" : "Guest"), owner); } catch { setBusy(false); } };
  return (
    <div className="min-h-screen grad-hero grid place-items-center p-6">
      <div className="w-full max-w-sm bg-white/90 backdrop-blur rounded-3xl p-6 shadow-xl space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-black text-white grid place-items-center font-bold text-xl">t.</div>
        <h1 className="text-2xl font-bold">Không gian riêng của bạn</h1>
        <p className="text-sm text-gray-500">Mỗi người một workspace độc lập. Dữ liệu của bạn được giữ lại khi quay lại — không trộn với người khác.</p>
        <input value={nick} onChange={e => setNick(e.target.value)} placeholder="Nickname của bạn (vd: Lan, Minh)"
          className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm" />
        <button disabled={busy} onClick={() => go(false)} className="w-full flex items-center justify-center gap-2 bg-black text-white py-2.5 rounded-xl text-sm font-medium disabled:opacity-50">
          <UserPlus size={16} /> Tạo không gian mới
        </button>
        <button disabled={busy} onClick={() => go(true)} className="w-full flex items-center justify-center gap-2 bg-amber-100 text-amber-700 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50">
          <Crown size={16} /> Tôi là Stevie (owner)
        </button>
      </div>
    </div>
  );
}
