import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios.js';
import Message from '../components/Message.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { CATEGORIES, PRIORITIES } from '../constants.js';

const emptyForm = {
  title: '', description: '', category: 'water', location: '',
  priority: 'medium', reportedBy: '', contact: '',
};

const validate = (form) => {
  const errors = {};
  if (form.title.trim().length < 5 || form.title.trim().length > 100) errors.title = 'Title must be 5–100 characters';
  if (form.description.trim().length < 10) errors.description = 'Description must be at least 10 characters';
  if (!form.location.trim()) errors.location = 'Location is required';
  if (!form.reportedBy.trim()) errors.reportedBy = 'Your name is required';
  return errors;
};

export default function ReportIssue() {
  const { user } = useAuth();
  const studentFields = { reportedBy: user.name, contact: user.email };
  const [form, setForm] = useState(() => ({ ...emptyForm, ...studentFields }));
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);

  useEffect(() => {
    if (!created) return undefined;
    const timer = setTimeout(() => setCreated(null), 6500);
    return () => clearTimeout(timer);
  }, [created]);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    setFieldErrors({ ...fieldErrors, [event.target.name]: '' });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setCreated(null);

    const errors = validate(form);
    setFieldErrors(errors);
    if (Object.values(errors).some(Boolean)) return;

    setSubmitting(true);
    try {
      const response = await api.post('/issues', form);
      setCreated(response.data);
      setForm({ ...emptyForm, ...studentFields });
      setFieldErrors({});
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name, label, props = {}) => (
    <label htmlFor={`issue-${name}`}>
      {label}
      <input id={`issue-${name}`} name={name} value={form[name]} onChange={handleChange} aria-invalid={Boolean(fieldErrors[name])} aria-describedby={fieldErrors[name] ? `${name}-error` : undefined} {...props} />
      {fieldErrors[name] && <span className="field-error" id={`${name}-error`}>{fieldErrors[name]}</span>}
    </label>
  );

  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">MAKE A DIFFERENCE</span>
        <h1>Report an issue</h1>
        <p>Share what needs attention and our campus team will take it from here.</p>
      </div>

      {created && (
        <div className="toast message message-success" role="status" aria-live="polite">
          <div>
            <strong>Issue reported successfully.</strong>
            <span> You can <Link to={`/issues/${created._id}`}>track its progress here</Link>.</span>
          </div>
          <button type="button" className="toast-close" aria-label="Dismiss success message" onClick={() => setCreated(null)}>×</button>
        </div>
      )}
      {error && <Message type="error">{error}</Message>}

      <form className="card report-form" onSubmit={handleSubmit} noValidate>
        <section className="form-section" aria-labelledby="issue-info-heading">
          <div className="form-section-heading">
            <span className="form-step">01</span>
            <div>
              <h2 id="issue-info-heading">Issue information</h2>
              <p>Tell us what happened and where.</p>
            </div>
          </div>
          <label htmlFor="issue-title">
            Issue title
            <input id="issue-title" name="title" value={form.title} onChange={handleChange} maxLength={100} placeholder="e.g. Water leakage in the east wing" aria-invalid={Boolean(fieldErrors.title)} aria-describedby={fieldErrors.title ? 'title-error' : 'title-help'} />
            <span className="field-helper-row">
              <span id="title-help">{fieldErrors.title ? <span className="field-error" id="title-error">{fieldErrors.title}</span> : 'Keep it clear and specific.'}</span>
              <span className="character-count">{form.title.length}/100</span>
            </span>
          </label>
          <label htmlFor="issue-description">
            Description
            <textarea id="issue-description" name="description" rows="5" value={form.description} onChange={handleChange} maxLength={1000} placeholder="Include details that will help the team resolve this." aria-invalid={Boolean(fieldErrors.description)} aria-describedby={fieldErrors.description ? 'description-error' : 'description-help'} />
            <span className="field-helper-row">
              <span id="description-help">{fieldErrors.description ? <span className="field-error" id="description-error">{fieldErrors.description}</span> : 'At least 10 characters. More detail helps us act faster.'}</span>
              <span className="character-count">{form.description.length}/1000</span>
            </span>
          </label>
          <div className="field-grid">
            <label htmlFor="issue-category">
              Category
              <select id="issue-category" name="category" value={form.category} onChange={handleChange}>
                {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
            </label>
            <label htmlFor="issue-priority">
              Priority
              <select id="issue-priority" name="priority" value={form.priority} onChange={handleChange}>
                {PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
              </select>
            </label>
          </div>
          <p className="field-helper">Choose the urgency that best describes the impact on campus.</p>
          {field('location', 'Location', { placeholder: 'e.g. East wing, second floor' })}
        </section>

        <section className="form-section contact-section" aria-labelledby="reporter-heading">
          <div className="form-section-heading">
            <span className="form-step">02</span>
            <div>
              <h2 id="reporter-heading">Your details</h2>
              <p>We’ll use these details if the team needs more information.</p>
            </div>
          </div>
          <div className="field-grid">
            {field('reportedBy', 'Your name', { readOnly: true })}
            {field('contact', 'Contact email', { type: 'email', readOnly: true })}
          </div>
        </section>

        <div className="form-actions">
          <p className="field-helper">Your report will be visible to the campus community.</p>
          <button type="submit" disabled={submitting}>{submitting ? 'Submitting report…' : 'Submit report'}</button>
        </div>
      </form>
    </>
  );
}
