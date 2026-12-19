import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

export default function AlertBanner({ type = 'info', message }) {
  if (!message) return null;

  const getIcon = () => {
    switch (type) {
      case 'error':
        return <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />;
      case 'success':
        return <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />;
      case 'warning':
        return <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />;
      case 'info':
      default:
        return <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />;
    }
  };

  return (
    <div className={`alert-banner ${type}`} role="alert">
      {getIcon()}
      <span>{message}</span>
    </div>
  );
}
