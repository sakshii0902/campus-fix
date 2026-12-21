import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios.js';
import ErrorState from '../components/ErrorState.jsx';
import LoadingSkeletons from '../components/LoadingSkeletons.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { STATUSES } from '../constants.js';

const statusNames = {
  open: 'Open',
  'in-progress': 'In progress',
  resolved: 'Resolved',
};

export default function IssueDetail() {
  const { id } = useParams();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    (async () => {
      try {
        const response = await api.get(`/issues/${id}`);
        if (!cancelled) setIssue(response.data);
      } catch (requestError) {
        if (!cancelled) setError(getErrorMessage(requestError));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id, retry]);

  if (loading) return <LoadingSkeletons count={1} variant="detail" />;
  if (error) {
    return (
      <>
        <ErrorState title="We couldn't load this issue" message={error} onRetry={() => setRetry((value) => value + 1)} />
        <Link to="/issues">Back to all issues</Link>
      </>
    );
  }

  const currentStep = STATUSES.indexOf(issue.status);

  return (
    <div className="page-content">
      <Link to="/issues">&larr; Back to all issues</Link>
      <div className="detail-layout">
        <section className="card detail-card">
          <div className="detail-card-heading">
            <div>
              <span className="eyebrow">ISSUE DETAILS</span>
              <h1>{issue.title}</h1>
            </div>
            <StatusBadge value={issue.status} />
          </div>
          <p className="detail-description">{issue.description}</p>
          <div className="detail-tags">
            <StatusBadge value={issue.category} type="category" />
            <StatusBadge value={issue.priority} type="priority" />
          </div>
          <dl className="issue-metadata">
            <div><dt>Location</dt><dd>{issue.location}</dd></div>
            <div><dt>Reported by</dt><dd>{issue.reportedBy}</dd></div>
            {issue.contact && <div><dt>Contact</dt><dd>{issue.contact}</dd></div>}
            <div><dt>Reported</dt><dd><time dateTime={issue.createdAt}>{new Date(issue.createdAt).toLocaleString()}</time></dd></div>
          </dl>
          <section className="progress-section" aria-label="Issue resolution progress">
            <h2>Resolution progress</h2>
            <ol className="progress-steps">
              {STATUSES.map((status, index) => (
                <li className={index <= currentStep ? 'is-complete' : ''} key={status}>
                  <span className="progress-step-dot" aria-hidden="true">{index < currentStep ? '✓' : index + 1}</span>
                  <span>{statusNames[status]}</span>
                </li>
              ))}
            </ol>
          </section>
        </section>

        <aside className="card timeline-card" aria-labelledby="timeline-heading">
          <span className="eyebrow">UPDATES</span>
          <h2 id="timeline-heading">Status timeline</h2>
          <ol className="timeline" aria-label="Issue status history">
            {issue.timeline.map((item, index) => (
              <li className="timeline-item" key={`${item.at}-${index}`}>
                <span className={`timeline-dot timeline-dot-${item.status}`} aria-hidden="true" />
                <StatusBadge value={item.status} />
                <time className="muted timeline-date" dateTime={item.at}>{new Date(item.at).toLocaleString()}</time>
                {item.note && <p>{item.note}</p>}
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
}
