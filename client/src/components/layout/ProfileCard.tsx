import { Bell, Mail } from "lucide-react";
export default function ProfileCard() {
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 grid place-items-center text-white font-bold">S</div>
      <div className="flex-1">
        <p className="text-sm font-semibold">Stevie Nguyen</p>
        <p className="text-xs text-gray-400">Builder · Personal</p>
      </div>
      <Bell size={18} className="text-gray-400" />
      <Mail size={18} className="text-gray-400" />
    </div>
  );
}
