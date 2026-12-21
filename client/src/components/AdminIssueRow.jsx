import { useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import { STATUSES } from '../constants.js';

// One row in the admin table. Keeps its own draft status/note until "Update" is clicked.
export default function AdminIssueRow({ issue, onUpdate, onDelete, busy }) {
  const [status, setStatus] = useState(issue.status);
  const [note, setNote] = useState('');

  const handleUpdate = async () => {
    const ok = await onUpdate(issue._id, status, note);
    if (ok) setNote('');
  };

  return (
    <div className="card admin-row">
      <div className="row space-between">
        <div>
          <Link to={`/issues/${issue._id}`}><strong>{issue.title}</strong></Link>
          <p className="small muted">{issue.location} · {issue.reportedBy}</p>
        </div>
        <StatusBadge value={issue.status} />
      </div>
      <div className="row gap wrap">
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input type="text" placeholder="Note (optional)" value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} />
        <button onClick={handleUpdate} disabled={busy}>Update</button>
        <button className="danger" onClick={() => onDelete(issue._id)} disabled={busy}>Delete</button>
      </div>
    </div>
  );
}
