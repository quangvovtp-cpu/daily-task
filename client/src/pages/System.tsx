import { useEffect, useState } from 'react';
import { Server, Database, Clock, Activity } from 'lucide-react';
import { fetchConnectionStatus } from '../api/client';

interface SystemStatus {
  status: 'ok' | 'error';
  db: string;
  sources: any[];
  lastSeen: string;
  uptime: number;
}

export function System() {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStatus = async () => {
      try {
        const data = await fetchConnectionStatus();
        setStatus(data);
      } catch (err) {
        console.error('Failed to load system status:', err);
      } finally {
        setLoading(false);
      }
    };

    loadStatus();
    const interval = setInterval(loadStatus, 10000); // Refresh mỗi 10s
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!status) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-800">Không thể tải thông tin hệ thống</p>
        </div>
      </div>
    );
  }

  const uptimeMinutes = Math.floor(status.uptime / 60);
  const uptimeHours = Math.floor(uptimeMinutes / 60);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Hệ thống</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Server size={24} className="text-blue-600" />
            <h2 className="text-lg font-semibold">Server</h2>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Trạng thái:</span>
              <span className={`font-medium ${status.status === 'ok' ? 'text-green-600' : 'text-red-600'}`}>
                {status.status === 'ok' ? 'Hoạt động' : 'Lỗi'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Uptime:</span>
              <span className="font-medium">
                {uptimeHours > 0 ? `${uptimeHours}h ${uptimeMinutes % 60}m` : `${uptimeMinutes}m`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Lần hoạt động cuối:</span>
              <span className="font-medium text-sm">
                {new Date(status.lastSeen).toLocaleString('vi-VN')}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Database size={24} className="text-green-600" />
            <h2 className="text-lg font-semibold">Database</h2>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Loại:</span>
              <span className="font-medium">{status.db}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Số nguồn dữ liệu:</span>
              <span className="font-medium">{status.sources.length}</span>
            </div>
          </div>
        </div>
      </div>

      {status.sources.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Activity size={24} className="text-purple-600" />
            <h2 className="text-lg font-semibold">Nguồn dữ liệu</h2>
          </div>
          <div className="space-y-2">
            {status.sources.map((source: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div>
                  <p className="font-medium text-sm">{source.type || 'Unknown'}</p>
                  <p className="text-xs text-gray-500">{source.description || ''}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded ${source.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                  {source.active ? 'Active' : 'Inactive'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
