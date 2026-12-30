import { getStatusMeta } from '../../utils/constants';

export default function StatusBadge({ code, customLabel }) {
  const { label, variant } = getStatusMeta(code);
  return <span className={`badge badge-${variant}`}>{customLabel || label}</span>;
}
