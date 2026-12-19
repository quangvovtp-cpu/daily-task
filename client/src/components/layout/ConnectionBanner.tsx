import { useEffect, useState } from 'react';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { fetchConnectionStatus, startHeartbeat } from '../../api/client';

interface ConnectionStatus {
  status: 'ok' | 'error';
  db: string;
  sources: any[];
  lastSeen: string;
  uptime: number;
}

export function ConnectionBanner() {
  const [status, setStatus] = useState<ConnectionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkStatus = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchConnectionStatus();
      setStatus(data);
    } catch (err: any) {
      setError(err.message || 'Không thể kết nối đến server');
      setStatus(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkStatus();
    startHeartbeat(); // Bắt đầu heartbeat để giữ server tỉnh
    
    return () => {
      // Cleanup nếu cần
    };
  }, []);

  if (loading && !status) {
    return (
      <div className="bg-blue-50 border-b border-blue-200 px-4 py-2 flex items-center gap-2 text-sm">
        <RefreshCw size={16} className="animate-spin text-blue-600" />
        <span className="text-blue-800">Đang kết nối đến server...</span>
      </div>
    );
  }

  if (error || !status || status.status === 'error') {
    return (
      <div className="bg-red-50 border-b border-red-200 px-4 py-2 flex items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-2">
          <WifiOff size={16} className="text-red-600" />
          <span className="text-red-800">Mất kết nối - Server có thể đang ngủ (sẽ tự động thức dậy)</span>
        </div>
        <button
          onClick={checkStatus}
          className="flex items-center gap-1 px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Thử lại
        </button>
      </div>
    );
  }

  // Tính thời gian từ lần hoạt động cuối (chính xác)
  const lastSeen = new Date(status.lastSeen);
  const now = new Date();
  const minutesAgo = Math.floor((now.getTime() - lastSeen.getTime()) / 1000 / 60);
  
  // Chỉ hiển thị nếu có vấn đề (quá 10 phút không hoạt động)
  if (minutesAgo > 10) {
    return (
      <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-2 flex items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-2">
          <Wifi size={16} className="text-yellow-600" />
          <span className="text-yellow-800">
            Server đã ngủ {minutesAgo} phút - Đang thức dậy...
          </span>
        </div>
        <button
          onClick={checkStatus}
          className="flex items-center gap-1 px-2 py-1 bg-yellow-600 text-white rounded hover:bg-yellow-700 transition-colors"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Làm mới
        </button>
      </div>
    );
  }

  // Không hiển thị gì nếu mọi thứ OK
  return null;
}
