import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Menu, X, CheckCheck, Trash2, AlertCircle, MessageSquare, RefreshCw, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { formatDistanceToNow } from '../../utils/helpers';

const NOTIF_ICONS = {
  complaint_submitted: { icon: '📋', color: '#6366f1', bg: 'rgba(99,102,241,0.15)' },
  complaint_assigned:  { icon: '👤', color: '#38bdf8', bg: 'rgba(56,189,248,0.15)' },
  status_changed:      { icon: '🔄', color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
  comment_added:       { icon: '💬', color: '#10b981', bg: 'rgba(16,185,129,0.15)' },
  complaint_resolved:  { icon: '✅', color: '#10b981', bg: 'rgba(16,185,129,0.15)' },
  complaint_closed:    { icon: '🔒', color: '#64748b', bg: 'rgba(100,116,139,0.15)' },
  system:              { icon: '🔔', color: '#8b5cf6', bg: 'rgba(139,92,246,0.15)' },
};

const Navbar = ({ onMenuToggle }) => {
  const { user } = useAuth();
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);
  const navigate = useNavigate();

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleNotifClick = (notif) => {
    if (!notif.isRead) markRead(notif._id);
    setNotifOpen(false);
    if (notif.complaint) {
      const base =
        user?.role === 'admin'
          ? '/admin'
          : user?.role === 'agent'
          ? '/agent'
          : '';
      navigate(`${base}/complaints/${notif.complaint._id || notif.complaint}`);
    }
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          className="btn-icon mobile-menu-btn"
          onClick={onMenuToggle}
          aria-label="Toggle menu"
        >
          <Menu size={20} />
        </button>
        <div className="breadcrumb">
          <span>ComplaintPro</span>
          <span>/</span>
          <span className="breadcrumb-current" style={{ textTransform: 'capitalize' }}>
            {user?.role === 'admin'
              ? 'Admin'
              : user?.role === 'agent'
              ? 'Agent'
              : 'User'}{' '}
            Portal
          </span>
        </div>
      </div>

      <div className="navbar-right">
        {/* Notification bell */}
        <div style={{ position: 'relative' }} ref={notifRef}>
          <button
            id="notif-bell"
            className="notif-btn"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label={`Notifications (${unreadCount} unread)`}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="notif-count">{unreadCount > 99 ? '99+' : unreadCount}</span>
            )}
          </button>

          {notifOpen && (
            <div className="notif-dropdown">
              <div className="notif-header">
                <h3>Notifications {unreadCount > 0 && <span style={{ color: 'var(--accent-light)', fontSize: '0.78rem' }}>({unreadCount})</span>}</h3>
                {unreadCount > 0 && (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={markAllRead}
                    style={{ fontSize: '0.75rem', padding: '4px 8px' }}
                  >
                    <CheckCheck size={13} /> Mark all read
                  </button>
                )}
              </div>

              <div className="notif-list">
                {notifications.length === 0 ? (
                  <div className="notif-empty">
                    <Bell size={28} style={{ opacity: 0.3, marginBottom: 8 }} />
                    <p>No notifications yet</p>
                  </div>
                ) : (
                  notifications.map((n) => {
                    const meta = NOTIF_ICONS[n.type] || NOTIF_ICONS.system;
                    return (
                      <div
                        key={n._id}
                        className={`notif-item ${!n.isRead ? 'unread' : ''}`}
                        onClick={() => handleNotifClick(n)}
                      >
                        <div
                          className="notif-icon-wrap"
                          style={{ background: meta.bg, color: meta.color }}
                        >
                          {meta.icon}
                        </div>
                        <div className="notif-body">
                          <div className="notif-title">{n.title}</div>
                          <div className="notif-msg">{n.message}</div>
                          <div className="notif-time">{formatDistanceToNow(n.createdAt)}</div>
                        </div>
                        {!n.isRead && (
                          <div style={{
                            width: 8, height: 8, borderRadius: '50%',
                            background: 'var(--accent)', flexShrink: 0,
                          }} />
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* User avatar */}
        <div style={{
          width: 34, height: 34,
          borderRadius: 'var(--radius)',
          background: 'linear-gradient(135deg, var(--accent), var(--purple))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '0.72rem', fontWeight: 700, color: 'white',
          cursor: 'default',
        }}>
          {user?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
