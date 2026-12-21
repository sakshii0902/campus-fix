export default function StatusBadge({ value, type = 'status' }) {
  return <span className={`badge badge-${type}-${value}`}>{value}</span>;
}
