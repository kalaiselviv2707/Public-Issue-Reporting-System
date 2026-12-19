import { CheckCircle2, Clock, Loader, UserCheck, XCircle } from 'lucide-react';
import { getStatusClass } from '../utils/constants';

export default function StatusBadge({ status }) {
  const cls = getStatusClass(status);

  const renderIcon = () => {
    switch (status) {
      case 'Resolved':
        return <CheckCircle2 size={13} />;
      case 'In Progress':
        return <Loader size={13} />;
      case 'Assigned':
        return <UserCheck size={13} />;
      case 'Rejected':
        return <XCircle size={13} />;
      case 'Pending':
      default:
        return <Clock size={13} />;
    }
  };

  return (
    <span className={`status-badge ${cls}`}>
      {renderIcon()}
      {status || 'Pending'}
    </span>
  );
}
