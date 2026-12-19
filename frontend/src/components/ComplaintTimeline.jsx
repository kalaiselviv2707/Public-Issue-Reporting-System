import { Check, Clock, Loader, UserCheck, XCircle } from 'lucide-react';
import { formatDateTime } from '../utils/constants';

export default function ComplaintTimeline({ issue }) {
  if (!issue) return null;

  const isAssigned = Boolean(issue.assignedTo);
  const status = issue.status || 'Pending';
  const isRejected = status === 'Rejected';
  const isResolved = status === 'Resolved';
  const isInProgress = status === 'In Progress';

  const assigneeLabel =
    issue.assignedTo?.name
      ? `${issue.assignedTo.name}${issue.assignedTo.email ? ` (${issue.assignedTo.email})` : ''}`
      : isAssigned
      ? 'Assigned to staff member'
      : 'Awaiting assignment';

  const steps = [
    {
      key: 'submitted',
      title: 'Submitted',
      state: 'completed',
      meta: formatDateTime(issue.createdAt),
      icon: Check,
    },
    {
      key: 'review',
      title: 'Under Review',
      state: isAssigned || isInProgress || isResolved || isRejected ? 'completed' : 'pending',
      meta:
        isAssigned || isInProgress || isResolved || isRejected
          ? 'Reviewed by admin'
          : 'Queued for review',
      icon: Clock,
    },
    {
      key: 'assigned',
      title: 'Assigned',
      state: isAssigned ? (isResolved ? 'completed' : 'assigned') : 'incomplete',
      meta: assigneeLabel,
      icon: UserCheck,
    },
    {
      key: 'progress',
      title: 'In Progress',
      state: isResolved ? 'completed' : isInProgress ? 'in-progress' : 'incomplete',
      meta: isResolved
        ? 'Work completed'
        : isInProgress
        ? 'Active resolution'
        : 'Not started yet',
      icon: Loader,
    },
    {
      key: 'resolution',
      title: isRejected ? 'Rejected' : 'Resolved',
      state: isResolved ? 'completed' : isRejected ? 'rejected' : 'incomplete',
      meta:
        isResolved || isRejected
          ? formatDateTime(issue.updatedAt)
          : 'Pending final outcome',
      icon: isRejected ? XCircle : Check,
    },
  ];

  return (
    <div className="timeline-box">
      <div className="timeline-heading">Complaint Tracking Timeline</div>
      <div className="timeline-steps">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <div key={step.key} className={`timeline-step ${step.state}`}>
              <div className="timeline-dot">
                {step.state === 'incomplete' ? index + 1 : <Icon size={13} />}
              </div>
              <div className="timeline-step-title">{step.title}</div>
              <div className="timeline-step-meta">{step.meta}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
