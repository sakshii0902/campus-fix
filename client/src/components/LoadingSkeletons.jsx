export default function LoadingSkeletons({ count = 3, variant = 'issue' }) {
  const isStats = variant === 'stat';
  const isDetail = variant === 'detail';
  const wrapperClass = isStats ? 'stats' : isDetail ? '' : 'grid';

  return (
    <div className={wrapperClass} role="status" aria-busy="true" aria-label={`Loading ${isStats ? 'statistics' : 'issues'}`}>
      <span className="sr-only">Loading...</span>
      {Array.from({ length: count }, (_, index) => (
        <article className={`card skeleton-card ${isStats ? 'skeleton-stat' : ''} ${isDetail ? 'skeleton-detail' : ''}`} key={index} aria-hidden="true">
          <span className="skeleton-block skeleton-title" />
          <span className="skeleton-block skeleton-line" />
          {!isStats && <span className="skeleton-block skeleton-line skeleton-line-short" />}
          {!isStats && (
            <span className="skeleton-badges">
              <span className="skeleton-block" />
              <span className="skeleton-block" />
            </span>
          )}
          {isStats && <span className="skeleton-block skeleton-number" />}
        </article>
      ))}
    </div>
  );
}
