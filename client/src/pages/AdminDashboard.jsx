import { useCallback, useEffect, useState } from 'react';
import api, { adminConfig, getErrorMessage } from '../api/axios.js';
import AdminIssueRow from '../components/AdminIssueRow.jsx';
import Message from '../components/Message.jsx';
import { STATUSES } from '../constants.js';

const KEY_STORAGE = 'campusfix_admin_key';

export default function AdminDashboard() {
  // sessionStorage keeps the key only until the tab closes.
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem(KEY_STORAGE) || '');
  const [keyInput, setKeyInput] = useState('');
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const logout = useCallback(() => {
    sessionStorage.removeItem(KEY_STORAGE);
    setAdminKey('');
    setIssues([]);
    setStats(null);
  }, []);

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

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.get('/admin/verify', adminConfig(keyInput));
      sessionStorage.setItem(KEY_STORAGE, keyInput);
      setAdminKey(keyInput);
      setKeyInput('');
    } catch (err) {
      setError(err.response?.status === 403 ? 'Wrong admin key' : getErrorMessage(err));
    }
  };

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
    if (!window.confirm('Delete this issue permanently?')) return;
    return runAdminAction(() => api.delete(`/issues/${id}`, adminConfig(adminKey)), 'Issue deleted');
  };

  if (!adminKey) {
    return (
      <>
        <h1>Admin Login</h1>
        {error && <Message type="error">{error}</Message>}
        <form className="card form" onSubmit={handleLogin}>
          <label>
            Admin key
            <input type="password" value={keyInput} onChange={(e) => setKeyInput(e.target.value)} placeholder="Value of ADMIN_KEY in server/.env" />
          </label>
          <button type="submit" disabled={!keyInput}>Log in</button>
        </form>
      </>
    );
  }

  return (
    <>
      <div className="row space-between">
        <h1>Admin Dashboard</h1>
        <button className="secondary" onClick={logout}>Log out</button>
      </div>

      {stats && (
        <div className="stats">
          <div className="card stat"><strong>{stats.total}</strong><span>Total</span></div>
          {STATUSES.map((s) => (
            <div className="card stat" key={s}><strong>{stats.byStatus[s]}</strong><span>{s}</span></div>
          ))}
        </div>
      )}

      {error && <Message type="error">{error}</Message>}
      {info && <Message type="success">{info}</Message>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && issues.length === 0 && <Message>No issues yet.</Message>}

      {issues.map((issue) => (
        <AdminIssueRow key={`${issue._id}-${issue.updatedAt}`} issue={issue} onUpdate={handleUpdate} onDelete={handleDelete} busy={busy} />
      ))}
    </>
  );
}
