import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/axios.js';
import IssueCard from '../components/IssueCard.jsx';
import Filters from '../components/Filters.jsx';
import Message from '../components/Message.jsx';

export default function IssueList() {
  const [filters, setFilters] = useState({ search: '', status: '', category: '' });
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Re-fetch whenever a filter changes. The 300 ms delay avoids a request on every keystroke.
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
        const res = await api.get('/issues', { params });
        if (!cancelled) setIssues(res.data);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [filters]);

  return (
    <>
      <h1>Campus Issues</h1>
      <Filters filters={filters} onChange={setFilters} />
      {error && <Message type="error">{error}</Message>}
      {loading && <p className="muted">Loading issues...</p>}
      {!loading && !error && issues.length === 0 && <Message>No issues found.</Message>}
      <div className="grid">
        {issues.map((issue) => <IssueCard key={issue._id} issue={issue} />)}
      </div>
    </>
  );
}
