import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Message from '../components/Message.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const [mode, setMode] = useState('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [adminKey, setAdminKey] = useState('');
  const [error, setError] = useState('');
  const [studentErrors, setStudentErrors] = useState({});
  const { loginStudent, loginAdmin } = useAuth();
  const navigate = useNavigate();

  const handleStudentSubmit = (event) => {
    event.preventDefault();
    const errors = {};
    if (!name.trim()) errors.name = 'Enter your name';
    if (!emailPattern.test(email.trim())) errors.email = 'Enter a valid email address';
    setStudentErrors(errors);
    setError('');
    if (Object.keys(errors).length) return;

    loginStudent({ name, email });
    navigate('/', { replace: true });
  };

  const handleAdminSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await loginAdmin(adminKey);
      navigate('/admin', { replace: true });
    } catch {
      setError('Wrong admin key');
    }
  };

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setStudentErrors({});
  };

  return (
    <main className="login-page page-content">
      <div className="login-theme-toggle"><ThemeToggle /></div>
      <section className="card login-card">
        <h1>Log in to Campus Fix</h1>
        <div className="login-toggle" role="group" aria-label="Choose account type">
          <button type="button" className={mode === 'student' ? 'selected' : ''} aria-pressed={mode === 'student'} onClick={() => changeMode('student')}>Student</button>
          <button type="button" className={mode === 'admin' ? 'selected' : ''} aria-pressed={mode === 'admin'} onClick={() => changeMode('admin')}>Admin</button>
        </div>

        {error && <Message type="error">{error}</Message>}
        {mode === 'student' ? (
          <form className="form" onSubmit={handleStudentSubmit} noValidate>
            <label>
              Name
              <input id="student-name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" aria-invalid={Boolean(studentErrors.name)} aria-describedby={studentErrors.name ? 'student-name-error' : undefined} />
              {studentErrors.name && <span className="field-error" id="student-name-error">{studentErrors.name}</span>}
            </label>
            <label>
              Email
              <input id="student-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" aria-invalid={Boolean(studentErrors.email)} aria-describedby={studentErrors.email ? 'student-email-error' : undefined} />
              {studentErrors.email && <span className="field-error" id="student-email-error">{studentErrors.email}</span>}
            </label>
            <button type="submit">Continue as student</button>
          </form>
        ) : (
          <form className="form" onSubmit={handleAdminSubmit}>
            <label>
              Admin key
              <input type="password" value={adminKey} onChange={(event) => setAdminKey(event.target.value)} autoComplete="current-password" required />
            </label>
            <button type="submit" disabled={!adminKey}>Log in</button>
          </form>
        )}
      </section>
    </main>
  );
}
