import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios.js';
import Message from '../components/Message.jsx';
import { CATEGORIES, PRIORITIES } from '../constants.js';

const emptyForm = {
  title: '', description: '', category: 'water', location: '',
  priority: 'medium', reportedBy: '', contact: '',
};

// Same rules as the backend, so users get instant feedback.
const validate = (f) => {
  const errors = {};
  if (f.title.trim().length < 5 || f.title.trim().length > 100) errors.title = 'Title must be 5-100 characters';
  if (f.description.trim().length < 10) errors.description = 'Description must be at least 10 characters';
  if (!f.location.trim()) errors.location = 'Location is required';
  if (!f.reportedBy.trim()) errors.reportedBy = 'Your name is required';
  return errors;
};

export default function ReportIssue() {
  const [form, setForm] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCreated(null);

    const errors = validate(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await api.post('/issues', form);
      setCreated(res.data);
      setForm(emptyForm);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name, label, props = {}) => (
    <label>
      {label}
      <input name={name} value={form[name]} onChange={handleChange} {...props} />
      {fieldErrors[name] && <span className="field-error">{fieldErrors[name]}</span>}
    </label>
  );

  return (
    <>
      <h1>Report an Issue</h1>
      {created && (
        <Message type="success">
          Issue reported! <Link to={`/issues/${created._id}`}>Track its status</Link>
        </Message>
      )}
      {error && <Message type="error">{error}</Message>}

      <form className="card form" onSubmit={handleSubmit} noValidate>
        {field('title', 'Title', { placeholder: 'e.g. Water leakage in corridor', maxLength: 100 })}
        <label>
          Description
          <textarea name="description" rows="4" value={form.description} onChange={handleChange} maxLength={1000} placeholder="Describe the problem" />
          {fieldErrors.description && <span className="field-error">{fieldErrors.description}</span>}
        </label>
        <div className="row gap wrap">
          <label className="grow">
            Category
            <select name="category" value={form.category} onChange={handleChange}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label className="grow">
            Priority
            <select name="priority" value={form.priority} onChange={handleChange}>
              {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </label>
        </div>
        {field('location', 'Location', { placeholder: 'e.g. Block B, Room 204' })}
        {field('reportedBy', 'Your name')}
        {field('contact', 'Contact (optional)', { placeholder: 'Email or phone' })}
        <button type="submit" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit issue'}</button>
      </form>
    </>
  );
}
