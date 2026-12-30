import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

const ICONS = {
  error: AlertCircle,
  warning: AlertTriangle,
  success: CheckCircle2,
  info: Info,
};

/**
 * Alert dung chung: hien thi nguyen van thongBao (+ ma loi neu co) tu API.
 */
export default function Alert({ type = 'info', code, title, message, children }) {
  const Icon = ICONS[type] || Info;

  return (
    <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon size={18} className="alert-icon" aria-hidden="true" />
      <div className="alert-content">
        {title && <div className="alert-title">{title}</div>}
        <div>
          {code && <span className="alert-code">{code}</span>}
          {message || children}
        </div>
      </div>
    </div>
  );
}
