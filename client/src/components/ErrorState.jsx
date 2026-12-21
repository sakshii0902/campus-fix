export default function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <section className="card error-state" role="alert">
      <svg viewBox="0 0 56 56" fill="none" aria-hidden="true" focusable="false">
        <circle cx="28" cy="28" r="22" stroke="currentColor" strokeWidth="2" />
        <path d="M28 16v14m0 8h.02" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M17 44 12 49m27-5 5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <div>
        <h2>{title}</h2>
        <p>{message || 'We could not load this information. Please try again.'}</p>
        {onRetry && <button type="button" onClick={onRetry}>Try again</button>}
      </div>
    </section>
  );
}
