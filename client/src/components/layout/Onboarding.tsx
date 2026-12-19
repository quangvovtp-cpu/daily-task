import { useState } from "react";
import { UserPlus, ShieldCheck, Eye, EyeOff, Lock } from "lucide-react";
import { useWorkspace } from "../../store/useWorkspace";
import { useLang } from "../../store/useLang";
import { LANGS } from "../../i18n";

export default function Onboarding() {
  const { create, login } = useWorkspace();
  const { t, lang, setLang } = useLang();
  const [nick, setNick] = useState("");
  const [pw, setPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const goGuest = async () => {
    if (!nick.trim()) { setErr("Vui lòng nhập tên của bạn"); return; }
    setBusy(true); setErr("");
    try { await create(nick.trim(), false); } catch (e: any) { setErr(e?.message || "Không tạo được không gian"); setBusy(false); }
  };
  const goAdmin = async () => {
    if (!nick.trim()) { setErr("Vui lòng nhập tên admin"); return; }
    if (!pw) { setErr("Nhập mật khẩu admin để đăng nhập"); return; }
    setBusy(true); setErr("");
    try { await login(nick.trim(), pw); }
    catch (e: any) {
      if (e?.data?.error === "invalid_admin_password" || e?.status === 401) setErr("Sai mật khẩu admin");
      else setErr(e?.message || "Không đăng nhập được");
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grad-hero grid place-items-center p-6 pt-16">
      <div className="w-full max-w-sm bg-white/90 backdrop-blur rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex justify-between items-center">
          <div className="w-12 h-12 rounded-2xl bg-black text-white grid place-items-center font-bold text-xl">t.</div>
          <select value={lang} onChange={e => setLang(e.target.value as any)} className="text-xs bg-gray-100 rounded-lg px-2 py-1.5">
            {LANGS.map(l => <option key={l.code} value={l.code}>{l.flag} {l.label}</option>)}
          </select>
        </div>
        <h1 className="text-2xl font-bold">{t("onb_title")}</h1>
        <p className="text-sm text-gray-500">{t("onb_desc")}</p>

        <input value={nick} onChange={e => setNick(e.target.value)} placeholder={t("onb_nick")} maxLength={40}
          className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm" />

        <div className="relative">
          <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type={showPw ? "text" : "password"} value={pw} onChange={e => setPw(e.target.value)}
            placeholder="Mật khẩu admin (tuỳ chọn)"
            className="w-full pl-9 pr-10 py-2.5 border border-gray-200 rounded-xl text-sm" />
          <button type="button" onClick={() => setShowPw(!showPw)}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 grid place-items-center text-gray-400">
            {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>

        {busy && <p className="text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2">⏳ Lần đầu có thể mất 30–60 giây để đánh thức server miễn phí, vui lòng chờ…</p>}
        {err && <p className="text-xs text-rose-600 bg-rose-50 rounded-lg px-3 py-2 break-words">⛔ {err}</p>}

        <button disabled={busy} onClick={goGuest}
          className="w-full flex items-center justify-center gap-2 bg-black text-white py-2.5 rounded-xl text-sm font-medium disabled:opacity-50 active:scale-[0.98]">
          <UserPlus size={16} /> {t("onb_guest")}
        </button>
        <button disabled={busy} onClick={goAdmin}
          className="w-full flex items-center justify-center gap-2 bg-amber-100 text-amber-700 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50 active:scale-[0.98]">
          <ShieldCheck size={16} /> Đăng nhập quyền admin
        </button>
        <p className="text-[10px] text-gray-400 text-center leading-relaxed">
          {t("ui_onb_help")}</p><p style={{display:"none"}}>Không có mật khẩu? → Bấm "Tạo không gian" để dùng với vai trò khách.<br/>
          Mật khẩu admin chỉ cần nhập lần đầu; sau đó thiết bị sẽ nhớ bạn.
        </p>
      </div>
    </div>
  );
}
