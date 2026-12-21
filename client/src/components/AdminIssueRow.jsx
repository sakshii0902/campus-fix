import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import { STATUSES } from '../constants.js';

export default function AdminIssueRow({ issue, onUpdate, onDelete, busy }) {
  const [status, setStatus] = useState(issue.status);
  const [note, setNote] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (confirmingDelete && dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  }, [confirmingDelete]);

  const handleUpdate = async () => {
    const updated = await onUpdate(issue._id, status, note);
    if (updated) setNote('');
  };

  const handleDelete = async () => {
    const deleted = await onDelete(issue._id);
    if (deleted) dialogRef.current?.close();
  };

  return (
    <tr>
      <td data-label="Issue">
        <Link className="admin-issue-title" to={`/issues/${issue._id}`}>{issue.title}</Link>
        <span className="admin-issue-meta">{issue.location} · {issue.reportedBy}</span>
      </td>
      <td data-label="Current status"><StatusBadge value={issue.status} /></td>
      <td data-label="Update status">
        <div className="table-controls">
          <label className="sr-only" htmlFor={`status-${issue._id}`}>Status for {issue.title}</label>
          <select id={`status-${issue._id}`} value={status} onChange={(event) => setStatus(event.target.value)}>
            {STATUSES.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <label className="sr-only" htmlFor={`note-${issue._id}`}>Update note for {issue.title}</label>
          <input id={`note-${issue._id}`} type="text" placeholder="Add a note…" value={note} maxLength={300} onChange={(event) => setNote(event.target.value)} />
        </div>
      </td>
      <td data-label="Actions">
        <div className="table-actions">
          <button type="button" onClick={handleUpdate} disabled={busy}>Save update</button>
          <button type="button" className="danger secondary-danger" onClick={() => setConfirmingDelete(true)} disabled={busy} aria-label={`Delete ${issue.title}`}>Delete</button>
        </div>
        {confirmingDelete && (
          <dialog
            ref={dialogRef}
            className="confirm-dialog"
            aria-labelledby={`delete-title-${issue._id}`}
            aria-describedby={`delete-description-${issue._id}`}
            onClose={() => setConfirmingDelete(false)}
            onCancel={() => setConfirmingDelete(false)}
          >
            <span className="dialog-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 7h16m-10 4v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
              </svg>
            </span>
            <h2 id={`delete-title-${issue._id}`}>Delete this issue?</h2>
            <p id={`delete-description-${issue._id}`}>“{issue.title}” will be permanently removed. This can’t be undone.</p>
            <div className="dialog-actions">
              <button type="button" className="secondary" onClick={() => dialogRef.current?.close()} disabled={busy}>Keep issue</button>
              <button type="button" className="danger" onClick={handleDelete} disabled={busy}>{busy ? 'Deleting…' : 'Delete issue'}</button>
            </div>
          </dialog>
        )}
      </td>
    </tr>
  );
}
