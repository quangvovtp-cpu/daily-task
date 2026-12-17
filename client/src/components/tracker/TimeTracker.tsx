import { Play, Pause } from "lucide-react";
import { useApp } from "../../store/useAppStore";
export default function TimeTracker() {
  const { tasks, startTimer, stopTimer } = useApp();
  const running = tasks.find(t => t.timeEntries.some(e => !e.endedAt));
  return (
    <div className="rounded-2xl border border-gray-100 p-4 flex items-center justify-between">
      <div>
        <p className="font-medium text-sm">Project time tracker</p>
        <p className="text-xs text-gray-400">{running ? running.title : "You can start tracking"}</p>
      </div>
      <button onClick={() => running ? stopTimer(running.id) : tasks[0] && startTimer(tasks[0].id)}
        className="w-11 h-11 rounded-xl bg-yellow-400 grid place-items-center">
        {running ? <Pause size={18} /> : <Play size={18} />}
      </button>
    </div>
  );
}
