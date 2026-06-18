import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, User, Calendar, Tag, Paperclip, Clock,
  CheckCircle2, ExternalLink, RefreshCw, Save, UserCheck,
} from 'lucide-react';
import api, { BACKEND_URL } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import StatusTimeline from '../../components/complaint/StatusTimeline';
import CommentThread from '../../components/comment/CommentThread';
import Modal from '../../components/common/Modal';
import { formatDateTime, formatDate, CATEGORY_ICONS, STATUSES } from '../../utils/helpers';
import toast from 'react-hot-toast';

const AdminComplaintDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [comments, setComments] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('timeline');
  const [statusModal, setStatusModal] = useState(false);
  const [assignModal, setAssignModal] = useState(false);
  const [statusForm, setStatusForm] = useState({ status: '', note: '' });
  const [selectedAgent, setSelectedAgent] = useState('');
  const [saving, setSaving] = useState(false);

  const isAdmin = user?.role === 'admin';
  const isAgent = user?.role === 'agent';
  const basePath = isAdmin ? '/admin' : '/agent';

  const fetchAll = useCallback(async () => {
    try {
      const [cRes, cmRes] = await Promise.all([
        api.get(`/complaints/${id}`),
        api.get(`/complaints/${id}/comments`),
      ]);
      setComplaint(cRes.data.data);
      setComments(cmRes.data.data);
      if (isAdmin) {
        const aRes = await api.get('/users/agents');
        setAgents(aRes.data.data);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load complaint');
      navigate(`${basePath}/complaints`);
    } finally {
      setLoading(false);
    }
  }, [id, navigate, basePath, isAdmin]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleStatusUpdate = async () => {
    if (!statusForm.status) { toast.error('Select a status'); return; }
    setSaving(true);
    try {
      await api.put(`/complaints/${id}/status`, { status: statusForm.status, note: statusForm.note });
      toast.success('Status updated');
      setStatusModal(false);
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleAssign = async () => {
    if (!selectedAgent) { toast.error('Select an agent'); return; }
    setSaving(true);
    try {
      await api.put(`/complaints/${id}/assign`, { agentId: selectedAgent });
      toast.success('Agent assigned');
      setAssignModal(false);
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleCommentAdded = (comment) => {
    setComments((prev) => [...prev, comment]);
    api.get(`/complaints/${id}`).then(({ data }) => setComplaint(data.data)).catch(() => {});
  };

  if (loading) return <Loader text="Loading complaint…" />;
  if (!complaint) return null;

  const TABS = [
    { id: 'timeline', label: 'Status History', count: complaint.statusHistory?.length || 0 },
    { id: 'messages', label: 'Messages', count: comments.filter(c => !c.isInternal).length },
    { id: 'internal', label: 'Internal Notes', count: comments.filter(c => c.isInternal).length },
    { id: 'attachments', label: 'Attachments', count: complaint.attachments?.length || 0 },
  ];

  const availableStatuses = STATUSES.filter((s) => s !== complaint.status);

  return (
    <div className="page-container animate-fade">
      <button className="btn btn-ghost btn-sm mb-4" onClick={() => navigate(`${basePath}/complaints`)}>
        <ArrowLeft size={16} /> Back
      </button>

      {/* Header */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
            <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--accent-light)', fontWeight: 700 }}>{complaint.complaintId}</span>
            <Badge type="status" value={complaint.status} />
            <Badge type="priority" value={complaint.priority} />
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{CATEGORY_ICONS[complaint.category]} {complaint.category}</span>
          </div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)' }}>{complaint.title}</h1>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-ghost btn-sm" onClick={fetchAll}><RefreshCw size={14} /> Refresh</button>
          {isAdmin && (
            <button className="btn btn-secondary btn-sm" onClick={() => { setSelectedAgent(complaint.assignedTo?._id || ''); setAssignModal(true); }}>
              <UserCheck size={14} /> {complaint.assignedTo ? 'Reassign' : 'Assign Agent'}
            </button>
          )}
          <button
            className="btn btn-primary btn-sm"
            onClick={() => { setStatusForm({ status: '', note: '' }); setStatusModal(true); }}
            disabled={complaint.status === 'Closed'}
          >
            <Save size={14} /> Update Status
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1.5rem' }}>
        {/* Main */}
        <div>
          {/* Description */}
          <div className="glass-card-static p-4 mb-4">
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.75rem' }}>Description</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{complaint.description}</p>
            {complaint.tags?.length > 0 && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: '1rem' }}>
                {complaint.tags.map((tag) => (
                  <span key={tag} style={{ fontSize: '0.75rem', padding: '2px 10px', background: 'rgba(99,102,241,0.12)', color: 'var(--accent-light)', borderRadius: 'var(--radius-full)', border: '1px solid rgba(99,102,241,0.2)' }}>#{tag}</span>
                ))}
              </div>
            )}
          </div>

          {complaint.resolutionNote && (
            <div style={{ padding: '1rem', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 'var(--radius)', marginBottom: '1rem', display: 'flex', gap: 10 }}>
              <CheckCircle2 size={18} color="var(--success)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <p style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--success)', marginBottom: 4 }}>Resolution Note</p>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{complaint.resolutionNote}</p>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="glass-card-static" style={{ overflow: 'hidden' }}>
            <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', overflowX: 'auto' }}>
              {TABS.map((tab) => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                  padding: '0.875rem 1.25rem', background: 'none', border: 'none',
                  color: activeTab === tab.id ? 'var(--text-primary)' : 'var(--text-muted)',
                  fontWeight: activeTab === tab.id ? 700 : 500, fontSize: '0.85rem',
                  cursor: 'pointer', borderBottom: `2px solid ${activeTab === tab.id ? 'var(--accent)' : 'transparent'}`,
                  marginBottom: -1, whiteSpace: 'nowrap', transition: 'all 0.2s',
                }}>
                  {tab.label}
                  {tab.count > 0 && (
                    <span style={{ marginLeft: 6, fontSize: '0.7rem', fontWeight: 700, background: activeTab === tab.id ? 'var(--accent)' : 'var(--bg-input)', color: activeTab === tab.id ? 'white' : 'var(--text-muted)', padding: '1px 6px', borderRadius: 'var(--radius-full)' }}>{tab.count}</span>
                  )}
                </button>
              ))}
            </div>
            <div style={{ padding: '1.5rem' }}>
              {activeTab === 'timeline' && <StatusTimeline history={complaint.statusHistory} />}
              {activeTab === 'messages' && (
                <CommentThread complaintId={id} comments={comments.filter((c) => !c.isInternal)} onCommentAdded={handleCommentAdded} canAddInternal={false} />
              )}
              {activeTab === 'internal' && (
                <CommentThread complaintId={id} comments={comments.filter((c) => c.isInternal)} onCommentAdded={handleCommentAdded} canAddInternal={true} />
              )}
              {activeTab === 'attachments' && (
                <div>
                  {!complaint.attachments?.length ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>No attachments.</div>
                  ) : complaint.attachments.map((att, i) => (
                    <a key={i} href={`${BACKEND_URL}${att.path}`} target="_blank" rel="noreferrer" className="file-item" style={{ textDecoration: 'none', marginBottom: 6, display: 'flex' }}>
                      <Paperclip size={14} style={{ color: 'var(--accent-light)' }} />
                      <span className="file-item-name">{att.originalName}</span>
                      <ExternalLink size={12} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="glass-card-static p-4">
            <h3 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Complaint Info</h3>
            {[
              { icon: User, label: 'Submitted by', value: complaint.submittedBy?.name || 'Unknown' },
              { icon: Tag, label: 'Assigned to', value: complaint.assignedTo ? `${complaint.assignedTo.name} (${complaint.assignedTo.department})` : 'Unassigned' },
              { icon: Calendar, label: 'Submitted', value: formatDateTime(complaint.createdAt) },
              { icon: Clock, label: 'Due date', value: formatDate(complaint.dueDate) },
              ...(complaint.resolvedAt ? [{ icon: CheckCircle2, label: 'Resolved', value: formatDateTime(complaint.resolvedAt) }] : []),
            ].map(({ icon: Icon, label, value }, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, marginBottom: '0.875rem' }}>
                <Icon size={14} style={{ color: 'var(--text-muted)', flexShrink: 0, marginTop: 3 }} />
                <div>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 2 }}>{label}</p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{value}</p>
                </div>
              </div>
            ))}
          </div>

          {complaint.submittedBy && (
            <div className="glass-card-static p-4">
              <h3 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Contact</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{complaint.submittedBy.email}</p>
              {complaint.submittedBy.phone && <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4 }}>{complaint.submittedBy.phone}</p>}
            </div>
          )}
        </div>
      </div>

      {/* Status Update Modal */}
      <Modal isOpen={statusModal} onClose={() => setStatusModal(false)} title="Update Status"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setStatusModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleStatusUpdate} disabled={saving}>
              {saving ? <div className="spinner spinner-sm" /> : 'Update Status'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">New Status <span className="required">*</span></label>
            <select className="form-select" value={statusForm.status} onChange={(e) => setStatusForm((f) => ({ ...f, status: e.target.value }))}>
              <option value="">— Select new status —</option>
              {availableStatuses.map((s) => <option key={s} value={s}>{s === 'InProgress' ? 'In Progress' : s}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Note (optional)</label>
            <textarea className="form-textarea" style={{ minHeight: 80 }} placeholder="Add a note about this status change…" value={statusForm.note} onChange={(e) => setStatusForm((f) => ({ ...f, note: e.target.value }))} />
          </div>
          {(statusForm.status === 'Resolved' || statusForm.status === 'Closed') && (
            <div style={{ padding: '0.75rem', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 'var(--radius)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              ✅ Marking as {statusForm.status} will notify the user and reduce the agent's active complaint count.
            </div>
          )}
        </div>
      </Modal>

      {/* Assign Modal */}
      {isAdmin && (
        <Modal isOpen={assignModal} onClose={() => setAssignModal(false)} title="Assign Agent"
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setAssignModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAssign} disabled={saving}>
                {saving ? <div className="spinner spinner-sm" /> : 'Assign'}
              </button>
            </>
          }
        >
          <div className="form-group">
            <label className="form-label">Select Agent</label>
            <select className="form-select" value={selectedAgent} onChange={(e) => setSelectedAgent(e.target.value)}>
              <option value="">— Choose an agent —</option>
              {agents.map((a) => (
                <option key={a._id} value={a._id}>{a.name} ({a.department}) — {a.complaintsAssigned} active</option>
              ))}
            </select>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default AdminComplaintDetail;
