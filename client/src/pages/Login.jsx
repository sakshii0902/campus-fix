import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios.js';
import ErrorState from '../components/ErrorState.jsx';
import LoadingSkeletons from '../components/LoadingSkeletons.jsx';
import Message from '../components/Message.jsx';
import StatCard from '../components/StatCard.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const [mode, setMode] = useState('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [adminKey, setAdminKey] = useState('');
  const [showAdminKey, setShowAdminKey] = useState(false);
  const [error, setError] = useState('');
  const [studentErrors, setStudentErrors] = useState({});
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState('');
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsRetry, setStatsRetry] = useState(0);
  const { role, loginStudent, loginAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (role) return undefined;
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
  }, [role, statsRetry]);

  if (role) return <Navigate to={role === 'admin' ? '/admin' : '/issues'} replace />;

  const handleStudentSubmit = (event) => {
    event.preventDefault();
    const errors = {};
    if (!name.trim()) errors.name = 'Enter your name';
    if (!emailPattern.test(email.trim())) errors.email = 'Enter a valid email address';
    setStudentErrors(errors);
    if (Object.keys(errors).length) return;

    loginStudent({ name, email });
    navigate('/issues', { replace: true });
  };

  const handleAdminSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await loginAdmin(adminKey);
      navigate('/admin', { replace: true });
    } catch (requestError) {
      setError(requestError.response?.status === 403 ? 'Wrong admin key' : getErrorMessage(requestError));
    }
  };

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setStudentErrors({});
  };

  return (
    <main className="landing-page page-content">
      <header className="landing-header">
        <Link className="brand landing-brand" to="/" aria-label="Campus Fix home">
          <svg className="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect x="1" y="1" width="30" height="30" rx="10" fill="url(#landing-brand-gradient)" />
            <path d="M21.5 10.5A8 8 0 1 0 22 21l-4.3-4.3H13v-4h4.7l3.8-2.2Z" fill="white" />
            <defs><linearGradient id="landing-brand-gradient" x1="2" y1="2" x2="30" y2="30"><stop stopColor="#4361ee" /><stop offset="1" stopColor="#8b5cf6" /></linearGradient></defs>
          </svg>
          <span>Campus Fix</span>
        </Link>
        <ThemeToggle />
      </header>

      <div className="landing-grid">
        <section className="landing-intro" aria-labelledby="landing-heading">
          <span className="eyebrow">A BETTER CAMPUS, TOGETHER</span>
          <h1 id="landing-heading">Small fixes make a big difference.</h1>
          <p className="landing-description">Report campus issues and follow the progress as your community makes things better.</p>

          <div className="landing-stats-heading">
            <div>
              <span className="eyebrow">CAMPUS PULSE</span>
              <h2>Making progress, every day</h2>
            </div>
            <span className="live-indicator"><span /> Live</span>
          </div>
          {statsLoading && <LoadingSkeletons variant="stat" count={3} />}
          {statsError && (
            <ErrorState
              title="Stats are taking a break"
              message="Campus updates are temporarily unavailable. You can still sign in."
              onRetry={() => setStatsRetry((value) => value + 1)}
            />
          )}
          {!statsLoading && !statsError && stats && (
            <div className="stats landing-stats">
              <StatCard label="Open" value={stats.byStatus.open} tone="open" />
              <StatCard label="In progress" value={stats.byStatus['in-progress']} tone="in-progress" />
              <StatCard label="Resolved" value={stats.byStatus.resolved} tone="resolved" />
            </div>
          )}
        </section>

        <section className="card landing-login-card" aria-labelledby="login-heading">
          <span className="eyebrow">WELCOME TO CAMPUS FIX</span>
          <h2 id="login-heading">Sign in to continue</h2>
          <p className="login-intro-copy">Choose your account type to get started.</p>

          <div className="login-toggle" role="group" aria-label="Choose account type">
            <span className={`login-toggle-indicator ${mode === 'admin' ? 'is-admin' : ''}`} aria-hidden="true" />
            <button type="button" className={mode === 'student' ? 'selected' : ''} aria-pressed={mode === 'student'} onClick={() => changeMode('student')}>Student</button>
            <button type="button" className={mode === 'admin' ? 'selected' : ''} aria-pressed={mode === 'admin'} onClick={() => changeMode('admin')}>Admin</button>
          </div>

          {error && <Message type="error">{error}</Message>}
          <div className="login-form-window">
            <div className={`login-form-track ${mode === 'admin' ? 'admin-active' : ''}`}>
              <form className="login-form" onSubmit={handleStudentSubmit} noValidate aria-hidden={mode !== 'student'} inert={mode !== 'student'}>
                <label htmlFor="student-name">
                  Name
                  <input id="student-name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" placeholder="Your name" aria-invalid={Boolean(studentErrors.name)} aria-describedby={studentErrors.name ? 'student-name-error' : 'student-name-help'} />
                  {studentErrors.name ? <span className="field-error" id="student-name-error">{studentErrors.name}</span> : <span className="field-helper" id="student-name-help">Use the name your campus community knows you by.</span>}
                </label>
                <label htmlFor="student-email">
                  Email
                  <input id="student-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="you@campus.edu" aria-invalid={Boolean(studentErrors.email)} aria-describedby={studentErrors.email ? 'student-email-error' : 'student-email-help'} />
                  {studentErrors.email ? <span className="field-error" id="student-email-error">{studentErrors.email}</span> : <span className="field-helper" id="student-email-help">We’ll use this for issue follow-ups.</span>}
                </label>
                <button className="landing-submit" type="submit">Continue as student</button>
              </form>

              <form className="login-form" onSubmit={handleAdminSubmit} aria-hidden={mode !== 'admin'} inert={mode !== 'admin'}>
                <label htmlFor="admin-key">
                  Admin key
                  <span className="password-field">
                    <input id="admin-key" type={showAdminKey ? 'text' : 'password'} value={adminKey} onChange={(event) => setAdminKey(event.target.value)} autoComplete="current-password" placeholder="Enter your admin key" required />
                    <button className="password-toggle" type="button" aria-label={showAdminKey ? 'Hide admin key' : 'Show admin key'} aria-pressed={showAdminKey} onClick={() => setShowAdminKey((visible) => !visible)}>
                      {showAdminKey ? 'Hide' : 'Show'}
                    </button>
                  </span>
                  <span className="field-helper">Your key keeps admin tools private.</span>
                </label>
                <button className="landing-submit" type="submit" disabled={!adminKey}>Continue as admin</button>
              </form>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
