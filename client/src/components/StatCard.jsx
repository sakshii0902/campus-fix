import AnimatedNumber from './AnimatedNumber.jsx';

const icons = {
  open: <><circle cx="12" cy="12" r="8" /><path d="M12 8v5l3 2" /></>,
  'in-progress': <><circle cx="12" cy="12" r="8" /><path d="M8 12h8" /></>,
  resolved: <><circle cx="12" cy="12" r="8" /><path d="m8.5 12 2.2 2.2 4.8-4.8" /></>,
  total: <><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M8 9h8M8 13h8M8 17h5" /></>,
};

export default function StatCard({ label, value, tone = 'total' }) {
  return (
    <article className={`card stat-card stat-${tone}`}>
      <div className="stat-card-heading">
        <span>{label}</span>
        <span className="stat-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {icons[tone] || icons.total}
          </svg>
        </span>
      </div>
      <AnimatedNumber value={value} />
    </article>
  );
}
