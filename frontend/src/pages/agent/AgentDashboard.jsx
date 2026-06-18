import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, CheckCircle2, Clock, RefreshCw, ArrowRight } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import StatsCard from '../../components/dashboard/StatsCard';
import { formatDistanceToNow, CATEGORY_ICONS } from '../../utils/helpers';
import toast from 'react-hot-toast';

const AgentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/complaints?limit=20&sortBy=createdAt&sortOrder=desc');
        setComplaints(data.data);
      } catch { toast.error('Failed to load data'); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <Loader text="Loading agent dashboard…" />;

  const total = complaints.length;
  const pending = complaints.filter((c) => c.status === 'Pending' || c.status === 'Open').length;
  const inProgress = complaints.filter((c) => c.status === 'InProgress').length;
  const resolved = complaints.filter((c) => c.status === 'Resolved' || c.status === 'Closed').length;

  const urgent = complaints.filter((c) => (c.priority === 'Critical' || c.priority === 'High') && !['Resolved', 'Closed'].includes(c.status));

  return (
    <div className="page-container animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title">Agent Dashboard</h1>
          <p className="page-subtitle">
            Welcome, {user?.name?.split(' ')[0]}! Here are your assigned complaints.
          </p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate('/agent/complaints')}>
          <ClipboardList size={14} /> View All
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid mb-6">
        <StatsCard icon={ClipboardList} label="Assigned" value={total} color="var(--accent-light)" bgColor="rgba(99,102,241,0.15)" />
        <StatsCard icon={Clock} label="Pending/Open" value={pending} color="var(--status-pending)" bgColor="var(--status-pending-bg)" />
        <StatsCard icon={RefreshCw} label="In Progress" value={inProgress} color="var(--status-inprogress)" bgColor="var(--status-inprogress-bg)" />
        <StatsCard icon={CheckCircle2} label="Resolved" value={resolved} color="var(--status-resolved)" bgColor="var(--status-resolved-bg)" />
      </div>

      {/* Urgent complaints */}
      {urgent.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--priority-critical)', display: 'flex', alignItems: 'center', gap: 8 }}>
            ⚡ Urgent ({urgent.length})
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {urgent.slice(0, 3).map((c) => (
              <div
                key={c._id}
                className="glass-card"
                style={{ padding: '1rem 1.25rem', cursor: 'pointer', borderLeft: `3px solid ${c.priority === 'Critical' ? 'var(--priority-critical)' : 'var(--priority-high)'}` }}
                onClick={() => navigate(`/agent/complaints/${c._id}`)}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                      <span style={{ fontFamily: 'monospace', fontSize: '0.72rem', color: 'var(--accent-light)' }}>{c.complaintId}</span>
                      <Badge type="priority" value={c.priority} showDot={false} />
                      <Badge type="status" value={c.status} />
                    </div>
                    <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</p>
                  </div>
                  <ArrowRight size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent complaints table */}
      <div className="glass-card-static" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Recent Assigned Complaints</h2>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/agent/complaints')}>
            View all <ArrowRight size={14} />
          </button>
        </div>

        {complaints.slice(0, 8).length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><ClipboardList size={28} /></div>
            <h3>No complaints assigned yet</h3>
            <p>You'll see complaints here once they're assigned to you.</p>
          </div>
        ) : (
          <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr><th>ID</th><th>Title</th><th>Category</th><th>Priority</th><th>Status</th><th>User</th><th>Time</th></tr>
              </thead>
              <tbody>
                {complaints.slice(0, 8).map((c) => (
                  <tr key={c._id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/agent/complaints/${c._id}`)}>
                    <td><span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--accent-light)' }}>{c.complaintId}</span></td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                      <span className="truncate" style={{ display: 'block', maxWidth: 180 }}>{c.title}</span>
                    </td>
                    <td>{CATEGORY_ICONS[c.category]} {c.category}</td>
                    <td><Badge type="priority" value={c.priority} /></td>
                    <td><Badge type="status" value={c.status} /></td>
                    <td style={{ fontSize: '0.82rem' }}>{c.submittedBy?.name || '—'}</td>
                    <td style={{ fontSize: '0.78rem', whiteSpace: 'nowrap' }}>{formatDistanceToNow(c.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentDashboard;
