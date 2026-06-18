import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText, Users, CheckCircle2, Clock, TrendingUp,
  AlertTriangle, ArrowRight, Activity, Zap, BarChart2,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';
import StatsCard from '../../components/dashboard/StatsCard';
import Badge from '../../components/common/Badge';
import { formatDistanceToNow, CATEGORY_ICONS } from '../../utils/helpers';
import toast from 'react-hot-toast';

const COLORS = ['#6366f1', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
const STATUS_COLORS = {
  Pending: '#f59e0b', Open: '#3b82f6', InProgress: '#8b5cf6',
  Resolved: '#10b981', Closed: '#64748b',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#0f0f1e', border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 8, padding: '8px 12px', fontSize: '0.8rem',
    }}>
      <p style={{ color: 'var(--text-muted)', marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.fill || p.color, fontWeight: 600 }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [userStats, setUserStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [sRes, uRes] = await Promise.all([
          api.get('/complaints/stats'),
          api.get('/users/stats'),
        ]);
        setStats(sRes.data.data);
        setUserStats(uRes.data.data);
      } catch {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Loader text="Loading admin dashboard…" />;

  const counts = stats?.counts || {};
  const resolutionRate = counts.total > 0
    ? Math.round(((counts.resolved || 0) / counts.total) * 100)
    : 0;

  const statusData = (stats?.byStatus || []).map((s) => ({
    name: s._id === 'InProgress' ? 'In Progress' : s._id,
    value: s.count,
    fill: STATUS_COLORS[s._id] || '#64748b',
  }));

  const categoryData = (stats?.byCategory || []).map((c, i) => ({
    name: c._id,
    count: c.count,
    fill: COLORS[i % COLORS.length],
  }));

  const priorityData = (stats?.byPriority || []).map((p) => ({
    name: p._id,
    value: p.count,
  }));

  return (
    <div className="page-container animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Complete system overview and analytics.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary" onClick={() => navigate('/admin/complaints')}>
            <FileText size={14} /> All Complaints
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/admin/users')}>
            <Users size={14} /> Manage Users
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid mb-6">
        <StatsCard icon={FileText} label="Total" value={counts.total} color="var(--accent-light)" bgColor="rgba(99,102,241,0.15)" />
        <StatsCard icon={Clock} label="Pending" value={counts.pending} color="var(--status-pending)" bgColor="var(--status-pending-bg)" />
        <StatsCard icon={Activity} label="Open" value={counts.open} color="var(--status-open)" bgColor="var(--status-open-bg)" />
        <StatsCard icon={Zap} label="InProgress" value={counts.inProgress} color="var(--status-inprogress)" bgColor="var(--status-inprogress-bg)" />
        <StatsCard icon={CheckCircle2} label="Resolved" value={counts.resolved} color="var(--status-resolved)" bgColor="var(--status-resolved-bg)" />
        <StatsCard icon={TrendingUp} label="Resolution %" value={`${resolutionRate}%`} color="var(--success)" bgColor="rgba(16,185,129,0.15)" />
      </div>

      {/* User stats row */}
      {userStats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
          {[
            { label: 'Total Users', value: userStats.total, color: '#6366f1' },
            { label: 'Active Agents', value: userStats.activeAgents, color: '#38bdf8' },
            { label: 'Registered Users', value: userStats.byRole?.find(r => r._id === 'user')?.count || 0, color: '#10b981' },
          ].map(({ label, value, color }) => (
            <div key={label} className="glass-card-static" style={{ padding: '1.25rem', textAlign: 'center' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color, marginBottom: 4 }}>{value}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Charts */}
      <div className="grid-2 mb-6">
        {/* Status distribution pie */}
        <div className="glass-card-static">
          <div className="chart-container">
            <h3 className="chart-title"><BarChart2 size={16} /> Status Distribution</h3>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                    {statusData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem 0', fontSize: '0.875rem' }}>No data yet</p>}
          </div>
        </div>

        {/* Category bar chart */}
        <div className="glass-card-static">
          <div className="chart-container">
            <h3 className="chart-title"><BarChart2 size={16} /> Complaints by Category</h3>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={categoryData} margin={{ left: -20 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {categoryData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem 0', fontSize: '0.875rem' }}>No data yet</p>}
          </div>
        </div>
      </div>

      {/* Recent complaints */}
      <div className="glass-card-static" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Recent Activity</h2>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/admin/complaints')}>
            View all <ArrowRight size={14} />
          </button>
        </div>

        {!stats?.recent?.length ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            No complaints yet.
          </div>
        ) : (
          <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th><th>Title</th><th>Category</th><th>Priority</th>
                  <th>Status</th><th>Submitted By</th><th>Agent</th><th>Time</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent.map((c) => (
                  <tr key={c._id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/admin/complaints/${c._id}`)}>
                    <td><span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--accent-light)' }}>{c.complaintId}</span></td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                      <span className="truncate" style={{ display: 'block', maxWidth: 200 }}>{c.title}</span>
                    </td>
                    <td>{CATEGORY_ICONS[c.category]} {c.category}</td>
                    <td><Badge type="priority" value={c.priority} /></td>
                    <td><Badge type="status" value={c.status} /></td>
                    <td>{c.submittedBy?.name || '—'}</td>
                    <td>{c.assignedTo?.name || <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDistanceToNow(c.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Priority breakdown */}
      {priorityData.length > 0 && (
        <div className="glass-card-static mt-4" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>Priority Breakdown</h3>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {priorityData.map((p) => (
              <div key={p.name} style={{ flex: 1, minWidth: 100 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.8rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{p.name}</span>
                  <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{p.value}</span>
                </div>
                <div style={{ height: 6, background: 'var(--bg-input)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${Math.min((p.value / (counts.total || 1)) * 100, 100)}%`,
                    background: p.name === 'Critical' ? '#ef4444' : p.name === 'High' ? '#f97316' : p.name === 'Medium' ? '#f59e0b' : '#14b8a6',
                    borderRadius: 3,
                    transition: 'width 0.5s ease',
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
