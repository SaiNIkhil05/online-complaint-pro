import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, ArrowUpDown, ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import ComplaintCard from '../../components/complaint/ComplaintCard';
import { CATEGORIES, PRIORITIES, STATUSES, formatDistanceToNow, CATEGORY_ICONS } from '../../utils/helpers';
import toast from 'react-hot-toast';

const MyComplaints = () => {
  const navigate = useNavigate();
  const [data, setData] = useState({ complaints: [], pagination: {} });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', category: '', priority: '', search: '', sortBy: 'createdAt', sortOrder: 'desc', page: 1 });

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: 8, ...filters });
      // Remove empty params
      [...params.entries()].forEach(([k, v]) => { if (!v) params.delete(k); });
      const { data: res } = await api.get(`/complaints?${params}`);
      setData({ complaints: res.data, pagination: res.pagination });
    } catch {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchComplaints(); }, [fetchComplaints]);

  const handleFilter = (key, value) => setFilters((f) => ({ ...f, [key]: value, page: 1 }));
  const handlePage = (page) => setFilters((f) => ({ ...f, page }));

  const { complaints, pagination } = data;

  return (
    <div className="page-container animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Complaints</h1>
          <p className="page-subtitle">{pagination?.total || 0} total complaint{pagination?.total !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/submit-complaint')}>
          + New Complaint
        </button>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="search-wrapper">
          <Search size={15} className="search-icon" />
          <input
            className="search-input"
            placeholder="Search complaints…"
            value={filters.search}
            onChange={(e) => handleFilter('search', e.target.value)}
          />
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
          onChange={(e) => {
            const [sortBy, sortOrder] = e.target.value.split('_');
            setFilters((f) => ({ ...f, sortBy, sortOrder, page: 1 }));
          }}>
          <option value="createdAt_desc">Newest First</option>
          <option value="createdAt_asc">Oldest First</option>
          <option value="priority_desc">Highest Priority</option>
        </select>
      </div>

      {loading ? (
        <Loader text="Loading complaints…" />
      ) : complaints.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><FileText size={28} /></div>
          <h3>No complaints found</h3>
          <p>{filters.search || filters.status || filters.category ? 'Try adjusting your filters.' : 'You haven\'t submitted any complaints yet.'}</p>
          {!filters.search && !filters.status && (
            <button className="btn btn-primary" onClick={() => navigate('/submit-complaint')}>
              Submit Your First Complaint
            </button>
          )}
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {complaints.map((c) => (
              <ComplaintCard key={c._id} complaint={c} basePath="" />
            ))}
          </div>

          {/* Pagination */}
          {pagination?.pages > 1 && (
            <div className="pagination">
              <span>
                Showing {(pagination.page - 1) * 8 + 1}–{Math.min(pagination.page * 8, pagination.total)} of {pagination.total}
              </span>
              <div className="pagination-buttons">
                <button className="page-btn" disabled={pagination.page === 1} onClick={() => handlePage(pagination.page - 1)}>
                  <ChevronLeft size={14} />
                </button>
                {Array.from({ length: pagination.pages }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === pagination.pages || Math.abs(p - pagination.page) <= 1)
                  .map((p, i, arr) => (
                    <>
                      {i > 0 && arr[i - 1] !== p - 1 && <span key={`ellipsis-${p}`} style={{ color: 'var(--text-muted)', padding: '0 4px' }}>…</span>}
                      <button key={p} className={`page-btn ${p === pagination.page ? 'active' : ''}`} onClick={() => handlePage(p)}>{p}</button>
                    </>
                  ))}
                <button className="page-btn" disabled={pagination.page === pagination.pages} onClick={() => handlePage(pagination.page + 1)}>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MyComplaints;
