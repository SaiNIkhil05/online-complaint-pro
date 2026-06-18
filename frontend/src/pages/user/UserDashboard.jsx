import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText, PlusCircle, Clock, CheckCircle2,
  AlertCircle, RefreshCw, TrendingUp, ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import StatsCard from '../../components/dashboard/StatsCard';
import { formatDistanceToNow, CATEGORY_ICONS } from '../../utils/helpers';
import toast from 'react-hot-toast';

const UserDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [complaintsRes] = await Promise.all([
          api.get('/complaints?limit=5&sortBy=createdAt&sortOrder=desc'),
        ]);
        setData({ complaints: complaintsRes.data });
      } catch {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Loader text="Loading dashboard…" />;

  const complaints = data?.complaints?.data || [];
  const total = data?.complaints?.pagination?.total || 0;
  const pending = complaints.filter((c) => c.status === 'Pending').length;
  const resolved = complaints.filter((c) => c.status === 'Resolved' || c.status === 'Closed').length;
  const inProgress = complaints.filter((c) => c.status === 'InProgress' || c.status === 'Open').length;

  return (
    <div className="page-container animate-fade">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="page-subtitle">Here's an overview of your complaints and their status.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/submit-complaint')}>
          <PlusCircle size={16} /> New Complaint
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid mb-6">
        <StatsCard
          icon={FileText}
          label="Total"
          value={total}
          color="var(--accent-light)"
          bgColor="rgba(99,102,241,0.15)"
        />
        <StatsCard
          icon={Clock}
          label="Pending"
          value={pending}
          color="var(--status-pending)"
          bgColor="var(--status-pending-bg)"
        />
        <StatsCard
          icon={RefreshCw}
          label="In Progress"
          value={inProgress}
          color="var(--status-inprogress)"
          bgColor="var(--status-inprogress-bg)"
        />
        <StatsCard
          icon={CheckCircle2}
          label="Resolved"
          value={resolved}
          color="var(--status-resolved)"
          bgColor="var(--status-resolved-bg)"
        />
      </div>

      {/* Recent complaints */}
      <div className="glass-card-static" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Recent Complaints</h2>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => navigate('/my-complaints')}
          >
            View all <ArrowRight size={14} />
          </button>
        </div>

        {complaints.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FileText size={28} /></div>
            <h3>No complaints yet</h3>
            <p>Submit your first complaint and we'll route it to the right team immediately.</p>
            <button className="btn btn-primary" onClick={() => navigate('/submit-complaint')}>
              <PlusCircle size={14} /> Submit Complaint
            </button>
          </div>
        ) : (
          <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Agent</th>
                  <th>Submitted</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr
                    key={c._id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/complaints/${c._id}`)}
                  >
                    <td>
                      <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--accent-light)' }}>
                        {c.complaintId}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500, maxWidth: 200 }}>
                      <span className="truncate" style={{ display: 'block', maxWidth: 200 }}>{c.title}</span>
                    </td>
                    <td>{CATEGORY_ICONS[c.category]} {c.category}</td>
                    <td><Badge type="priority" value={c.priority} /></td>
                    <td><Badge type="status" value={c.status} /></td>
                    <td>{c.assignedTo?.name || <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDistanceToNow(c.createdAt)}</td>
                    <td><ArrowRight size={14} style={{ color: 'var(--text-muted)' }} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick tip */}
      {complaints.some((c) => c.status === 'Pending') && (
        <div style={{
          marginTop: '1.25rem',
          padding: '1rem 1.25rem',
          background: 'rgba(245,158,11,0.06)',
          border: '1px solid rgba(245,158,11,0.2)',
          borderRadius: 'var(--radius)',
          display: 'flex', alignItems: 'center', gap: 10,
          fontSize: '0.85rem', color: 'var(--text-secondary)',
        }}>
          <AlertCircle size={16} color="var(--status-pending)" />
          You have pending complaints awaiting agent assignment. They will be routed automatically.
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
