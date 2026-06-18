/**
 * Format a date as a relative time string (e.g., "2 hours ago")
 */
export const formatDistanceToNow = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now - date;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);

  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  if (weeks < 4) return `${weeks}w ago`;
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
};

/**
 * Format date to readable string
 */
export const formatDate = (dateStr, options = {}) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    ...options,
  });
};

/**
 * Format date + time
 */
export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

/**
 * Format file size
 */
export const formatFileSize = (bytes) => {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  let size = bytes;
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024;
    i++;
  }
  return `${size.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
};

/**
 * Get initials from name
 */
export const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

/**
 * Truncate text to max characters
 */
export const truncate = (str, max = 60) => {
  if (!str) return '';
  return str.length > max ? str.slice(0, max) + '…' : str;
};

/**
 * Get status color variable
 */
export const getStatusColor = (status) => {
  const map = {
    Pending:    'var(--status-pending)',
    Open:       'var(--status-open)',
    InProgress: 'var(--status-inprogress)',
    Resolved:   'var(--status-resolved)',
    Closed:     'var(--status-closed)',
  };
  return map[status] || 'var(--text-muted)';
};

/**
 * Get priority color variable
 */
export const getPriorityColor = (priority) => {
  const map = {
    Low:      'var(--priority-low)',
    Medium:   'var(--priority-medium)',
    High:     'var(--priority-high)',
    Critical: 'var(--priority-critical)',
  };
  return map[priority] || 'var(--text-muted)';
};

/**
 * Category icons (emoji)
 */
export const CATEGORY_ICONS = {
  Technical: '⚙️',
  Billing:   '💳',
  Service:   '🛠️',
  General:   '📋',
  HR:        '👥',
};

export const CATEGORIES = ['Technical', 'Billing', 'Service', 'General', 'HR'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const STATUSES = ['Pending', 'Open', 'InProgress', 'Resolved', 'Closed'];
