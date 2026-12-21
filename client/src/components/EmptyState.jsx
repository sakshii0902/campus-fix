export default function EmptyState({ title, description }) {
  return (
    <section className="card empty-state" aria-labelledby="empty-state-title">
      <svg className="empty-state-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
        <path d="M8 16.5h11l3 4h18v15a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3v-19Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M8 16.5v-3a3 3 0 0 1 3-3h9l3 4h11a3 3 0 0 1 3 3v3" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M19 29h10m-5-5v10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <h2 id="empty-state-title">{title}</h2>
      {description && <p>{description}</p>}
    </section>
  );
}
