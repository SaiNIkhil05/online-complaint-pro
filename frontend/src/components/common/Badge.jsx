const STATUS_MAP = {
  Pending:    { cls: 'badge-pending',    label: 'Pending' },
  Open:       { cls: 'badge-open',       label: 'Open' },
  InProgress: { cls: 'badge-inprogress', label: 'In Progress' },
  Resolved:   { cls: 'badge-resolved',   label: 'Resolved' },
  Closed:     { cls: 'badge-closed',     label: 'Closed' },
};

const PRIORITY_MAP = {
  Low:      { cls: 'badge-low',      label: 'Low' },
  Medium:   { cls: 'badge-medium',   label: 'Medium' },
  High:     { cls: 'badge-high',     label: 'High' },
  Critical: { cls: 'badge-critical', label: 'Critical' },
};

const ROLE_MAP = {
  admin: { cls: 'badge-admin', label: 'Admin' },
  agent: { cls: 'badge-agent', label: 'Agent' },
  user:  { cls: 'badge-user',  label: 'User' },
};

const Badge = ({ type = 'status', value, showDot = true }) => {
  let map, entry;
  if (type === 'status') map = STATUS_MAP;
  else if (type === 'priority') map = PRIORITY_MAP;
  else if (type === 'role') map = ROLE_MAP;

  entry = map?.[value];
  if (!entry) return <span className="badge" style={{ color: 'var(--text-muted)', background: 'rgba(100,116,139,0.1)' }}>{value || '—'}</span>;

  return (
    <span className={`badge ${entry.cls}`}>
      {showDot && <span className="badge-dot" />}
      {entry.label}
    </span>
  );
};

export default Badge;
