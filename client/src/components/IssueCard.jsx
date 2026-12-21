import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';

export default function IssueCard({ issue }) {
  return (
    <Link to={`/issues/${issue._id}`} className="card issue-card">
      <div className="row space-between">
        <h3>{issue.title}</h3>
        <StatusBadge value={issue.status} />
      </div>
      <p className="muted">{issue.location}</p>
      <div className="row gap">
        <StatusBadge value={issue.category} type="category" />
        <StatusBadge value={issue.priority} type="priority" />
      </div>
      <p className="small muted">
        Reported by {issue.reportedBy} on {new Date(issue.createdAt).toLocaleDateString()}
      </p>
    </Link>
  );
}
