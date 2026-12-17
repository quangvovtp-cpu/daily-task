import { useApp } from "../store/useAppStore";
import { statsByCategory } from "../lib/domain";
import StatusBadge from "../components/layout/StatusBadge";

export default function Analytics() {
  const { tasks, categories, results } = useApp();
  const stats = statsByCategory(tasks, categories);

  const totalTasks = tasks.length;
  const doneTasks = tasks.filter(t => t.status === "done").length;
  const completionRate = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;
  const totalTrackedMin = tasks.reduce((sum, t) =>
    sum + t.timeEntries.reduce((s, e) =>
      s + Math.max(0, ((e.endedAt ? new Date(e.endedAt) : new Date()) - new Date(e.startedAt)) / 60000), 0), 0);

  return (
    <div className="p-4 lg:p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <StatusBadge />
      </div>

      {/* Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-100 rounded-2xl p-4">
          <p className="text-xs text-gray-500 mb-1">Total Tasks</p>
          <p className="text-2xl font-bold">{totalTasks}</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-2xl p-4">
          <p className="text-xs text-gray-500 mb-1">Completed</p>
          <p className="text-2xl font-bold text-green-600">{doneTasks}</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-2xl p-4">
          <p className="text-xs text-gray-500 mb-1">Completion Rate</p>
          <p className="text-2xl font-bold text-yellow-600">{completionRate}%</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-2xl p-4">
          <p className="text-xs text-gray-500 mb-1">Tracked Time</p>
          <p className="text-2xl font-bold">{Math.round(totalTrackedMin)}m</p>
        </div>
      </div>

      {/* By Category */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-6">
        <h2 className="text-lg font-semibold mb-4">Performance by Category</h2>
        <div className="space-y-3">
          {stats.map(cat => (
            <div key={cat.id} className="flex items-center gap-4">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
              <div className="flex-1">
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{cat.name}</span>
                  <span className="text-gray-500">{cat.done}/{cat.total} · {cat.rate}%</span>
                </div>
                <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                  <div className="h-full transition-all" style={{ width: `${cat.rate}%`, backgroundColor: cat.color }} />
                </div>
                <p className="text-xs text-gray-400 mt-1">{cat.trackedMin} phút đã track</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Results Log */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4">
        <h2 className="text-lg font-semibold mb-4">Results Log</h2>
        {results.length === 0 ? (
          <p className="text-sm text-gray-400">Chưa có kết quả nào được ghi nhận.</p>
        ) : (
          <div className="space-y-2">
            {results.slice().reverse().map(r => {
              const task = tasks.find(t => t.id === r.taskId);
              return (
                <div key={r.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl text-sm">
                  <div>
                    <p className="font-medium">{task?.title || "Unknown"}</p>
                    <p className="text-xs text-gray-500">
                      {r.estimateMin}m ước tính · {r.actualMin}m thực tế · {r.onTime ? "✓ Đúng hạn" : "⏰ Trễ"}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    r.outcome === "completed" ? "bg-green-100 text-green-700" :
                    r.outcome === "partial" ? "bg-yellow-100 text-yellow-700" :
                    "bg-red-100 text-red-700"
                  }`}>{r.outcome}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
