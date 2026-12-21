import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import CategoryIcon from './CategoryIcon.jsx';

function timeAgo(date) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 1000));
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

  for (const [unit, size] of units) {
    if (seconds >= size) return formatter.format(-Math.floor(seconds / size), unit);
  }
  return 'just now';
}

export default function IssueCard({ issue }) {
  return (
    <Link to={`/issues/${issue._id}`} className={`card issue-card priority-${issue.priority}`}>
      <div className="issue-card-heading">
        <CategoryIcon category={issue.category} />
        <StatusBadge value={issue.status} />
      </div>
      <h3>{issue.title}</h3>
      <p className="issue-location">{issue.location}</p>
      <div className="issue-card-footer">
        <StatusBadge value={issue.priority} type="priority" />
        <time className="time-ago" dateTime={issue.createdAt}>{timeAgo(issue.createdAt)}</time>
      </div>
      <p className="small muted">
        Reported by {issue.reportedBy} on {new Date(issue.createdAt).toLocaleDateString()}
      </p>
    </Link>
  );
}
