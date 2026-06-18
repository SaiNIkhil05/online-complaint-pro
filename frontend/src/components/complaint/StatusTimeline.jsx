import { getStatusColor, formatDateTime, getInitials } from '../../utils/helpers';

const StatusTimeline = ({ history = [] }) => {
  if (!history.length) {
    return <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No history yet.</p>;
  }

  const sorted = [...history].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  return (
    <div className="timeline">
      {sorted.map((item, idx) => {
        const isLast = idx === sorted.length - 1;
        return (
          <div key={idx} className="timeline-item">
            <div className={`timeline-dot ${isLast ? 'current' : 'completed'}`} />
            <div className="timeline-content">
              <div className="timeline-status" style={{ color: getStatusColor(item.status) }}>
                {item.status === 'InProgress' ? 'In Progress' : item.status}
              </div>
              {item.note && <div className="timeline-note">{item.note}</div>}
              <div className="timeline-meta">
                <span>
                  {item.changedBy?.name
                    ? `by ${item.changedBy.name}`
                    : 'System'}
                  {item.changedBy?.role && (
                    <span style={{
                      marginLeft: 4,
                      fontSize: '0.65rem',
                      color: 'var(--accent-light)',
                      textTransform: 'capitalize',
                    }}>
                      ({item.changedBy.role})
                    </span>
                  )}
                </span>
                <span style={{ marginLeft: 8 }}>{formatDateTime(item.timestamp)}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatusTimeline;
