import fs from "node:fs";

const file = "src/components/health/MetricOffers.tsx";
let s = fs.readFileSync(file, "utf8");

if (!s.includes("const Card =")) {
  console.log("SKIP: Card đã được sửa hoặc cấu trúc đã thay đổi.");
  process.exit(0);
}

fs.copyFileSync(file, file + ".backup");

s = s.replace(
  'import { Droplets, Moon, Footprints, HeartPulse, Brain, Flame } from "lucide-react";',
  'import { Droplets, Moon, Footprints, HeartPulse, Brain, Flame } from "lucide-react";\nimport type { LucideIcon } from "lucide-react";'
);

const component = `
type MetricCardProps = {
  icon: LucideIcon;
  label: string;
  value: string | number;
  unit: string;
  tint: string;
};

function MetricCard({ icon: Icon, label, value, unit, tint }: MetricCardProps) {
  return (
    <div className="rounded-2xl p-3 bg-white/80 backdrop-blur border border-white shadow-sm min-w-0">
      <div className="flex items-center gap-1.5 mb-1 min-w-0">
        <Icon size={14} style={{ color: tint }} className="shrink-0" />
        <span className="text-[10px] text-gray-500 truncate">{label}</span>
      </div>
      <p className="text-lg font-bold truncate" style={{ color: tint }}>
        {value}
        <span className="text-[10px] font-normal text-gray-400 ml-0.5">{unit}</span>
      </p>
    </div>
  );
}
`;

const start = s.indexOf("  const Card =");
const end = s.indexOf("\n  return (", start);

if (start < 0 || end < 0) {
  console.log("ERROR: Không xác định được vị trí Card.");
  process.exit(1);
}

s = s.slice(0, start) + s.slice(end);
s = s.replace("export default function MetricOffers() {", component + "\nexport default function MetricOffers() {");

s = s.replaceAll("<Card ", "<MetricCard ");
s = s.replaceAll("</Card>", "</MetricCard>");

fs.writeFileSync(file, s);
console.log("SUCCESS: MetricOffers Card moved outside render.");
