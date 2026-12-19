import { Calendar, Hash, MapPin, User, UserCheck, X } from 'lucide-react';
import StatusBadge from './StatusBadge';
import CategoryBadge from './CategoryBadge';
import ComplaintTimeline from './ComplaintTimeline';
import { formatDateTime } from '../utils/constants';

export default function IssueDetailModal({
  issue,
  statusHistory = [],
  loading = false,
  onClose,
  adminControls = null,
}) {
  if (!issue) return null;

  const assignedPerson = issue.assignedTo;
  const assignedLabel = assignedPerson?.name
    ? `${assignedPerson.name}${assignedPerson.email ? ` (${assignedPerson.email})` : ''}${
        assignedPerson.phonenumber ? ` • ${assignedPerson.phonenumber}` : ''
      }`
    : assignedPerson
    ? `Assigned (User ID: ${assignedPerson})`
    : 'Not yet assigned';

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Complaint details"
      onClick={onClose}
    >
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
              <span className="complaint-id-tag">
                <Hash size={11} style={{ display: 'inline', marginRight: 3 }} />
                {issue._id}
              </span>
              <CategoryBadge category={issue.category} />
              <StatusBadge status={issue.status} />
            </div>
            <h2 className="modal-title">{issue.title}</h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Close modal"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-secondary)' }}>Loading full complaint details...</p>
        ) : (
          <>
            {issue.image && (
              <div className="modal-image-wrap">
                <img
                  src={issue.image}
                  alt={issue.title}
                  onError={(e) => {
                    e.currentTarget.parentElement.style.display = 'none';
                  }}
                />
              </div>
            )}

            <div>
              <div className="profile-meta-label">Description</div>
              <p style={{ margin: '6px 0 0', color: 'var(--text-secondary)', whiteSpace: 'pre-line' }}>
                {issue.description}
              </p>
            </div>

            <div className="modal-info-grid">
              <div className="profile-meta-item">
                <div className="profile-meta-label">Location</div>
                <div className="profile-meta-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={15} style={{ color: 'var(--orange)' }} />
                  {issue.location}
                </div>
              </div>

              <div className="profile-meta-item">
                <div className="profile-meta-label">Submitted On</div>
                <div className="profile-meta-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Calendar size={15} style={{ color: 'var(--sky-blue)' }} />
                  {formatDateTime(issue.createdAt)}
                </div>
              </div>

              <div className="profile-meta-item">
                <div className="profile-meta-label">Last Updated</div>
                <div className="profile-meta-value">{formatDateTime(issue.updatedAt)}</div>
              </div>

              <div className="profile-meta-item">
                <div className="profile-meta-label">Assigned Person</div>
                <div className="profile-meta-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <UserCheck size={15} style={{ color: 'var(--hot-pink)' }} />
                  {assignedLabel}
                </div>
              </div>

              {issue.reportedBy?.name && (
                <div className="profile-meta-item" style={{ gridColumn: '1 / -1' }}>
                  <div className="profile-meta-label">Complaint Owner</div>
                  <div className="profile-meta-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <User size={15} style={{ color: 'var(--neon-green)' }} />
                    {issue.reportedBy.name}
                    {issue.reportedBy.email ? ` (${issue.reportedBy.email})` : ''}
                    {issue.reportedBy.phonenumber ? ` • ${issue.reportedBy.phonenumber}` : ''}
                  </div>
                </div>
              )}
            </div>

            <ComplaintTimeline issue={issue} />

            {adminControls}

            {statusHistory.length > 0 && (
              <div style={{ marginTop: 22 }}>
                <div className="profile-meta-label" style={{ marginBottom: 10 }}>
                  Admin Status Audit Log
                </div>
                <div className="activity-list">
                  {statusHistory.map((entry) => (
                    <div key={entry._id} className="activity-item">
                      <div>
                        <StatusBadge status={entry.status} />
                        {entry.updatedBy?.name && (
                          <p style={{ marginTop: 6 }}>Updated by {entry.updatedBy.name}</p>
                        )}
                      </div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {formatDateTime(entry.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
