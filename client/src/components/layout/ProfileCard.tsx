import { useWorkspace } from "../../store/useWorkspace";

export default function ProfileCard() {
  const { nickname, kind } = useWorkspace();
  return (
    <div className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-gray-100">
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg">
        {nickname.charAt(0).toUpperCase()}
      </div>
      <div>
        <h3 className="font-semibold text-gray-900">{nickname}</h3>
        <p className="text-xs text-gray-500">{kind === "owner" ? "Owner" : "User"}</p>
      </div>
    </div>
  );
}
