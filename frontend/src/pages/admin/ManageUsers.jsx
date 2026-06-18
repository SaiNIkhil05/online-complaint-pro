import { useState, useEffect, useCallback } from 'react';
import { Search, UserPlus, Edit2, Trash2, CheckCircle, XCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { formatDate, getInitials } from '../../utils/helpers';
import toast from 'react-hot-toast';

const ROLES = ['user', 'agent', 'admin'];
const DEPARTMENTS = ['Technical', 'Billing', 'Service', 'General', 'HR', 'All'];

const ManageUsers = () => {
  const { user: currentUser } = useAuth();
  const [data, setData] = useState({ users: [], pagination: {} });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ role: '', search: '', page: 1 });
  const [editModal, setEditModal] = useState({ open: false, user: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, user: null });
  const [editForm, setEditForm] = useState({ name: '', role: '', department: '', isActive: true });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: 12, ...filters });
      [...params.entries()].forEach(([k, v]) => { if (!v) params.delete(k); });
      const { data: res } = await api.get(`/users?${params}`);
      setData({ users: res.data, pagination: res.pagination });
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const openEdit = (u) => {
    setEditForm({ name: u.name, role: u.role, department: u.department, isActive: u.isActive });
    setEditModal({ open: true, user: u });
  };

  const handleUpdate = async () => {
    setActionLoading(true);
    try {
      await api.put(`/users/${editModal.user._id}`, editForm);
      toast.success('User updated successfully');
      setEditModal({ open: false, user: null });
      fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setActionLoading(false); }
  };

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await api.delete(`/users/${deleteModal.user._id}`);
      toast.success('User deleted');
      setDeleteModal({ open: false, user: null });
      fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
    finally { setActionLoading(false); }
  };

  const { users, pagination } = data;

  return (
    <div className="page-container animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Users</h1>
          <p className="page-subtitle">{pagination?.total || 0} registered users</p>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="search-wrapper">
          <Search size={15} className="search-icon" />
          <input className="search-input" placeholder="Search by name or email…" value={filters.search} onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))} />
        </div>
        <select className="filter-select" value={filters.role} onChange={(e) => setFilters((f) => ({ ...f, role: e.target.value, page: 1 }))}>
          <option value="">All Roles</option>
          {ROLES.map((r) => <option key={r} value={r} style={{ textTransform: 'capitalize' }}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
        </select>
      </div>

      {/* User Grid */}
      {loading ? <Loader text="Loading users…" /> : users.length === 0 ? (
        <div className="empty-state">
          <h3>No users found</h3>
          <p>Try adjusting your search or filter.</p>
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            {users.map((u) => (
              <div key={u._id} className="glass-card-static" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 'var(--radius)',
                    background: u.role === 'admin' ? 'linear-gradient(135deg, #c084fc, #8b5cf6)'
                      : u.role === 'agent' ? 'linear-gradient(135deg, #38bdf8, #6366f1)'
                      : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.8rem', fontWeight: 700, color: 'white', flexShrink: 0,
                  }}>
                    {getInitials(u.name)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: 3 }}>
                      {u.name}
                      {!u.isActive && <span style={{ marginLeft: 6, fontSize: '0.65rem', color: 'var(--danger)', background: 'rgba(239,68,68,0.1)', padding: '1px 6px', borderRadius: 'var(--radius-full)' }}>Inactive</span>}
                    </p>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</p>
                    <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                      <Badge type="role" value={u.role} showDot={false} />
                      {u.department && u.role === 'agent' && (
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', background: 'var(--bg-input)', padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>
                          {u.department}
                        </span>
                      )}
                    </div>
                    {u.role === 'agent' && (
                      <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 6 }}>
                        {u.complaintsAssigned} active complaint{u.complaintsAssigned !== 1 ? 's' : ''}
                      </p>
                    )}
                  </div>
                </div>

                {u._id !== currentUser?._id && (
                  <div style={{ display: 'flex', gap: 8, marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                    <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => openEdit(u)}>
                      <Edit2 size={13} /> Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => setDeleteModal({ open: true, user: u })} style={{ padding: '6px 10px' }}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination?.pages > 1 && (
            <div className="pagination" style={{ marginTop: '1.5rem', border: 'none' }}>
              <span>Page {pagination.page} of {pagination.pages}</span>
              <div className="pagination-buttons">
                <button className="page-btn" disabled={pagination.page === 1} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}><ChevronLeft size={14} /></button>
                <button className="page-btn" disabled={pagination.page === pagination.pages} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}><ChevronRight size={14} /></button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Edit Modal */}
      <Modal
        isOpen={editModal.open}
        onClose={() => setEditModal({ open: false, user: null })}
        title={`Edit User — ${editModal.user?.name}`}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setEditModal({ open: false, user: null })}>Cancel</button>
            <button className="btn btn-primary" onClick={handleUpdate} disabled={actionLoading}>
              {actionLoading ? <div className="spinner spinner-sm" /> : 'Save Changes'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Role</label>
            <select className="form-select" value={editForm.role} onChange={(e) => setEditForm((f) => ({ ...f, role: e.target.value }))}>
              {ROLES.map((r) => <option key={r} value={r} style={{ textTransform: 'capitalize' }}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
            </select>
          </div>
          {editForm.role === 'agent' && (
            <div className="form-group">
              <label className="form-label">Department</label>
              <select className="form-select" value={editForm.department} onChange={(e) => setEditForm((f) => ({ ...f, department: e.target.value }))}>
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Status</label>
            <div style={{ display: 'flex', gap: 10 }}>
              {[true, false].map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  className={`btn btn-sm ${editForm.isActive === v ? (v ? 'btn-success' : 'btn-danger') : 'btn-secondary'}`}
                  onClick={() => setEditForm((f) => ({ ...f, isActive: v }))}
                >
                  {v ? <CheckCircle size={13} /> : <XCircle size={13} />}
                  {v ? 'Active' : 'Inactive'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, user: null })}
        title="Delete User"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setDeleteModal({ open: false, user: null })}>Cancel</button>
            <button className="btn btn-danger" onClick={handleDelete} disabled={actionLoading}>
              {actionLoading ? <div className="spinner spinner-sm" /> : 'Delete User'}
            </button>
          </>
        }
      >
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Are you sure you want to delete <strong style={{ color: 'var(--text-primary)' }}>{deleteModal.user?.name}</strong>?
          This action is permanent and cannot be undone.
        </p>
      </Modal>
    </div>
  );
};

export default ManageUsers;
