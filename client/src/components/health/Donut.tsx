const TAU = Math.PI * 2;

export function RingGauge({ value, max, label, unit, color }: { value: number; max: number; label: string; unit: string; color: string }) {
  const pct = Math.max(0, Math.min(1, value / max));
  const R = 34, C = TAU * R;
  return (
    <div className="flex flex-col items-center gap-1 min-w-0">
      <svg viewBox="0 0 88 88" className="w-24 h-24">
        <circle cx="44" cy="44" r={R} fill="none" stroke="var(--cool)" strokeWidth="9" />
        <circle cx="44" cy="44" r={R} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round"
          strokeDasharray={`${C * pct} ${C}`} transform="rotate(-90 44 44)" style={{ transition: "stroke-dasharray .6s ease" }} />
        <text x="44" y="41" textAnchor="middle" fontSize="15" fontWeight="800" fill="var(--ink)">{value}</text>
        <text x="44" y="55" textAnchor="middle" fontSize="8" fill="#9ca3af">{unit}</text>
      </svg>
      <p className="text-[11px] text-gray-500 truncate max-w-full">{label}</p>
      <p className="text-[10px] font-semibold" style={{ color }}>{Math.round(pct * 100)}% mục tiêu</p>
    </div>
  );
}

export function DonutChart({ segments, title, center }: { segments: { label: string; value: number; color: string }[]; title: string; center: string }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const R = 34, C = TAU * R;
  let acc = 0;
  return (
    <div className="flex items-center gap-4 min-w-0">
      <svg viewBox="0 0 88 88" className="w-28 h-28 shrink-0">
        <circle cx="44" cy="44" r={R} fill="none" stroke="var(--cool)" strokeWidth="11" />
        {segments.map((s, i) => {
          const frac = s.value / total; const off = acc; acc += frac;
          return <circle key={i} cx="44" cy="44" r={R} fill="none" stroke={s.color} strokeWidth="11"
            strokeDasharray={`${C * frac} ${C}`} strokeDashoffset={-C * off} transform="rotate(-90 44 44)" />;
        })}
        <text x="44" y="42" textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--ink)">{center}</text>
        <text x="44" y="54" textAnchor="middle" fontSize="7" fill="#9ca3af">tổng</text>
      </svg>
      <div className="min-w-0 space-y-1">
        <p className="text-xs font-semibold mb-1">{title}</p>
        {segments.map((s, i) => (
          <div key={i} className="flex items-center gap-1.5 text-[11px] min-w-0">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.color }} />
            <span className="text-gray-600 truncate flex-1">{s.label}</span>
            <span className="font-bold shrink-0">{s.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
