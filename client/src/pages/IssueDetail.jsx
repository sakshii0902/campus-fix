import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios.js';
import StatusBadge from '../components/StatusBadge.jsx';
import Message from '../components/Message.jsx';

export default function IssueDetail() {
  const { id } = useParams();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get(`/issues/${id}`);
        setIssue(res.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) return <p className="muted">Loading...</p>;
  if (error) return (<><Message type="error">{error}</Message><Link to="/">Back to all issues</Link></>);

  return (
    <>
      <Link to="/">&larr; Back to all issues</Link>
      <div className="card">
        <div className="row space-between">
          <h1>{issue.title}</h1>
          <StatusBadge value={issue.status} />
        </div>
        <p>{issue.description}</p>
        <div className="row gap wrap">
          <StatusBadge value={issue.category} type="category" />
          <StatusBadge value={issue.priority} type="priority" />
        </div>
        <p className="muted">Location: {issue.location}</p>
        <p className="muted">
          Reported by {issue.reportedBy}{issue.contact ? ` (${issue.contact})` : ''} on {new Date(issue.createdAt).toLocaleString()}
        </p>
      </div>

      <h2>Status timeline</h2>
      <ol className="timeline">
        {issue.timeline.map((t, i) => (
          <li key={i}>
            <StatusBadge value={t.status} />
            <span className="small muted"> {new Date(t.at).toLocaleString()}</span>
            {t.note && <p>{t.note}</p>}
          </li>
        ))}
      </ol>
    </>
  );
}
