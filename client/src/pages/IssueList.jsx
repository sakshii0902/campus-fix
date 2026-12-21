import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/axios.js';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import Filters from '../components/Filters.jsx';
import IssueCard from '../components/IssueCard.jsx';
import LoadingSkeletons from '../components/LoadingSkeletons.jsx';

export default function IssueList() {
  const [filters, setFilters] = useState({ search: '', status: '', category: '' });
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
        const response = await api.get('/issues', { params });
        if (!cancelled) setIssues(response.data);
      } catch (requestError) {
        if (!cancelled) setError(getErrorMessage(requestError));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [filters, retry]);

  return (
    <div className="page-content issue-list-page">
      <div className="page-heading">
        <span className="eyebrow">YOUR COMMUNITY</span>
        <h1>Campus issues</h1>
        <p>Follow the reports that are helping make campus a better place.</p>
      </div>
      <Filters filters={filters} onChange={setFilters} />
      {loading && <LoadingSkeletons count={6} />}
      {!loading && error && (
        <ErrorState title="We couldn't load the issues" message={error} onRetry={() => setRetry((value) => value + 1)} />
      )}
      {!loading && !error && issues.length === 0 && (
        <EmptyState title="No issues found" description="Try a different search or filter, or be the first to report an issue." />
      )}
      {!loading && !error && issues.length > 0 && (
        <div className="grid">
          {issues.map((issue) => <IssueCard key={issue._id} issue={issue} />)}
        </div>
      )}
    </div>
  );
}
