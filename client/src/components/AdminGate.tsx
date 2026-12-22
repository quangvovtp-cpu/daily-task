// @admin-gate-v2
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { AuthFlow } from './AuthFlow';
import { DataAuditPanel } from './admin/DataAuditPanel';
import { DataSourcesBrowser } from './admin/DataSourcesBrowser';
import { WorkspacesManager } from './admin/WorkspacesManager';
import { RequestIntake } from './admin/RequestIntake';
export function AdminGate() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'data' | 'ws' | 'intake' | 'my'>('data');
  if (loading) return null;
  if (!user) return <AuthFlow />;
  const admin = user.role === 'admin';
  const tabs = admin ? ([['data', 'Data Sources'], ['ws', 'Workspaces'], ['intake', 'Requests']] as const) : ([['intake', 'Gửi yêu cầu'], ['my', 'Dữ liệu của tôi']] as const);
  return (
    <>
      <button onClick={() => setOpen(o => !o)} style={{ position: 'fixed', right: 16, bottom: 16, zIndex: 9998, padding: '12px 16px', borderRadius: 999, border: 'none', background: '#22d3ee', color: '#04202a', fontWeight: 800, boxShadow: '0 6px 20px rgba(0,0,0,.3)', cursor: 'pointer' }}>📊 Dữ liệu</button>
      {open && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(4,8,20,.6)', overflow: 'auto' }} onClick={() => setOpen(false)}>
          <div style={{ margin: '16px auto', maxWidth: 1280, background: '#0b1020', borderRadius: 14, padding: 8, minHeight: '80vh' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', gap: 8, flexWrap: 'wrap' }}>
              <strong style={{ color: '#22d3ee' }}>{admin ? 'Admin · ' + user.username : 'User · ' + user.username}</strong>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {tabs.map(([id, label]) => <button key={id} onClick={() => setTab(id as any)} style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid #263252', background: tab === id ? '#22d3ee' : '#1a2440', color: tab === id ? '#04202a' : '#e8ecf8', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>{label}</button>)}
              </div>
              <button onClick={() => setOpen(false)} style={{ border: 'none', background: '#1a2440', color: '#e8ecf8', borderRadius: 8, padding: '6px 12px', cursor: 'pointer' }}>Đóng</button>
            </div>
            {admin && tab === 'data' && <DataSourcesBrowser />}
            {admin && tab === 'ws' && <WorkspacesManager />}
            {tab === 'intake' && <RequestIntake role={user.role} />}
            {!admin && tab === 'my' && <DataAuditPanel role={user.role} />}
          </div>
        </div>
      )}
    </>
  );
}
