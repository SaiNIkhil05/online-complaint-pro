import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Trash2, UserCheck, ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { CATEGORIES, PRIORITIES, STATUSES, formatDistanceToNow, CATEGORY_ICONS } from '../../utils/helpers';
import toast from 'react-hot-toast';

const ManageComplaints = () => {
  const navigate = useNavigate();
  const [data, setData] = useState({ complaints: [], pagination: {} });
  const [loading, setLoading] = useState(true);
  const [agents, setAgents] = useState([]);
  const [filters, setFilters] = useState({ status: '', category: '', priority: '', search: '', sortBy: 'createdAt', sortOrder: 'desc', page: 1 });
  const [assignModal, setAssignModal] = useState({ open: false, complaint: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });
  const [selectedAgent, setSelectedAgent] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: 10, ...filters });
      [...params.entries()].forEach(([k, v]) => { if (!v) params.delete(k); });
      const { data: res } = await api.get(`/complaints?${params}`);
      setData({ complaints: res.data, pagination: res.pagination });
    } catch { toast.error('Failed to load complaints'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchComplaints(); }, [fetchComplaints]);

  useEffect(() => {
    api.get('/users/agents').then(({ data }) => setAgents(data.data)).catch(() => {});
  }, []);

  const handleFilter = (key, val) => setFilters((f) => ({ ...f, [key]: val, page: 1 }));

  const openAssign = (complaint) => {
    setAssignModal({ open: true, complaint });
    setSelectedAgent(complaint.assignedTo?._id || '');
  };

  const handleAssign = async () => {
    if (!selectedAgent) { toast.error('Select an agent'); return; }
    setActionLoading(true);
    try {
      await api.put(`/complaints/${assignModal.complaint._id}/assign`, { agentId: selectedAgent });
      toast.success('Complaint assigned successfully');
      setAssignModal({ open: false, complaint: null });
      fetchComplaints();
    } catch (err) { toast.error(err.response?.data?.message || 'Assignment failed'); }
    finally { setActionLoading(false); }
  };

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await api.delete(`/complaints/${deleteModal.id}`);
      toast.success('Complaint deleted');
      setDeleteModal({ open: false, id: null });
      fetchComplaints();
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
    finally { setActionLoading(false); }
  };

  const { complaints, pagination } = data;

  return (
    <div className="page-container animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Complaints</h1>
          <p className="page-subtitle">{pagination?.total || 0} total complaints</p>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="search-wrapper">
          <Search size={15} className="search-icon" />
          <input className="search-input" placeholder="Search by ID, title, description…" value={filters.search} onChange={(e) => handleFilter('search', e.target.value)} />
        </div>
        <select className="filter-select" value={filters.status} onChange={(e) => handleFilter('status', e.target.value)}>
          <option value="">All Status</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s === 'InProgress' ? 'In Progress' : s}</option>)}
        </select>
        <select className="filter-select" value={filters.category} onChange={(e) => handleFilter('category', e.target.value)}>
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="filter-select" value={filters.priority} onChange={(e) => handleFilter('priority', e.target.value)}>
          <option value="">All Priorities</option>
          {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select className="filter-select" value={`${filters.sortBy}_${filters.sortOrder}`}
          onChange={(e) => { const [sortBy, sortOrder] = e.target.value.split('_'); setFilters((f) => ({ ...f, sortBy, sortOrder, page: 1 })); }}>
          <option value="createdAt_desc">Newest First</option>
          <option value="createdAt_asc">Oldest First</option>
          <option value="priority_desc">Highest Priority</option>
        </select>
      </div>

      {/* Table */}
      {loading ? <Loader text="Loading…" /> : complaints.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><FileText size={28} /></div>
          <h3>No complaints found</h3>
          <p>Try adjusting your search or filter criteria.</p>
        </div>
      ) : (
        <div className="glass-card-static" style={{ overflow: 'hidden' }}>
          <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th><th>Title</th><th>Category</th><th>Priority</th>
                  <th>Status</th><th>Submitted By</th><th>Agent</th><th>Time</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <span
                        style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--accent-light)', cursor: 'pointer' }}
                        onClick={() => navigate(`/admin/complaints/${c._id}`)}
                      >
                        {c.complaintId}
                      </span>
                    </td>
                    <td
                      style={{ color: 'var(--text-primary)', fontWeight: 500, cursor: 'pointer' }}
                      onClick={() => navigate(`/admin/complaints/${c._id}`)}
                    >
                      <span className="truncate" style={{ display: 'block', maxWidth: 180 }}>{c.title}</span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{CATEGORY_ICONS[c.category]} {c.category}</td>
                    <td><Badge type="priority" value={c.priority} /></td>
                    <td><Badge type="status" value={c.status} /></td>
                    <td style={{ fontSize: '0.82rem' }}>{c.submittedBy?.name || '—'}</td>
                    <td>
                      {c.assignedTo
                        ? <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{c.assignedTo.name}</span>
                        : <span style={{ fontSize: '0.78rem', color: 'var(--status-pending)' }}>Unassigned</span>
                      }
                    </td>
                    <td style={{ fontSize: '0.78rem', whiteSpace: 'nowrap' }}>{formatDistanceToNow(c.createdAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openAssign(c)} title="Assign agent" style={{ padding: '5px 8px' }}>
                          <UserCheck size={14} />
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteModal({ open: true, id: c._id })} title="Delete" style={{ padding: '5px 8px' }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination?.pages > 1 && (
            <div className="pagination">
              <span>Page {pagination.page} of {pagination.pages} ({pagination.total} total)</span>
              <div className="pagination-buttons">
                <button className="page-btn" disabled={pagination.page === 1} onClick={() => handleFilter('page', pagination.page - 1)}><ChevronLeft size={14} /></button>
                {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => i + 1).map((p) => (
                  <button key={p} className={`page-btn ${p === pagination.page ? 'active' : ''}`} onClick={() => handleFilter('page', p)}>{p}</button>
                ))}
                <button className="page-btn" disabled={pagination.page === pagination.pages} onClick={() => handleFilter('page', pagination.page + 1)}><ChevronRight size={14} /></button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Assign Modal */}
      <Modal
        isOpen={assignModal.open}
        onClose={() => setAssignModal({ open: false, complaint: null })}
        title={`Assign Agent — ${assignModal.complaint?.complaintId}`}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setAssignModal({ open: false, complaint: null })}>Cancel</button>
            <button className="btn btn-primary" onClick={handleAssign} disabled={actionLoading}>
              {actionLoading ? <div className="spinner spinner-sm" /> : 'Assign'}
            </button>
          </>
        }
      >
        <div style={{ marginBottom: '1rem' }}>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            <strong>{assignModal.complaint?.title}</strong>
          </p>
          <div className="form-group">
            <label className="form-label">Select Agent</label>
            <select className="form-select" value={selectedAgent} onChange={(e) => setSelectedAgent(e.target.value)}>
              <option value="">— Choose an agent —</option>
              {agents.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.name} ({a.department}) — {a.complaintsAssigned} active
                </option>
              ))}
            </select>
          </div>
          {selectedAgent && (
            <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)', padding: '0.5rem 0.75rem', background: 'var(--bg-input)', borderRadius: 'var(--radius)' }}>
              {agents.find(a => a._id === selectedAgent)?.complaintsAssigned || 0} active complaints currently assigned
            </div>
          )}
        </div>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, id: null })}
        title="Delete Complaint"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setDeleteModal({ open: false, id: null })}>Cancel</button>
            <button className="btn btn-danger" onClick={handleDelete} disabled={actionLoading}>
              {actionLoading ? <div className="spinner spinner-sm" /> : 'Delete'}
            </button>
          </>
        }
      >
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Are you sure you want to permanently delete this complaint? This action cannot be undone and will remove all associated comments and history.
        </p>
      </Modal>
    </div>
  );
};

export default ManageComplaints;
