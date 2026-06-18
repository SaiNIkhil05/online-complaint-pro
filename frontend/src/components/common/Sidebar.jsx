import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, FileText, PlusCircle, Users, Bell,
  Settings, LogOut, Shield, Wrench, UserCheck, ClipboardList,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

const userNav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/submit-complaint', icon: PlusCircle, label: 'New Complaint' },
  { to: '/my-complaints', icon: FileText, label: 'My Complaints' },
];

const agentNav = [
  { to: '/agent', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/agent/complaints', icon: ClipboardList, label: 'Assigned Complaints' },
];

const adminNav = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/complaints', icon: FileText, label: 'All Complaints' },
  { to: '/admin/users', icon: Users, label: 'Manage Users' },
];

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks =
    user?.role === 'admin'
      ? adminNav
      : user?.role === 'agent'
      ? agentNav
      : userNav;

  const roleIcon =
    user?.role === 'admin'
      ? Shield
      : user?.role === 'agent'
      ? Wrench
      : UserCheck;
  const RoleIcon = roleIcon;

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay ${isOpen ? 'visible' : ''}`}
        onClick={onClose}
      />

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon">C</div>
          <div className="logo-text">
            Complaint<span>Pro</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="nav-section-label">
            <RoleIcon size={12} style={{ display: 'inline', marginRight: 4 }} />
             {user?.role === 'admin'
               ? 'Admin Panel'
               : user?.role === 'agent'
               ? 'Agent Panel'
               : 'My Account'}
          </div>

          {navLinks.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard' || to === '/admin' || to === '/agent'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <Icon size={18} className="nav-icon" />
              <span>{label}</span>
              {label === 'Dashboard' && unreadCount > 0 && (
                <span className="nav-badge">{unreadCount}</span>
              )}
            </NavLink>
          ))}

          <div className="divider" style={{ margin: '0.75rem 0' }} />
          <div className="nav-section-label">Account</div>

           <NavLink
            to={
              user?.role === 'admin'
                ? '/admin/notifications'
                : user?.role === 'agent'
                ? '/agent/notifications'
                : '/notifications'
            }
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <Bell size={18} className="nav-icon" />
            <span>Notifications</span>
            {unreadCount > 0 && <span className="nav-badge">{unreadCount}</span>}
          </NavLink>
        </nav>

        {/* User card */}
        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar">{initials}</div>
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
            <button
              className="btn-icon"
              onClick={handleLogout}
              title="Logout"
              style={{ marginLeft: 'auto' }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
