import { useNavigate } from 'react-router-dom';
import { Clock, User, Tag, Paperclip, MessageSquare, ChevronRight } from 'lucide-react';
import Badge from '../common/Badge';
import { formatDistanceToNow, CATEGORY_ICONS } from '../../utils/helpers';

const ComplaintCard = ({ complaint, basePath = '' }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`${basePath}/complaints/${complaint._id}`);
  };

  return (
    <div
      className={`glass-card complaint-card priority-${complaint.priority}`}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="complaint-id">{complaint.complaintId}</span>
        <div className="flex gap-2">
          <Badge type="priority" value={complaint.priority} showDot={false} />
          <Badge type="status" value={complaint.status} />
        </div>
      </div>

      <h3 className="complaint-title">{complaint.title}</h3>

      <div className="complaint-meta">
        <span className="complaint-meta-item">
          {CATEGORY_ICONS[complaint.category]} {complaint.category}
        </span>
        {complaint.submittedBy && (
          <span className="complaint-meta-item">
            <User size={12} />
            {complaint.submittedBy.name}
          </span>
        )}
        {complaint.assignedTo && (
          <span className="complaint-meta-item">
            <Tag size={12} />
            {complaint.assignedTo.name}
          </span>
        )}
        {complaint.attachments?.length > 0 && (
          <span className="complaint-meta-item">
            <Paperclip size={12} />
            {complaint.attachments.length}
          </span>
        )}
        <span className="complaint-meta-item" style={{ marginLeft: 'auto' }}>
          <Clock size={12} />
          {formatDistanceToNow(complaint.createdAt)}
        </span>
        <ChevronRight size={14} style={{ color: 'var(--text-muted)' }} />
      </div>
    </div>
  );
};

export default ComplaintCard;
