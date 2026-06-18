import { useState } from 'react';
import { Send, Lock, Unlock } from 'lucide-react';
import { formatDateTime, getInitials } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const CommentThread = ({ complaintId, comments = [], onCommentAdded, canAddInternal = false }) => {
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post(`/complaints/${complaintId}/comments`, {
        message: message.trim(),
        isInternal,
      });
      onCommentAdded(data.data);
      setMessage('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Messages */}
      <div className="comment-thread mb-4" style={{ maxHeight: 480, overflowY: 'auto', paddingRight: 4 }}>
        {comments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            No messages yet. Start the conversation below.
          </div>
        ) : (
          comments.map((c) => {
            const isMine = c.author?._id === user?._id || c.author === user?._id;
            const initials = getInitials(c.author?.name || 'U');
            return (
              <div key={c._id} className="comment" style={{ flexDirection: isMine ? 'row-reverse' : 'row' }}>
                <div
                  className="comment-avatar"
                  style={c.author?.role === 'admin' || c.author?.role === 'agent'
                    ? { background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }
                    : {}}
                >
                  {initials}
                </div>
                <div
                  className={`comment-body ${c.isInternal ? 'internal' : ''}`}
                  style={{ maxWidth: '75%' }}
                >
                  <div className="comment-header">
                    <span className="comment-author">
                      {isMine ? 'You' : c.author?.name || 'Unknown'}
                    </span>
                    {c.author?.role && c.author.role !== 'user' && (
                      <span style={{
                        fontSize: '0.65rem', fontWeight: 700,
                        color: 'var(--accent-light)',
                        background: 'rgba(99,102,241,0.12)',
                        padding: '1px 6px', borderRadius: 'var(--radius-full)',
                        textTransform: 'capitalize',
                      }}>{c.author.role}</span>
                    )}
                    {c.isInternal && <span className="comment-internal-tag">🔒 Internal</span>}
                    <span className="comment-time">{formatDateTime(c.createdAt)}</span>
                  </div>
                  <p className="comment-text">{c.message}</p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit}>
        <div className="comment-form">
          <textarea
            className="comment-form-input"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message..."
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {canAddInternal && (
              <button
                type="button"
                className={`btn btn-sm ${isInternal ? 'btn-secondary' : 'btn-ghost'}`}
                onClick={() => setIsInternal((v) => !v)}
                title={isInternal ? 'Internal note (agents only)' : 'Public message'}
                style={{ padding: '8px', fontSize: '0.75rem' }}
              >
                {isInternal ? <Lock size={14} /> : <Unlock size={14} />}
              </button>
            )}
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={!message.trim() || submitting}
              style={{ padding: '8px 12px' }}
            >
              {submitting ? <div className="spinner spinner-sm" /> : <Send size={14} />}
            </button>
          </div>
        </div>
        {isInternal && (
          <p style={{ fontSize: '0.75rem', color: 'var(--warning)', marginTop: 6 }}>
            🔒 This message will only be visible to agents and admins.
          </p>
        )}
        <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>
          Press Enter to send, Shift+Enter for new line
        </p>
      </form>
    </div>
  );
};

export default CommentThread;
