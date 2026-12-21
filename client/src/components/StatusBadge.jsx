export default function StatusBadge({ value, type = 'status' }) {
  return (
    <span className={`badge badge-${type} badge-${type}-${value}`} aria-label={`${type}: ${value}`}>
      {type === 'status' && <span className="badge-dot" aria-hidden="true" />}
      {value}
    </span>
  );
}
