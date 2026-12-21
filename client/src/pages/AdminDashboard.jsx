import { useCallback, useEffect, useState } from 'react';
import api, { adminConfig, getErrorMessage } from '../api/axios.js';
import AdminIssueRow from '../components/AdminIssueRow.jsx';
import Message from '../components/Message.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import LoadingSkeletons from '../components/LoadingSkeletons.jsx';
import StatCard from '../components/StatCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminDashboard() {
  const { adminKey, logout } = useAuth();
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [issuesRes, statsRes] = await Promise.all([api.get('/issues'), api.get('/issues/stats')]);
      setIssues(issuesRes.data);
      setStats(statsRes.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (adminKey) loadData();
  }, [adminKey, loadData]);

  // Runs an admin request; logs out if the key is rejected.
  const runAdminAction = async (action, successMessage) => {
    setBusy(true);
    setError('');
    setInfo('');
    try {
      await action();
      setInfo(successMessage);
      await loadData();
      return true;
    } catch (err) {
      if (err.response?.status === 403) {
        logout();
        setError('Admin key rejected. Please log in again.');
      } else {
        setError(getErrorMessage(err));
      }
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleUpdate = (id, status, note) =>
    runAdminAction(() => api.patch(`/issues/${id}/status`, { status, note }, adminConfig(adminKey)), 'Status updated');

  const handleDelete = (id) => {
    return runAdminAction(() => api.delete(`/issues/${id}`, adminConfig(adminKey)), 'Issue deleted');
  };

  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">CAMPUS OPERATIONS</span>
        <h1>Admin dashboard</h1>
        <p>Review reports, share updates, and keep campus moving forward.</p>
      </div>

      {loading && <LoadingSkeletons variant="stat" count={4} />}
      {!loading && stats && (
        <div className="stats">
          <StatCard label="Total issues" value={stats.total} tone="total" />
          <StatCard label="Open" value={stats.byStatus.open} tone="open" />
          <StatCard label="In progress" value={stats.byStatus['in-progress']} tone="in-progress" />
          <StatCard label="Resolved" value={stats.byStatus.resolved} tone="resolved" />
        </div>
      )}

      {error && <ErrorState title="Dashboard unavailable" message={error} onRetry={loadData} />}
      {info && <Message type="success">{info}</Message>}
      {loading && <LoadingSkeletons count={3} />}
      {!loading && !error && issues.length === 0 && (
        <EmptyState title="No issues to manage" description="Newly reported campus issues will appear here." />
      )}

      {!loading && !error && issues.length > 0 && (
        <section className="admin-table-section" aria-labelledby="admin-issues-heading">
          <div className="section-heading">
            <div>
              <span className="eyebrow">INBOX</span>
              <h2 id="admin-issues-heading">Reported issues</h2>
            </div>
            <span className="issue-count">{issues.length} {issues.length === 1 ? 'issue' : 'issues'}</span>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Issue</th>
                  <th scope="col">Status</th>
                  <th scope="col">Update</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {issues.map((issue) => (
                  <AdminIssueRow key={`${issue._id}-${issue.updatedAt}`} issue={issue} onUpdate={handleUpdate} onDelete={handleDelete} busy={busy} />
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
