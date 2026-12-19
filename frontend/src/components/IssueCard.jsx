import { useState } from 'react';
import { Calendar, Eye, Hash, MapPin, Pencil, UserCheck } from 'lucide-react';
import StatusBadge from './StatusBadge';
import CategoryBadge, { CategoryIcon } from './CategoryBadge';
import { formatDate, getCategoryLabel } from '../utils/constants';

export default function IssueCard({ issue, onView, onEdit }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="issue-card">
      <div className="issue-card-media">
        {issue.image && !imgFailed ? (
          <img
            src={issue.image}
            alt={issue.title}
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="issue-thumb-fallback">
            <div className="issue-thumb-icon-ring">
              <CategoryIcon category={issue.category} size={24} />
            </div>
            <span>{getCategoryLabel(issue.category)}</span>
          </div>
        )}
      </div>

      <div className="issue-card-body">
        <div className="issue-card-top">
          <CategoryBadge category={issue.category} />
          <StatusBadge status={issue.status} />
        </div>

        <div style={{ marginBottom: 6 }}>
          <span className="complaint-id-tag">
            <Hash size={10} style={{ display: 'inline', marginRight: 2 }} />
            {issue._id?.slice(-6)}
          </span>
        </div>

        <h3 className="issue-card-title">{issue.title}</h3>
        <p className="issue-card-desc">{issue.description}</p>

        <div className="issue-card-meta">
          <div className="issue-meta-row">
            <MapPin size={14} />
            <span>{issue.location}</span>
          </div>
          <div className="issue-meta-row">
            <Calendar size={14} />
            <span>Reported {formatDate(issue.createdAt)}</span>
          </div>
          {issue.assignedTo && (
            <div className="issue-meta-row">
              <UserCheck size={14} style={{ color: 'var(--hot-pink)' }} />
              <span>
                Assigned to{' '}
                <strong>{issue.assignedTo?.name || 'Responsible Person'}</strong>
              </span>
            </div>
          )}
        </div>

        <div className="issue-card-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ flex: 1 }}
            onClick={() => onView(issue)}
          >
            <Eye size={15} />
            View Details
          </button>
          {onEdit && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onEdit(issue)}
              title="Edit Issue"
            >
              <Pencil size={15} />
              Edit
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
