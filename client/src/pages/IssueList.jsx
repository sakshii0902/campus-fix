import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios.js';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import Filters from '../components/Filters.jsx';
import IssueCard from '../components/IssueCard.jsx';
import LoadingSkeletons from '../components/LoadingSkeletons.jsx';
import StatCard from '../components/StatCard.jsx';

export default function IssueList() {
  const [filters, setFilters] = useState({ search: '', status: '', category: '' });
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState('');
  const [statsError, setStatsError] = useState('');
  const [issueRetry, setIssueRetry] = useState(0);
  const [statsRetry, setStatsRetry] = useState(0);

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
  }, [filters, issueRetry]);

  useEffect(() => {
    let cancelled = false;
    const loadStats = async () => {
      setStatsLoading(true);
      setStatsError('');
      try {
        const response = await api.get('/issues/stats');
        if (!cancelled) setStats(response.data);
      } catch (requestError) {
        if (!cancelled) setStatsError(getErrorMessage(requestError));
      } finally {
        if (!cancelled) setStatsLoading(false);
      }
    };

    loadStats();
    return () => { cancelled = true; };
  }, [statsRetry]);

  return (
    <div className="page-content">
      <section className="hero">
        <div>
          <span className="eyebrow">CAMPUS FIX · COMMUNITY CARE</span>
          <h1>A better campus starts with being heard.</h1>
          <p>Report a campus issue, follow its progress, and help make your community a better place to live and learn.</p>
        </div>
        <Link className="button-link" to="/report">
          Report an issue
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </Link>
      </section>

      <section aria-label="Live campus issue statistics">
        <div className="section-heading">
          <div>
            <span className="eyebrow">CAMPUS PULSE</span>
            <h2>Issue overview</h2>
          </div>
          <span className="live-indicator"><span /> Live</span>
        </div>
        {statsLoading && <LoadingSkeletons variant="stat" count={3} />}
        {statsError && <ErrorState title="Stats are taking a break" message={statsError} onRetry={() => setStatsRetry((value) => value + 1)} />}
        {!statsLoading && !statsError && stats && (
          <div className="stats">
            <StatCard label="Open" value={stats.byStatus.open} tone="open" />
            <StatCard label="In progress" value={stats.byStatus['in-progress']} tone="in-progress" />
            <StatCard label="Resolved" value={stats.byStatus.resolved} tone="resolved" />
          </div>
        )}
      </section>

      <section aria-labelledby="issues-heading">
        <div className="section-heading issue-section-heading">
          <div>
            <span className="eyebrow">YOUR COMMUNITY</span>
            <h2 id="issues-heading">Recent issues</h2>
          </div>
        </div>
        <Filters filters={filters} onChange={setFilters} />
        {loading && <LoadingSkeletons count={6} />}
        {!loading && error && (
          <ErrorState title="We couldn't load the issues" message={error} onRetry={() => setIssueRetry((value) => value + 1)} />
        )}
        {!loading && !error && issues.length === 0 && (
          <EmptyState title="No issues found" description="Try a different search or filter, or be the first to report an issue." />
        )}
        {!loading && !error && issues.length > 0 && (
          <div className="grid">
            {issues.map((issue) => <IssueCard key={issue._id} issue={issue} />)}
          </div>
        )}
      </section>
    </div>
  );
}
